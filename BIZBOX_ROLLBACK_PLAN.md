# BIZBOX 360 V19.0.0-RC.2 — Rollback & Recovery Plan

## 1. Emergency Feature Freeze (Fastest — < 1 minute)
If a commercial or integration issue occurs after staging/production activation:
1. In **Vercel Dashboard → Environment Variables**, set the affected `FEATURE_*` flag (e.g., `FEATURE_LIVE_PAYMENTS`, `FEATURE_LIVE_ECOSYSTEM_SYNC`, `AI_ENABLED`) to **`false`**.
2. Trigger **Redeploy** (or **Instant Rollback** in Vercel Deployments).
3. Verify via `GET /api/v1/version` (`featureFlagsEnabledCount`) and `GET /api/v1/health`.

## 2. Application Deployment Rollback (< 2 minutes)
1. Open **Vercel Dashboard → Deployments**.
2. Select the last verified deployment (e.g., **`19.0.0-RC.1-demo`** — verified `152/152` smoke tests).
3. Click **`...` → Instant Rollback**.
4. Confirm `GET /api/v1/health` returns expected previous version and `BASE_URL=https://bizbox-nine.vercel.app npm run smoke` matches baseline.

## 3. Database Migration Safety & Recovery (Supabase PostgreSQL)
- **Prevention:** All 6 SQL migrations in `supabase/migrations/` are additive and include RLS/execution guards. **Never** execute destructive `DROP DATABASE` / `TRUNCATE` resets in production.
- **Backup Before Any Production Change:** Take a Supabase manual backup / verify Point-in-Time Recovery (Pro tier) before running new migrations.
- **Rollback Strategy:** Prefer forward-fix additive migrations over destructive down-migrations. If a table/constraint must be rolled back, follow the documented rollback comments at the bottom of the corresponding migration file while `APP_MODE` is paused or commercial flags are `false`.
- **Reconciliation Check:** After any rollback involving orders/payments, audit `v14_webhook_events` and transaction audit logs before re-enabling `FEATURE_LIVE_PAYMENTS`.
