# BIZBOX 360 V14.0 — Email Setup Guide

Adapter: `api/_shared/emailAdapter.ts` (13 templates × 5 languages `vi`/`en`/`zh`/`ja`/`ko`).

## Option A: Resend (Recommended)
1. Official site: `https://resend.com/`
2. Verify your sending domain (SPF, DKIM, DMARC records).
3. Configure server environment variables:
   - `EMAIL_PROVIDER="resend"`
   - `RESEND_API_KEY="<your-resend-key>"`
   - `EMAIL_FROM="BIZBOX 360 <no-reply@your-verified-domain>"`
   - `EMAIL_REPLY_TO="support@your-verified-domain"`

## Option B: Standard SMTP
- `EMAIL_PROVIDER="smtp"`
- `SMTP_HOST`, `SMTP_PORT` (`587`), `SMTP_USER`, `SMTP_PASSWORD`
- `EMAIL_FROM`, `EMAIL_REPLY_TO`

## Preview Endpoint
Test multilingual rendering safely without sending live emails via `POST /api/v1/notifications/preview`.
