# BIZBOX 360 V17.0-RC — One-Time Service Setup Master Guide

Target deployment: `https://bizbox-nine.vercel.app/`  
Environments: **`DEMO_MODE`** (default, zero real billing), **`CONNECTED_STAGING`**, **`PRODUCTION_MODE`**.  
**Rule:** Never commit secrets to Git and never send secret keys in chat. Configure all private variables directly in Vercel / Supabase dashboards.

## Complete Service Setup Matrix (Low-Cost First)

| Order | Service | Portal | Required? | Key Env Vars | Webhook / Redirect |
| :---: | :--- | :--- | :---: | :--- | :--- |
| 1 | **Supabase (DB + Auth + Storage)** | https://supabase.com/dashboard | **Required for Staging/Prod** | `DATABASE_URL`, `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` | Auth callback: `https://<domain>/auth/callback` |
| 2 | **Vercel Environment & Domain** | https://vercel.com/dashboard | **Required** | `APP_MODE`, `VITE_APP_MODE`, `APP_URL`, `SESSION_SIGNING_KEY`, `FEATURE_ALLOW_DEMO_FALLBACK=false`, `FEATURE_DEMO_ROLE_SWITCH=false` | Production domain DNS CNAME/A per Vercel UI |
| 3 | **Google OAuth (via Supabase)** | https://console.cloud.google.com/ | Recommended | `GOOGLE_OAUTH_CLIENT_ID`, `GOOGLE_OAUTH_CLIENT_SECRET` | `https://<project>.supabase.co/auth/v1/callback` |
| 4 | **Email (Resend or SMTP)** | https://resend.com/ | Recommended | `EMAIL_PROVIDER`, `RESEND_API_KEY` *(or `SMTP_*`)*, `EMAIL_FROM` | Configure SPF/DKIM/DMARC DNS records |
| 5 | **Cloudflare Turnstile** | https://dash.cloudflare.com/ | Recommended (Free tier) | `TURNSTILE_SECRET_KEY`, `VITE_TURNSTILE_SITE_KEY` | Allowed hostnames: Vercel + custom domain |
| 6 | **Upstash Redis** | https://console.upstash.com/ | Recommended (Free tier) | `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | REST endpoint for durable rate limits |
| 7 | **PayOS v2** | https://my.payos.vn/ | Only when payments approved | `PAYOS_CLIENT_ID`, `PAYOS_API_KEY`, `PAYOS_CHECKSUM_KEY` | Webhook: `https://<domain>/api/webhooks/payos` |
| 8 | **Gemini AI (Server-only)** | https://aistudio.google.com/ | Optional | `AI_ENABLED=true`, `AI_PROVIDER=gemini`, `GEMINI_API_KEY`, `GEMINI_MODEL` | None (server proxy only) |
| 9 | **Sentry / GA4 / n8n** | sentry.io / analytics.google.com | Optional | `SENTRY_DSN`, `VITE_SENTRY_DSN`, `VITE_GA_MEASUREMENT_ID`, `N8N_WEBHOOK_URL` | Optional alert hooks |
| 10 | **Maps (OpenStreetMap/Leaflet)** | Built-in | Active | Optional `VITE_MAP_TILE_URL`, `VITE_MAP_API_KEY` | Attribute © OpenStreetMap contributors |
| 11 | **9 NEXO Ecosystem Connectors** | Internal NEXO services | Deferred | `NEXO_ERP_API_URL`, etc. | Guarded behind disabled `ENABLE_CONNECTOR_*` flags |

## Verification After One-Time Setup
1. Open `/integration-control` as Admin — verify each configured service shows `connected` (zero secret values exposed).
2. Run `BASE_URL=https://<domain> npm run smoke`.
3. Trigger PayOS staging sandbox webhook with valid + invalid HMAC signature.
4. Keep all 13 commercial flags `false` until final sign-off in `PRODUCTION_ACTIVATION_CHECKLIST.md`.
