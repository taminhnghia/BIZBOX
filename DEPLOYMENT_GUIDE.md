# BIZBOX V2.0 — Deployment Guide (Vercel)

## Environment Variables
Configure in Vercel Project Settings (leave optional keys unset for public `DEMO_MODE`):
- `APP_MODE="DEMO_MODE"`
- `AI_ENABLED="false"` (set `"true"` only with a server-side `GEMINI_API_KEY`)
- `AI_PROVIDER="deterministic"` (or `"gemini"` when enabled)
- `GEMINI_API_KEY=""` (server-side only; never prefix with `VITE_`)
- `GEMINI_MODEL="gemini-helium"`
- `AI_TIMEOUT_MS="12000"`
- `VITE_PUBLIC_INDEXING_ENABLED="false"` (keeps demo `noindex, nofollow`)

## Routing & Serverless Configuration
`vercel.json` routes:
- `/api/(.*)` → `/api/$1` (handled by `/api/v1/*` and `/api/[...path].ts` JSON 404 catch-all)
- `/((?!api/).*)` → `/index.html` (SPA deep-link support)

## Build & Post-Deploy Verification
1. Build command: `npm run build` (output directory: `dist`).
2. After deployment, run:
   ```bash
   BASE_URL=https://bizbox-nine.vercel.app node scripts/smoke-test.mjs
   ```
3. Confirm all checks pass (especially JSON 404 on `/api/v1/nonexistent-endpoint`, `databaseConnected: false`, and server-side order pricing recalculation).
