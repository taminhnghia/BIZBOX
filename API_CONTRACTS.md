# API_CONTRACTS.md — Versioned REST API (`/api/v1`)

Implemented in `server.ts` (Express v4):

- `GET /api/v1/health` — Returns runtime mode (`DEMO_MODE` | `CONNECTED_MODE`), timezone (`Asia/Ho_Chi_Minh`), currency (`VND`), `aiLiveConfigured`, and `paymentsEnabled` (`false` in demo).
- `POST /api/v1/orders` — Idempotency-key protected demo order creation (`{ idempotencyKey, totalGmvVnd, subOrderCount }`). Returns `paymentStatus: "not_processed_demo_mode"`.
- `POST /api/v1/ai/assist` — Server-side AI procurement assistant (`{ task, prompt, context }`). Uses `@google/genai` `ai.interactions.create({ model: 'gemini-helium' })` if `GEMINI_API_KEY` is configured; otherwise returns explicit `source: "demo_deterministic"`.
- `GET /api/v1/integrations/status` — Returns status of the 9 ecosystem adapter interfaces (`mock_adapter` until live credentials are provisioned).
