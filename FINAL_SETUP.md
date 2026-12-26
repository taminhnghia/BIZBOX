# BIZBOX 360 V19.1.0 — Final One-Time Activation Guide

This guide preserves all infrastructure you already provisioned (**72 Supabase tables**, **3 Storage buckets**, **Supabase Auth**, **Resend SMTP**, **PayOS credentials**, and **21 Vercel env vars**). Do **not** recreate or overwrite existing services.

---

## Step 1 — Push V19.1.0 to GitHub

Push this repository update to `main` on `https://github.com/taminhnghia/BIZBOX.git`. Vercel will automatically rebuild with Node.js `22.x`.

Verify after deployment:
- `GET https://bizbox-nine.vercel.app/api/v1/version` returns `version: "19.1.0-demo"` (until Step 3 switches `APP_MODE`) and `migrationsCount: 7`.
- Header clearly shows **Đăng nhập** / **Đăng ký** buttons on desktop & mobile.

---

## Step 2 — Run the Additive V19.1 Security Migration in Supabase

Open **Supabase Dashboard → SQL Editor → New Query**, paste the full contents of:

```
supabase/migrations/20261226_bizbox_v19_1_rls_and_storage_hardening.sql
```

Click **Run**. It is **100% additive & idempotent** (zero `DROP TABLE`, zero `TRUNCATE`, zero `DISABLE ROW LEVEL SECURITY`).

What it fixes immediately:
1. Fixes V11 `audit_logs` UUID/TEXT error (`org_id::text = public.bizbox_current_org_id()`).
2. Hardens helper functions (`SECURITY DEFINER`, fixed `search_path`, reads server-controlled `app_metadata` instead of spoofable top-level JWT `role` / `user_metadata`).
3. Adds `'ko'` to V12 `preferred_locale` constraint.
4. Adds least-privilege RLS policies for all previously unpolicied tables (**72/72 tables covered**).
5. Blocks self-assignment of `platform_admin` / `super_admin` / `finance_admin` / `moderator`.
6. Adds `storage.objects` ownership policies for all 3 exact buckets:
   - `public-product-media` (public read, org-prefix write)
   - `private-verification-docs` (private, signed URLs only, org-prefix or admin)
   - `private-financial-docs` (private, signed URLs only, admin-only delete)

### Optional Read-Only Verification Query (Run Right After)
Uncomment Section 9 of the migration file and run:
- Query (A) must return **0 rows** (zero public tables with RLS enabled and zero policies).
- Query (B) must return **0 rows** (zero public tables with RLS disabled).
- Query (C) (`BEGIN; ... ROLLBACK;`) verifies cross-tenant isolation safely without writing any data.

---

## Step 3 — Confirm Environment Variables in Vercel (No Reconfiguration Needed)

Live inspection of `/api/v1/integrations/control` confirmed your existing services already have variables present:
- `supabase-auth`, `supabase-storage`, `supabase-realtime`, `resend` → `CONFIGURED_UNVERIFIED`
- `payos` → `DISABLED` (credentials present, locked safely by `FEATURE_LIVE_PAYMENTS=false`)
- `supabase-database` → `NOT_CONFIGURED` (**only missing `DATABASE_URL`**)

To activate `CONNECTED_STAGING` safely:
1. In **Vercel → Project Settings → Environment Variables**, add:
   - `DATABASE_URL` (from Supabase → Connect → Transaction/Session pooler URI)
   - Confirm public browser vars `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` exist for browser-side Auth sign-in/signup
2. Set non-secret flags from `BIZBOX-staging.env`:
   - `APP_MODE=CONNECTED_STAGING`
   - `ALLOW_DEMO_FALLBACK=false`
   - `FEATURE_DEMO_ROLE_SWITCH=false`
   - Keep `FEATURE_LIVE_PAYMENTS=false` and `FEATURE_REAL_CUSTOMER_DATA=false`
3. Trigger a Vercel **Redeploy** so build-time `VITE_*` variables and runtime `APP_MODE` take effect.

---

## Step 4 — Post-Activation Smoke Checklist

- [ ] `GET /api/v1/version` reports `19.1.0-staging` and `databaseConfigured: true`.
- [ ] `GET /api/v1/auth/config` reports `mode: "CONNECTED_STAGING"`, `supabaseConfigured: true`, `demoRoleSwitchAllowed: false`.
- [ ] Register a test individual account + business account via `/register`, verify email via Resend, sign in via `/login`, and confirm sign-out clears the session.
- [ ] Confirm demo role dropdown is locked/hidden in the header Account menu.
- [ ] Keep `FEATURE_LIVE_PAYMENTS=false` until commercial PayOS webhook reconciliation with durable `v14_webhook_events` and legal sign-off are complete.

---

## Rollback

- **Vercel:** Revert to previous deployment in Vercel Deployments UI or set `APP_MODE=DEMO_MODE`.
- **Database:** V19.1 migration is purely additive policy hardening; no data or tables are deleted or altered.
