# BIZBOX 360 V14.0 — Security Services Setup Guide

1. **Cloudflare Turnstile** (`https://www.cloudflare.com/products/turnstile/`):
   - Add hostnames (`bizbox-nine.vercel.app`, custom domain).
   - Set `VITE_TURNSTILE_SITE_KEY` (client) and `TURNSTILE_SECRET_KEY` (server-only).
   - Server verification adapter: `api/_shared/turnstileAdapter.ts` (bypassed strictly in `DEMO_MODE`, fail-closed outside demo).
2. **Upstash Redis Rate Limiting** (`https://upstash.com/`):
   - Optional distributed store: set `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` (server-only).
3. **Sentry Error Monitoring** (`https://sentry.io/`):
   - Set `SENTRY_DSN` (server) and `VITE_SENTRY_DSN` (client).
4. **Session Signing Key**:
   - Generate a random 32+ character value (`openssl rand -hex 32`) for `SESSION_SIGNING_KEY`.
