# BIZBOX V2.0 — Vercel Smoke Test Guide

Run the automated smoke test against local dev or a deployed Vercel preview/production URL:

```bash
# Local development (default http://localhost:3000)
node scripts/smoke-test.mjs

# Deployed Vercel environment
BASE_URL=https://bizbox-nine.vercel.app node scripts/smoke-test.mjs
```

## Covered Checks
1. `GET /api/v1/health` returns `200 application/json`, `databaseConnected: false`, and all 8 commercial production feature flags disabled (`false`).
2. `GET /api/v1/integrations/status` returns `200 application/json` with 9 mock adapters (`liveReady: false`).
3. `POST /api/v1/orders` with valid `offerId` + `qty` and tampered client totals (`totalGmvVnd: 1`, `unitPriceVnd: 1`) ignores client prices and returns server-recalculated `totalGmvVnd = 9,700,000`.
4. Repeating the same `idempotencyKey` returns `200` with `duplicate: true` and the same `orderId` (in-memory demo cache; not durable across Vercel serverless instances).
5. `POST /api/v1/orders` below MOQ (`off-desk-1`, `qty: 1`) returns `400` JSON error.
6. `POST /api/v1/orders` with an unknown `offerId` returns `404` JSON error.
7. `POST /api/v1/ai/assist` returns `200` JSON (deterministic fallback when `AI_ENABLED=false`).
8. `GET /api/v1/nonexistent-endpoint` returns `404 application/json` (NOT SPA `index.html`).
9. Direct deep-link access (`GET /product/ghe-cong-thai-hoc-ergoviet-e9-pro`) returns `200 text/html`.

## Verification Notes
- Do not assume a serverless in-memory idempotency cache guarantees exactly-once order processing in production; replace with a database unique constraint before commercial launch.
- Re-run after every change to `vercel.json`, `api/`, or `server.ts`.
