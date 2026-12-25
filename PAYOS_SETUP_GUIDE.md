# BIZBOX 360 V14.0 — PayOS Setup Guide

Official portal: `https://payos.vn/`

## Architecture
Server-side adapter: `api/_shared/payosAdapter.ts`  
Endpoints: `GET/POST /api/v1/payments/payos-link`, `POST /api/webhooks/payos`

## Setup Steps
1. Create a merchant channel in PayOS and copy:
   - `PAYOS_CLIENT_ID`
   - `PAYOS_API_KEY`
   - `PAYOS_CHECKSUM_KEY`
2. Set URLs in Vercel environment variables (server-only):
   - `PAYOS_RETURN_URL="https://bizbox-nine.vercel.app/orders?payment=return"`
   - `PAYOS_CANCEL_URL="https://bizbox-nine.vercel.app/orders?payment=cancel"`
   - `PAYOS_WEBHOOK_URL="https://bizbox-nine.vercel.app/api/webhooks/payos"`
3. Register the webhook URL `https://bizbox-nine.vercel.app/api/webhooks/payos` in PayOS.
4. Keep `FEATURE_LIVE_PAYMENTS="false"` until sandbox/webhook HMAC verification succeeds end-to-end.

## Security Guarantees
- Canonical key-sorted HMAC-SHA256 verification using `crypto.timingSafeEqual`.
- Duplicate event replay protection via `recordOrRejectDuplicatePayosEvent`.
- Fail-closed when unconfigured or `FEATURE_LIVE_PAYMENTS !== 'true'`.
