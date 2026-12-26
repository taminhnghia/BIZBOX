# BIZBOX 360 V17.0-RC — Production Operations Runbook

## 1. Monitoring & Health Checks
- Primary health endpoint: `GET /api/v1/health` (checks `status`, `version`, `mode`, `envValid`, `featureFlags`).
- Integration status endpoint: `GET /api/v1/integrations/control` (admin view `/integration-control`).
- Recommended monitoring: Sentry (`SENTRY_DSN` / `VITE_SENTRY_DSN`), Vercel Runtime Logs, and uptime ping every 5 minutes on `/api/v1/health`.

## 2. Backup & Recovery (Supabase PostgreSQL)
- Enable daily automated backups + Point-in-Time Recovery (PITR) on Supabase Pro before enabling `REAL_CUSTOMER_DATA`.
- Keep all 6 SQL migrations versioned in `supabase/migrations/`.
- Test full schema restore to a staging branch quarterly; verify rollback steps before applying new DDL migrations.

## 3. Deployment & Instant Rollback (Vercel)
- Every push to `main` builds with `npm run build` and deploys via Vercel.
- **Rollback procedure:** Vercel Dashboard → Deployments → select last verified green deployment → **Promote to Production** (under 60 seconds).
- **Emergency payment kill-switch:** Set `FEATURE_LIVE_PAYMENTS="false"` and redeploy immediately if webhook anomalies occur.

## 4. Incident Severity & Response
- **SEV-1 (Outage / Payment / Security Leak):** Disable affected feature flag, promote last good deployment, rotate affected env keys in Vercel/Supabase, log incident in Admin Audit Log.
- **SEV-2 (API Degradation / Third-Party Timeout):** Verify `/integration-control`, confirm deterministic AI / cached fallbacks are serving traffic, retry idempotent jobs once upstream recovers.
- **SEV-3 (UI / Translation Defect):** Capture screenshot + locale + route, fix in branch, pass all automated gates + Playwright CI before merging.

## 5. Admin Access & Customer Support Hygiene
- Grant admin roles strictly via verified Supabase Auth claims — never trust client-submitted roles.
- Keep `DEMO_MODE` isolated from commercial databases; demo accounts must never access customer data.
- Respond to data export/deletion requests within `GDPR_DELETION_SLA_DAYS` (default `30` days; confirm against local legal counsel).
- Legal documents requiring owner/counsel sign-off before Go-Live: Privacy Policy, Terms of Use, Payment/Refund Policy, Marketplace Seller Agreement, Complaint & Dispute Procedure.
