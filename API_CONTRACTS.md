# BIZBOX V2.0 — API Contracts

All API endpoints return JSON (`application/json; charset=utf-8`) with `X-Content-Type-Options: nosniff`. Missing `/api/*` paths return HTTP `404` JSON (`{ error, path }`), never SPA HTML.

## `GET /api/v1/health`
Returns server mode, `databaseConnected: false`, `idempotencyStorage: "in_memory_demo_non_durable"`, and status of the 8 commercial production flags (all `false` by default).

## `GET /api/v1/integrations/status`
Returns mode and the 9 ecosystem adapter descriptors, all reporting `liveReady: false` in `DEMO_MODE`.

## `POST /api/v1/orders`
Validates and prices demo orders strictly server-side.
- **Request**: `{ idempotencyKey: string (6–120 chars), currency: "VND", items: [{ offerId: string, qty: number }] }` (max 50 items). Any client-supplied prices, VAT, shipping, or totals are ignored.
- **Validation**: Checks active offer/seller, integer `qty`, `qty >= MOQ`, `qty <= stockQty`, applies tier/contract pricing, calculates VAT (8%/10%), delivery fees, channel commissions, and `requiresApproval` (`>= 20,000,000 VND`).
- **Response**: `201` (new order), `200` (`duplicate: true` on repeated key in memory), `400` (validation error), `405` (wrong method).

## `POST /api/v1/ai/assist`
- **Request**: `{ task?: string, prompt: string, context?: object }`
- **Behavior**: Uses server-side Gemini model (`GEMINI_API_KEY`, `GEMINI_MODEL`) only when `AI_ENABLED="true"` and `AI_PROVIDER="gemini"`. Otherwise (default) runs safe deterministic parsing and returns `200 JSON`. Enforces timeout via `AbortController`.
