# BIZBOX 360 V12.2 — Production Readiness

Current default runtime: **`DEMO_MODE`** (`12.2.0-demo`, zero mandatory external credentials).

## Environment Separation (`api/_shared/env.ts`)
| Mode | Purpose | `allowDemoFallback` | Startup Guard |
| :--- | :--- | :---: | :--- |
| `DEMO_MODE` | Zero-credential Vercel demonstration | `true` | Locks all 13 commercial flags `false` |
| `CONNECTED_STAGING` | Pre-production integration testing | `false` | Fails closed on missing DB/auth when accessed |
| `PRODUCTION_MODE` | Commercial launch | `false` | `assertStartupEnvironment()` fails fast if `DATABASE_URL`, `SESSION_SIGNING_KEY` (≥32 chars), or HTTPS `APP_URL` is missing, or if demo fallback is enabled |

## Commercial Feature Flags (13/13 Disabled by Default)
All 13 commercial flags defined in `COMMERCIAL_FEATURE_FLAG_KEYS` evaluate to `false` in `DEMO_MODE`.

## Remaining Prerequisites for Commercial Cutover
1. Provision live PostgreSQL / Supabase database (14+ with `btree_gist`) and apply `supabase/migrations/20261222_bizbox_v2_schema.sql`, `20261223_bizbox_v11_schema.sql`, `20261224_bizbox_v12_production.sql`, and `20261225_bizbox_v12_2_ecosystem.sql`.
2. Wire `attachLiveDbExecutor()` in `api/_shared/durableStores.ts` so `getV122DomainRepository()` runs parameterized SQL against PostgreSQL instead of failing closed.
3. Configure server-only webhook secrets (`process.env.*_WEBHOOK_SECRET`, ≥16 chars) for `verifyWebhookSignature()` (`api/_shared/webhookSecurity.ts`) across active ecosystem connectors.
4. Configure managed authentication / OIDC session verification and disable client-side demo role switching outside `DEMO_MODE`.
5. Replace `canonical_seed_demo` pricing registry with authoritative database pricing tables.
6. Complete verified real-world data onboarding (including `ROAR Coffee Roastery` assets & approvals and official Vietnam administrative codes).
7. Run browser E2E tests (Playwright/Cypress), live database RLS & double-booking exclusion tests, dependency audit (if lockfile generated), load/performance benchmarks, and third-party security penetration testing before enabling any commercial flag.

