# BIZBOX 360 V14.0 — Release Notes

- **Version:** `14.0.0` (`14.0.0-demo` in default safe mode)
- **Database Foundation:** Complete additive Supabase/PostgreSQL migration (`supabase/migrations/20261226_bizbox_v14_production_foundation.sql`) with 34 UUID-keyed tables, RLS across 31 tenant/user tables, immutable audit trigger, and guarded demo-only seed script (`supabase/seed_demo.sql`).
- **Server-Side Integration Adapters:** Supabase Auth/Storage, PayOS v2 HMAC + replay protection, Resend/SMTP multilingual email (13 templates × 5 languages), Cloudflare Turnstile (fail-closed outside demo), hardened Gemini server-side AI (`gemini-helium`, prompt-injection sanitizer, `store: false`), and 25-card integration registry (16 platform + 9 NEXO ecosystem services).
- **New Routes & UI:** `/integration-control` (Integration Control Center), `/login`, `/register`, `/forgot-password`, `/auth/callback` (Auth Portal separated from demo role switching), plus Vercel serverless & Express API parity.
- **Massive 5-Language Demo Data Expansion:** Added 60 B2B products across 17 sectors / 7 channels and 48 businesses & service providers across VN, KR, JP, and CN corridors — all localized in `vi`, `en`, `zh`, `ja`, and `ko`, clearly labeled as unverified demo records (`isDemo: true`), embedded into `/mall`, `/factory`, `/shopping`, `/clearance`, `/services`, `/directory`, and `/atlas`.
- **Global Pure Language Enforcement:** Purified `ReadinessConsoleView`, `IntegrationsEntitlementsView`, `App.tsx` toast accessibility label, and all new V14.0 views/routes.
- **Security Preserved:** All 13 commercial feature flags locked `false` in `DEMO_MODE`; zero secrets committed; `ROAR Coffee Roastery` remains strictly `PENDING_VERIFICATION`; `xlsx@0.18.5` stays removed.
