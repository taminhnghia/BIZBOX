# BIZBOX 360 V18.0 / V18.1 — One-Time Service Setup Master Document

**Repository:** `https://github.com/taminhnghia/BIZBOX.git`  
**Target Deployment:** `https://bizbox-nine.vercel.app/`  
**Package Manager:** `npm` (`package-lock.json` committed; `bun.lock` removed in V18.1; `npm ci` enforced on GitHub Actions & Vercel)  
**Node.js Runtime:** `22.x` (`engines.node` in `package.json` & `.nvmrc`)  
**Environments:** `DEMO_MODE` → `CONNECTED_STAGING` → `PRODUCTION_MODE`

> **Zero Secrets Rule:** Do not commit secrets to Git and do not send API keys in chat. Enter every private variable directly in Vercel / Supabase dashboards.

---

## 1. Exact Setup Order & Cost Estimate

| # | Service | Registration URL | Required For | Estimated Initial Cost |
| :-: | :--- | :--- | :--- | :--- |
| 1 | **Supabase** (PostgreSQL + Auth + Storage) | https://supabase.com/dashboard | Staging & Prod | $0 (Free staging) / ~$25/mo (Pro prod w/ backups) |
| 2 | **Vercel** (Hosting + Serverless + Env) | https://vercel.com/dashboard | All | $0 (Hobby) / ~$20/mo (Pro commercial) |
| 3 | **Google OAuth** (via Supabase Auth) | https://console.cloud.google.com/apis/credentials | Recommended | $0 |
| 4 | **Resend** *(or SMTP)* | https://resend.com/ | Recommended | $0 (3,000 emails/mo free) |
| 5 | **Cloudflare Turnstile** | https://dash.cloudflare.com/ | Recommended | $0 (Free tier) |
| 6 | **Upstash Redis** | https://console.upstash.com/ | Recommended | $0 (Free tier) |
| 7 | **PayOS v2** | https://my.payos.vn/ | Only when payments approved | Per-transaction merchant fee (verify w/ PayOS) |
| 8 | **Gemini AI** *(server-side only)* | https://aistudio.google.com/ | Optional | Pay-as-you-go (deterministic fallback free) |
| 9 | **Sentry** | https://sentry.io/ | Optional | $0 (Free dev tier) |
| 10 | **Google Analytics 4** | https://analytics.google.com/ | Optional | $0 |
| 11 | **n8n Automation** | Self-host / https://n8n.io/ | Optional | $0 self-host |
| 12 | **9 NEXO Ecosystem Connectors** | Internal NEXO APIs | Deferred | Internal |

---

## 2. Environment Variables (Server vs Client Scope)

> **CRITICAL:** Never prefix server secrets (`DATABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `SESSION_SIGNING_KEY`, `GOOGLE_OAUTH_CLIENT_SECRET`, `RESEND_API_KEY`, `SMTP_PASSWORD`, `TURNSTILE_SECRET_KEY`, `UPSTASH_REDIS_REST_TOKEN`, `PAYOS_*`, `GEMINI_API_KEY`, `N8N_WEBHOOK_SECRET`) with `VITE_`.

| Group | Variable | Scope | Example / Value |
| :--- | :--- | :--- | :--- |
| Runtime | `APP_MODE`, `VITE_APP_MODE` | Server / Client | `CONNECTED_STAGING` or `PRODUCTION_MODE` |
| Runtime | `APP_URL` | Server | `https://bizbox-nine.vercel.app` |
| Guards | `FEATURE_ALLOW_DEMO_FALLBACK`, `FEATURE_DEMO_ROLE_SWITCH` | Server | **`false`** (mandatory outside demo) |
| Session | `SESSION_SIGNING_KEY` | Server | ≥32 random chars (`openssl rand -hex 32`) |
| Supabase | `DATABASE_URL`, `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` | Server | From Supabase Settings → API / Database |
| Supabase | `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` | Client | Public anon key only |
| OAuth | `GOOGLE_OAUTH_CLIENT_ID`, `GOOGLE_OAUTH_CLIENT_SECRET` | Server / Supabase | From Google Cloud Credentials |
| Email | `EMAIL_PROVIDER`, `RESEND_API_KEY`, `EMAIL_FROM`, `EMAIL_REPLY_TO` | Server | `resend` *(or `SMTP_HOST/PORT/USER/PASSWORD`)* |
| Turnstile | `TURNSTILE_SECRET_KEY`, `VITE_TURNSTILE_SITE_KEY` | Server / Client | From Cloudflare Turnstile |
| Redis | `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`, `API_RATE_LIMIT_PER_MINUTE` | Server | From Upstash console (`120`) |
| PayOS v2 | `PAYOS_CLIENT_ID`, `PAYOS_API_KEY`, `PAYOS_CHECKSUM_KEY`, `PAYOS_RETURN_URL`, `PAYOS_CANCEL_URL`, `PAYOS_WEBHOOK_URL` | Server | From my.payos.vn *(keep `FEATURE_LIVE_PAYMENTS=false`)* |
| AI | `AI_ENABLED`, `AI_PROVIDER`, `GEMINI_API_KEY`, `GEMINI_MODEL`, `AI_TIMEOUT_MS` | Server | `false`, `deterministic` by default |
| Ops | `SENTRY_DSN`, `VITE_SENTRY_DSN`, `VITE_GA_MEASUREMENT_ID`, `N8N_WEBHOOK_URL`, `N8N_WEBHOOK_SECRET` | Server / Client | Optional |
| Maps | `VITE_MAP_TILE_URL`, `VITE_MAP_API_KEY` | Client | Default OpenStreetMap |
| Commercial Flags | 13 flags (`FEATURE_LIVE_PAYMENTS`, `FEATURE_REAL_SETTLEMENT`, etc.) | Server | **All `false` until sign-off** |

---

## 3. SQL Migration Sequence (Apply in Exact Order)

1. `supabase/migrations/20261222_bizbox_v2_schema.sql`
2. `supabase/migrations/20261223_bizbox_v11_schema.sql`
3. `supabase/migrations/20261224_bizbox_v12_production.sql`
4. `supabase/migrations/20261224_v13_0_international_ecosystem.sql`
5. `supabase/migrations/20261225_bizbox_v12_2_ecosystem.sql`
6. `supabase/migrations/20261226_bizbox_v14_production_foundation.sql` *(enables RLS on 31 tables + immutable `v14_audit_logs` trigger + `v14_webhook_events` UNIQUE `(provider, event_id)`)*

- **Do NOT** run `supabase/seed_demo.sql` on `PRODUCTION_MODE`.
- Create 3 Storage buckets: `public-product-media` (public read, 5 MB), `private-verification-docs` (private signed URLs, 10 MB), `private-financial-docs` (private signed URLs, 15 MB).

---

## 4. Callback & Webhook Endpoints

- **Supabase / App OAuth Callback:** `https://<domain>/auth/callback`
- **Google OAuth Redirect URI (in Google Cloud):** `https://<project-ref>.supabase.co/auth/v1/callback`
- **PayOS Webhook:** `https://<domain>/api/webhooks/payos` *(POST, HMAC-SHA256 verified, idempotent via `v14_webhook_events`)*
- **PayOS Return / Cancel URLs:** `https://<domain>/orders?payment=return` & `https://<domain>/orders?payment=cancel` *(display only — never marks order paid)*

---

## 5. Connection Verification & Acceptance Checklist

- [ ] `/integration-control` shows `NOT_CONFIGURED` / `CONFIGURED` / `CONNECTED` / `CONNECTION_FAILED` / `DISABLED` accurately (zero secrets exposed).
- [ ] `BASE_URL=https://bizbox-nine.vercel.app npm run smoke` → **`151/151 PASS`** (including `404 JSON` on `/api/v1/nonexistent-endpoint`).
- [ ] GitHub Actions `i18n-quality-gate` and `playwright-browser-e2e` pass across **Chromium, Firefox, WebKit**.
- [ ] Auth test on staging: sign up, verify email, login, token refresh, logout revocation, Google OAuth, cross-org `403` isolation.
- [ ] PayOS sandbox test on staging: valid HMAC, invalid HMAC (`401`), tampered amount (`AMOUNT_MISMATCH`), duplicate replay (`duplicate: true`), return URL cannot mark paid.
- [ ] Legal counsel reviews Privacy Policy, Terms, Refund Policy, Dispute Resolution before flipping any commercial flag.

---

## 6. Backup, Restore & Rollback

- **Database:** Enable daily automated backups + PITR on Supabase Pro; practice restoring to a staging branch quarterly.
- **Application:** Instant rollback via Vercel → Deployments → select previous verified build → **Promote to Production** (<60s).
- **Emergency Payment Kill-Switch:** Set `FEATURE_LIVE_PAYMENTS=false` and redeploy immediately.
- **Schema Rollback:** Always write additive forward migrations or snapshot before destructive DDL.
