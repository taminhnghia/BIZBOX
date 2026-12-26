# BIZBOX 360 V18.2.0 — One-Time Service Setup Master Guide

**Repository:** `https://github.com/taminhnghia/BIZBOX.git`  
**Target Deployment:** `https://bizbox-nine.vercel.app/`  
**Toolchain:** Node.js **`22.x`** (`engines.node` + `.nvmrc`), **`npm ci`** (`package-lock.json` only; `bun.lock` removed)  
**Zero-Secrets Rule:** Never commit secrets to Git and never send keys in chat. Enter every private value directly in Supabase / Vercel dashboards.

---

## 1. Exact Setup Sequence & Free-Tier Limits
| Step | Service | Where to Obtain Credentials | Free-Tier Limits / Notes | Scope |
| :-: | :--- | :--- | :--- | :--- |
| 1 | **Supabase** (DB, Auth, Storage) | https://supabase.com/dashboard → Project Settings → API / Database | Free tier pauses after inactivity; Pro (~$25/mo) recommended for production backups | Server + Public anon |
| 2 | **Vercel** (Hosting + Serverless) | https://vercel.com/dashboard → Project Settings → Environment Variables | Pin Node.js **`22.x`**, Root Dir `.`, `npm ci`, `npm run build`, output `dist` | Platform |
| 3 | **Google OAuth** | https://console.cloud.google.com/apis/credentials | Enable Authorized Redirect URI pointing to Supabase Auth callback | Supabase Auth |
| 4 | **Resend** *(or SMTP)* | https://resend.com/api-keys | ~3,000 emails/mo free; verify sender domain DNS (`SPF`/`DKIM`) | Server-only |
| 5 | **Cloudflare Turnstile** | https://dash.cloudflare.com/ → Turnstile | Free bot protection for registration/RFQ/contact forms | Mixed |
| 6 | **Upstash Redis** | https://console.upstash.com/ | Free serverless tier for distributed rate limiting & replay cache | Server-only |
| 7 | **PayOS v2** | https://my.payos.vn/ | Keep `FEATURE_LIVE_PAYMENTS=false` until staging webhook test passes | Server-only |
| 8 | **Google Gemini** *(optional)* | https://aistudio.google.com/ | Pay-as-you-go; deterministic fallback active when disabled | Server-only |
| 9 | **Sentry** *(optional)* | https://sentry.io/ | Free developer error-tracking tier | Server-only |
| 10 | **GA4** *(optional)* | https://analytics.google.com/ | Consent-gated public measurement ID | Client public |
| 11 | **n8n / 9 NEXO Connectors** *(optional)* | Self-hosted / partner API portals | Keep `FEATURE_LIVE_ECOSYSTEM_SYNC=false` until signed contract verified | Server-only |

## 2. Environment Variables by Scope (Configure in Vercel)
- **Runtime & Guards:** `APP_MODE=CONNECTED_STAGING` (or `PRODUCTION_MODE`), `VITE_APP_MODE`, `APP_URL=https://bizbox-nine.vercel.app`, `FEATURE_ALLOW_DEMO_FALLBACK=false`, `FEATURE_DEMO_ROLE_SWITCH=false`, `SESSION_SIGNING_KEY` (`openssl rand -hex 32`, ≥32 chars).
- **Supabase:** `STAGING_DATABASE_URL` / `DATABASE_URL`, `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` *(server-only!)*, `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`.
- **Messaging & Security:** `EMAIL_PROVIDER=resend`, `RESEND_API_KEY`, `EMAIL_FROM`, `TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY`, `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`.
- **PayOS v2 (disabled initially):** `PAYOS_CLIENT_ID`, `PAYOS_API_KEY`, `PAYOS_CHECKSUM_KEY`, `PAYOS_RETURN_URL`, `PAYOS_CANCEL_URL`, `PAYOS_WEBHOOK_URL=https://bizbox-nine.vercel.app/api/webhooks/payos`.
- **Optional AI/Observability:** `AI_ENABLED=false`, `AI_PROVIDER=deterministic`, `GEMINI_API_KEY`, `GEMINI_MODEL`, `SENTRY_DSN`, `VITE_GA_MEASUREMENT_ID`, `N8N_WEBHOOK_URL`, `N8N_WEBHOOK_SECRET`.

## 3. Repeatable Database Migration Sequence (6 SQL Files)
Apply **in exact order** inside Supabase SQL Editor (dedicated Staging project first — **never** run destructive resets in production):
1. `supabase/migrations/20261222_bizbox_v2_schema.sql`
2. `supabase/migrations/20261223_bizbox_v11_schema.sql`
3. `supabase/migrations/20261224_bizbox_v12_production.sql`
4. `supabase/migrations/20261224_v13_0_international_ecosystem.sql`
5. `supabase/migrations/20261225_bizbox_v12_2_ecosystem.sql`
6. `supabase/migrations/20261226_bizbox_v14_production_foundation.sql`

## 4. Auth Redirect URLs, Storage & Webhooks
- **Supabase Auth Redirect URLs:** `https://bizbox-nine.vercel.app/auth/callback` (and staging preview domain if used).
- **Storage Buckets (3 specs from `GET /api/v1/storage/upload-policy`):** public media bucket (images only, MIME/size limits) + private signed verification & financial document buckets (RLS org-scoped).
- **Webhook URL:** `https://bizbox-nine.vercel.app/api/webhooks/payos` (HMAC-SHA256 verified, durable `(provider, event_id)` idempotency).
- **DNS:** Configure `CNAME`/`A` per Vercel Domains tab + `SPF`/`DKIM` for Resend sender domain.

## 5. Post-Setup Verification & Production Activation Gate
1. Confirm `GET /api/v1/version` reports `mode: "CONNECTED_STAGING"`, `databaseConfigured: true`, `secretsExposed: false`.
2. Open `/integration-control` and execute non-destructive connection tests — never trust env presence alone.
3. Run `BASE_URL=<staging-url> npm run smoke` and full Playwright CI matrix.
4. Keep all 13 `FEATURE_*` flags `false` until legal review, RLS tenant-isolation test, PayOS sandbox reconciliation, and owner sign-off complete. See `BIZBOX_ROLLBACK_PLAN.md` for recovery steps.
