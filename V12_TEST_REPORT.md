# BIZBOX 360 V12.0.0 — Test Report

Executed on `2026-12-23` against `bizbox-platform@12.0.0` (`http://localhost:3000`).

## Summary of Executed Checks
| Check | Command / Tool | Result |
|---|---|---|
| Production Build | `vite build` (`compile_applet`) | Passed |
| TypeScript Check | `tsc --noEmit` (`lint_applet`) | Passed (0 errors) |
| Unit & Integration Tests | `npm test` (`tsx scripts/run-tests.ts`) | **63 passed, 0 failed** |
| Deployment Smoke Tests | `npm run smoke` (`node scripts/smoke-test.mjs`) | **98 passed, 0 failed** |

## Live API Verification
- **`GET /api/v1/health`**: `version: "12.0.0-demo"`, `mode: "DEMO_MODE"`, `envValid: true`, `databaseConnected: false`, `pricingSource: "canonical_seed_demo"`, `xlsxDependencyRemoved: true`, `demoRoleSwitchBlockedOutsideDemo: true`, `failFastProductionStartup: true`, all **13/13** commercial feature flags `false`.
- **`GET /api/v1/pricing/parity`**: `engineVersion: "2026.12.v12"`, `totalSeedOffers: 12`, `totalServerOffers: 12`, `driftCount: 0`, `inSync: true`.
- **`GET /api/v1/readiness`**: HTTP `200`, `mode: "DEMO_MODE"`, `envValid: true`.
- **`GET /api/v1/account/export`**: HTTP `200`, `schemaVersion: "12.0"`, scoped to organization.
- **`POST /api/v1/account/deletion-request`**: Rejected missing confirmation (`400`); accepted explicit `"DELETE MY ACCOUNT"` (`201`).
- **SPA Routes**: Verified HTTP `200` `text/html` for `/super-id`, `/readiness`, and all preserved V1–V11 routes.

## Resolution During Verification
- Updated `api/v1/admin/audit.ts` from legacy `mode === 'CONNECTED_MODE'` check to `mode !== 'DEMO_MODE'` so both `CONNECTED_STAGING` and `PRODUCTION_MODE` enforce RBAC on audit log reads.
- Aligned `ReadinessConsoleView.tsx` and `SuperIdOnboardingView.tsx` response bindings with exact API payloads.

## Not Verified (Out of Scope in DEMO_MODE)
- Live PostgreSQL connection and RLS policy execution against a real staging/production Supabase database (requires applying `supabase/migrations/20261224_bizbox_v12_production.sql` and attaching a live DB pool via `attachLiveDbExecutor()`).
- External ecosystem connectors (all 9 remain unverified `liveReady: false`) and real commercial payment/settlement flows.
