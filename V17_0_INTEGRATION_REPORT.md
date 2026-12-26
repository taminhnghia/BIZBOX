# BIZBOX 360 V17.0-RC — External Integrations & Control Center Report

**UI Route:** `/integration-control`  
**API Endpoint:** `GET /api/v1/integrations/control` (read-only status, zero secret values returned)  
**Connector Contracts:** `GET /api/v1/integrations/contracts` (9 core NEXO contracts + Pro extensions, all feature-flagged off)

## Live Status Classification Used by Control Center
- `not_configured`: Missing required environment variables.
- `configured_unverified`: Variables exist in server env; live handshake not yet verified.
- `pending_verification`: Awaiting owner verification or test ping.
- `connected`: Live server check succeeded.
- `error`: Connection/auth failed.
- `disabled`: Explicitly guarded off (`DEMO_MODE` or feature flag `false`).

## Integration Inventory (All Unconfigured / Disabled in `DEMO_MODE`)

| Service | Adapter / Module | Required Server Env(s) | Current Status |
| :--- | :--- | :--- | :--- |
| Supabase (DB/Auth/Storage) | `api/_shared/supabaseAdapter.ts` | `DATABASE_URL`, `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` | `not_configured` |
| PayOS v2 | `api/_shared/payosAdapter.ts`, `api/webhooks/payos.ts` | `PAYOS_CLIENT_ID`, `PAYOS_API_KEY`, `PAYOS_CHECKSUM_KEY` | `disabled` (`FEATURE_LIVE_PAYMENTS=false`) |
| Resend / SMTP Email | `api/_shared/emailAdapter.ts` | `RESEND_API_KEY` or `SMTP_*` | `not_configured` |
| Google OAuth | Supabase Auth provider config | `GOOGLE_OAUTH_CLIENT_ID`, `GOOGLE_OAUTH_CLIENT_SECRET` | `not_configured` |
| Gemini AI (Server) | `api/_shared/aiService.ts` | `AI_ENABLED`, `GEMINI_API_KEY` | `disabled` (deterministic fallback active) |
| Cloudflare Turnstile | `api/_shared/turnstileAdapter.ts` | `TURNSTILE_SECRET_KEY`, `VITE_TURNSTILE_SITE_KEY` | `not_configured` (fails closed outside `DEMO_MODE`) |
| Upstash Redis | Rate-limiter config | `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | `not_configured` (in-memory demo limiter active) |
| Sentry / GA4 / n8n | Ops telemetry hooks | `SENTRY_DSN`, `VITE_GA_MEASUREMENT_ID`, `N8N_WEBHOOK_URL` | `not_configured` |
| OpenStreetMap / Leaflet | `src/components/BizboxMap.tsx` | Optional `VITE_MAP_TILE_URL`, `VITE_MAP_API_KEY` | Active (with graceful offline tile fallback) |
| 9 NEXO Ecosystem Connectors | `api/_shared/platformInfo.ts` | 9 `*_API_URL` endpoints | `mock_adapter` / `pending_credentials` |

> **Security Guarantee:** `/api/v1/integrations/control` never leaks API keys, tokens, or secrets to the browser.
