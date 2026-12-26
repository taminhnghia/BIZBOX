# BIZBOX 360 V17.1 — One-Time Service Setup Master Guide

**Repository:** `https://github.com/taminhnghia/BIZBOX.git`  
**Target Deployment:** `https://bizbox-nine.vercel.app/`  
**Package Manager:** `npm` (`package-lock.json` committed; `npm ci` enforced on GitHub Actions & Vercel)  
**Environments:** `DEMO_MODE` (default — zero real billing) → `CONNECTED_STAGING` → `PRODUCTION_MODE`

> **Security Rule:** Never commit secrets to Git and never send API keys through chat. Configure every private variable directly in the Vercel or Supabase dashboard.

---

## Step-by-Step One-Time Activation Order (Low-Cost First)

### 1. Supabase (PostgreSQL + Auth + Storage) — *Required for Staging/Prod*
- **Portal:** https://supabase.com/dashboard
- **Purpose:** Persistent database (73 tables across 6 migrations), Auth, RLS tenant isolation, Storage.
- **Steps:**
  1. Create a project (Free tier for `CONNECTED_STAGING`, Pro for `PRODUCTION_MODE` with daily backups/PITR).
  2. Apply all 6 migrations in `supabase/migrations/` in filename order (do **NOT** run `seed_demo.sql` on production).
  3. Create 3 Storage buckets: `public-product-media` (public read), `private-verification-docs` (private), `private-financial-docs` (private).
  4. Verify RLS is enabled on every customer/org table before enabling `REAL_CUSTOMER_DATA`.
- **Env Vars:** `DATABASE_URL`, `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` *(server-only)*, `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`.
- **Where to find:** Project Settings → API / Database → Connection string (pooled/SSL).
- **Redirect URL:** `https://<domain>/auth/callback`
- **Verify:** `/integration-control` shows `connected`; run cross-tenant RLS check with 2 test org accounts.
- **Fallback / Alternative:** Self-hosted PostgreSQL / Neon (requires separate Auth & Storage).

### 2. Vercel Environment & Custom Domain — *Required*
- **Portal:** https://vercel.com/dashboard
- **Build Config (locked in `vercel.json`):** Install `npm ci`, Build `npm run build`.
- **Env Vars:** `APP_MODE`, `VITE_APP_MODE`, `APP_URL`, `SESSION_SIGNING_KEY` (≥32 random chars), `FEATURE_ALLOW_DEMO_FALLBACK=false`, `FEATURE_DEMO_ROLE_SWITCH=false`.
- **DNS:** Add domain in Vercel → Domains → create `A`/`CNAME` records shown in dashboard.
- **Verify:** `BASE_URL=https://<domain> npm run smoke` → **151/151 PASS**.

### 3. Google OAuth (via Supabase Auth) — *Recommended*
- **Portal:** https://console.cloud.google.com/apis/credentials
- **Steps:** Create OAuth 2.0 Client ID (Web app) → add Supabase callback URL → paste Client ID/Secret into Supabase Auth → Providers → Google.
- **Redirect URL:** `https://<project-ref>.supabase.co/auth/v1/callback`
- **Env Vars:** `GOOGLE_OAUTH_CLIENT_ID`, `GOOGLE_OAUTH_CLIENT_SECRET` (free tier).

### 4. Transactional Email (Resend or SMTP) — *Recommended*
- **Portal:** https://resend.com/ (Free tier: 3,000 emails/month)
- **Steps:** Add sender domain → configure **SPF, DKIM, DMARC** DNS records → create API key.
- **Env Vars:** `EMAIL_PROVIDER=resend`, `RESEND_API_KEY`, `EMAIL_FROM`, `EMAIL_REPLY_TO` *(or `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD` for SMTP)*.
- **Alternative:** Brevo / Postmark / Google Workspace SMTP.

### 5. Cloudflare Turnstile (Anti-Bot) — *Recommended (Free Tier)*
- **Portal:** https://dash.cloudflare.com/ → Turnstile
- **Steps:** Add allowed hostnames (`bizbox-nine.vercel.app`, custom domain).
- **Env Vars:** `TURNSTILE_SECRET_KEY` *(server-only)*, `VITE_TURNSTILE_SITE_KEY` *(public)*.
- **Note:** Fails closed outside `DEMO_MODE` if unset.

### 6. Upstash Redis (Distributed Rate Limiting) — *Recommended (Free Tier)*
- **Portal:** https://console.upstash.com/
- **Env Vars:** `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`, `API_RATE_LIMIT_PER_MINUTE=120`.
- **Fallback:** In-memory limiter works only on single-instance `DEMO_MODE`.

### 7. PayOS v2 Payment Gateway — *Locked Off Until Staging QA & Legal Approval*
- **Portal:** https://my.payos.vn/
- **Env Vars:** `PAYOS_CLIENT_ID`, `PAYOS_API_KEY`, `PAYOS_CHECKSUM_KEY` *(server-only)*, `PAYOS_RETURN_URL`, `PAYOS_CANCEL_URL`, `PAYOS_WEBHOOK_URL`.
- **Webhook URL:** `https://<domain>/api/webhooks/payos`
- **Safety:** Always keep `FEATURE_LIVE_PAYMENTS=false` until HMAC verification, replay protection, and legal review pass on `CONNECTED_STAGING`.

### 8. Gemini AI (Server-Side Proxy Only) — *Optional*
- **Portal:** https://aistudio.google.com/
- **Env Vars:** `AI_ENABLED=true`, `AI_PROVIDER=gemini`, `GEMINI_API_KEY` *(server-only)*, `GEMINI_MODEL=gemini-helium`, `AI_TIMEOUT_MS=12000`.
- **Fallback:** Deterministic 5-language rules run automatically when disabled or on timeout.

### 9. Monitoring, Analytics & Automation — *Optional*
- **Sentry:** `SENTRY_DSN`, `VITE_SENTRY_DSN` (Free tier error monitoring).
- **GA4:** `VITE_GA_MEASUREMENT_ID` (disable indexing via `VITE_PUBLIC_INDEXING_ENABLED=false` on staging).
- **n8n:** `N8N_WEBHOOK_URL`, `N8N_WEBHOOK_SECRET`.

### 10. Maps (OpenStreetMap / Leaflet) — *Active*
- Built-in Leaflet renderer with graceful offline tile fallback. Optional paid tile provider via `VITE_MAP_TILE_URL`, `VITE_MAP_API_KEY`. Always retain `© OpenStreetMap contributors` attribution.

### 11. 9 NEXO Ecosystem Connectors — *Deferred*
- Guarded behind disabled `ENABLE_CONNECTOR_*` flags until individual partner contracts & `*_API_URL` endpoints are ready.

---

## Single Final Verification Pass After Setup
1. Open `/integration-control` as Admin → verify live connectivity statuses (zero secret values shown).
2. Run `BASE_URL=https://<domain> npm run smoke` → **151/151 PASS**.
3. Run GitHub Actions `playwright-browser-e2e` across Chromium, Firefox, and WebKit.
4. Keep all 13 commercial feature flags `false` until explicit owner sign-off.
