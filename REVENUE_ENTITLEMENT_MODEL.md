# BIZBOX 360 V10.0 — Revenue & Entitlement Model

Implemented in `src/lib/revenueEntitlements.ts` and exposed at `/entitlements`.

## 12 Commercial Streams
`marketplace_commission`, `seller_subscription`, `buyer_subscription`, `directory_subscription`, `network_membership`, `club_management_fee`, `value_added_services`, `advertising`, `events_exhibitions`, `sponsorship_services`, `ai_api_services`, `enterprise_integrations`.

## Anti-Double-Billing Deduplication
`resolveEffectiveEntitlements(planIds)` merges features across concurrent plans (e.g., `plan-dir-pro` + `plan-seller-pro`), surfaces overlapping capabilities (`company_profile`, `showroom_analytics`), and calculates a transparent simulated overlap credit (`50,000 VND` per duplicated feature, capped at `30%` of gross).

## Financial Bucket Separation
`separateFinancialBuckets(...)` strictly validates finite non-negative numbers and separates:
- **Operating Net**: `platformRevenueVnd - refundsVnd - internalFundAllocationVnd`
- **Non-Revenue Pass-Through**: `sellerProceedsVnd + taxesVnd`
- **Restricted Total**: `restrictedContributionsVnd + internalFundAllocationVnd`

All pricing and entitlement calculations are labeled `simulatedOnly: true` in `DEMO_MODE`.
