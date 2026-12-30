# Changelog

## V26.2.0 (BIZBOX 360 — Final Security Closure)
- **Additive SQL Migration #18 (`supabase/migrations/20270104_v26_2_final_security_closure.sql`):**
  - Preserves historical migrations `#1–#17` untouched (verified SHA-256 parity).
  - Closes all **17** `service_role` ACL failures by executing `REVOKE ALL` from `PUBLIC, anon, authenticated, service_role` across all 17 V23/V24/V26 tables (clearing Supabase default `DELETE, TRUNCATE, REFERENCES, TRIGGER`, and PG17+ `MAINTAIN` grants), restoring strictly `SELECT, INSERT, UPDATE` on 12 RW tables and `SELECT, INSERT` on 5 append-only tables, and re-asserting RLS.
  - Revokes default `EXECUTE` on `public.v26_block_audit_mutation()` from `PUBLIC, anon, authenticated, service_role`.
  - Replaces hardcoded `true` constants inside `public.bizbox_v26_readiness_check()` with authoritative live PostgreSQL catalog queries (`pg_class`, `pg_policies`, `pg_constraint`, dynamic PG17+ `MAINTAIN` check).
  - Adds composite tenant-consistency FKs (`uq_v26_websites_id_org`, `fk_v26_revisions_website_org`, `fk_v26_domains_website_org`, `fk_v26_leads_website_org`) and `chk_v26_2_independent_reviewer` on `public.v24_onboarding_applications`.
  - Re-asserts `private-verification-docs` bucket isolation (`public = false`, `10485760` B, PDF/JPEG/PNG/WEBP) alongside verified V19.1 `storage.objects` policies (zero `anon`/`public` access).
- **Server-Side Independent Reviewer Hardening:**
  - `src/lib/v24OnboardingEngine.ts` (`REVIEWER_REQUIRED` for blank `actorUserId` on `approved`) and `api/v1/onboarding/index.ts` (HTTP `403 INVALID_REVIEWER_ID` for non-UUID `actorId` in non-DEMO `PATCH` approvals).
- **Standalone Dry-Run, Post-Rollback Check & Report:**
  - Added `BIZBOX_V26_2_DRY_RUN_14_18.sql` (`BEGIN;` → exact Migrations `#14–#18` → assertions → unconditional `ROLLBACK;`, zero `COMMIT;`), read-only `BIZBOX_V26_2_POST_ROLLBACK_CHECK.sql`, and `docs/V26_2_SECURITY_CLOSURE_REPORT.md`.
- **Version, CI & Regression Parity:** Synced version to **`26.2.0`** / **`V26.2`** / **`18` migrations**, added `scripts/verify-v26-2-security-closure.ts` (`npm run test:v26_2`: `10/10` PASS) to both CI workflows while preserving ImageMagick installation. All **19/19** commercial flags remain strictly **`false`**, `isDemoMode()`, `HelpPageView`, `BusinessWikiView`, and `CommercialLandingView` remain intact.

## V26.1.0 (BIZBOX 360 — Website Factory Production Hardening)
- **CI & Smoke Test Metadata Unification:**
  - Fixed workflow run `52699691158` smoke failure (`migrationsCount` hardcoded to `16` while repository & `releaseInfo.ts` had `17` migrations). `scripts/smoke-test.mjs` now reads `BIZBOX_VERSION_CORE`, `BIZBOX_RELEASE_LABEL`, and `BIZBOX_MIGRATIONS_COUNT` directly from `src/lib/releaseInfo.ts` and cross-checks against actual `supabase/migrations/*.sql` file count (`17`).
  - Added `test:v22_3` through `test:v26` to `.github/workflows/e2e-playwright.yml` (preserving Chromium, Firefox, WebKit matrix) and `.github/workflows/i18n-ci.yml`.
- **Real Supabase Website Factory Persistence (Removed Migration #17 Blocker Stub):**
  - Removed `LIVE_WEBSITE_MUTATION_REQUIRES_MIGRATION_17` from `api/v1/websites/index.ts`.
  - Implemented full Supabase REST persistence in `api/_shared/v26WebsiteStore.ts` for website read/create/update, revision snapshots & rollback, domain registration, lead retrieval, and NEXO org connection upserts.
  - Enforced **server-side organization approval** (`resolveServerOrgApproval` querying `v14_organizations` and `v24_onboarding_applications`) — client-supplied `orgApproved` is never trusted.
  - Enabled **idempotent draft auto-provisioning** (`autoProvisionDraftWebsiteForApprovedOrg`) inside `PATCH /api/v1/onboarding` when an application transitions to `approved` (creates 1 draft, never duplicates, never auto-publishes).
  - Enabled authenticated owner/MFA-AAL2-admin **draft preview** (`?preview=1` with `Authorization: Bearer`) in `PublicBusinessWebsiteView.tsx` and `WebsiteFactoryBuilderView.tsx` while keeping `noindex,nofollow` and public published-only access.
- **NEXO Ecosystem UI & Data Separation:**
  - Highlighted the **4 Priority NEXO Integrations** (**NEXO ONE**, **NEXO ERP**, **VinaOffice**, **SOCIVI**) alongside the remaining 4 ecosystem contracts in `WebsiteFactoryBuilderView.tsx`, with honest `not_configured`/`disabled` states (`liveSyncEnabled = false`, `crossDomainTokenSharing = false`).
  - Added an explicit 5-language **Shared Public Profile Fields vs Excluded Private/KYC Fields** card.
- **Safety Locks Preserved:** All **19/19** commercial flags remain strictly **`false`**, `BIZBOX_MIGRATIONS_COUNT` remains **`17`** (no new SQL migration required), `ECOSYSTEM_CONNECTORS.length === 9`, and `isDemoMode()`, `HelpPageView`, `BusinessWikiView`, and `CommercialLandingView` remain intact.

## V26.0.0 (BIZBOX 360 — Business Website Factory & NEXO Ecosystem)
- **Business Website Factory (`/website-factory`, `/website-builder/:slug`, `/site/:slug`):**
  - Free basic website entitlement (`free_basic_v26`: 1 website per approved org, zero payment/card required, configurable quotas, idempotent draft provisioning, zero auto-publish for unapproved orgs).
  - **12 responsive industry templates** (`corporate`, `manufacturing`, `trading`, `retail`, `fnb`, `real_estate`, `travel`, `education`, `technology`, `logistics`, `agriculture`, `professional_services`) with 5-language labels & descriptions.
  - Structured safe CMS editor & public renderer (zero arbitrary JavaScript / raw HTML / `dangerouslySetInnerHTML`), branding (colors, safe fonts, HTTPS logo/banner), Desktop/Mobile preview, offline QR Code, Call/Zalo/Facebook CTAs, revision history & rollback, and bidirectional BIZBOX Storefront links.
- **Unified Data Separation, Domains, SEO & Leads:**
  - Strictly excludes internal tax ID, KYC notes, and private verification doc paths from public website projections.
  - Anti-SSRF & anti-domain-takeover custom domain registration generating DNS TXT verification tokens (`live_activation_enabled = false`).
  - Dynamic XML sitemap (`/api/v1/websites/sitemap`) emitting strictly `published` websites only; draft/unpublished sites always emit `noindex,nofollow`.
  - Public lead/RFQ capture (`/api/v1/websites/leads`) with rate limit, honeypot spam trap, mandatory consent, and zero raw PII in audit logs.
- **NEXO Ecosystem Contracts (`/api/v1/nexo/connections`):**
  - Standardized 8-platform V26 contract wrapper (`nexo-one`, `nexo-erp`, `vinaoffice`, `socivi`, `vietsource`, `viecai`, `ntrip`, `nestra`) preserving `ECOSYSTEM_CONNECTORS.length === 9`, honest `not_configured`/`disabled` states, `live_sync_enabled = false`, and `cross_domain_token_sharing = false`.
- **Admin Center Tab & Additive SQL Migration #17:**
  - Added **Website Factory** tab in `AdminCenter30View.tsx` and additive migration `supabase/migrations/20270103_v26_0_website_factory_nexo.sql` (7 tables with strict RLS, append-only audit trigger, single-free-site unique partial index, and `bizbox_v26_readiness_check()` RPC).
- **Commercial Flag Lock & Localization:** All **19/19** commercial flags remain strictly **`false`** (`13` V23 + `3` V24 + `3` V26). Added `V26_I18N` with 100% key parity across `vi / en / zh / ja / ko`. Total routes: **168**.

## V25.0.0 (BIZBOX 360 — Customer Zero & Final Production Hardening)
- **Server-Side Security & Tenant Hardening:**
  - `PATCH /api/v1/onboarding` now loads authoritative application state (`workflow_status`, `owner_user_id`) from Supabase by validated UUID — eliminating client spoofing of `currentStatus` / `ownerUserId`.
  - `POST /api/v1/onboarding` now performs global cross-account duplicate checks on `normalized_tax_id`, `business_slug`, and `applicant_email` while masking other users' emails.
  - `POST /api/v1/onboarding/documents` now verifies application UUID, ownership (or MFA AAL2 `platform_admin`), and persists metadata into `public.v24_verification_documents`.
  - `POST /api/v1/orders` switched from sync session lookup to `await resolveRequestSessionAsync(req)` and reports honest `demoOnly` / `paymentStatus` by runtime mode.
  - `/api/v1/directory/claims` enforces MFA AAL2 for `platform_admin` claim listings and decisions, and blocks self-approval (`SELF_APPROVAL_BLOCKED`).
  - `api/_shared/supabaseAdapter.ts` aligned `private-verification-docs` MIME policy with `image/webp`.
  - `/api/v1/ecosystem/webhook` & `interest` gained rate limiting and raw-body HMAC preference; `/api/v1/ecosystem/membership` now explicitly discloses `simulatedOnly: true` / `source: 'memory_simulation_pending_sync_table'`.
- **Unified Admin & Auth/Onboarding Integration:** Added **Xét duyệt Onboarding** tab (`review-queue` + transition actions requiring review note and MFA AAL2) inside `AdminCenter30View.tsx`, added `Authorization: Bearer` headers & honest error display in `UniversalOnboardingView.tsx`, and preserved safe `returnTo` + clear PKCE `?code=` feedback in `AuthPortalView.tsx`.
- **Domain `bizboxvietnam.com` & SEO:** Updated `public/robots.txt`, `public/sitemap.xml` (10 public routes × 5 languages), `index.html` (`og:url`, JSON-LD `url`), `src/lib/router.ts` (`VITE_CANONICAL_BASE_URL` + expanded `PRIVATE_NOINDEX_ROUTES`), and `.env.example` (all 16 commercial flags locked `false`). Preserved `public/google95f1c32760f29c98.html`.
- **Additive SQL Migration #16:** Added `supabase/migrations/20270102_v25_0_customer_zero_hardening.sql` (private storage bucket `image/webp`, unique partial index for approved tax IDs, `chk_v25_no_self_approval` DB constraint, and `service_role`-only `public.bizbox_v25_readiness_check()` RPC).
- **One-Time Setup & QA:** Added `docs/V25_ONE_TIME_SETUP_AND_DOMAIN_GUIDE.md`, `docs/V25_PRODUCTION_READINESS_REPORT.md`, and `scripts/verify-v25-hardening.ts` (`npm run test:v25`). All **16/16** commercial flags remain strictly **`false`**.

## V24.0.0 (BIZBOX 360 — Business Ecosystem Activation)
- **Universal Business Onboarding Center (`/onboarding`, `/onboarding/:formSlug`, `/dang-ky-doanh-nghiep`):** Added unified 20-form onboarding engine (`OB01`–`OB20`) with dynamic role/industry fields, 5-step wizard, draft save/resume, tax ID / email / slug deduplication, business claim option, private verification document metadata validator (`private-verification-docs`, PDF/PNG/JPG/WEBP ≤ 10 MB, blocks traversal/executables), and status tracker. Selecting a form never auto-grants admin or commercial privileges.
- **Business Command Hub (`/business-hub`):** Protected workspace uniting Buyer, Supplier, and Org Admin hubs, multi-line RFQ landed-cost calculator (`subtotal + tax + shipping - discount`, expiry guard), real-record Growth CRM KPIs (no fabricated numbers), honest TIM Ecosystem Connect readiness (`not_configured` until verified HTTPS probe), and isolated ROAR Coffee Customer Zero acceptance runner.
- **Backend APIs & Server Security (`server.ts` + Vercel handlers):** Added `/api/v1/onboarding` (`GET`/`POST`/`PATCH`), `/api/v1/onboarding/documents` (`POST`), and `/api/v1/ecosystem/connect` (`GET`) with fail-closed `PRODUCTION_MODE` auth (`401`), MFA AAL2 review gate (`403`), anti-self-approval (`SELF_APPROVAL_BLOCKED`), rate limiting, and audit logging.
- **Additive SQL Migration #15:** Added `supabase/migrations/20270101_v24_0_business_ecosystem_activation.sql` (6 new tables with RLS enabled, least-privilege `service_role` grants, zero `DROP TABLE` / `GRANT ALL`; manual review/execution required).
- **Commercial Flag Lock:** All **13** existing commercial feature flags plus **3** new V24.0 flags (`LIVE_ONBOARDING_PAID_VERIFICATION`, `LIVE_RFQ_SETTLEMENT`, `LIVE_PARTNER_COMMISSION`) remain strictly **`false`**.
- **Independent Help & Wiki Preserved:** Kept `CommercialLandingView` (`/gioi-thieu`, `/about`), `BusinessWikiView` (`/wiki`), `HelpPageView` (`/help`, enhanced with role quick-links), and `isDemoMode()` routing on `/admin` intact (`165` routes total).
- **Docs & QA:** Added `scripts/verify-v24-activation.ts` (`npm run test:v24`), `docs/V24_MIGRATION_MANIFEST_AND_ROLLBACK.md`, `docs/V24_ROAR_COFFEE_CUSTOMER_ZERO_PLAN.md`, `docs/OWNER_SETUP_GUIDE_V24.md`, and `BIZBOX_V24_0_RELEASE_REPORT.md`.

## V23.0.0 (BIZBOX 360 — Commercial Landing, TIM Ecosystem Membership, Business Wiki & Editorial Visuals)
- **Commercial Landing (`/gioi-thieu`, `/about`):** Added `CommercialLandingView`, Single Source of Truth membership tiers (`0 / 99k / 199k / 499k` VND/month, Enterprise quote-only inquiry), 12-item commercial FAQ, and Business Interest Form with honeypot spam guard & explicit marketing opt-in while keeping `"/"` as the Marketplace.
- **TIM Ecosystem Membership Contracts & APIs:** Wired `/api/v1/ecosystem/{apps,membership,webhook,interest}` in Express (`server.ts`) and Vercel handlers, covering 14 apps (`6` priority + `8` expansion) with honest readiness states (`ROAR Coffee` remains `DEMO_ONLY`), HMAC-SHA256 webhook verification with replay window guard, out-of-order/deduplication safety, and fail-closed entitlement checks. All **13** commercial billing/ecosystem feature flags remain strictly **`false`**.
- **Business Wiki & Independent Help Center (`/wiki`, `/help`):** Added `BusinessWikiView` (`/wiki`, `/wiki/:category`, `/wiki/:category/:slug`) with **100** structured topics across **9** categories, `noindex, nofollow` and admin RBAC guard on `platform-admin` docs, and `<ContextualHelpLink />` integration. Kept `HelpPageView` independently routed on `/help` per GitHub `main` (`src/App.tsx`).
- **Editorial WebP Hero Assets:** Added `V23_HERO_ASSETS` (5 exact-dimension WebP banners under `public/images/heroes/`, 5-language alt copy, legacy JPG rollback paths preserved) for `CommercialLandingView` and `HomeView`.
- **Safe Merge & Production Safeguards:** Preserved `isDemoMode()` runtime routing on `/admin` (`AdminView` in `DEMO_MODE`, `AdminCenter30View` in connected/production modes), all **162** routes, **37** `<ProtectedRoute>` guards, Google OAuth, MFA AAL2, RBAC, Pilot data, and safe `sanitizeReturnToPath()` `?returnTo=` redirect handling.
- **Version & Database Parity:** Synced `package.json`, `package-lock.json`, `src/lib/releaseInfo.ts`, `api/_shared/platformInfo.ts` (`/api/v1/version`, `/api/v1/health`, `/api/v1/readiness`), `ReadinessConsoleView`, `AdminView`, `router.ts`, and `scripts/e2e-check.mjs` to **`23.0.0`** / **`V23.0`** / **`14` migrations** (including additive least-privilege migration `supabase/migrations/20261231_v23_0_commercial_membership.sql` with RLS enabled and no `GRANT ALL` / `DROP TABLE`).
- **Verification:** `tsc --noEmit`, `vite build`, `test:v23` (`12/12`), `test:v22_4` (`11/11`), `test:v22_3` (`13/13`), `test:v22` (`24/24`), `npm test` (`98/98`), `test:v18` (`15/15`), `test:tools` (`70/70`), `i18n:parity` (5 locales), and `i18n:leakage` (`0` violations).

## V22.1–V22.4 Baseline (Production Persistence, Identity/RBAC/MFA & Unified Admin Center)
- Completed live async PostgreSQL health/readiness probes (`SELECT 1` + schema checks, zero hardcoded `databaseConnected`), fail-closed `resolveSupabaseIdentityFromToken()` (`v14_roles` `name_vi`/`name_en`), MFA AAL2 enforcement on admin endpoints, Unified Admin Command Center (`AdminCenter30View`), and least-privilege migration `supabase/migrations/20261231_v22_4_production_ops_hardening.sql` (`SECURITY INVOKER`).

## V19.1.0 (BIZBOX 360 — Final Production Readiness, RLS & Storage Security Hardening)
- **Database & RLS Hardening (72/72 Tables Covered):** Fixed V11 `audit_logs` UUID=TEXT bug (`org_id::text = public.bizbox_current_org_id()`), hardened JWT helper functions (`SECURITY DEFINER`, `SET search_path = ''`, reading server-controlled `app_metadata` instead of top-level `role` / `user_metadata`), added `'ko'` to V12 `preferred_locale`, blocked membership self-escalation to platform/finance admin roles, and created additive idempotent migration `supabase/migrations/20261226_bizbox_v19_1_rls_and_storage_hardening.sql` covering all previously unpolicied tables (`72 / 72` unique public tables policied; `0` missing) plus `storage.objects` policies for all 3 exact buckets (`public-product-media`, `private-verification-docs`, `private-financial-docs`).
- **Authentication & Demo Isolation:** Surfaced localized **Đăng nhập / Đăng ký** buttons in desktop header and mobile drawer (`NavigationShell.tsx`), added individual/business signup fields and OAuth callback hash scrubbing + real sign-out (`AuthPortalView.tsx`, `supabaseClient.ts`), and hid demo role switching whenever `APP_MODE !== 'DEMO_MODE'`.
- **Email Safety Guard:** Added `DEMO_MODE` outbound suppression (`queued_demo_suppressed`) in `api/_shared/emailAdapter.ts` so real Resend API calls never fire during demo mode.
- **Deliverables:** Added `BIZBOX-staging.env` (non-secret flags only), `BIZBOX-production.env.example`, `FINAL_SETUP.md`, `SECURITY_AUDIT.md`, and `PRODUCTION_READINESS.md`.
- **Verification:** Synced `27` files (`88` replacements) to `19.1.0` (`migrationsCount: 7`). `typecheck` (`0` errors), `i18n:parity`/`i18n:leakage` (`0` violations), `npm test` (`98/98`), `test:tools` (`70/70`), `test:v18` (`14/14` mock/unit/contract + static SQL audit). Live Supabase SQL execution & Playwright real browser E2E remain explicitly `EXTERNAL_PENDING` / `BLOCKED` locally.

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
