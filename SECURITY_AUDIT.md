# BIZBOX 360 V19.1.0 — Security Audit Report

**Audit Date:** 2026-12-26  
**Scope:** 7 SQL migrations (72 unique public tables), 3 Supabase Storage buckets, Auth UI/client, API security/PayOS/Resend adapters, runtime mode isolation, dependency vulnerabilities.

---

## 1. Executive Summary

| Domain | Status | Key Fix / Finding |
|---|---|---|
| SQL V11 UUID/TEXT Bug | **FIXED (code)** | Cast `audit_logs.org_id::text = public.bizbox_current_org_id()` in both `20261223_bizbox_v11_schema.sql` and `20261226_bizbox_v19_1_rls_and_storage_hardening.sql`. |
| RLS Policy Coverage (72 tables) | **FIXED (code)** | All **72 / 72** unique public tables now have explicit least-privilege policies defined (`0` tables left silently locked out or open). |
| `SECURITY DEFINER` & `search_path` | **FIXED (code)** | Hardened `bizbox_current_org_id`, `bizbox_current_role`, `bizbox_is_admin`, `v14_current_user_org_ids`, `v14_is_platform_admin`, `v14_is_finance_or_platform_admin` with `SECURITY DEFINER SET search_path = ''`; hardened `v14_set_updated_at` and `v14_block_audit_mutation` with `SET search_path = pg_catalog, public`. |
| JWT Claims Spoofing Prevention | **FIXED (code)** | `bizbox_current_role()` now reads `app_metadata ->> 'bizbox_role'` (server-only) instead of top-level JWT `role` (`authenticated`/`anon`). Browser signup never sends admin roles. |
| Self-Escalation Guard (Memberships) | **FIXED (code)** | `v12_org_memberships` and `v14_organization_memberships` `WITH CHECK` policies block non-admins from assigning `platform_admin`, `super_admin`, `finance_admin`, `moderator`, or `data_steward`. |
| Storage Bucket RLS (3 buckets) | **FIXED (code)** | Added `storage.objects` policies for `public-product-media`, `private-verification-docs`, and `private-financial-docs` enforcing `<org_id>/` prefix ownership; private buckets have zero public read; financial doc deletes are admin-only. |
| Sensitive Internal Tables | **LOCKED (default-deny)** | `v14_webhook_events`, `v14_financial_ledgers`, `v14_integration_configurations`, `v122_webhook_idempotency`, `v122_acquisition_queue`, `v122_simulated_revenue`, `v122_simulated_fund_ledgers` allow admin SELECT only (zero client writes). |
| Auth Portal & Demo Role Guard | **FIXED (code)** | Visible **Đăng nhập / Đăng ký** buttons on desktop & mobile; individual/business signup; OAuth callback hash scrub; real sign-out; demo role switcher hidden when `APP_MODE !== 'DEMO_MODE'`. |
| PayOS Payment & Webhook Safety | **VERIFIED (unit/contract)** | HMAC-SHA256 `timingSafeEqual`, deterministic positive `orderCode`, amount reconciliation, replay rejection, blocks client `amountVnd` outside demo, `FEATURE_LIVE_PAYMENTS=false` locked. |
| Resend Email `DEMO_MODE` Guard | **FIXED (code)** | `dispatchTransactionalEmail` suppresses real outbound Resend requests during `DEMO_MODE` (`queued_demo_suppressed`) unless explicitly opted in. |
| Live Supabase SQL Execution | **EXTERNAL_PENDING** | Must be executed manually by project owner in Supabase SQL Editor (`BIZBOX_FINAL_SECURITY.sql` — authoritative single-file V19.2 consolidation). |

### V19.2 Final Security Fix (`BIZBOX_FINAL_SECURITY.sql` + `BIZBOX-staging.env.example`)
- **Single Authoritative SQL File:** `/BIZBOX_FINAL_SECURITY.sql` consolidates all **72 / 72** public table policies (**184** unique idempotent policies, every `CREATE POLICY` paired with `DROP POLICY IF EXISTS`, zero `FOR ALL` without `WITH CHECK`).
- **`SECURITY DEFINER` Hardening:** All **12** functions set explicit `search_path`, `REVOKE ALL ... FROM PUBLIC`, and all **9** `SECURITY DEFINER` helpers additionally `REVOKE ALL ... FROM anon` before `GRANT EXECUTE TO authenticated, service_role`.
- **`anon` / `authenticated` Split:** Public catalog `SELECT` policies split into `TO anon` (pure-column checks, zero helper calls) and `TO authenticated` (helper-verified) so anonymous reads never fail with `permission denied`.
- **Active Membership & Anti-Escalation:** Helpers check active membership status across `v14_organization_memberships`, `memberships`, and `v12_org_memberships`; `bizbox_current_org_id()` verifies active membership; non-admins cannot self-assign privileged roles or set `status = 'active'`; anti-tampering trigger `bizbox_guard_privileged_columns()` protects 9 tables.
- **Zero GUCs / Zero `user_metadata` / Zero UUID-TEXT Mismatches:** Removed `app.*` GUCs, zero `user_metadata` reads, explicit `::text` casts across UUID/TEXT comparisons.
- **Storage & Staging Template:** All 3 buckets enforce active-membership prefix checks, path-traversal guards, no public read on private buckets, and admin-only DELETE on private verification/financial docs. Created `/BIZBOX-staging.env.example` (placeholder-only, zero secrets, `FEATURE_LIVE_PAYMENTS=false`).

---

## 2. Detailed Findings & Mitigations

### 2.1 Critical Bug Fixed — V11 `audit_logs` UUID = TEXT
- **Root Cause:** `20261222_bizbox_v2_schema.sql` created `public.audit_logs.org_id` as `UUID`. `20261223_bizbox_v11_schema.sql` defined `bizbox_current_org_id()` returning `TEXT`, so line 265 (`org_id = public.bizbox_current_org_id()`) threw `operator does not exist: uuid = text`.
- **Fix:** Cast `org_id::text = public.bizbox_current_org_id()` and wrapped V11 policy statements with `DROP POLICY IF EXISTS` for safe re-execution.

### 2.2 Role & Tenant Claim Hardening
- **Risk:** Reading top-level JWT `role` returns PostgREST role (`authenticated`, `anon`, `service_role`), not BIZBOX application role; `user_metadata` is editable by end users.
- **Fix:** Read exclusively `request.jwt.claims -> 'app_metadata' ->> 'bizbox_role'` (fallback `app_metadata ->> 'role'`, default `'viewer'`). Cross-checked against `public.v14_organization_memberships` with `status = 'active'`.

### 2.3 Locale Constraint Drift
- **Finding:** `v12_super_accounts.preferred_locale` allowed only `('vi', 'en', 'zh', 'ja')`, rejecting Korean (`'ko'`).
- **Fix:** Safe `DO $$` constraint replacement adding `'ko'` non-destructively.

### 2.4 Client-Side & API Boundary Hygiene
- Zero `SUPABASE_SERVICE_ROLE_KEY`, `PAYOS_CHECKSUM_KEY`, `PAYOS_API_KEY`, `RESEND_API_KEY`, or `SESSION_SIGNING_KEY` references in browser bundles or `BIZBOX-staging.env`.
- `api/_shared/security.ts` rejects forged `x-bizbox-org-id` / `x-bizbox-demo-role` headers and invalid Bearer tokens outside `DEMO_MODE`.
- `api/v1/payments/payos-link.ts` returns `503 PAYMENT_DB_REQUIRED` outside `DEMO_MODE` until PostgreSQL order lookup is attached.
- `api/webhooks/payos.ts` returns `503 DURABLE_WEBHOOK_LEDGER_REQUIRED` outside `DEMO_MODE` until durable `v14_webhook_events` writes are attached.

### 2.5 Remaining Pre-Production Risks (Honest Disclosure)
1. **Unapplied Migration:** V19.1 SQL migration is committed in repo; live Supabase DB still needs manual execution in SQL Editor.
2. **Missing `DATABASE_URL` in Vercel:** `supabase-database` shows `NOT_CONFIGURED` until the pooler URI is added in Vercel Environment Variables.
3. **Browser-Side Supabase Env Check:** Verify `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are set in Vercel before switching to `CONNECTED_STAGING` so client Auth calls connect cleanly.
4. **Live Payments:** Keep `FEATURE_LIVE_PAYMENTS=false` until durable PostgreSQL payment/webhook writer integration tests pass against staging.
