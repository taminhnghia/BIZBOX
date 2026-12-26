# BIZBOX 360 V17.0-RC — Live Vercel Audit & Serverless Parity Report

**Live Target:** `https://bizbox-nine.vercel.app/`  
**Live Version Observed (Pre-Push):** `16.0.0-demo` (HTTP 200 on `/api/v1/health`)  
**Live Pre-Push Smoke Test:** **`139 passed, 12 failed`** (`BASE_URL=https://bizbox-nine.vercel.app npm run smoke`)  
**Post-Fix Local Parity:** Express smoke **`151/151 PASS`** + **11/11 fixed Vercel handlers bundled cleanly as Node ESM (`esbuild`)**

## All 12 Live Vercel Failures Diagnosed & Fixed in V17.0-RC

| # | Live Failing Endpoint | Pre-Push Error | Root Cause Found | Fix Applied in V17.0-RC |
| :---: | :--- | :--- | :--- | :--- |
| 1 | `GET /api/v1/catalog/search?q=ghe` | HTTP `500` | Transitive `src/` imports lacked `.js` extensions (Node ESM) | Added `.js` to 49 relative value imports across 15 `src/` files |
| 2 | `GET /api/v1/matching?q=noi+that` | HTTP `500` | Same ESM extension issue | Fixed (`.js` extensions added) |
| 3 | `GET /api/v1/commerce/overview` | HTTP `500` | Same ESM extension issue | Fixed + version synced to `17.0.0-RC-demo` |
| 4 | `GET /api/v1/data/acquisition` | HTTP `500` | Same ESM extension issue | Fixed + version synced to `17.0.0-RC-demo` |
| 5 | `GET /api/v1/network/recommendations` | HTTP `500` | Same ESM extension issue | Fixed + version synced to `17.0.0-RC-demo` |
| 6 | `GET /api/v1/tools/catalog` | HTTP `500` | Same ESM extension issue | Fixed + version synced to `17.0.0-RC` |
| 7 | `GET /api/v1/v15/ecosystem-summary` | HTTP `500` | Same ESM extension issue | Fixed + version synced to `17.0.0-RC` |
| 8 | `GET /api/v1/i18n/parity` | HTTP `404` | Missing serverless file | Created `api/v1/i18n/parity.ts` |
| 9 | `GET /api/v1/international/vn-korea` | HTTP `404` | Missing serverless file | Created `api/v1/international/vn-korea.ts` |
| 10 | `POST /api/v1/ai/assist` (`locale=ko`) | Returned `locale=vi` | Handler omitted `locale` when calling `runServerAiAssist` | Updated `api/v1/ai/assist.ts` to forward `body.locale` |
| 11 | `GET /api/v1/integrations/contracts` | `total=undefined`, `11.0.0-demo` | Stale shape & version vs `server.ts` | Synced `totalConnectorsCount`, `extendedConnectorsCount`, `17.0.0-RC-demo` |
| 12 | `GET /api/v1/nonexistent-endpoint` | Plain-text `NOT_FOUND` | Redundant `/api/(.*) -> /api/$1` rewrite bypassed `api/[...path].ts` | Removed self-rewrite from `vercel.json` |

## Required Post-Push Verification
After pushing V17.0-RC to `main` and Vercel finishes deploying:
```bash
BASE_URL=https://bizbox-nine.vercel.app npm run smoke
```
Expected result once deployed: **`151 passed, 0 failed`**, and `/api/v1/health` reports `"version": "17.0.0-RC-demo"`.
