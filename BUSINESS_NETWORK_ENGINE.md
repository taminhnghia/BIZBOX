# BIZBOX 360 V12.1 — Business Network Growth Engine

Source modules:
- Engine: `src/lib/networkGrowthEngine.ts`
- UI Hub: `src/modules/NetworkGrowthView.tsx` (route `/network-growth`)
- API Endpoint: `GET /api/v1/network/recommendations` (`api/v1/network/recommendations.ts` + `server.ts`)

## 8 Networking Group Dimensions (`vi`/`en`/`zh`/`ja`)
1. `industry` — Industry
2. `geography` — Geography
3. `capability` — Capability
4. `supply_chain` — Supply Chain
5. `customer_segment` — Customer Segment
6. `opportunity` — Opportunity
7. `association` — Association
8. `local_chapter` — Local Chapter

## Non-MLM Referral Lifecycle (9 Stages)
`created` → `consent_obtained` → `accepted` → `meeting_scheduled` → `opportunity_created` → `negotiation` → `outcome_won` | `outcome_lost` → `verified_contribution`.

Safeguards enforced in `transitionReferralStage()`:
- `isMlmAllowed` is permanently typed `false`.
- `autoRewardEnabled` is permanently typed `false`.
- Accepting a referral requires `consentObtained === true`.
- Scheduling a meeting requires a non-empty `meetingDate`.
- Marking `verified_contribution` requires a non-empty `evidenceRef`.
- `detectDuplicateNetworkReferral()` blocks duplicate active referrals for the same `(toCompanyId, normalized prospectLabel)`.

## Explainable Partner Matching & Trust Integration
- `recommendNetworkPartners()` scores candidates across 7 explicit factors (`industry_compatibility`, `product_service_need`, `geography_compatibility`, `supplier_capability`, `verified_evidence`, `business_preference`, `existing_relationship_consent`) and returns human-readable reasons for every factor.
- Trust scores reuse `SEED_TRUST_RECORDS` verbatim; entities lacking verified evidence report `trustScore: null` (`insufficient_evidence`) and are never fabricated.
- `investment_interest` opportunities carry an explicit disclaimer that they represent introductory interest only — not securities offerings or financial advice.

## 8 Networking Dashboards
1. Recommended Connections (`recommended`)
2. My Network (`my_network`)
3. My Contact Spheres (`spheres`)
4. My Power Teams (`power_teams`)
5. My Referrals (`referrals`)
6. My Meetings (`meetings`)
7. My Opportunities (`opportunities`)
8. My Contributions (`contributions`)
