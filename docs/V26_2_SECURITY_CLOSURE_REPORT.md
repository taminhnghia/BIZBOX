# BIZBOX 360 V26.2 — Final Security Closure Report

- **Repository:** `taminhnghia/BIZBOX`
- **Baseline:** V26.1 (`678bfa4080d42b7cc879e79810e4aad9bf500507`, synced with `178ac49d4f3f9d590fda040ddfb695238d3b10e0`)
- **Target Version:** `26.2.0` (`V26.2`) — **18** additive migrations (`#1–#17` untouched)
- **Target Supabase Project:** `dknrnzxwgqkfdtscrqkv`
- **Commercial Feature Flags:** **19/19 strictly `false`** (`13` V23 + `3` V24 + `3` V26)
- **Release Gate Status:** **READY FOR OWNER DRY-RUN REVIEW — DO NOT AUTO-MERGE / DEPLOY / APPLY TO PRODUCTION**

---

## 1. Verified Findings Closed by Migration #18

| Finding from V26.1 Dry-Run | Root Cause (Evidence) | Closure in V26.2 |
| --- | --- | --- |
| **17 `service_role` ACL failures** | Supabase `ALTER DEFAULT PRIVILEGES` grants `DELETE`, `TRUNCATE`, `REFERENCES`, `TRIGGER` (and PG17+ `MAINTAIN`) to `service_role` on newly created tables. Migrations `#14–#17` executed `GRANT SELECT, INSERT[, UPDATE] TO service_role` without revoking default privileges first. | `supabase/migrations/20270104_v26_2_final_security_closure.sql` executes `REVOKE ALL ON TABLE public.<table> FROM PUBLIC, anon, authenticated, service_role;` on all **17** V23/V24/V26 tables, then restores strictly `SELECT, INSERT, UPDATE` on **12** RW tables and `SELECT, INSERT` on **5** append-only tables, and re-asserts `ENABLE ROW LEVEL SECURITY`. |
| **1 remaining `WARN` (`v26_block_audit_mutation()` EXECUTE & constant readiness booleans)** | PostgreSQL defaults grant `EXECUTE` on new functions to `PUBLIC`, so `public.v26_block_audit_mutation()` remained executable by non-trigger callers. In addition, `public.bizbox_v26_readiness_check()` returned 4 hardcoded `true` booleans (`rls_expected`, `auto_publish_locked_false`, `live_billing_locked_false`, `live_sync_locked_false`). | Migration `#18` revokes `ALL` on `public.v26_block_audit_mutation()` from `PUBLIC, anon, authenticated, service_role`, and replaces `public.bizbox_v26_readiness_check()` (`SECURITY DEFINER SET search_path = public, pg_temp`, `service_role`-only `EXECUTE`) with **live PostgreSQL catalog queries** (`pg_class`, `pg_policies`, `pg_constraint`, `information_schema` / `has_table_privilege`, dynamic PG17+ `MAINTAIN` check). |
| **Cross-tenant website foreign keys** | `v26_website_revisions`, `v26_website_domains`, and `v26_website_leads` referenced `website_id` without a composite `(website_id, org_id)` FK binding the row's `org_id` to the parent website's `org_id`. | Migration `#18` adds `uq_v26_websites_id_org` (`UNIQUE (id, org_id)`) on `v26_business_websites` and composite FKs `fk_v26_revisions_website_org`, `fk_v26_domains_website_org`, and `fk_v26_leads_website_org`. |
| **Independent reviewer DB & server-side guard** | `chk_v25_no_self_approval` prevented `reviewed_by = owner_user_id` when non-null, but allowed `reviewed_by IS NULL` on approved rows. | Migration `#18` adds `chk_v26_2_independent_reviewer` on `public.v24_onboarding_applications` (non-demo approvals require non-null `reviewed_by`, non-null `reviewed_at`, `char_length(btrim(COALESCE(review_note,''))) >= 5`, and `owner_user_id IS NULL OR reviewed_by <> owner_user_id`). Server-side `canTransitionOnboardingStatus()` rejects missing `actorUserId` (`REVIEWER_REQUIRED`), and non-DEMO `PATCH /api/v1/onboarding` rejects non-UUID `actorId` with HTTP `403 INVALID_REVIEWER_ID`. |
| **Private verification storage policy check** | Re-confirm `private-verification-docs` bucket isolation without weakening V19.1 RLS policies. | Verified V19.1 (`20261226_bizbox_v19_1_rls_and_storage_hardening.sql`) defines `storage_private_verif_select`, `storage_private_verif_insert`, and `storage_private_verif_delete` strictly `TO authenticated` (zero `anon`/`public` policies, zero `UPDATE` policy). Migration `#18` re-asserts bucket settings (`public = false`, `10485760` bytes, PDF/JPEG/PNG/WEBP). |

### Exact 17-Table Least-Privilege Matrix (Migration #18)

- **12 Read/Write tables (`SELECT, INSERT, UPDATE` to `service_role` only; zero `DELETE`, `TRUNCATE`, `REFERENCES`, `TRIGGER`, `MAINTAIN`):**
  `v23_business_interest_leads`, `v23_ecosystem_org_links`, `v23_ecosystem_memberships`, `v24_onboarding_applications`, `v24_verification_documents`, `v24_rfq_negotiation_events`, `v24_growth_crm_records`, `v26_business_websites`, `v26_website_domains`, `v26_website_leads`, `v26_website_entitlements`, `v26_nexo_org_connections`.
- **5 Append-Only tables (`SELECT, INSERT` to `service_role` only; zero `UPDATE`, `DELETE`, `TRUNCATE`, `REFERENCES`, `TRIGGER`, `MAINTAIN`):**
  `v23_ecosystem_events`, `v24_application_audit_logs`, `v24_ecosystem_connection_logs`, `v26_website_revisions`, `v26_website_audit_logs`.

---

## 2. Deliverable Artifacts & SHA-256 Checksums

| File | Size / Lines | SHA-256 | Role |
| --- | --- | --- | --- |
| `supabase/migrations/20261231_v23_0_commercial_membership.sql` | untouched (#14) | `159123085d131aeade2a4019704aeb70dc788f753d97d1e1ed1dbe8d959592ee` | Historical Migration #14 |
| `supabase/migrations/20270101_v24_0_business_ecosystem_activation.sql` | untouched (#15) | `b8b61a45ce75421dd902868dbf5e879f65bc9410a5b1bf15284f81b16339923e` | Historical Migration #15 |
| `supabase/migrations/20270102_v25_0_customer_zero_hardening.sql` | untouched (#16) | `60d18ec8f63ee3e10bd6406ede19746f6384bd65b4b5dc97494afc9d8575cba6` | Historical Migration #16 |
| `supabase/migrations/20270103_v26_0_website_factory_nexo.sql` | untouched (#17) | `bdb9c555ea9c719a1fc36bf13f2d2da70febd6dc624bb6372106675fe1f98526` | Historical Migration #17 |
| `supabase/migrations/20270104_v26_2_final_security_closure.sql` | 450 lines / 21,282 B | `4bfb8499d59bf3432580c80b5bb4515c846b11b0d18b4ecec30b311486233798` | **New Additive Migration #18** |
| `BIZBOX_V26_1_DRY_RUN_14_17.sql` | untouched | `30c363141f2c0214c9b9da7c0da821a9956f9b8e5cb432852ca02c59902c331b` | Previous V26.1 dry-run (preserved) |
| `BIZBOX_V26_2_DRY_RUN_14_18.sql` | 1,690 lines / 84,311 B | `f850a1e83bcb5ebcb6ed875e97c4c5a248d1d27b1f4fd2fcd7afbf6cf6097346` | **Standalone Dry-Run #14–#18 (`BEGIN;` ... `ROLLBACK;`, 0 `COMMIT;`)** |
| `BIZBOX_V26_2_POST_ROLLBACK_CHECK.sql` | 95 lines / 3,159 B | `bd558968f4277b993f8e6a650e997ae9211531650fa01f986e304fc687807958` | **Read-only (`SELECT`-only) post-rollback verification** |

---

## 3. Verification Results (Sandbox)

| Check | Result |
| --- | --- |
| `compile_applet` (Vite production build) | **PASS** |
| `lint_applet` (`tsc --noEmit`) | **PASS** (0 errors) |
| `node --check scripts/smoke-test.mjs` | **PASS** |
| `npm run test:v26_2` | **10 / 10 PASS** |
| `npm run test:v26` | **18 / 18 PASS** |
| `npm run test:v25` | **10 / 10 PASS** |
| `npm run test:v24` | **10 / 10 PASS** |
| `npm run test:v23` | **12 / 12 PASS** |
| `npm run test:v22_4` | **13 / 13 PASS** |
| `npm run test:v22_3` | **13 / 13 PASS** |
| `npm run test:v22` | **24 / 24 PASS** |
| `npm run test:v18` | **15 / 15 PASS** |
| `npm run test:tools` | **70 / 70 PASS** |
| `npm test` (unit suite) | **98 / 98 PASS** |
| `npm run i18n:parity` | **PASS** (23 namespaces × 5 locales `vi/en/zh/ja/ko`, 187 keys/locale) |
| `npm run i18n:leakage` | **PASS** (0 core violations, 0 advisory hits) |

### Static & Structural Safeguards Preserved
- **Historical migrations `#1–#17`:** untouched (verified by SHA-256 for `#14–#17`).
- **Commercial feature flags:** **19/19 strictly `false`** (payments, payouts, auto-publish, domain activation, live NEXO sync disabled).
- **Routing & Views:** `isDemoMode()`, `HelpPageView`, `BusinessWikiView`, and `CommercialLandingView` preserved (`168` routes).
- **CI Workflows:** ImageMagick installation preserved in both `.github/workflows/e2e-playwright.yml` and `.github/workflows/i18n-ci.yml`; `npm run test:v26_2` added to both workflows.

---

## 4. Manual Owner Dry-Run & Approval Checklist

> **Stop here for owner review before merging, deploying, or applying any production migration.**

1. Confirm the latest Supabase database backup archive is stored safely and readable (already reported completed by owner).
2. Open **Supabase SQL Editor** for project `dknrnzxwgqkfdtscrqkv`.
3. Run the entire contents of `BIZBOX_V26_2_DRY_RUN_14_18.sql` (`BEGIN;` → exact Migrations `#14–#18` → assertions → unconditional `ROLLBACK;`).
4. Verify the dry-run completes with **`0 WARN`, `0 FAIL`**, including active audit-trigger block tests, cross-tenant FK violation tests, independent reviewer constraint tests, and live-catalog `bizbox_v26_readiness_check()`.
5. Run `BIZBOX_V26_2_POST_ROLLBACK_CHECK.sql` (`SELECT`-only) and confirm **0** tables/objects from `#14–#18` persisted after `ROLLBACK;`.
6. Review PR diff and GitHub Actions CI (Chromium/Firefox/WebKit Playwright + `test:v26_2`).
7. **Only after explicit owner approval:** apply Migrations `#14 → #15 → #16 → #17 → #18` in exact order on Production, then merge and deploy `V26.2.0`.

---

## 5. Sandbox Limitations (Disclosed Honestly)

- **No live Supabase SQL execution:** This sandbox cannot connect to or execute SQL against `dknrnzxwgqkfdtscrqkv`. Execution of `BIZBOX_V26_2_DRY_RUN_14_18.sql` and `BIZBOX_V26_2_POST_ROLLBACK_CHECK.sql` must be performed manually by the owner in Supabase SQL Editor.
- **No local Playwright browser binaries:** Headless Chromium/Firefox/WebKit E2E runs execute in GitHub Actions (`.github/workflows/e2e-playwright.yml`), not inside this sandbox.
- **No GitHub push / Vercel deploy:** Changes remain in the current workspace for owner review; nothing has been pushed, merged, or deployed.
- **No `.git` metadata in sandbox:** Changed-file tracking is maintained via explicit manifest below rather than `git diff`.

---

## 6. Changed-File Manifest (V26.2)

- **Created:**
  - `supabase/migrations/20270104_v26_2_final_security_closure.sql`
  - `BIZBOX_V26_2_DRY_RUN_14_18.sql`
  - `BIZBOX_V26_2_POST_ROLLBACK_CHECK.sql`
  - `scripts/verify-v26-2-security-closure.ts`
  - `docs/V26_2_SECURITY_CLOSURE_REPORT.md`
- **Modified (Security & Reviewer Hardening):**
  - `src/lib/v24OnboardingEngine.ts` (`REVIEWER_REQUIRED` when `actorUserId` is blank on `approved`)
  - `api/v1/onboarding/index.ts` (HTTP `403 INVALID_REVIEWER_ID` on non-UUID `actorId` in non-DEMO `PATCH` approval)
- **Modified (Version `26.2.0` / `V26.2` / `18` Migrations & CI):**
  - `src/lib/releaseInfo.ts`, `package.json`, `package-lock.json`, `.env.example`, `CHANGELOG.md`
  - Core UI/router/tools/v26 version label references synced to `26.2.0` / `V26.2` / `18`
  - `scripts/verify-v18-foundation.ts`, `scripts/verify-v22-3-identity-rbac-mfa.ts`, `scripts/verify-v22-4-prod-ops.ts`, `scripts/verify-v23-commercial-membership.ts`, `scripts/verify-v25-hardening.ts`, `scripts/verify-v26-website-factory.ts`
  - `.github/workflows/e2e-playwright.yml`, `.github/workflows/i18n-ci.yml` (added `npm run test:v26_2`, ImageMagick preserved)
- **Explicitly Untouched:**
  - `supabase/migrations/` #1–#17, `BIZBOX_V26_1_DRY_RUN_14_17.sql`, `BIZBOX-staging.env`, all 19 commercial feature flags (`false`).
