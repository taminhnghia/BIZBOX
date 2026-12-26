# BIZBOX 360 V16.0 — Service Setup Master Guide

Target deployment: `https://bizbox-nine.vercel.app/`  
Default runtime mode: `DEMO_MODE` (all 13 commercial flags locked `false`, zero live billing, zero secrets committed; never share secret keys in chat).

## Recommended One-Time Activation Order

1. **Supabase (PostgreSQL + Auth + Storage)** — see `SUPABASE_SETUP_GUIDE.md` & `SUPABASE_MIGRATION_GUIDE.md`
2. **Vercel Environment Variables** — see `VERCEL_ENV_SETUP_GUIDE.md` & `ENVIRONMENT_VARIABLE_MASTER.md`
3. **Google OAuth (via Supabase Auth)** — see `GOOGLE_OAUTH_SETUP_GUIDE.md`
4. **Email Provider (Resend or SMTP)** — see `EMAIL_SETUP_GUIDE.md`
5. **Security & Anti-Bot (Cloudflare Turnstile + Upstash Redis)** — see `SECURITY_SERVICES_SETUP_GUIDE.md`
6. **PayOS v2 Payment Gateway** — see `PAYOS_SETUP_GUIDE.md`
7. **Gemini AI (server-side only)** — see `GEMINI_SETUP_GUIDE.md`
8. **Maps, Domain & DNS** — see `MAP_PROVIDER_SETUP_GUIDE.md` & `DNS_AND_DOMAIN_SETUP_GUIDE.md`
9. **NEXO Ecosystem Connectors (9 systems)** — see `ECOSYSTEM_API_SETUP_GUIDE.md`
10. **Final Commercial Go-Live Gate** — see `PRODUCTION_ACTIVATION_CHECKLIST.md`

## Current Honesty Status

Every external integration card in `/integration-control` reports live configuration status from server environment variables only, without ever exposing secret values to the browser. Unconfigured services remain `not_configured` / `disabled`.
