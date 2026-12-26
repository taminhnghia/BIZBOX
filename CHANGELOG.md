# Changelog

## V19.0.0-RC.2 (BIZBOX 360 — Final Release Verification & Real Transfer Optimization)
- **Live Baseline Verified:** Confirmed `https://bizbox-nine.vercel.app` is live on **`19.0.0-RC.1-demo`** (`152/152` smoke PASS, `GET /api/v1/version` HTTP 200 JSON).
- **Real Initial JS Transfer Cut (`-481.59 kB` / `-136.38 kB` gzip):** Removed unintended `modulepreload` of lazy `vendor-charts` (`recharts`) from `dist/index.html` via `build.modulePreload.resolveDependencies` in `vite.config.ts`. Actual initial JS transfer dropped from **`1,576.25 kB` (`458.26 kB` gz)** → **`1,094.66 kB` (`321.88 kB` gz)** (`CHARTS_PRELOADED: false`); `index` chunk **`348.48 kB` (`89.64 kB` gz)**.
- **Playwright E2E & CI Hardening:** Upgraded `scripts/e2e-check.mjs` to `22` critical routes, strict browser launcher validation, console/page/network failure capture, Playwright traces (`trace-*.zip`), failure screenshots, and `e2e-report-*.json`. Hardened `.github/workflows/e2e-playwright.yml` with explicit `CI: 'true'`, `trap ... EXIT` server cleanup, and manual `target_url` dispatch input.
- **SQL Migration Static Audit:** Verified all 6 migrations contain **76 RLS/policy lines** and **0 destructive `DROP DATABASE`/`TRUNCATE` lines**.
- **Version Sync & Verification:** Synced 25 runtime/UI/API/script files (`84` replacements), `package.json`, `package-lock.json`, and `README.md` to `19.0.0-RC.2` (`0` stale `RC.1` refs). Clean `npm ci` (`246` pkgs), `tsc` (`0` errors), `vite build` (`1.44s`), `npm audit` (`0` vulns), `i18n:parity`/`i18n:leakage` (`0` violations), `npm test` (`98/98`), `test:tools` (`70/70`), `test:v18` (`12/12` mock/unit/contract), `smoke` (`152/152`). Real browser E2E remains `BLOCKED` locally (`CHROMIUM_ABSENT`).

## V19.0.0-RC.1 (BIZBOX 360 — Release Candidate, Performance Split & Integration States)
- **Live Baseline Verified:** Confirmed `https://bizbox-nine.vercel.app` is live on **`18.2.0-demo`** (`152/152` smoke PASS, `GET /api/v1/version` HTTP 200 JSON, API `404 JSON`, HSTS + security headers confirmed).
- **Bundle Optimization (`-47.7%` Entry JS):** Extracted `i18n-core` (`127.52 kB`), `data-core-seed` (`108.14 kB`), and `data-ecosystem-seed` (`87.30 kB`) in `vite.config.ts`. Main entry `index-*.js` dropped from **`666.17 kB` (`191.63 kB` gzip)** → **`348.64 kB` (`89.64 kB` gzip)** with **zero chunk-size warnings** and zero removed features (`vite build` `1.50s`).
- **Integration States, CI & Security:** Added explicit `v19Status` (`NOT_CONFIGURED`, `CONFIGURED_UNVERIFIED`, `CONNECTED`, `DEGRADED`, `FAILED`, `DISABLED`) alongside backward-compatible `canonicalStatus` in `api/_shared/integrationRegistry.ts`; audited `Permissions-Policy` (`0` camera API calls found, least-privilege `camera=()` retained); added `npm run build` gate to `.github/workflows/e2e-playwright.yml`.
- **Full Sync & Verification:** Synced 25 code/config/script files (`84` replacements), `package.json`, `package-lock.json`, and `README.md` to `19.0.0-RC.1`. Clean `npm ci` (`246` pkgs), `tsc --noEmit` (`0` errors), `32/32` API handlers (`esbuild`, max `392 KB`), `npm audit` (`0` vulns), `i18n:parity` & `i18n:leakage` (`0` violations), `npm test` (`98/98`), `test:tools` (`70/70`), `test:v18` (`12/12` mock/unit/contract), `smoke` (`152/152`). Browser E2E remains `BLOCKED` locally (`CHROMIUM_ABSENT`).
- **Documentation Suite:** Added `BIZBOX_V19_RC_RELEASE_REPORT.md`, `BIZBOX_ONE_TIME_SETUP_FINAL.md`, `BIZBOX_MODULE_INVENTORY.md`, `BIZBOX_PERFORMANCE_REPORT.md`, `BIZBOX_ADMIN_GUIDE.md`; updated `BIZBOX_INTEGRATION_MATRIX.md`, `BIZBOX_E2E_TEST_REPORT.md`, `BIZBOX_SECURITY_AUDIT.md`, `BIZBOX_PRODUCTION_CHECKLIST.md`, `BIZBOX_BUSINESS_PILOT_PLAN.md`, `BIZBOX_ROLLBACK_PLAN.md`.

## V18.2.0 (BIZBOX 360 — Connected Staging, Business Operations & Commercial Readiness)
- **Live Vercel Baseline Verified:** Confirmed `https://bizbox-nine.vercel.app` is live on **`18.1.0-demo`** (`151/151` smoke tests PASS, API `404 JSON`, HSTS + `nosniff` + `Referrer-Policy` + `Permissions-Policy` verified).
- **Version Endpoint (`GET /api/v1/version`):** Added `api/v1/version.ts`, `getVersionPayload()` in `api/_shared/platformInfo.ts`, and Express parity in `server.ts` with `Cache-Control: no-store` returning strictly non-sensitive release metadata (`version`, `releaseStage`, `mode`, `nodeEngine: "22.x"`, `apiEndpointsCount: 32`, `migrationsCount: 6`, `secretsExposed: false`).
- **Integration & Foundation Hardening:** Added `envScope` (`server_only` | `mixed` | `client_public`), `enabled`, and `lastFailure` to Integration Control cards (`api/_shared/integrationRegistry.ts`). Expanded `npm run test:v18` from `9` → **`12/12`** assertions (version payload privacy/modes, `ROAR Coffee` unverified pilot guard, `SUPPLIER_CLASSIFICATIONS` separation, `envScope` tagging).
- **Full Sync & Verification:** Synced 25 code/config/script files (`76` replacements), `package.json`, `package-lock.json`, and `README.md` to `18.2.0`. Isolated clean `npm ci` (`246` pkgs), `tsc --noEmit` (`0` errors), `vite build` (`2.07s`), `32/32` API handlers (`esbuild`, max `392 KB`), `npm audit` (`0` vulns), `i18n:parity` & `i18n:leakage` (`0` violations), `npm test` (`98/98`), `test:tools` (`70/70`), `test:v18` (`12/12`), `smoke` (`152/152`). Browser E2E remains `BLOCKED` locally (`CHROMIUM_ABSENT`).
- **Documentation Suite Added:** `BIZBOX_V18_2_RELEASE_REPORT.md`, `BIZBOX_ONE_TIME_SETUP_V18_2.md`, `BIZBOX_INTEGRATION_MATRIX.md`, `BIZBOX_PRODUCTION_CHECKLIST.md`, `BIZBOX_BUSINESS_PILOT_PLAN.md`, `BIZBOX_SECURITY_AUDIT.md`, `BIZBOX_E2E_TEST_REPORT.md`, `BIZBOX_ENVIRONMENT_MATRIX.md`, `BIZBOX_ROLLBACK_PLAN.md`.

## V18.1.0 (BIZBOX 360 — Release Stabilization, Security & Vercel Recovery)
- **Toolchain & Vercel Recovery:** Added `"engines": { "node": "22.x" }` in `package.json` and `.nvmrc` (`22`), removed legacy `bun.lock` (`38 KB`), synced `package-lock.json` via npm, replaced `__dirname` with `fileURLToPath(import.meta.url)` in `vite.config.ts` (eliminates Vite 8 config warning), and added explicit `"framework": "vite"` and `"outputDirectory": "dist"` to `vercel.json`.
- **Full Version Sync:** Updated 25 runtime/API/UI/script files (`79` replacements), `package.json`, `package-lock.json`, and `README.md` to `18.1.0` (`18.1.0-demo` in `DEMO_MODE`); confirmed `0` stale `18.0.0` / `V18.0` references in code.
- **Verification & Security:** Isolated clean `npm ci` (`246` packages) + `tsc --noEmit` (`0` errors) + `vite build` (`1.62s`) + `31/31` API handlers bundled (`esbuild`, max `392 KB`) + `npm audit` (`0` vulnerabilities) + `0` client secret leaks + `i18n:parity` PASS + `i18n:leakage` `0` violations + `npm test` (`98/98`) + `test:tools` (`70/70`) + `test:v18` (`9/9` mock/unit/contract) + `smoke` (`151/151`). Browser E2E remains `BLOCKED` locally (`CHROMIUM_ABSENT`) — configured for GitHub Actions.
- **Reports Added:** `V18_1_RELEASE_REPORT.md`, `V18_1_TEST_REPORT.md`, `V18_1_VERCEL_REPORT.md`, and refreshed `PRODUCTION_READINESS_CHECKLIST.md`.

## V18.0.0 (BIZBOX 360 — Production Foundation & Service Readiness)
- Hardened Supabase Auth (`verifySupabaseAccessToken`, `refreshSupabaseSession`, `revokeSupabaseSession`), PayOS v2 (`generateUniquePayosOrderCode`, `reconcilePayosWebhookAmount`, `assertOrderOwnershipForPayment`, durable webhook ledger contract), and Integration Control canonical statuses (`NOT_CONFIGURED`, `CONFIGURED`, `CONNECTED`, `CONNECTION_FAILED`, `DISABLED`).
- Added `scripts/verify-v18-foundation.ts` (`npm run test:v18`, `9/9` mock/unit/contract assertions), `BIZBOX_ONE_TIME_SETUP_V18.md`, and `V18_0_RELEASE_REPORT.md`.

## V12.2.0 (BIZBOX 360 — Ecosystem Completion, Phases 211–230)
- Bumped package version to `bizbox-platform@12.2.0` and API version to `12.2.0-demo` (all 13 commercial feature flags remain `false`).
- Added Office & Space Engine (`/office-space`, `src/lib/officeSpaceEngine.ts`, `OfficeSpaceEngineView.tsx`, `GET /api/v1/office/overview`): 14 categories, 12-stage rental workflow, hourly/daily/monthly/yearly pricing, double-booking overlap rejection (`DOUBLE_BOOKING_CONFLICT`), 4 role dashboards, broker Maker-Checker/dispute, NESTRA/NESTRA Pro/NTrip/NTrip Pro sandbox refs.
- Added Business Trust 2.0 (`/trust-v2`, `src/lib/trustV2Engine.ts`, `TrustV2View.tsx`, `GET /api/v1/trust/overview`): 10 evidence-based dimensions, business vs consenting representative separation, `ROAR Coffee Roastery` preserved as `null`/`insufficient`, duplicate/COI review guards, and appeal Maker-Checker moderation.
- Added Community & Social Impact V2 (`/community-events`, `src/lib/communityEventsV2Engine.ts`, `CommunityImpactV2View.tsx`, `GET /api/v1/events/overview`): 15 types, 8 stages, 5 roles, capacity waitlist, QR check-in (secret tag stripped from API response), blood donation medical/incentive guard, and outdoor route classification.
- Added Revenue Engine 2.0 & Fund Governance (`/revenue-fund`, `src/lib/revenueFundV2Engine.ts`, `RevenueFundV2View.tsx`, `GET /api/v1/finance/simulation`): 10 simulated streams, duplicate `recognitionKey` guard, exact margin/profit math, 4 separate simulated ledgers, 100% allocation (`50/20/5/3/2/20` default), Maker-Checker + `evidenceRef`, zero real money/MLM/payouts.
- Preserved canonical 9-connector registry (`ECOSYSTEM_CONNECTORS.length === 9`) and added 2 optional `disabled` Pro draft contracts (`nestra-pro`, `ntrip-pro`, 11 total) plus `api/_shared/webhookSecurity.ts` (HMAC-SHA256, `timingSafeEqual`, `±300s` replay guard).
- Added additive migration `supabase/migrations/20261225_bizbox_v12_2_ecosystem.sql` (`btree_gist` exclusion constraint, unique review guard, Maker-Checker/simulation/compliance `CHECK` constraints, RLS) and fail-closed `getV122DomainRepository()`.
- Added `src/data/demoMarketplaceExpansion.ts` (24 routed `DEMO` products + 18 routed `DEMO` services), pure `vi`/`en`/`zh`/`ja` dictionary `src/lib/v122I18n.ts`, upgraded `HomeView.tsx` (8 pillars, 6 actions, tabbed showcase, unified timeline), wired routes/nav, expanded `npm test` (**76/76**) and `npm run smoke` (**112/112**), and updated all 16 V12.2 documentation deliverables.

## V12.1.0 (BIZBOX 360 — Business Commerce, Data Universe 2.0 & Network Growth Engine, Phases 196–210)
- Bumped package version to `bizbox-platform@12.1.0` and API health version to `12.1.0-demo` (all 13 commercial feature flags remain `false`).
- Implemented B2B Commerce Engine (`src/lib/b2bCommerceEngine.ts`, `B2BCommerceView.tsx` at `/commerce`, `GET /api/v1/commerce/overview`): 12-stage procurement workflow, 8 supplier classifications (`vi`/`en`/`zh`/`ja`), public/private RFQ, quotation versioning, Landed Cost comparison, MOQ/channel tiers, Maker-Checker PO approval, settlement evidence gate, tenant-scoped `listRfqsForOrg`, disputes & activity history.
- Implemented Data Universe 2.0 Acquisition Console (`src/lib/dataUniverseV2Engine.ts`, `DataAcquisitionView.tsx` at `/data-acquisition`, `GET /api/v1/data/acquisition`): extends `MD01–MD40`, maps 27 priority industries onto `IND01–IND40`, enforces provenance/`imageRights`/Maker-Checker `VERIFIED` checks, duplicate detection, CSV formula neutralization, honest target vs actual tracking, and preserves `ROAR Coffee Roastery` as `PENDING_VERIFICATION`.
- Implemented Business Network Growth Engine (`src/lib/networkGrowthEngine.ts`, `NetworkGrowthView.tsx` at `/network-growth`, `GET /api/v1/network/recommendations`): 8 networking dimensions (`vi`/`en`/`zh`/`ja`), 9-stage non-MLM referral lifecycle with consent gate & duplicate detection, 7-factor explainable partner matching reusing `SEED_TRUST_RECORDS` (`null` when insufficient evidence), and 8 networking dashboards.
- Upgraded `HomeView.tsx` spotlight with 6 primary actions, updated `NavigationShell.tsx`, `src/lib/router.ts`, `src/lib/i18n.ts`, `src/App.tsx`, `scripts/run-tests.ts`, `scripts/smoke-test.mjs`, and added V12.1 docs (`V12_1_RELEASE_NOTES.md`, `V12_1_TEST_REPORT.md`, `B2B_COMMERCE_ENGINE.md`, `BUSINESS_NETWORK_ENGINE.md`, `DATA_ACQUISITION_PLAN.md`, `PRODUCTION_READINESS.md`, `FEATURE_MATRIX.md`).

## V12.0.0 (BIZBOX 360 — Production Foundation & Business Super ID)
- Bumped package version to `bizbox-platform@12.0.0` and API health version to `12.0.0-demo` (all 13 commercial feature flags remain `false`).
- Added centralized environment validation (`api/_shared/env.ts`) supporting `DEMO_MODE`, `CONNECTED_STAGING`, and `PRODUCTION_MODE` with fail-fast startup checks (`assertStartupEnvironment()`) and zero silent fallback to demo data outside `DEMO_MODE`.
- Added canonical server pricing parity auditor (`api/_shared/canonicalPricing.ts`), parameterized-SQL durable store contracts (`api/_shared/durableStores.ts`), and `supabase/migrations/20261224_bizbox_v12_production.sql` with RLS.
- Added API endpoints: `GET /api/v1/readiness`, `GET /api/v1/pricing/parity`, `GET /api/v1/account/export`, `POST /api/v1/account/deletion-request` with full parity in `server.ts`.
- Added `src/lib/superIdEngine.ts`, `SuperIdOnboardingView.tsx` (`/super-id` — 11 account types in `vi`/`en`/`zh`/`ja`, Maker-Checker membership approvals, single-use invitations, permission boundary separation, consent ledger, JSON export, deletion request), and `ReadinessConsoleView.tsx` (`/readiness`).
- Upgraded `HomeView.tsx`, `NavigationShell.tsx`, `src/lib/i18n.ts`, `src/lib/router.ts`, and `src/App.tsx`; expanded unit tests, smoke checks, and added `V12_ARCHITECTURE.md`, `V12_MIGRATION_GUIDE.md`, `V12_RELEASE_NOTES.md`, and `V12_TEST_REPORT.md`.

## V11.0.0 (BIZBOX 360 — Business Intelligence & Market Activation)
- Bumped package version to `bizbox-platform@11.0.0` and API health version to `11.0.0-demo` (all 13 commercial flags remain `false`).
- Removed `xlsx@0.18.5` completely and replaced with hardened zero-dependency RFC 4180 CSV/TSV/JSON import/export (`src/lib/importExport.ts`) with formula neutralization, prototype-key stripping, and Excel UTF-8 BOM compatibility.
- Added Master Data Governance (`src/lib/masterDataGovernance.ts`) auditing all 40 domains (`MD01`–`MD40`), enforcing Maker-Checker + `evidenceRef` verification transitions (paid status never grants `verified`), and detecting duplicate candidates.
- Added High-Capacity Catalog Engine (`src/lib/catalogScaleEngine.ts`) benchmarked for 3,000+ SKUs and 500+ services, with explicit supplier role separation (`manufacturer`, `authorized_distributor`, `brand_owner`, `trading_company`) and Landed Cost comparison keeping `ROAR Coffee Roastery` unverified.
- Added Supabase PostgreSQL migration with RLS (`supabase/migrations/20261223_bizbox_v11_schema.sql`), repository adapters (`src/lib/db/repositoryAdapters.ts`), and shared server-side security helpers (`api/_shared/security.ts`: HMAC-SHA256 sessions with ephemeral secret fallback, RBAC, tenant isolation, rate limiter, tenant-scoped `IdempotencyStore`, audit logs).
- Added Explainable Business Matching & AI Discovery Guard (`src/lib/matchingEngine.ts`), community trust safeguards (`assertNoMedicalFields`, `verifySimulatedLedgerIntegrity`, `evaluateTrustAntiAbuse`), and versioned NEXO ecosystem contracts (`v1.0.0-draft`, `executeGuardedContractDryRun`).
- Added API routes (`/api/v1/integrations/contracts`, `/api/v1/catalog/search`, `/api/v1/matching`, `/api/v1/admin/audit`) with full parity in `server.ts`.
- Added `/matching` (`MatchingHubView`) and `/governance` (`GovernanceSecurityView`), HomeView V11 banner, and NavigationShell links.
- Added V11.0 unit tests, smoke tests, and docs (`V11_ARCHITECTURE.md`, `V11_MIGRATION_GUIDE.md`, `V11_RELEASE_NOTES.md`, `V11_TEST_REPORT.md`).

## V10.1.0 (BIZBOX 360 — Business Data Universe, Industry Atlas & Real-World Business Discovery)
- Bumped package version to `bizbox-platform@10.1.0` and API health version to `10.1.0-demo` (all 13 commercial flags remain `false`).
- Implemented 40 interconnected master data domains (`MD01`–`MD40`), 40 hierarchical multilingual Vietnam industry sectors (`IND01`–`IND40`, `vi`/`en`/`zh`/`ja`, 320 subcategories, no fabricated VSIC codes), and explicit provenance classifications (`VERIFIED`, `OWNER_MANAGED`, `PUBLIC_REFERENCE`, `PENDING_VERIFICATION`, `DEMO`, `ARCHIVED`).
- Added ecosystem template libraries: 50 Contact Spheres, 100 Product Spheres, 30 Power Teams, 30 Supply Chains (5 stages), 100 Trade Opportunity Templates (`[Mẫu]`), and 100 Event & Community Templates (excluding medical records).
- Added honest entity directories (`ENTREPRENEUR_DIRECTORY`, `BRAND_ENCYCLOPEDIA` preserving `ROAR Coffee Roastery` as `PENDING_VERIFICATION` / `mallVerified: false`, `FACTORY_ATLAS`, `DISTRIBUTION_RELATIONS`, `VIETNAM_GEO_NODES`, `MEDIA_PROVENANCE_REGISTRY`, `KNOWLEDGE_ARTICLES`).
- Added 5 new lazy-loaded views & full 1-, 2-, and 3-segment routing: `IndustryAtlasView`, `BrandEncyclopediaView` (preserving `BrandCenterView` at `/brand-center`), `AtlasDirectoriesView`, `AdminDataStudioView`, and `BusinessInsightsView`.
- Added Industry Atlas & Data Universe preview to `HomeView.tsx`, updated 6-pillar dropdowns, mega menu, and mobile drawer in `NavigationShell.tsx`.
- Added V10.1 deterministic unit tests, smoke routes, and 10 governance/expansion docs.

## V10.0.0 (BIZBOX 360 — Connected Business Ecosystem & Experience Excellence)
- Bumped package version to `bizbox-platform@10.0.0` and API health version to `10.0.0-demo` (all 13 commercial flags remain `false`).
- Fixed critical bugs: fund allocation validation & drift reconciliation (`reconciledExact`), duplicate `(period, policyVersion)` prevention, Event Hub unknown-slug 404 & route state sync, stable `participantId` uniqueness, group registration & waitlist promotion on cancel, removed hardcoded `'co-ergoviet'` org IDs, Interlink reference/privacy/consent enforcement, and CSR CSV formula injection neutralization.
- Added Unified Business Super ID (`src/lib/identity.ts`), Data Foundation (`src/lib/dataFoundation.ts`) with non-destructive V9→V10 migration (`schemaVersion: 10`), prototype-safe JSON snapshot export/import, and live Admin integrity diagnostics.
- Added Unified Workflow Engine (`src/lib/workflowEngine.ts`, 13 workflows with maker-checker & evidence rules), Integration Gateway (`src/lib/integrationGateway.ts`, 9 honest unverified connectors), and Revenue & Entitlement Engine (`src/lib/revenueEntitlements.ts`).
- Added 4 new V10 views & 9 routes: `CommandCenterView` (`/command-center`), `InboxActivityView` (`/inbox`, `/activity`, `/tasks`, `/approvals`, `/notifications`), `SearchResultsView` (`/search`), and `IntegrationsEntitlementsView` (`/integrations`, `/entitlements`).
- Added grid marker clustering & accessible list fallback to `BizboxMap.tsx`.
- Expanded `scripts/run-tests.ts`, `scripts/smoke-test.mjs`, and added 9 V10 architecture/release docs.

## V9.0.0 (BIZBOX 360 — Trust, Rewards, Fund, Events, Community Impact & Interlink)
- Bumped package version to `bizbox-platform@9.0.0` and API health version to `9.0.0-demo`.
- Added 5 new disabled commercial flags (`LIVE_DONATIONS`, `LIVE_FUND_DISBURSEMENTS`, `LIVE_REWARD_REDEMPTION`, `LIVE_EVENT_PAYMENTS`, `PUBLIC_IMPACT_RANKINGS`) — 13 total flags defaulting to `false`.
- Added `Bizbox360Context` (`bizbox_v9_360_state`, `schemaVersion: 9`), `bizbox360Types.ts`, `bizbox360Seed.ts`, and pure deterministic `bizbox360Engine.ts`.
- Added 6 new V9 modules: `TrustCenterView`, `RewardsCenterView`, `FundCenterView`, `EventsHubView` (single canonical Event Engine for `/events`), `CommunityImpactView` (30 templates `IMP01`–`IMP30`, 15 contributions `CON01`–`CON15`, 2027 calendar, Impact Passport, CSV CSR export), and `InterlinkExplorerView`.
- Aligned `NavigationShell.tsx` to 6 V9 pillars (Discover, Marketplace, Trade, Network, Events & Community, Business Workspace) and updated `AdminView.tsx` with V9 governance summary + reset control.
- Expanded `scripts/run-tests.ts` and `scripts/smoke-test.mjs` (13 flags check + V9 routes) and added 10 V9 documentation guides.

## V4.0 (Phases 21–30 — Premium Intelligent Marketplace Experience)
- Bumped package version to `bizbox-platform@4.0.0`.
- Redesigned public `HomeView.tsx` into a bright, white-dominant, photographic marketplace with hero carousel (hover pause + explicit Pause/Play), 6 primary customer action cards, One Request & Near Me highlights, 30-category taxonomy filter (`PRODUCT_CATEGORIES_V4`), and prepared ROAR Coffee Roastery storefront preview slot.
- Replaced static schematic SVG map with reusable **Leaflet + OpenStreetMap HTTPS street map engine** (`src/components/BizboxMap.tsx`), featuring custom HTML pins, `ResizeObserver` `invalidateSize()`, tile-error fallback, fullscreen toggle, geolocation, bounds sync, and Haversine straight-line radius filtering (`src/lib/geo.ts`).
- Added `/near-me` (`NearMeView.tsx`) cross-category map discovery and `/one-request` (`OneRequestView.tsx`) deterministic natural-language business requirement parser creating structured DEMO RFQs.
- Enhanced `NavigationShell.tsx` with city/district selector, Web Speech API voice search with fallback notice, local heuristic image search modal (client-side only, zero server upload), and 30-category mega menu.
- Upgraded `DetailViews.tsx` with product gallery thumbnails + fullscreen lightbox, source metadata labels, ROAR Coffee asset-readiness disclosure, and embedded OpenStreetMap preview on `SpaceDetailView`.
- Added root `ErrorBoundary` wrapping `<main>` in `src/App.tsx`, Media Asset Registry (`src/data/mediaRegistry.ts`), V4 compositor-only reduced-motion CSS utilities, and 10 V4 documentation guides.

## V3.0 (Phases 13–20 — Intelligent Marketplace & Business Operating Platform)
- Renamed package to `bizbox-platform@3.0.0` and added `typecheck`, `smoke`, and `test` scripts.
- Hardened `POST /api/v1/orders` with `CATALOG_VERSION = '2026.12.v3'`, duplicate `offerId` line aggregation before MOQ/stock validation, strong UUID IDs, and SHA-256 request fingerprinting (`409 IDEMPOTENCY_CONFLICT`).
- Upgraded `LocalDemoAdapter` to Schema v3 (`bizbox_v3_*`) with `v1`/`v2` migration, runtime snapshot validation, unsupported version rejection, honest partial-failure reporting, and IndexedDB helper.
- Added dynamic catalog repository (`src/lib/catalogRepository.ts`) and RFC 4180 CSV + SheetJS XLSX import/export engine (`src/lib/importExport.ts`).
- Implemented strict client-side organization isolation for carts, orders, procurement requests, saved purchase lists, project rooms, and affiliate records.
- Built Seller Studio (`/seller`), Buyer & Procurement Studio (`/buyer`), Brand Center (`/brands`), Distribution Marketplace (`/distribution`), Building Marketplace (`/building`), Project Room (`/project-room`), Demand Exchange (`/demand`), Founding Partner (`/founding-partner`), 9 Segment Solutions (`/solutions/:segment`), Affiliate Center (`/affiliate`), Advertising Center (`/ads`), and 8-Scenario Demo Tour (`/demo-tour`).
- Added Catalog Moderation Queue in Admin Control Tower (`/admin`) and unified Workspace Switcher in Header.
- Added automated unit test suite (`scripts/run-tests.ts`) and expanded deployment smoke test (`scripts/smoke-test.mjs`).

## V2.0 (Phases 07–12 — Demo First, Commercial Ready)
- Replaced tab-only navigation with full History API URL routing covering 33+ routes, breadcrumbs, dynamic metadata, and a custom 404 view.
- Added Vercel serverless API handlers (`/api/v1/*` and `/api/[...path].ts`) sharing `/api/_shared/*` logic with local `server.ts`.
- Hardened `POST /api/v1/orders` with authoritative server-side pricing, MOQ, stock, VAT, delivery, and commission recalculation.
- Upgraded `LocalDemoAdapter` to schema v2 (`bizbox_v2_*`) with `v1` migration, allowlisted export/import, inline reset confirmation, and honest mode diagnostics.
- Added configurable server-only AI service defaulting safely to deterministic mode (`AI_ENABLED=false`).
- Added Smart Basket Optimizer, Universal Search Autocomplete (Vietnamese accent-insensitive), shareable Product/Brand/Factory/Service/Space/Rental detail pages, Free Tools Center (`/tools`), Supply & Smart Reorder (`/supply`), Pricing, Journal, Help, Legal, and Account Data views.
- Added route-level `React.lazy()` code splitting, Vite `manualChunks` vendor optimization, `robots.txt` / `noindex` demo guard, PostgreSQL migration blueprint (`/supabase/migrations/20261222_bizbox_v2_schema.sql`), and `scripts/smoke-test.mjs`.

## V1.0 (Phases 01–06)
- Initial unified BIZBOX platform foundation, brand design system, localization (`vi`/`en`/`zh`/`ja`), catalog, services, space, rental, setup, RFQ, partner, business center, AI hub, and admin financial planning modules.
