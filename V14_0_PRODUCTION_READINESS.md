# BIZBOX 360 V14.0 — Production Readiness & Honesty Disclosure

- **Current Runtime Mode:** `DEMO_MODE` (`14.0.0-demo`)
- **Live Commercial Readiness:** **Not activated yet** (requires completing external credential provisioning per `SERVICE_SETUP_MASTER_GUIDE.md` & `PRODUCTION_ACTIVATION_CHECKLIST.md`).
- **Database Connected:** `false` (SQL migration & RLS ready to execute on Supabase PostgreSQL).
- **Live Payments Connected:** `false` (PayOS v2 HMAC adapter & webhook route ready; `FEATURE_LIVE_PAYMENTS=false`).
- **Live Email Connected:** `false` (Resend/SMTP adapter & 13×5 templates ready; `EMAIL_PROVIDER=disabled`).
- **Live Ecosystem Sync:** `false` (all 9 NEXO connectors honestly unverified).
- **ROAR Coffee Roastery Status:** Strictly `PENDING_VERIFICATION` / `awaiting_approved_assets`.
- **Browser E2E Gate:** Pending Chromium-enabled CI runner (`PLAYWRIGHT_ABSENT` in current container).
