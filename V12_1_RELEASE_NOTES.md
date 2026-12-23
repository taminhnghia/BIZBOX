# BIZBOX 360 V12.1 — Release Notes (Phases 196–210)

Release version: **`12.1.0`** (`12.1.0-demo` in default `DEMO_MODE`)  
Scope boundary: **Phases 196–210 only** (continues from verified `12.0.0`; Phases 211–230 and V13 are **not** included).

## Highlights

### Phase 196–200 — Unified B2B Commerce Engine (`/commerce`)
- Added end-to-end 12-stage procurement and sales workflow: `requirement` → `rfq` → `supplier_matching` → `quotation` → `comparison` → `negotiation` → `approval` → `purchase_order` → `delivery` → `acceptance` → `settlement` → `review`.
- Added 8 explicit supplier classifications in `vi`/`en`/`zh`/`ja` (`original_manufacturer`, `brand_owner`, `authorized_distributor`, `wholesale_supplier`, `trading_company`, `importer_exporter`, `service_provider`, `independent_business`).
- Added public and private/sealed multi-supplier RFQs with tenant isolation (`listRfqsForOrg`), quotation version management (`submitQuotationVersion` marking prior versions `superseded`), Landed Cost comparison (`calculateLandedCost`, `compareQuotationsByLandedCost`), MOQ & channel pricing (`wholesale`, `distributor`, `manufacturer`), sample/trial flags, recurring schedules, contracts, Maker-Checker PO approval, settlement evidence gate, returns/complaints/disputes tab, and activity history.
- Added `GET /api/v1/commerce/overview` (Vercel handler + Express mirror), failing closed with `503` outside `DEMO_MODE`.

### Phase 201–205 — Business Data Universe 2.0 & Acquisition Console (`/data-acquisition`)
- Extended `MD01–MD40` without duplicating taxonomies via `src/lib/dataUniverseV2Engine.ts`.
- Mapped all 27 requested priority industry classifications onto `IND01–IND40`.
- Enforced real-world provenance (`id`, `sourceRef`, `verificationStatus`, `dataOwner`, `lastVerifiedDate`, `qualityStatus`, `publicationPermission`, `imageRights` when `hasImage`), Maker-Checker for `VERIFIED`, CSV formula neutralization, and queue duplicate detection.
- Separated `DEMO`, `PUBLIC_REFERENCE`, `PENDING_VERIFICATION`, and `VERIFIED` transparently. Preserved `ROAR Coffee Roastery` as `PENDING_VERIFICATION` / `mallVerified: false`.
- Added `GET /api/v1/data/acquisition` (Vercel handler + Express mirror).

### Phase 206–210 — Business Network Growth Engine (`/network-growth`)
- Added 8 networking group dimensions in `vi`/`en`/`zh`/`ja` (`industry`, `geography`, `capability`, `supply_chain`, `customer_segment`, `opportunity`, `association`, `local_chapter`).
- Added 9-stage non-MLM referral lifecycle (`created` → `consent_obtained` → `accepted` → `meeting_scheduled` → `opportunity_created` → `negotiation` → `outcome_won` | `outcome_lost` → `verified_contribution`) with strict consent gate, duplicate prevention, and zero automatic rewards.
- Added explainable partner matching (`recommendNetworkPartners`) reusing `SEED_TRUST_RECORDS` without fabricating trust scores (`score: null` when insufficient evidence).
- Added 8 networking dashboards (`recommended`, `my_network`, `spheres`, `power_teams`, `referrals`, `meetings`, `opportunities`, `contributions`) including non-securities disclaimers on `investment_interest` opportunities.
- Added `GET /api/v1/network/recommendations` (Vercel handler + Express mirror).

### UX & Navigation Simplification
- Preserved BIZBOX palette (`#155EEF`, `#FF7500`, `#101828`, `#F5F7FA`, `#FFFFFF`, `Be Vietnam Pro`, zero gradients).
- Upgraded `HomeView.tsx` spotlight to surface the 6 primary business actions (Find products, Find suppliers, Submit a business requirement, Find business partners, Explore business opportunities, Manage my business).
- Added `/commerce`, `/data-acquisition`, and `/network-growth` to `NavigationShell.tsx`, `src/lib/router.ts`, `src/lib/i18n.ts` (`vi`/`en`/`zh`/`ja`), and lazy-loaded routes in `src/App.tsx`.

## Safety & Non-Activation
- All 13 commercial feature flags remain `false`.
- Zero real payments, settlements, donations, disbursements, or fabricated real-world records were introduced.
- Zero silent fallback to demo data outside `DEMO_MODE`.
