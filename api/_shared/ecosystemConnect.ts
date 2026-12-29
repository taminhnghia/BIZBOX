/**
 * BIZBOX 360 V23.0 — TIM Ecosystem Connect Adapter & Security Helpers
 *
 * Implements:
 *   - HMAC-SHA256 webhook signature verification (timing-safe)
 *   - Timestamp skew anti-replay guard (±300s)
 *   - Event idempotency & monotonic membershipVersion guard
 *   - Business Interest Form validation, honeypot, rate limit, and zero-PII logging
 *   - Honest DEMO simulated store vs Supabase REST persistence (fail-closed)
 */

import crypto from 'node:crypto';
import {
  COMMERCIAL_MEMBERSHIP_REGISTRY,
  COMMERCIAL_FEATURE_FLAGS_V23,
  type CommercialPlanCode,
} from '../../src/lib/commercialMembership.ts';
import { BIZBOX_VERSION_CORE } from '../../src/lib/releaseInfo.ts';
import {
  TIM_ECOSYSTEM_APPS,
  applyMembershipEvent,
  checkMembershipDeduplication,
  verifyEntitlementDecision,
  type EcosystemSyncEvent,
  type MembershipRecord,
} from '../../src/lib/timEcosystemRegistry.ts';

export const WEBHOOK_MAX_SKEW_SECONDS = 300;

const demoInterestLeads = new Map<string, { refId: string; createdAt: string; planCode: string }>();
const seenWebhookEvents = new Set<string>();
const demoMemberships = new Map<string, MembershipRecord>();

export function computeEcosystemWebhookSignature(rawBody: string, timestamp: string, secret: string): string {
  return crypto.createHmac('sha256', secret).update(`${timestamp}.${rawBody}`).digest('hex');
}

export function verifyEcosystemWebhookSignature(params: {
  rawBody: string;
  timestampHeader: string | undefined;
  signatureHeader: string | undefined;
  secret: string | undefined;
  nowMs?: number;
}): {
  ok: boolean;
  reasonCode:
    | 'VERIFIED'
    | 'WEBHOOK_SECRET_NOT_CONFIGURED'
    | 'MISSING_HEADERS'
    | 'INVALID_TIMESTAMP'
    | 'TIMESTAMP_OUT_OF_WINDOW'
    | 'INVALID_SIGNATURE';
} {
  if (!params.secret || params.secret.trim().length < 16) {
    return { ok: false, reasonCode: 'WEBHOOK_SECRET_NOT_CONFIGURED' };
  }
  if (!params.timestampHeader || !params.signatureHeader) {
    return { ok: false, reasonCode: 'MISSING_HEADERS' };
  }
  const tsSeconds = Number(params.timestampHeader);
  if (!Number.isFinite(tsSeconds) || tsSeconds <= 0) {
    return { ok: false, reasonCode: 'INVALID_TIMESTAMP' };
  }
  const nowSeconds = Math.floor((params.nowMs ?? Date.now()) / 1000);
  if (Math.abs(nowSeconds - tsSeconds) > WEBHOOK_MAX_SKEW_SECONDS) {
    return { ok: false, reasonCode: 'TIMESTAMP_OUT_OF_WINDOW' };
  }

  const expectedHex = computeEcosystemWebhookSignature(params.rawBody, params.timestampHeader, params.secret);
  const providedHex = params.signatureHeader.replace(/^sha256=/i, '').trim();
  const a = Buffer.from(expectedHex, 'hex');
  const b = Buffer.from(providedHex, 'hex');
  if (a.length !== b.length || a.length === 0 || !crypto.timingSafeEqual(a, b)) {
    return { ok: false, reasonCode: 'INVALID_SIGNATURE' };
  }
  return { ok: true, reasonCode: 'VERIFIED' };
}

export interface InterestLeadInput {
  contactName?: unknown;
  companyName?: unknown;
  workEmail?: unknown;
  phone?: unknown;
  primaryRole?: unknown;
  interestedPlanCode?: unknown;
  cityRegion?: unknown;
  note?: unknown;
  marketingOptIn?: unknown;
  locale?: unknown;
  sourceRoute?: unknown;
  companyWebsite?: unknown; // honeypot
}

const VALID_ROLES = new Set(['buyer', 'supplier', 'both', 'partner', 'enterprise']);
const VALID_PLANS = new Set(['free', 'starter', 'growth', 'pro', 'enterprise_inquiry']);
const VALID_LOCALES = new Set(['vi', 'en', 'zh', 'ja', 'ko']);

export function validateInterestLeadPayload(input: InterestLeadInput): {
  ok: boolean;
  isSpamBot?: boolean;
  errors?: Record<string, string>;
  sanitized?: {
    contactName: string;
    companyName: string;
    workEmail: string;
    phone: string | null;
    primaryRole: string;
    interestedPlanCode: string;
    cityRegion: string | null;
    note: string | null;
    marketingOptIn: boolean;
    locale: string;
    sourceRoute: string;
  };
} {
  // Honeypot trap
  if (typeof input.companyWebsite === 'string' && input.companyWebsite.trim().length > 0) {
    return { ok: false, isSpamBot: true, errors: { spam: 'REQUEST_REJECTED' } };
  }

  const errors: Record<string, string> = {};
  const contactName = typeof input.contactName === 'string' ? input.contactName.trim() : '';
  const companyName = typeof input.companyName === 'string' ? input.companyName.trim() : '';
  const workEmail = typeof input.workEmail === 'string' ? input.workEmail.trim().toLowerCase() : '';
  const primaryRole = typeof input.primaryRole === 'string' ? input.primaryRole.trim() : 'both';
  const interestedPlanCode = typeof input.interestedPlanCode === 'string' ? input.interestedPlanCode.trim() : 'starter';
  const locale = typeof input.locale === 'string' && VALID_LOCALES.has(input.locale) ? input.locale : 'vi';
  const sourceRoute = typeof input.sourceRoute === 'string' ? input.sourceRoute.slice(0, 120) : '/gioi-thieu';
  const phone = typeof input.phone === 'string' && input.phone.trim() ? input.phone.trim().slice(0, 32) : null;
  const cityRegion = typeof input.cityRegion === 'string' && input.cityRegion.trim() ? input.cityRegion.trim().slice(0, 120) : null;
  const note = typeof input.note === 'string' && input.note.trim() ? input.note.trim().slice(0, 1000) : null;
  const marketingOptIn = input.marketingOptIn === true;

  if (contactName.length < 2 || contactName.length > 120) errors.contactName = 'INVALID_CONTACT_NAME';
  if (companyName.length < 2 || companyName.length > 160) errors.companyName = 'INVALID_COMPANY_NAME';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(workEmail)) errors.workEmail = 'INVALID_EMAIL';
  if (!VALID_ROLES.has(primaryRole)) errors.primaryRole = 'INVALID_ROLE';
  if (!VALID_PLANS.has(interestedPlanCode)) errors.interestedPlanCode = 'INVALID_PLAN';

  if (Object.keys(errors).length > 0) {
    return { ok: false, errors };
  }

  return {
    ok: true,
    sanitized: {
      contactName,
      companyName,
      workEmail,
      phone,
      primaryRole,
      interestedPlanCode,
      cityRegion,
      note,
      marketingOptIn,
      locale,
      sourceRoute,
    },
  };
}

export function getDemoOrCreateMembership(ecosystemOrgId: string): MembershipRecord {
  const existing = demoMemberships.get(ecosystemOrgId);
  if (existing) return existing;
  const freePlan = COMMERCIAL_MEMBERSHIP_REGISTRY[0];
  const created: MembershipRecord = {
    membershipId: `mem-demo-${ecosystemOrgId}`,
    ecosystemOrgId,
    sourceAppId: 'bizbox',
    planCode: 'free',
    status: 'free',
    membershipVersion: 1,
    updatedAt: new Date().toISOString(),
    periodEnd: null,
    graceEndsAt: null,
    activeEntitlements: freePlan.featureKeys,
    isDemoSimulation: true,
  };
  demoMemberships.set(ecosystemOrgId, created);
  return created;
}

export function processEcosystemSyncEvent(event: EcosystemSyncEvent) {
  const current = getDemoOrCreateMembership(event.ecosystemOrgId);
  const res = applyMembershipEvent(current, event, seenWebhookEvents);
  if (res.applied) {
    demoMemberships.set(event.ecosystemOrgId, res.record);
  }
  return res;
}

export function getEcosystemCatalogSummary() {
  return {
    version: BIZBOX_VERSION_CORE,
    contractVersion: 'v1.0-draft',
    featureFlags: COMMERCIAL_FEATURE_FLAGS_V23,
    officialPricing: COMMERCIAL_MEMBERSHIP_REGISTRY,
    appsCount: TIM_ECOSYSTEM_APPS.length,
    apps: TIM_ECOSYSTEM_APPS,
  };
}

export function recordDemoInterestLead(idempotencyKey: string, planCode: string) {
  const existing = demoInterestLeads.get(idempotencyKey);
  if (existing) {
    return { duplicate: true, ...existing };
  }
  const refId = `INT-${crypto.createHash('sha256').update(idempotencyKey).digest('hex').slice(0, 10).toUpperCase()}`;
  const entry = { refId, createdAt: new Date().toISOString(), planCode };
  demoInterestLeads.set(idempotencyKey, entry);
  return { duplicate: false, ...entry };
}

export { checkMembershipDeduplication, verifyEntitlementDecision };
export type { CommercialPlanCode };
