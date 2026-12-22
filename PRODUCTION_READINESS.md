# BIZBOX V2.0 — Production Readiness

**Current Readiness**: **DEMO READY / COMMERCIAL NOT YET ACTIVE**

This build is hardened for zero-credential Vercel demonstration. All 8 commercial production flags (`LIVE_PAYMENTS`, `REAL_SETTLEMENT`, `REAL_SUBSCRIPTIONS`, `LIVE_INVOICING`, `LIVE_ECOSYSTEM_SYNC`, `REAL_CUSTOMER_DATA`, `PUBLIC_COMMERCIAL_LISTINGS`, `LIVE_BROKER_PAYOUTS`) are disabled by default.

## Ready Now
- URL-routed frontend with deep-link support and custom 404.
- Vercel serverless JSON APIs with no SPA-HTML fallback leakage on missing `/api/*` paths.
- Server-recalculated demo order totals and MOQ/stock validation.
- Safe AI fallback without requiring `GEMINI_API_KEY`.
- `noindex, nofollow` crawler guard preventing demo listings from appearing as real commercial offers.

## Required Before Commercial Production
See `COMMERCIAL_ACTIVATION_CHECKLIST.md` and `SECURITY_REVIEW.md` for live DB migration, real auth/RBAC, durable idempotency, payment/invoice compliance, and rate limiting requirements.
