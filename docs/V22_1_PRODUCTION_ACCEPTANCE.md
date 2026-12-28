# BIZBOX V22.1 — Production Acceptance Matrix

Honest classification legend:
- `PASS_LOCAL` — verified in this workspace container.
- `PASS_CI` — verified by GitHub Actions runner after push.
- `PASS_INTEGRATION` — verified against real staging Supabase DB.
- `PASS_LIVE` — verified on live Vercel deployment (`bizbox-nine.vercel.app`).
- `NOT_VERIFIED` — not yet executed in the target environment.

| Acceptance Criterion | Status | Verified Evidence | Pending Action / Blocker |
| --- | --- | --- | --- |
| Clean lockfile (`npm ci` sync for `fflate@0.8.4`) | `PASS_LOCAL` | `npm install --package-lock-only` + `npm ci --dry-run` exit 0 | Confirm `PASS_CI` on GitHub Actions after push |
| TypeScript typecheck | `PASS_LOCAL` | `tsc --noEmit` (0 errors) | Confirm on CI |
| Production build (`vite build`) | `PASS_LOCAL` | `compile_applet` succeeded | Confirm on Vercel |
| V22.1 test suite (12 sandbox + 6 `supabase_rest` protocol tests) | `PASS_LOCAL` | `npm run test:v22`: **18 passed, 0 failed** | Run real integration suite against staging Supabase |
| Existing unit / V18 / 60-tools regression tests | `PASS_LOCAL` | `npm test`, `npm run test:v18`, `npm run test:tools` (70/70) exit 0 | Confirm on CI |
| 5-language parity & leakage scan | `PASS_LOCAL` | `npm run i18n:parity` 100% parity; `npm run i18n:leakage` 0 core violations | Re-verify after final badge text tweak |
| Dependency security audit (`npm audit --omit=dev`) | `PASS_LOCAL` | `found 0 vulnerabilities` | Ongoing CI check |
| AIS prompt files removed from `public/assets/aistudio/` | `PASS_LOCAL` | Directory verified empty; zero codebase refs | Confirm absent from GitHub PR & dist |
| Preview persists across cold start (simulated memory wipe) | `PASS_LOCAL` | `verify-v22-directory-pilot.ts` Part B test #15 | Verify on real Supabase `dknrnzxwgqkfdtscrqkv` (`NOT_VERIFIED`) |
| DB HTTP 500 & timeout fail-closed (no fake `ok:true`) | `PASS_LOCAL` | `verify-v22-directory-pilot.ts` Part B test #17 | Verify on staging Supabase |
| `PRODUCTION_MODE` unconfigured returns HTTP 503 | `PASS_LOCAL` | `verify-v22-directory-pilot.ts` Part B test #13 | Confirm Vercel env vars configured |
| Batch-scoped rollback protects `CLAIMED` orgs | `PASS_LOCAL` | `verify-v22-directory-pilot.ts` Part B test #18 | Verify RPC on live Supabase |
| Migration `20261229_v22_1_atomic_persistence_and_directory.sql` applied on Supabase | `NOT_VERIFIED` | SQL + rollback written & reviewed | TIM/admin executes migration on `dknrnzxwgqkfdtscrqkv` |
| RLS / tenant isolation tested directly against real Supabase JWTs | `NOT_VERIFIED` | Policies & `trg_v22_1_protect_org_governance` written | Execute post-migration RLS tests with 2 real accounts |
| Import of real 20 Mr. Dot pilot businesses | `NOT_VERIFIED` | Synthetic 20-row fixture only (`synthetic_test_only`) | TIM exports authorized `.xlsx`/`.csv` and uploads in `/admin/data/import` |
| Playwright E2E (Chromium / Firefox / WebKit) | `NOT_VERIFIED` | No Playwright browser binaries in local container | Run automatically by `.github/workflows/e2e-playwright.yml` after push |
| GitHub Draft PR & live Vercel verification (`bizbox-nine.vercel.app`) | `NOT_VERIFIED` | Local workspace has no `.git` metadata | Push changes, review CI runs, TIM sign-off before merge/deploy |
| Live PayOS / paid billing locked | `PASS_LOCAL` | `BIZ_FREE` / `BIZ_PRO` `is_active = FALSE`; `liveBillingEnabled = false` | Confirm no charges enabled on live |

**Release Gate Statement:** BIZBOX V22.1 is **NOT** declared production-ready until the V22.1 migration is applied and tested on Supabase `dknrnzxwgqkfdtscrqkv`, GitHub Actions (`i18n-quality-gate` and `playwright-browser-e2e`) turn green, and TIM uploads & approves the authorized Pilot export.
