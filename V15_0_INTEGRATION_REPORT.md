# BIZBOX 360 V15.0 — Integration Report

BIZBOX 360 V15.0 follows **CODE FIRST – SERVICES LAST – ONE-TIME SETUP – GO LIVE**.

## Integration Control Center (`/integration-control`)
- Exposes **25 status cards** (16 platform services + 9 NEXO ecosystem connectors) via `GET /api/v1/integrations/control`.
- Never exposes API keys, tokens, or secrets.

## Service Categories
| Tier | Services | Current Code Status |
| --- | --- | --- |
| Required for Production | Supabase Database/Auth/Storage, Vercel env & domain | Adapter & migrations ready; awaiting keys |
| Recommended | PayOS, Resend/SMTP, Google OAuth, Cloudflare Turnstile | Adapters ready & tested; awaiting keys |
| Optional / Phase-2 | Gemini AI, Map Provider, Upstash Redis, Sentry, Analytics, n8n, 9 NEXO Connectors | Behind disabled feature flags in `DEMO_MODE` |

## New V15.0 API Endpoints (Express + Vercel Serverless Parity)
- `GET /api/v1/tools/catalog` — Metadata for all 60 business utilities (`T001`–`T060`).
- `GET /api/v1/v15/ecosystem-summary` — Version `15.0.0`, 18 pillars, 30 admin modules, and master data target counts.
