# BIZBOX V22.3.1 — Production Acceptance Report

**Release:** `22.3.1` (`V22.3.1`) · **Migrations:** `12`  
**Target Production:** `https://bizbox-nine.vercel.app/`  
**Backend & Auth:** Supabase `dknrnzxwgqkfdtscrqkv` (Firebase completely absent)

> **Honesty policy:** Items requiring live Vercel deployment, live Supabase SQL execution, real TOTP enrollment with TIM's authenticator app, GitHub push, or Google Cloud OAuth credentials are explicitly marked `BLOCKED` or `SKIPPED` — never falsely reported as `PASS`.

## V22.3.1 Root-Cause Fix Summary

Production ran the V22.3 Account Center UI, yet TIM's account did not surface `bizbox-platform` / `super_admin`. Audit against `supabase/migrations/20261226_bizbox_v14_production_foundation.sql` confirmed three exact root causes:

1. **Schema column mismatch on `public.v14_roles`:** The original table defines `code, name_vi, name_en, scope, requires_mfa, permissions` — **neither `display_name` nor `name` exists**.
   - `api/_shared/identityResolver.ts` queried `display_name` → PostgREST returned HTTP `400`.
   - `src/lib/supabaseClient.ts` queried `name` → PostgREST returned HTTP `400`.
   - `supabase/migrations/20261231_v22_3_rbac_mfa_and_demo_lock.sql` (`v22_3_get_my_identity`) selected `r.display_name`.
2. **Silent error swallowing:** Both server and client previously coerced PostgREST errors into empty `[]` membership lists and fell back to `individual_user` (`HTTP 200`).
3. **Hardened V22.3.1 behavior:**
   - All server, client, and SQL RPC queries now select the exact schema columns (`code, name_vi, name_en, scope, requires_mfa, permissions`).
   - Server validates `SUPABASE_SERVICE_ROLE_KEY` (role & matching Supabase project ref when JWT-formatted) and caller JWT `iss` project ref without blocking `sb_secret_...` keys.
   - Any error on `profile`, `memberships`, `organizations`, or `roles` (including missing joined org/role rows or invalid JSON) **fails closed** with HTTP `503` (`IDENTITY_AUTHORIZATION_VERIFICATION_FAILED` + explicit `failingStep`) and never falls back to `individual_user`.
   - Client displays a dedicated fail-closed verification error card (`authVerificationError`) with code, HTTP status, `failingStep`, and Retry button; header dropdown reflects unverified status instead of falsely displaying "Personal account".
   - Granted platform admin authority (`super_admin` on `bizbox-platform`) is clearly distinguished from MFA `aal2` session assurance (`admin_mfa_required_aal1` vs `verified_aal2`). `authorizeAdminWithMfa` continues to strictly block privileged admin actions at `aal1` (`403 MFA_AAL2_REQUIRED`).

## Verification Matrix

| Area | Status | Evidence / Notes |
| --- | --- | --- |
| Exact `v14_roles` schema alignment (`name_vi, name_en, requires_mfa`) across server, client & SQL RPC | **PASS** | Verified in `scripts/verify-v22-3-identity-rbac-mfa.ts` tests 1 & 12 |
| `super_admin` on `bizbox-platform` resolution & `BIZBOX 360` org display | **PASS** | Server & client resolve real org trading/legal name, slug, localized role name + `role_code` |
| Fail-closed error handling (`HTTP 503`, `failingStep`, zero silent `[]`/`individual_user` fallback) | **PASS** | Verified for `roles` HTTP 400, `memberships` HTTP 403, missing `organizations` row, and `SERVICE_KEY_PROJECT_MISMATCH` |
| Distinction between granted `super_admin` authority and MFA `aal2` verification | **PASS** | `mfaState`: `verified_aal2` vs `admin_mfa_required_aal1`; `authorizeAdminWithMfa` enforces `403 MFA_AAL2_REQUIRED` at `aal1` |
| Real TOTP MFA client REST integration (enroll, challenge, verify to `aal2`, unenroll) | **PASS** (code) / **BLOCKED** (live) | Live enrollment requires V22.3.1 deploy & TIM's authenticator app |
| Hard DEMO isolation, cross-tenant defense & zero hardcoded TIM account | **PASS** | Verified in tests 8, 9, 10, 11 & 12 |
| Non-destructive SQL migration #12 (`v22_3_get_my_identity` fixed) | **PASS** (file ready) / **BLOCKED** (live apply) | Run updated `supabase/migrations/20261231_v22_3_rbac_mfa_and_demo_lock.sql` in Supabase SQL Editor |
| Version parity (`22.3.1` / `V22.3.1` / `12` migrations) & 5-locale UI parity | **PASS** | Synced across `package.json`, `releaseInfo.ts`, Header/Footer, routes, tools & acceptance scripts |
| Google OAuth via Supabase | **BLOCKED** | Toggle is OFF and Client ID/Secret are empty in Supabase Dashboard |
| GitHub commit/push & live Vercel redeploy | **BLOCKED** | Workspace has no `.git` remote or Vercel deploy credentials |
| Live production `/api/v1/auth/me` & Playwright E2E | **SKIPPED** | Requires deploying V22.3.1 and confirming `SUPABASE_SERVICE_ROLE_KEY` matches `dknrnzxwgqkfdtscrqkv` |
