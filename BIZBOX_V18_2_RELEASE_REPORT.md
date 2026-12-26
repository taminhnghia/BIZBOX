# BIZBOX 360 V18.2.0 — Release Report

**Version:** `18.2.0` (`18.2.0-demo` in `DEMO_MODE` | `18.2.0-staging` in `CONNECTED_STAGING` | `18.2.0` in `PRODUCTION_MODE`)  
**Release Classification:** **`DEMO_RELEASE_READY` (local)** *(Live Vercel verified on `18.1.0-demo`; NOT `CONNECTED_STAGING_READY` or `PRODUCTION_READY` until external services & CI browser E2E run)*  
**Methodology:** `CODE FIRST – SERVICES LAST – ONE-TIME SETUP – GO LIVE`

---

## 1. Live Vercel Baseline Verified (Pre-Push V18.2.0)
- `GET https://bizbox-nine.vercel.app/api/v1/health` → **HTTP 200 JSON**, **`18.1.0-demo`** (`DEMO_MODE`).
- `BASE_URL=https://bizbox-nine.vercel.app npm run smoke` (V18.1 baseline) → **`151 passed, 0 failed`**.
- `GET https://bizbox-nine.vercel.app/api/v1/nonexistent-v182-check` → **HTTP 404 JSON** (no HTML SPA fallback for APIs).
- Confirmed live security headers: `strict-transport-security`, `x-content-type-options: nosniff`, `referrer-policy: strict-origin-when-cross-origin`, `permissions-policy: camera=(), microphone=(), geolocation=(self)`.

## 2. V18.2.0 Engineering Changes
1. **Non-Sensitive Version Metadata Endpoint (`GET /api/v1/version`):**
   - Added `api/v1/version.ts`, `getVersionPayload()` in `api/_shared/platformInfo.ts`, and Express mirror route in `server.ts`.
   - Returns `version`, `coreVersion`, `releaseStage`, `mode`, `nodeEngine: "22.x"`, `apiEndpointsCount: 32`, `migrationsCount: 6`, `featureFlagsEnabledCount`, `aiMode`, `securityHeadersEnabled`, `secretsExposed: false`, with `Cache-Control: no-store`.
   - Zero secrets, private env vars, DB URLs, or internal infrastructure credentials ever exposed.
2. **Integration Control Center Metadata Enhancement:**
   - Added non-breaking `envScope` (`server_only` | `mixed` | `client_public`), `enabled`, and `lastFailure` fields to `api/_shared/integrationRegistry.ts` (`25` service cards: 16 platform + 9 NEXO ecosystem connectors).
3. **Foundation Verification Expansion (`npm run test:v18`):**
   - Expanded from **9 → 12 assertions** covering `GET /api/v1/version` across all 3 runtime modes, `ROAR Coffee Roastery` pilot guard (`PENDING_VERIFICATION` / `mallVerified: false`), `SUPPLIER_CLASSIFICATIONS` separation (`original_manufacturer` vs `trading_company`), and Integration Control `envScope` accuracy.
4. **Full Version Sync (`18.1.0` → `18.2.0`):**
   - Synced across 25 runtime/UI/API/script files (`76` replacements), `package.json`, `package-lock.json`, and `README.md` (`0` stale `18.1.0` / `V18.1` references remain in code).

## 3. Automated Gate Summary
| Gate | Status | Result |
| :--- | :-: | :--- |
| Clean `npm ci` (isolated) | **PASS** | `246` packages in `14s` (`bun.lock` removed, Node `22.x`) |
| TypeScript (`tsc --noEmit`) | **PASS** | `0` errors |
| Production build (`vite v8.4.5`) | **PASS** | `2417` modules, `2.07s`, zero config loader warnings |
| Serverless bundle check (`esbuild`) | **PASS** | `32/32` handlers OK (max `392 KB`) |
| `npm audit` | **PASS** | `0` vulnerabilities (`279` deps) |
| `i18n:parity` & `i18n:leakage` | **PASS** | 5 locales 100% parity, `0` core violations, `0` advisory hits |
| Unit tests (`npm test`) | **PASS** | `98/98` |
| 60 tools & master data (`test:tools`) | **PASS** | `70/70` |
| V18.2 foundation (`test:v18`) | **PASS** | `12/12` *(MOCK/UNIT/CONTRACT)* |
| Local smoke (`smoke`) | **PASS** | `152/152` (includes `GET /api/v1/version`) |
| Browser E2E (`e2e`) | **BLOCKED** | `CHROMIUM_ABSENT` locally (HTTP locale check `15/15 PASS`) |
| Live V18.2 Vercel Smoke | **PRE_PUSH** | Awaiting push of V18.2.0 (`18.1.0-demo` currently live) |
