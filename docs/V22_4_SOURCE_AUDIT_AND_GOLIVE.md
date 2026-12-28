# BIZBOX V22.4 — Source Audit, Production Operations & GoLive Final

- **Version:** `22.4.0` (`V22.4`)
- **Database Migrations:** `13` (adds `supabase/migrations/20261231_v22_4_production_ops_hardening.sql`)
- **Sole Backend & Auth:** Supabase PostgreSQL + Supabase Auth (`dknrnzxwgqkfdtscrqkv`)
- **Customer Zero:** TIM / Mr. Dot
- **Production URL:** `https://bizbox-nine.vercel.app/`

## 1. Real Source-Code Module Classification

| Module / Area | Classification | Real Persistence / Behavior |
|---|---|---|
| Identity, RBAC & MFA (`api/_shared/identityResolver.ts`, `/api/v1/auth/me`, Account Center) | **Production** | Supabase Auth JWT + `v14_user_profiles`, `v14_organizations`, `v14_organization_memberships`, `v14_roles` (`name_vi, name_en, requires_mfa`), fail-closed HTTP `503` on lookup error, MFA `aal2` enforced. |
| Health, Readiness & Version (`/api/v1/health`, `/api/v1/readiness`, `/api/v1/version`) | **Production** | Live async PostgreSQL/PostgREST probe with caching/timeout; single source of truth `src/lib/releaseInfo.ts` (`22.4.0`, `V22.4`, `13` migrations). |
| Unified Admin Command Center (`AdminCenter30View.tsx`, `/api/v1/admin/overview`, `/api/v1/admin/master-data`, `/api/v1/admin/audit`) | **Production** | Live KPIs via server-only `v22_4_admin_overview_stats()` RPC (SECURITY INVOKER; EXECUTE granted only to service_role; server checks platform admin and AAL2) (fallback only to live PostgREST `Content-Range` counts, never mock KPIs), 12-domain CRUD/search/filter/Real-vs-Demo filter/pagination/CSV export, persistent `v14_audit_logs`, MFA `aal2` gated. |
| Master Data Studio (`AdminDataStudioView.tsx`) | **Hybrid (Production + MD Catalog)** | Real CSV/TSV/XLSX/JSON dry-run (`xlsxCodec.ts` / `importExport.ts`), persistent import batches & rollback via `/api/v1/admin/directory-import` in non-DEMO mode, MD01–MD40 taxonomy library + `V22PilotImportPanel`. |
| Business Directory & Storefront (`/api/v1/directory/index.ts`, `DirectoryView`) | **Production** | Provenance separation, claim & moderation workflows; `view=admin-private` hardened with MFA `aal2` in V22.4. |
| Contact Sphere & Power Team (`SpheresPowerTeamsView.tsx`) | **Hybrid** | Fetches live `/api/v1/directory?view=taxonomy` in non-DEMO mode with honest source banner; interactive simulation cards stay local/sandboxed until mutated via `/admin`. |
| Governance & Security (`GovernanceSecurityView.tsx`) | **Production / Dry-run** | Live unified adapter health + live `/api/v1/admin/overview` metrics in Production; NEXO integration contract dry-run kept explicitly non-live; DEMO verification queue hidden outside `DEMO_MODE`. |
| Repository Adapter (`src/lib/db/repositoryAdapters.ts`) | **Production (Fixed V22.4)** | Unified on `getEffectiveRuntimeMode()`. Previously checked obsolete `VITE_APP_MODE === 'CONNECTED_MODE'`; now strictly selects `SupabasePostgresAdapter` in Staging/Production and blocks `LocalDemoRepositoryAdapter` reads/writes outside `DEMO_MODE`. |
| Legacy Financial Planning (`AdminView.tsx`) | **DEMO / Planning** | Clearly tagged as simulated planning sandbox with Production banner redirecting to `/admin`. |
| Commerce / PayOS Live Payments (`api/v1/payments/payos-link.ts`) | **Locked / Not Enabled** | All 13 commercial feature flags remain `false`; demo/sample records cannot trigger real charges. |
| Google OAuth Sign-In | **Blocked (External Config)** | Supabase Dashboard Google provider toggle is OFF and Client ID/Secret are empty. |

## 2. Key Bugs Fixed in V22.4

1. `src/lib/db/repositoryAdapters.ts`: fixed obsolete `CONNECTED_MODE` check so Staging/Production always enforce `SupabasePostgresAdapter` and reject DEMO localStorage reads/writes.
2. `api/v1/admin/audit.ts` & `server.ts`: replaced ephemeral in-memory-only audit reads with persistent Supabase `public.v14_audit_logs` queries (fail-closed HTTP `503` on DB error, MFA `aal2` enforced).
3. `api/v1/directory/index.ts`: added explicit MFA `aal2` check on `view=admin-private` for `platform_admin`.
4. `src/modules/AdminDataStudioView.tsx`: upgraded from V10.1 React-state-only batches to V22.4 with CSV/TSV/XLSX/JSON dry-run and real backend batch persistence/rollback.
5. `src/modules/AdminCenter30View.tsx`: upgraded to Unified Admin Command Center V22.4 backed by live `/api/v1/admin/overview`, `/api/v1/admin/master-data`, and `/api/v1/admin/audit`.
6. Platform-wide version sync (`22.4.0` / `V22.4` / `13` migrations) removing stale `V10.1`, `V11.0`, `V22.0`, and `V22.3.1` UI labels while preserving 5-language (`vi/en/zh/ja/ko`) parity.

## 3. Acceptance & Verification Matrix

| Check | Status | Notes |
|---|---|---|
| TypeScript & Vite build (`compile_applet` + `lint_applet`) | Verified locally | Run before release closeout. |
| V22.4 regression suite (`npm run test:v22_4`) | Verified locally | Adapter isolation, MFA `aal2` gates, live overview/fallback/503, CSV formula safety, field allowlist, audit DB write, migration #13 least-privilege SQL (server-only RPC; no SECURITY DEFINER bypass), version parity. |
| V22.3.1 identity/RBAC/MFA regression (`npm run test:v22_3`) | Verified locally | Preserves V22.3.1 baseline intact (13/13). |
| V22 directory/pilot suite (`npm run test:v22`) | Verified locally | Preserves V22.0–V22.2 behavior. |
| Core, V18, 60 Tools suites | Verified locally | `npm test`, `npm run test:v18`, `npm run test:tools`. |
| 5-Language i18n parity & leakage (`vi/en/zh/ja/ko`) | Verified locally | `i18n:parity` & `i18n:leakage`. |
| Production dependency audit & lockfile dry-run | Verified locally | `npm audit --omit=dev`, `npm ci --dry-run`. |
| Commit & push to GitHub (`taminhnghia/BIZBOX`) | **BLOCKED** | Workspace has no `.git` remote/credentials. |
| Run migration #13 SQL on live Supabase (`dknrnzxwgqkfdtscrqkv`) | **BLOCKED** | Requires operator SQL execution in Supabase Dashboard. |
| Deploy to Vercel (`bizbox-nine.vercel.app`) | **BLOCKED** | Requires GitHub push + Vercel deploy. |
| Live Google OAuth end-to-end test | **BLOCKED** | Google provider toggle is OFF and Client ID/Secret are empty in Supabase. |
| Live Customer Zero 20-company XLSX/CSV import dry-run | **NOT TESTED** | Awaiting private export file from TIM. |

## 4. External GoLive Steps (Operator Checklist)

1. Push V22.4 code changes to `https://github.com/taminhnghia/BIZBOX`.
2. Execute `supabase/migrations/20261231_v22_4_production_ops_hardening.sql` on Supabase project `dknrnzxwgqkfdtscrqkv`.
3. Trigger Vercel deployment and confirm `/api/v1/version`, `/api/v1/health`, and `/api/v1/readiness` report `22.4.0` with `databaseConnected: true` and `schemaReady: true`.
4. Rotate `SESSION_SIGNING_KEY` in Vercel Production env if not yet rotated.
5. Configure Google OAuth Client ID & Secret in Supabase Auth Providers and enable the toggle before testing Google Sign-In.
6. Upload Customer Zero's 20-company Excel/CSV export via Master Data Studio (`/admin/data/import`) in **dry-run** mode first (defaults to private/draft, no auto-publish or email).
