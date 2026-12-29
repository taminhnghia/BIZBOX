/**
 * BIZBOX 360 V24.0 — Business Ecosystem Activation Engine
 *
 * Pure deterministic helpers for:
 * - Total-cost B2B RFQ multi-line quote math & validity check
 * - Growth CRM real-record KPI computation (never fabricates metrics)
 * - Standardized TIM Ecosystem Connect manifest (honest not_configured states)
 * - V24 commercial feature flag lock check (all 13 existing + 3 new = false)
 */
import { COMMERCIAL_FEATURE_FLAGS_V23 } from './commercialMembership';

export const V24_NEW_COMMERCIAL_FLAGS = {
  LIVE_ONBOARDING_PAID_VERIFICATION: false,
  LIVE_RFQ_SETTLEMENT: false,
  LIVE_PARTNER_COMMISSION: false,
} as const;

export function getAllV24CommercialFlags() {
  return {
    ...COMMERCIAL_FEATURE_FLAGS_V23,
    ...V24_NEW_COMMERCIAL_FLAGS,
  };
}

export interface RfqQuoteLineInput {
  sku: string;
  name: string;
  quantity: number;
  unitPrice: number;
}

export interface RfqQuoteCalcResult {
  subtotal: number;
  taxAmount: number;
  shippingAmount: number;
  discountAmount: number;
  totalLandedCost: number;
  isValid: boolean;
  isExpired: boolean;
  commercialSettlementActive: false;
}

export function calculateRfqLandedCost(params: {
  lines: RfqQuoteLineInput[];
  taxRatePercent: number;
  shippingAmount: number;
  discountAmount: number;
  validUntilIso?: string;
  nowMs?: number;
}): RfqQuoteCalcResult {
  const subtotal = params.lines.reduce((sum, l) => {
    const qty = Number.isFinite(l.quantity) && l.quantity > 0 ? l.quantity : 0;
    const price = Number.isFinite(l.unitPrice) && l.unitPrice >= 0 ? l.unitPrice : 0;
    return sum + qty * price;
  }, 0);
  const safeTaxRate = Math.max(0, Math.min(100, Number.isFinite(params.taxRatePercent) ? params.taxRatePercent : 0));
  const shipping = Math.max(0, Number.isFinite(params.shippingAmount) ? params.shippingAmount : 0);
  const discount = Math.max(0, Math.min(subtotal, Number.isFinite(params.discountAmount) ? params.discountAmount : 0));
  const taxableBase = Math.max(0, subtotal - discount);
  const taxAmount = Math.round((taxableBase * safeTaxRate) / 100);
  const totalLandedCost = Math.round(taxableBase + taxAmount + shipping);
  const now = params.nowMs ?? Date.now();
  const parsedExpiry = params.validUntilIso ? Date.parse(params.validUntilIso) : NaN;
  const isExpired = Number.isFinite(parsedExpiry) && parsedExpiry < now;

  return {
    subtotal: Math.round(subtotal),
    taxAmount,
    shippingAmount: Math.round(shipping),
    discountAmount: Math.round(discount),
    totalLandedCost,
    isValid: params.lines.length > 0 && subtotal >= 0 && !isExpired,
    isExpired,
    commercialSettlementActive: false,
  };
}

export interface GrowthCrmRecordLite {
  id: string;
  recordType: 'lead' | 'opportunity' | 'follow_up_task' | 'loyalty_note' | 'partner_referral';
  stage: 'new' | 'qualified' | 'proposal' | 'won' | 'lost' | 'completed' | 'cancelled';
  estimatedValueVnd?: number | null;
}

export interface GrowthCrmKpis {
  totalRecords: number;
  openLeads: number;
  activeOpportunities: number;
  wonOpportunities: number;
  pipelineValueVnd: number;
  conversionRatePercent: number | null;
  livePayoutEnabled: false;
}

export function computeGrowthCrmKpis(records: GrowthCrmRecordLite[]): GrowthCrmKpis {
  const openLeads = records.filter((r) => r.recordType === 'lead' && (r.stage === 'new' || r.stage === 'qualified')).length;
  const activeOpportunities = records.filter(
    (r) => r.recordType === 'opportunity' && (r.stage === 'new' || r.stage === 'qualified' || r.stage === 'proposal')
  ).length;
  const wonOpportunities = records.filter((r) => r.recordType === 'opportunity' && r.stage === 'won').length;
  const closedOpportunities = records.filter(
    (r) => r.recordType === 'opportunity' && (r.stage === 'won' || r.stage === 'lost')
  ).length;
  const pipelineValueVnd = records
    .filter((r) => r.recordType === 'opportunity' && r.stage !== 'lost' && r.stage !== 'cancelled')
    .reduce((sum, r) => sum + (Number.isFinite(r.estimatedValueVnd) && (r.estimatedValueVnd ?? 0) > 0 ? Number(r.estimatedValueVnd) : 0), 0);

  return {
    totalRecords: records.length,
    openLeads,
    activeOpportunities,
    wonOpportunities,
    pipelineValueVnd: Math.round(pipelineValueVnd),
    conversionRatePercent: closedOpportunities > 0 ? Number(((wonOpportunities / closedOpportunities) * 100).toFixed(1)) : null,
    livePayoutEnabled: false,
  };
}

export interface TimConnectServiceEntry {
  appId: string;
  name: string;
  apiVersion: 'v1';
  requiredEnvKey: string;
  consentScopes: string[];
  retryPolicy: { maxAttempts: number; backoffSeconds: number[] };
  idempotencyRequired: true;
  connectionState: 'not_configured' | 'connected';
  verifiedAt: string | null;
}

export const TIM_CONNECT_SERVICE_SPECS: Array<Omit<TimConnectServiceEntry, 'connectionState' | 'verifiedAt'>> = [
  {
    appId: 'tim-tech-hub',
    name: 'TIM TECH HUB',
    apiVersion: 'v1',
    requiredEnvKey: 'TIM_TECH_HUB_API_URL',
    consentScopes: ['org.identity.read', 'membership.status.read'],
    retryPolicy: { maxAttempts: 5, backoffSeconds: [5, 15, 45, 120, 300] },
    idempotencyRequired: true,
  },
  {
    appId: 'nexo-erp',
    name: 'NEXO ERP',
    apiVersion: 'v1',
    requiredEnvKey: 'NEXO_ERP_API_URL',
    consentScopes: ['org.identity.read', 'catalog.sync.draft', 'po.reference.read'],
    retryPolicy: { maxAttempts: 5, backoffSeconds: [5, 15, 45, 120, 300] },
    idempotencyRequired: true,
  },
  {
    appId: 'nexo-one',
    name: 'NEXO One',
    apiVersion: 'v1',
    requiredEnvKey: 'NEXO_ONE_API_URL',
    consentScopes: ['org.identity.read', 'workspace.sso.link'],
    retryPolicy: { maxAttempts: 5, backoffSeconds: [5, 15, 45, 120, 300] },
    idempotencyRequired: true,
  },
  {
    appId: 'vinaoffice',
    name: 'VinaOffice',
    apiVersion: 'v1',
    requiredEnvKey: 'VINAOFFICE_API_URL',
    consentScopes: ['org.identity.read', 'docs.metadata.read'],
    retryPolicy: { maxAttempts: 5, backoffSeconds: [5, 15, 45, 120, 300] },
    idempotencyRequired: true,
  },
  {
    appId: 'socivi',
    name: 'SOCIVI',
    apiVersion: 'v1',
    requiredEnvKey: 'SOCIVI_API_URL',
    consentScopes: ['org.identity.read', 'community.events.read'],
    retryPolicy: { maxAttempts: 5, backoffSeconds: [5, 15, 45, 120, 300] },
    idempotencyRequired: true,
  },
  {
    appId: 'roar-coffee',
    name: 'ROAR Coffee',
    apiVersion: 'v1',
    requiredEnvKey: 'ROAR_COFFEE_API_URL',
    consentScopes: ['org.identity.read', 'catalog.pilot.read'],
    retryPolicy: { maxAttempts: 3, backoffSeconds: [5, 20, 60] },
    idempotencyRequired: true,
  },
  {
    appId: 'vietsource',
    name: 'VietSource',
    apiVersion: 'v1',
    requiredEnvKey: 'VIETSOURCE_API_URL',
    consentScopes: ['org.identity.read', 'sourcing.rfq.reference'],
    retryPolicy: { maxAttempts: 5, backoffSeconds: [5, 15, 45, 120, 300] },
    idempotencyRequired: true,
  },
];

export function resolveTimConnectRegistry(env: Record<string, string | undefined> = {}): TimConnectServiceEntry[] {
  return TIM_CONNECT_SERVICE_SPECS.map((spec) => {
    const rawUrl = String(env[spec.requiredEnvKey] || '').trim();
    const rawVerified = String(env[`${spec.requiredEnvKey}_VERIFIED`] || 'false').trim().toLowerCase() === 'true';
    const isConnected = rawUrl.startsWith('https://') && rawVerified;
    return {
      ...spec,
      connectionState: isConnected ? 'connected' : 'not_configured',
      verifiedAt: isConnected ? new Date().toISOString() : null,
    };
  });
}
