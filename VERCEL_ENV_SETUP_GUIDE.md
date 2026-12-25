# BIZBOX 360 V14.0 — Vercel Environment Setup Guide

Target project: `https://bizbox-nine.vercel.app/`

1. Open Vercel project **Settings → Environment Variables**.
2. Copy keys from `ENVIRONMENT_VARIABLE_MASTER.md` / `.env.example`.
3. Scope secrets (`DATABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `PAYOS_*`, `RESEND_API_KEY`, `SMTP_PASSWORD`, `GEMINI_API_KEY`, `TURNSTILE_SECRET_KEY`, `SESSION_SIGNING_KEY`) strictly to server environments — NEVER prefix with `VITE_`.
4. Start with `APP_MODE="CONNECTED_STAGING"` and all 13 `FEATURE_*` flags set to `"false"`.
5. Keep `vercel.json` headers (`X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`).
6. Redeploy after saving variables and inspect `/readiness` and `/integration-control`.
