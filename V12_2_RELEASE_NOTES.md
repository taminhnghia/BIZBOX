# BIZBOX 360 V12.2 Release Notes — Ecosystem Completion (Phases 211–230)

**Version:** `12.2.0` (`12.2.0-demo` in default `DEMO_MODE`)  
**Baseline:** `12.1.0`  
**Scope:** Phases **211–230 only** (V13 has **not** been started)  
**Brand positioning:** BIZBOX — Grow Business. Build Trust. Give Back.

## Summary of Changes

1. **Phase 211–215 — Office & Space Engine (`/office-space`, `src/lib/officeSpaceEngine.ts`, `src/modules/OfficeSpaceEngineView.tsx`)**
   - Unified catalog covering **14** commercial property, office, industrial, and equipment rental categories with 14 synthetic `DEMO` listings.
   - Complete **12-stage** rental workflow (`search` → `review`) with strict transition guards.
   - Pricing estimator supporting hourly, daily, monthly, and yearly units plus configurable deposit, service, internet, utility, and parking charges.
   - Overlap/double-booking prevention (`DOUBLE_BOOKING_CONFLICT`) paired with PostgreSQL `btree_gist` `EXCLUDE USING gist` constraint in the additive migration.
   - Landlord, Operator, Tenant, and Broker dashboards with broker attribution, commission estimation, Maker-Checker approval, and dispute marking.
   - Sandbox contract references for **NESTRA**, **NESTRA Pro**, **NTrip**, and **NTrip Pro** (`verifiedConnected: false`). Payments and payouts remain disabled in `DEMO_MODE`.

2. **Phase 216–218 — Business Trust 2.0 (`/trust-v2`, `src/lib/trustV2Engine.ts`, `src/modules/TrustV2View.tsx`)**
   - Extends Trust Center with **10** evidence-based dimensions separated into commercial reliability and community contribution groups.
   - Separate profiles for businesses vs consenting representatives with `evidenceCoveragePct`, `confidenceLevel`, `calculationVersion`, and `lastUpdated`.
   - Missing evidence strictly evaluates to `score: null` (`insufficient_evidence`). `ROAR Coffee Roastery` remains strictly `PENDING_VERIFICATION` / `insufficient_evidence`.
   - Verified review submission with transaction reference check, duplicate review prevention, mandatory conflict-of-interest disclosure notes, and Maker-Checker appeal moderation. Scores are never purchasable (`paidBoostApplied: false`).

3. **Phase 219–220 — Community & Social Impact Engine V2 (`/community-events`, `src/lib/communityEventsV2Engine.ts`, `src/modules/CommunityImpactV2View.tsx`)**
   - Covers **15** business and community program types with 12 synthetic `DEMO` events, an **8-stage** lifecycle (`proposal` → `feedback`), and **5** roles (`organizer`, `sponsor`, `participant`, `volunteer`, `partner`).
   - Capacity enforcement with automatic waitlisting, QR check-in token verification (secret tag stripped from `/api/v1/events/overview`), and sponsor package metadata.
   - Blood donation strictly forbids medical records and financial incentives. Outdoor running/marathon events explicitly distinguish `demo_route_not_official` vs `official_approved_route`. No automatic cash rewards.

4. **Phase 221–222 — Revenue Engine 2.0 (`/revenue-fund`, `src/lib/revenueFundV2Engine.ts`, `src/modules/RevenueFundV2View.tsx`)**
   - Simulates **10** configurable revenue streams across gross revenue, refunds, net revenue, direct cost, operating cost, gross margin, contribution margin, and estimated profit.
   - Prevents duplicate revenue recognition (`recognitionKey`) and rejects negative amounts. Strictly labeled simulations (`simulatedOnly: true`).

5. **Phase 223 — Fund Governance & Simulated Ledgers (`/revenue-fund`)**
   - Separates **4** simulated accounting ledgers (`operating_reserve`, `recognition_rewards`, `community_development`, `social_impact_csr`).
   - Editable allocation scenario defaulting to illustrative `50 / 20 / 5 / 3 / 2 / 20` summing strictly to **100%**, with exact VND reconciliation.
   - Maker-Checker approval with mandatory `evidenceRef`. Zero real money collection, pooling, donations, MLM, or automatic payouts (`realPayoutEnabled: false`).

6. **Phase 224–225 — NEXO Ecosystem Interlink Extensions & Webhook Security**
   - Preserves canonical 9-connector registry (`ECOSYSTEM_CONNECTORS.length === 9`) for backward compatibility and adds optional `nestra-pro` and `ntrip-pro` draft contracts (`ALL_ECOSYSTEM_CONNECTOR_CONTRACTS.length === 11`).
   - Both Pro extensions run in `disabled` adapter mode and fail closed during dry-run simulation until configured.
   - Added `api/_shared/webhookSecurity.ts` implementing HMAC-SHA256 verification using `crypto.timingSafeEqual` and `±300s` timestamp skew guard.

7. **Phase 226–228 — Production Foundation Hardening & Migration**
   - Preserves zero-credential Vercel `DEMO_MODE`, `CONNECTED_STAGING`, and `PRODUCTION_MODE` with all **13** commercial feature flags `false`.
   - Added additive SQL migration `supabase/migrations/20261225_bizbox_v12_2_ecosystem.sql` (PostgreSQL `btree_gist` double-booking exclusion, duplicate-review uniqueness, blood-donation/simulation/payout `CHECK` constraints, Maker-Checker `CHECK`, webhook idempotency table, RLS keyed on `app.org_id`).
   - Added `getV122DomainRepository()` in `api/_shared/durableStores.ts` using parameterized SQL and failing closed outside `DEMO_MODE` (`DATABASE_UNAVAILABLE`).

8. **Unified Experience, Expanded DEMO Showcase & Pure Localization**
   - Updated `HomeView.tsx` with 8 Ecosystem Pillars, 6 Primary Actions, tabbed showcase of **24** routed `DEMO` products and **18** routed `DEMO` services (`src/data/demoMarketplaceExpansion.ts`), and Unified Business Activity Timeline.
   - Added pure-language dictionary `src/lib/v122I18n.ts` covering `vi`, `en`, `zh`, and `ja` across all V12.2 views, enum statuses, stage labels, and showcase tabs with zero cross-language leakage in V12.2 UI components.
   - New read-only API endpoints: `GET /api/v1/office/overview`, `GET /api/v1/trust/overview`, `GET /api/v1/events/overview`, `GET /api/v1/finance/simulation` (all fail closed with `503` outside `DEMO_MODE`).
