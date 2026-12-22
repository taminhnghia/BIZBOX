/**
 * BIZBOX 360 V10.0 — Unified Revenue & Entitlement Engine (Phase 116)
 * Consolidates 12 commercial models, prevents double billing when plans overlap,
 * and separates GMV, platform revenue, seller proceeds, taxes, refunds,
 * restricted contributions, and internal fund allocations. All billing is simulated.
 */

export type CommercialStreamId =
  | 'marketplace_commission'
  | 'seller_subscription'
  | 'buyer_subscription'
  | 'directory_subscription'
  | 'network_membership'
  | 'club_management_fee'
  | 'value_added_services'
  | 'advertising'
  | 'events_exhibitions'
  | 'sponsorship_services'
  | 'ai_api_services'
  | 'enterprise_integrations';

export interface SubscriptionPlanDef {
  id: string;
  name: string;
  stream: CommercialStreamId;
  monthlyPriceVnd: number; // simulated planning assumption
  policyVersion: string;
  features: string[];
}

export const COMMERCIAL_PLANS_V10: SubscriptionPlanDef[] = [
  { id: 'plan-dir-free', name: 'Directory Free', stream: 'directory_subscription', monthlyPriceVnd: 0, policyVersion: 'v10.0', features: ['company_profile', 'basic_search', 'qr_card'] },
  { id: 'plan-dir-pro', name: 'Company Directory Pro', stream: 'directory_subscription', monthlyPriceVnd: 390_000, policyVersion: 'v10.0', features: ['company_profile', 'basic_search', 'qr_card', 'showroom_analytics', 'seo_slug'] },
  { id: 'plan-seller-pro', name: 'Seller Pro', stream: 'seller_subscription', monthlyPriceVnd: 790_000, policyVersion: 'v10.0', features: ['company_profile', 'catalog_import', 'rfq_responses', 'showroom_analytics', 'bulk_pricing'] },
  { id: 'plan-buyer-biz', name: 'Buyer Procurement Plus', stream: 'buyer_subscription', monthlyPriceVnd: 590_000, policyVersion: 'v10.0', features: ['rfq_multi_vendor', 'approval_workflows', 'budget_policies', 'showroom_analytics'] },
  { id: 'plan-net-club', name: 'Network & Club Member', stream: 'network_membership', monthlyPriceVnd: 290_000, policyVersion: 'v10.0', features: ['qr_card', 'club_events', 'referral_tracker', 'crm_lite'] },
  { id: 'plan-ai-addon', name: 'AI & API Add-on', stream: 'ai_api_services', monthlyPriceVnd: 450_000, policyVersion: 'v10.0', features: ['ai_rfq_parser', 'api_sandbox_access'] },
];

export interface ResolvedEntitlements {
  activePlanIds: string[];
  uniqueFeatures: string[];
  overlappingFeaturesPrevented: string[];
  grossMonthlyVnd: number;
  overlapCreditVnd: number;
  netMonthlyVnd: number;
  simulatedOnly: true;
}

/**
 * Deduplicates overlapping features across multiple selected plans so organizations
 * are never double-billed for shared capabilities (e.g., `showroom_analytics` or `qr_card`).
 */
export function resolveEffectiveEntitlements(planIds: string[]): ResolvedEntitlements {
  const uniqueIds = Array.from(new Set(planIds));
  const selected = COMMERCIAL_PLANS_V10.filter((p) => uniqueIds.includes(p.id));
  const seen = new Map<string, number>();
  let grossMonthlyVnd = 0;

  for (const plan of selected) {
    grossMonthlyVnd += plan.monthlyPriceVnd;
    for (const f of plan.features) {
      seen.set(f, (seen.get(f) || 0) + 1);
    }
  }

  const uniqueFeatures = Array.from(seen.keys()).sort();
  const overlappingFeaturesPrevented = Array.from(seen.entries())
    .filter(([, count]) => count > 1)
    .map(([f]) => f);

  // Transparent flat overlap credit estimate (50,000 VND per duplicated paid feature, capped at 30% of gross)
  const rawCredit = overlappingFeaturesPrevented.length * 50_000;
  const overlapCreditVnd = Math.min(rawCredit, Math.round(grossMonthlyVnd * 0.3));

  return {
    activePlanIds: selected.map((p) => p.id),
    uniqueFeatures,
    overlappingFeaturesPrevented,
    grossMonthlyVnd,
    overlapCreditVnd,
    netMonthlyVnd: Math.max(0, grossMonthlyVnd - overlapCreditVnd),
    simulatedOnly: true,
  };
}

export function separateFinancialBuckets(input: {
  gmvVnd: number;
  platformRevenueVnd: number;
  sellerProceedsVnd: number;
  taxesVnd: number;
  refundsVnd: number;
  restrictedContributionsVnd: number;
  internalFundAllocationVnd: number;
}): {
  operatingNetVnd: number;
  nonRevenuePassThroughVnd: number;
  restrictedTotalVnd: number;
  balanced: boolean;
} {
  const vals = Object.values(input);
  const allValid = vals.every((v) => typeof v === 'number' && Number.isFinite(v) && v >= 0);
  if (!allValid) throw new Error('All financial bucket amounts must be finite non-negative numbers.');
  const operatingNetVnd = Math.max(0, input.platformRevenueVnd - input.refundsVnd - input.internalFundAllocationVnd);
  const nonRevenuePassThroughVnd = input.sellerProceedsVnd + input.taxesVnd;
  const restrictedTotalVnd = input.restrictedContributionsVnd + input.internalFundAllocationVnd;
  return {
    operatingNetVnd,
    nonRevenuePassThroughVnd,
    restrictedTotalVnd,
    balanced: input.gmvVnd >= nonRevenuePassThroughVnd,
  };
}
