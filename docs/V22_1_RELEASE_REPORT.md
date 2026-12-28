# BIZBOX V22.1 — Release Report

**Baseline:** V22.0 (`204f030430ce14dd0262fc407af0a9ff2dc0f9c1`)  
**Scope:** Production Persistence, Atomic RPC Transactions, CI Lockfile Sync, DB-Paginated Directory & Prompt Asset Cleanup  
**Primary Backend & Auth:** Supabase (`dknrnzxwgqkfdtscrqkv`) — Firebase remains removed.  
**Billing / PayOS Live:** Locked (`is_active = FALSE` on `BIZ_FREE` / `BIZ_PRO`).

## Key Fixes & Upgrades Implemented

1. **CI/CD & Lockfile Sync (P0)**
   - Synchronized `package-lock.json` with `package.json` using `npm install --package-lock-only` (resolved `Missing: fflate@0.8.4 from lock file` that broke `i18n-quality-gate` and `playwright-browser-e2e`).
   - Verified `npm ci --dry-run` succeeds cleanly on Node `v22.24.0` / npm `10.9.9`.
   - Added mandatory `npm run test:v22` gate to both `.github/workflows/i18n-ci.yml` and `.github/workflows/e2e-playwright.yml`.

2. **Real Supabase Persistence & Atomic RPCs (P0)**
   - Rewrote `api/_shared/v22Store.ts` to eliminate every silent fallback to `sandbox.*` Maps and removed error-swallowing `.catch(() => undefined)` blocks.
   - Added typed `V22DatabaseError` propagation across `api/v1/admin/directory-import.ts`, `api/v1/directory/claims.ts`, and `api/v1/directory/index.ts`.
   - Enforced fail-closed HTTP `503 DATABASE_NOT_CONFIGURED` when `CONNECTED_STAGING` / `PRODUCTION_MODE` runs without `SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY`.
   - Created `supabase/migrations/20261229_v22_1_atomic_persistence_and_directory.sql` with:
     - `v22_1_commit_import_batch` (`FOR UPDATE` row lock, idempotent replay, single-transaction write across organizations, profiles, external identities, provenance, proposed contacts, catalog suggestions, media permissions, N:N taxonomy links, service areas, and `v14_audit_logs`).
     - `v22_1_rollback_import_batch` (batch-scoped safe rollback removing only `UNCLAIMED` + `DRAFT_PRIVATE` + `SOURCE_CHECKED_PRIVATE` orgs created by that batch).
     - `v22_1_search_public_directory` (real DB-side N:N joins, accent-insensitive Vietnamese search via `unaccent`, legacy province aliases, sorting, `LIMIT/OFFSET` pagination).
     - `v22_1_admin_list_orgs` and `v22_1_review_claim_request` (atomic `business_owner` membership grant on `APPROVED`; never auto-publishes).
     - `trg_v22_1_protect_org_governance` trigger blocking non-admin edits to `claim_status`, `verification_status`, `data_check_status`, `data_classification`, and direct `directory_status='PUBLISHED'`.

3. **Directory & Master Data Studio UI**
   - Added `src/components/V22PublicDirectoryPanel.tsx` backed by `/api/v1/directory` with DB pagination, Vietnamese accent-insensitive keywords, Contact Sphere / Power Team / Province filters, verified-only toggle, URL filter sync, and explicit empty/error states. Mounted inside `src/modules/DirectoryAtlasView.tsx`.
   - Upgraded `src/components/V22PilotImportPanel.tsx` with persistence status badge, DB reload button, `02_Quy trình QC` checklist rendering, batch-scoped Rollback button, and full Claim review decisions (`APPROVED`, `NEEDS_INFORMATION`, `DISPUTED`, `REJECTED`, `REVOKED`).

4. **Security & Repository Hygiene**
   - Removed all 4 internal prompt/attachment files from `public/assets/aistudio/` after confirming zero codebase references.
   - `npm audit --omit=dev` verified **0 vulnerabilities**.
   - Zero live payment flags enabled; zero real Mr. Dot PII fabricated; zero BNI labels assigned to pilot data.

## Files Created / Modified
- `package-lock.json`
- `.github/workflows/i18n-ci.yml`
- `.github/workflows/e2e-playwright.yml`
- `supabase/migrations/20261229_v22_1_atomic_persistence_and_directory.sql`
- `supabase/rollbacks/20261229_v22_1_atomic_persistence_and_directory.rollback.sql`
- `api/_shared/v22Store.ts`
- `api/v1/admin/directory-import.ts`
- `api/v1/directory/claims.ts`
- `api/v1/directory/index.ts`
- `src/components/V22PilotImportPanel.tsx`
- `src/components/V22PublicDirectoryPanel.tsx`
- `src/modules/DirectoryAtlasView.tsx`
- `scripts/verify-v22-directory-pilot.ts`
- Deleted: `public/assets/aistudio/*` (4 prompt/attachment files)
- Docs: `docs/V22_1_*.md`
