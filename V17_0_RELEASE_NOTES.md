# BIZBOX 360 V17.0-RC — Release Notes

**Version:** `17.0.0-RC` (`17.0.0-RC-demo` in `DEMO_MODE`)  
**Previous Version:** `16.0.0`  
**Date:** `2026-12-25`  
**Methodology:** `CODE FIRST. SERVICES LAST. ONE-TIME SETUP. VERIFIED GO-LIVE.`  
**Status:** Release Candidate (Commercial activation strictly locked until external service setup, CI browser verification, legal review, and explicit owner approval).

## Summary of V17.0-RC Stabilization & Fixes

1. **Feature Freeze & Full Cross-Version Audit:** No unnecessary new features added. Audited 18 pillars, 60 utilities, 30 admin modules, 10 smart workflows, 5 languages, 40+ serverless API files, and 6 SQL migrations.
2. **12 Live Vercel Serverless Bugs Fixed (Full Express ↔ Vercel Parity):**
   - Added explicit `.js` extensions to **49 transitive relative value imports** across 15 server-imported `src/` files so Node.js ESM on Vercel no longer throws `FUNCTION_INVOCATION_FAILED` (500) on 7 endpoints (`catalog/search`, `tools/catalog`, `v15/ecosystem-summary`, `commerce/overview`, `matching`, `data/acquisition`, `network/recommendations`).
   - Added missing Vercel handlers: `api/v1/i18n/parity.ts` and `api/v1/international/vn-korea.ts`.
   - Fixed `api/v1/ai/assist.ts` to forward `locale` to `runServerAiAssist` (Korean/Japanese/Chinese/English requests now return matching locale payloads).
   - Synced `api/v1/integrations/contracts.ts` from stale `11.0.0-demo` to `17.0.0-RC-demo` and added `extendedConnectorsCount` + `totalConnectorsCount`.
   - Updated `vercel.json` rewrites so unmatched `/api/*` paths fall through to `api/[...path].ts` and return JSON `404` instead of plain-text `NOT_FOUND`.
   - Verified all 11 fixed handlers bundle cleanly as Node ESM via `esbuild` (`110ms`).
3. **Master Data Reconciliation (`MASTER_DATA_RECONCILIATION_REPORT.md`):**
   - Reconciled V1–V15 unique counts with **0 duplicate IDs**.
   - Topped up `V15_OFFICES_EXPANSION` (`86 → 96`, total unique with 4 seed = **100/100**) and `V15_EVENTS_EXPANSION` (`18 → 25`, total unique unified + expansion = **30/30**).
   - Reconciled totals: **500** products, **206** businesses, **174** services, **100** offices, **53** trade opportunities, **30** unified events.
4. **Tool Share-URL Privacy Hardening (`src/lib/toolsEngine.ts`):**
   - Added `isSensitiveShareKey()` and updated `encodeToolShareParams(values, { includeSensitive = false })` to strip personal and sensitive financial keys (`email`, `phone`, `contact`, `taxId`, `address`, `salary`, `gross`, `bank`, `account`, `idNumber`, etc.) from default share links.
5. **Playwright Declared in `package.json` & CI Artifacts Hardened:**
   - Added `playwright` to `devDependencies` and updated `.github/workflows/e2e-playwright.yml` to use the lockfile-matched version and upload screenshots/traces/reports with `if: always()`.
   - Honest sandbox status: Chromium binary remains `CHROMIUM_ABSENT` in this container; CI workflow runs Chromium, Firefox, and WebKit on GitHub Actions after push.
6. **Full Version Sync (`17.0.0-RC`):**
   - Synced `package.json`, `README.md`, `server.ts`, `api/_shared/platformInfo.ts`, `api/v1/*`, `src/lib/*`, `src/modules/*`, `src/components/*`, and test/smoke scripts.
