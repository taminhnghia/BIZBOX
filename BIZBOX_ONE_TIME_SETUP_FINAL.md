# BIZBOX 360 V19.0.0-RC.2 — Final One-Time Setup Wizard

**Never paste private keys into chat.** Configure all private values directly in Supabase and Vercel dashboards.

## Exact 12-Step Owner Setup Sequence
1. **Supabase** *(Mandatory for Staging/Prod)* — https://supabase.com/dashboard → Create Staging project (then separate Prod project). Copy `DATABASE_URL` / `STAGING_DATABASE_URL`, `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` *(private)*, plus `VITE_SUPABASE_URL` & `VITE_SUPABASE_ANON_KEY` *(public)*. Run all 6 migrations in `supabase/migrations/` in chronological order.
2. **Vercel Env Vars** — https://vercel.com/dashboard → Project Settings → confirm Node **`22.x`**, Root `.`, `npm ci`, `npm run build`, output `dist`. Set `APP_MODE=CONNECTED_STAGING`, `VITE_APP_MODE=CONNECTED_STAGING`, `APP_URL=https://bizbox-nine.vercel.app`, `FEATURE_ALLOW_DEMO_FALLBACK=false`, `FEATURE_DEMO_ROLE_SWITCH=false`, `SESSION_SIGNING_KEY` (`openssl rand -hex 32`).
3. **Google OAuth** *(Recommended)* — https://console.cloud.google.com/apis/credentials → Create OAuth client; add Supabase Auth callback URI; configure `GOOGLE_OAUTH_CLIENT_ID` / `GOOGLE_OAUTH_CLIENT_SECRET` *(private)* in Supabase Auth.
4. **Resend or SMTP** *(Recommended)* — https://resend.com/api-keys → Verify domain DNS (`SPF`/`DKIM`). Set `EMAIL_PROVIDER=resend`, `RESEND_API_KEY` *(private)*, `EMAIL_FROM` *(public)*.
5. **Cloudflare Turnstile** *(Recommended)* — https://dash.cloudflare.com/ → Set `TURNSTILE_SITE_KEY` *(public)* and `TURNSTILE_SECRET_KEY` *(private)*.
6. **Upstash Redis** *(Recommended)* — https://console.upstash.com/ → Set `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` *(private)*.
7. **PayOS v2** *(Disabled until approved)* — https://my.payos.vn/ → Set `PAYOS_CLIENT_ID`, `PAYOS_API_KEY`, `PAYOS_CHECKSUM_KEY` *(private)*, `PAYOS_RETURN_URL`, `PAYOS_CANCEL_URL`, `PAYOS_WEBHOOK_URL=https://bizbox-nine.vercel.app/api/webhooks/payos`. Keep **`FEATURE_LIVE_PAYMENTS=false`** during initial setup.
8. **Google Gemini** *(Optional)* — https://aistudio.google.com/ → Set `AI_ENABLED=true`, `AI_PROVIDER=gemini`, `GEMINI_API_KEY` *(private)*, `GEMINI_MODEL`. Deterministic fallback stays active otherwise.
9. **Sentry** *(Optional)* — https://sentry.io/ → Set `SENTRY_DSN` *(private)*.
10. **Google Analytics 4** *(Optional)* — https://analytics.google.com/ → Set `VITE_GA_MEASUREMENT_ID` *(public)*.
11. **n8n Automation** *(Optional)* — Self-hosted or cloud → Set `N8N_WEBHOOK_URL`, `N8N_WEBHOOK_SECRET` *(private)*.
12. **9 NEXO Ecosystem Connectors** *(Optional/Deferred)* — Partner portals → Set `<CONNECTOR>_API_URL`; keep `FEATURE_LIVE_ECOSYSTEM_SYNC=false` until signed contract tests pass.

## Verify & Rollback
- Check `GET /api/v1/version` (`mode`, `databaseConfigured`, `secretsExposed: false`).
- Open `/integration-control` and run non-destructive tests (verify `CONFIGURED_UNVERIFIED` → `CONNECTED` only after live handshake).
- To disable any integration instantly: set its `FEATURE_*` flag (or `AI_ENABLED`) to `false` and redeploy; see `BIZBOX_ROLLBACK_PLAN.md`.
