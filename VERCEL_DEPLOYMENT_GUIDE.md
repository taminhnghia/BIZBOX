# Vercel Deployment Guide — BIZBOX 360 V13.0

## Deployment Target
- Target URL: `https://bizbox-nine.vercel.app/`
- Runtime Mode (default): `DEMO_MODE` (zero credentials required)

## Build & Start Commands
- **Install:** `bun install` (or `npm install`)
- **Typecheck:** `npm run lint` (`tsc --noEmit`)
- **Unit Tests:** `npm test` (`tsx scripts/run-tests.ts`)
- **Production Build:** `npm run build`
- **Node Start (full-stack Express):** `npm start` (`node server.ts` or compiled equivalent depending on host)
- **Post-deploy Smoke Test:** `BASE_URL=https://bizbox-nine.vercel.app npm run smoke`

## Environment Variables
### Safe Defaults for `DEMO_MODE`
- No API keys or database credentials are required for `DEMO_MODE`.
- All 13 commercial feature flags default to `false`.
- `VITE_PUBLIC_INDEXING_ENABLED` defaults to unset/`false` (`noindex, nofollow`).

### Required When Moving to `CONNECTED_STAGING` or `PRODUCTION_MODE`
- Configure strictly server-side (never prefix secrets with `VITE_`):
  - `APP_MODE=CONNECTED_STAGING` or `PRODUCTION_MODE`
  - Database connection string (Supabase PostgreSQL)
  - Strong `AUTH_SIGNING_SECRET`
  - Optional: `AI_PROVIDER=gemini`, `AI_ENABLED=true`, `GEMINI_API_KEY`
- Optional public build flag (enable only on final public production domain):
  - `VITE_PUBLIC_INDEXING_ENABLED=true`

## Verification After Deploy
1. `GET /api/v1/health` returns `200`, `version: "13.0.0-demo"` (or `"13.0.0"` in production), and `supportedLocales: ["vi","en","zh","ja","ko"]`.
2. `GET /api/v1/i18n/parity` returns `valid: true`, `namespacesCount: 23`, `keysPerLocale` all equal to `187`.
3. `GET /sitemap.xml` and `GET /robots.txt` return `200` with proper content types.
4. Run `BASE_URL=https://bizbox-nine.vercel.app npm run smoke` (expected: 127 checks passing).
5. Run `BASE_URL=https://bizbox-nine.vercel.app npm run e2e` from a machine with Playwright Chromium installed.
