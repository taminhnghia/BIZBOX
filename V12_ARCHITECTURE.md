# BIZBOX 360 V12.0 — Architecture Overview

## 1. Environment Modes & Fail-Fast Startup
`api/_shared/env.ts` introduces three strict runtime modes:
- `DEMO_MODE` (default): Zero-credential Vercel demo. All 13 commercial feature flags are locked to `false`.
- `CONNECTED_STAGING`: Requires staging database and 32+ char `SESSION_SIGNING_KEY`. Legacy alias `CONNECTED_MODE` maps here with a deprecation warning.
- `PRODUCTION_MODE`: Enforced by `assertStartupEnvironment()` before `app.listen()`. Blocks boot if database, signing key, or HTTPS `APP_URL` is missing, or if `FEATURE_DEMO_ROLE_SWITCH` / `FEATURE_ALLOW_DEMO_FALLBACK` is enabled. Never falls back silently to demo data.

## 2. Durable Persistence & Parameterized SQL Blueprint
`api/_shared/durableStores.ts` defines repository contracts backed by parameterized SQL (`V12_PARAMETERIZED_SQL_BLUEPRINT`):
- `InMemoryDemoDeletionStore` / `InMemoryDemoTransactionStore` in `DEMO_MODE`.
- `PostgresDeletionStore` / `PostgresTransactionStore` in `CONNECTED_STAGING` / `PRODUCTION_MODE` — fail closed with `DATABASE_UNAVAILABLE` (`503`) if no live database executor is attached.
- Migration: `supabase/migrations/20261224_bizbox_v12_production.sql` adds `v12_super_accounts`, `v12_org_profiles`, `v12_org_memberships`, `v12_org_invitations`, `v12_workflow_instances`, `v12_transaction_records`, `v12_consent_logs`, and `v12_account_deletion_requests` with row-level security.

## 3. Canonical Pricing Parity
`api/_shared/canonicalPricing.ts` audits every offer in `src/data/seed.ts` against `SERVER_OFFER_REGISTRY` (`GET /api/v1/pricing/parity`). Outside `DEMO_MODE`, `getCanonicalPricingProvider()` refuses to serve synthetic demo prices.

## 4. Business Super ID & Unified Onboarding
`src/lib/superIdEngine.ts` + `src/modules/SuperIdOnboardingView.tsx` (`/super-id`):
- 11 account types with `vi`, `en`, `zh`, and `ja` labels and dynamic completeness scoring.
- Multi-org membership lifecycle with Maker-Checker approval for `org_admin`.
- Single-use, expiring organization invitations storing token hashes.
- Explicit separation between `demoRolePreview` (`grantsServerAccess: false`) and authenticated server sessions.
- Consent ledger, portable JSON export (`GET /api/v1/account/export`), and deletion request workflow (`POST /api/v1/account/deletion-request`).

## 5. Production Readiness Console & Experience 5.0
- `/readiness` (`ReadinessConsoleView.tsx`) reads live state from `GET /api/v1/readiness` and `GET /api/v1/pricing/parity` without exposing secrets.
- `HomeView.tsx`, `NavigationShell.tsx`, `src/lib/i18n.ts`, and `src/lib/router.ts` integrate V12.0 while preserving all V1–V11 modules and strict brand styling (`#155EEF`, `#FF7500`, `#101828`, `#F5F7FA`, `#FFFFFF`, zero gradients).
