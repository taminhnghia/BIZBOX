# BIZBOX V2.0 — Security Review Summary

## Implemented Safeguards
1. **Authoritative Server-Side Pricing (`/api/_shared/catalogPricing.ts`, `/api/v1/orders.ts`)**: Order creation accepts only `{ idempotencyKey, currency, items: [{ offerId, qty }] }` and discards any client-supplied prices, totals, VAT, delivery fees, or commission rates. Validates currency (`VND`), non-empty array (`<= 50` items), valid integer quantity, MOQ, stock, seller/offer active status, and server-side tier pricing.
2. **Server-Only AI Configuration (`/api/_shared/aiService.ts`, `/api/v1/ai/assist.ts`)**: `GEMINI_API_KEY` stays strictly server-side (`AI_ENABLED` defaults to `false`). Requests enforce timeouts with `AbortController`, validate structured responses, and fall back safely to deterministic logic.
3. **API Isolation & HTTP Headers (`/vercel.json`, `/api/[...path].ts`, `/server.ts`)**: Unknown `/api/*` paths return JSON `404` rather than SPA HTML. API responses set `X-Content-Type-Options: nosniff`; `vercel.json` adds `Referrer-Policy`.
4. **Demo Storage Safety (`/src/lib/db/adapter.ts`)**: Imports are validated against an allowlist of known keys and parsed safely with recovery. Corrupted JSON does not crash startup.
5. **No Demo Indexing (`public/robots.txt`, `src/lib/router.ts`)**: Demo deployments emit `noindex, nofollow` and disallow crawling unless `VITE_PUBLIC_INDEXING_ENABLED=true`.
6. **Honest Commercial Boundaries**: All 8 production flags default to `false`; no real payment, custody, or escrow flows are executed; `CONNECTED_MODE` never falsely reports an active database connection.

## Known Pre-Production Gaps
- No live server-side authentication/RBAC session tokens yet (role switching is strictly a `DEMO_MODE` client preview).
- Order idempotency uses an in-memory `Map` (non-durable across serverless cold starts/instances).
- No distributed rate limiting or WAF rules configured inside the app code.
- `LocalDemoAdapter` persists to browser `localStorage` only; server-side offer registry is static until connected to PostgreSQL.
