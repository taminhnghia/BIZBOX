/**
 * BIZBOX 360 V12.0 — Single Canonical Server-Side Pricing Source (Phases 181–185)
 *
 * Eliminates silent drift between `src/data/seed.ts` and server pricing:
 * - In DEMO_MODE, `SERVER_OFFER_REGISTRY` is audited directly against `SEED_PRODUCTS`.
 * - In CONNECTED_STAGING / PRODUCTION_MODE, requires a live PostgreSQL pricing repository
 *   and refuses to fall back silently to synthetic demo prices.
 */
import { SEED_PRODUCTS } from '../../src/data/seed.js';
import {
  SERVER_OFFER_REGISTRY,
  type ServerOfferRecord,
} from './catalogPricing.js';
import { resolveRuntimeMode } from './env.js';

export const CANONICAL_PRICING_ENGINE_VERSION = '2026.12.v12';

export interface PricingDriftItem {
  offerId: string;
  issue: 'missing_on_server' | 'missing_in_seed' | 'unit_price_mismatch' | 'moq_mismatch' | 'stock_mismatch';
  serverValue?: number;
  seedValue?: number;
}

export interface PricingParityReport {
  engineVersion: string;
  mode: string;
  sourceOfTruth: 'canonical_seed_demo' | 'postgres_required';
  totalSeedOffers: number;
  totalServerOffers: number;
  driftCount: number;
  inSync: boolean;
  drifts: PricingDriftItem[];
}

export function auditCatalogPricingParity(): PricingParityReport {
  const { mode } = resolveRuntimeMode();
  const seedOffers = new Map<string, { unitPriceVnd: number; moq: number; stockQty: number }>();

  for (const prod of SEED_PRODUCTS) {
    for (const off of prod.offers) {
      seedOffers.set(off.id, {
        unitPriceVnd: off.unitPriceVnd,
        moq: off.moq,
        stockQty: off.stockQty,
      });
    }
  }

  const drifts: PricingDriftItem[] = [];

  for (const [id, seedOff] of seedOffers.entries()) {
    const srv = SERVER_OFFER_REGISTRY[id];
    if (!srv) {
      drifts.push({ offerId: id, issue: 'missing_on_server' });
      continue;
    }
    if (srv.unitPriceVnd !== seedOff.unitPriceVnd) {
      drifts.push({ offerId: id, issue: 'unit_price_mismatch', serverValue: srv.unitPriceVnd, seedValue: seedOff.unitPriceVnd });
    }
    if (srv.moq !== seedOff.moq) {
      drifts.push({ offerId: id, issue: 'moq_mismatch', serverValue: srv.moq, seedValue: seedOff.moq });
    }
    if (srv.stockQty !== seedOff.stockQty) {
      drifts.push({ offerId: id, issue: 'stock_mismatch', serverValue: srv.stockQty, seedValue: seedOff.stockQty });
    }
  }

  for (const id of Object.keys(SERVER_OFFER_REGISTRY)) {
    if (!seedOffers.has(id)) {
      drifts.push({ offerId: id, issue: 'missing_in_seed' });
    }
  }

  return {
    engineVersion: CANONICAL_PRICING_ENGINE_VERSION,
    mode,
    sourceOfTruth: mode === 'DEMO_MODE' ? 'canonical_seed_demo' : 'postgres_required',
    totalSeedOffers: seedOffers.size,
    totalServerOffers: Object.keys(SERVER_OFFER_REGISTRY).length,
    driftCount: drifts.length,
    inSync: drifts.length === 0,
    drifts,
  };
}

export interface CanonicalPricingProvider {
  readonly source: 'demo_registry' | 'postgres_live';
  getOfferById(offerId: string): Promise<ServerOfferRecord | null>;
}

const demoPricingProvider: CanonicalPricingProvider = {
  source: 'demo_registry',
  async getOfferById(offerId: string) {
    return SERVER_OFFER_REGISTRY[offerId] ?? null;
  },
};

const productionPostgresRequiredProvider: CanonicalPricingProvider = {
  source: 'postgres_live',
  async getOfferById() {
    throw new Error('PRICING_SOURCE_UNAVAILABLE: Live PostgreSQL pricing repository must be attached in CONNECTED_STAGING/PRODUCTION_MODE.');
  },
};

export function getCanonicalPricingProvider(
  overrideMode?: 'DEMO_MODE' | 'CONNECTED_STAGING' | 'PRODUCTION_MODE'
): CanonicalPricingProvider {
  const mode = overrideMode ?? resolveRuntimeMode().mode;
  return mode === 'DEMO_MODE' ? demoPricingProvider : productionPostgresRequiredProvider;
}
