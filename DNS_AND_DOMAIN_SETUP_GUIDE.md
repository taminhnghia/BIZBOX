# BIZBOX 360 V14.0 — DNS & Domain Setup Guide

1. Attach your custom domain in Vercel **Settings → Domains** and add the exact A/CNAME records shown by Vercel at your DNS registrar.
2. For transactional email (Resend / SMTP), add the exact SPF, DKIM, and DMARC TXT records required by your email provider so messages pass deliverability checks.
3. Update `APP_URL`, `PAYOS_RETURN_URL`, `PAYOS_CANCEL_URL`, `PAYOS_WEBHOOK_URL`, and Supabase Auth redirect URLs (`https://<your-domain>/auth/callback`) after HTTPS is active.
