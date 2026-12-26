# BIZBOX 360 V15.0 — Test & Verification Report

**Version:** `15.0.0` (`15.0.0-demo` in `DEMO_MODE`)  
**Verification Date:** `2026-12-25`  
**Runtime:** Local Express + Vite dev server (`http://localhost:3000`)

## Summary Matrix

| Gate | Command / Check | Status | Exact Result |
| :--- | :--- | :--- | :--- |
| TypeScript Type Check | `tsc --noEmit` (`lint_applet`) | PASS | 0 errors |
| Production Bundle Build | Vite build (`compile_applet`) | PASS | Build succeeded |
| Unit & Engine Tests | `npm test` | PASS | **98 passed, 0 failed** |
| HTTP & SPA Smoke Tests | `npm run smoke` | PASS | **150 passed, 0 failed** |
| 5-Language i18n Parity | `npm run i18n:parity` | PASS | 100% parity (23 namespaces × 187 keys/locale × 5 locales) |
| Language Leakage Scan | `npm run i18n:leakage` | PASS | **0 core violations** across 14 core files (2 advisory module hits) |
| Browser DOM E2E | Playwright + Chromium | NOT_RUN | `PLAYWRIGHT_ABSENT` in this container |

## Defects Caught & Resolved During V15.0 Verification

1. **`src/lib/toolsCatalogA.ts:476` (TS2322):** T009 cash runway row returned an unindexed `Localized5` object instead of a localized `string` for the cash-flow-positive branch. Fixed by indexing with `[locale]`.
2. **Stale `14.0.0` / `14.0.0-demo` API versions:** Caught by `npm run smoke` on `/api/v1/commerce/overview`, then audited and updated across `server.ts` (10 endpoints), `api/v1/integrations/control.ts`, and `src/components/V14ExpandedCatalogSection.tsx` (`en` eyebrow).
3. **`scripts/smoke-test.mjs`:** Updated version assertions to `15.0.0-demo` and added checks for `/api/v1/tools/catalog`, `/api/v1/v15/ecosystem-summary`, `/tools`, `/tools/selling-price-calculator`, `/pillars`, `/business-360`, `/business-360/roar-coffee-roastery`, and `/admin-center`.

## Live Endpoint Verification (`DEMO_MODE`)

- `GET /api/v1/health` → `version: "15.0.0-demo"`, `databaseConnected: false`, all 13 production feature flags `false`.
- `GET /api/v1/tools/catalog` → `version: "15.0.0"`, `count: 60`, `categories: 6`.
- `GET /api/v1/v15/ecosystem-summary` → `pillarsCount: 18`, `adminModulesCount: 30`, `toolsCount: 60`, `masterDataTargets`:
  - `productsTotal`: `500`
  - `businessesExpandedTotal`: `200`
  - `servicesExpandedTotal`: `150`
  - `officesExpandedTotal`: `100`
  - `tradeOpportunitiesTotal`: `50`
  - `eventsExpandedTotal`: `30`
  - `toolsTotal`: `60`
  - `adminModulesTotal`: `30`

## i18n Parity & Leakage Details

- **Parity (`npm run i18n:parity`):** `PASS` across `vi`, `en`, `zh`, `ja`, `ko`:
  - `I18N_MESSAGES`: 23 namespaces, 187 keys/locale (`valid=true`)
  - `TRANSLATIONS`: 68 keys × 5 locales
  - `V122_TEXT`: 165 keys × 5 locales
  - `NAV_SHELL_COPY`: 115 keys × 5 locales
  - `ROAR_COFFEE_SLOT_I18N`: 4 keys × 5 locales
  - Status/role/category/city registries: 100% parity (40 Korean sectors, 30 V4 product categories)
- **Leakage (`npm run i18n:leakage`):** `0` core violations across 14 core files; `2` advisory legacy hits outside the core surface:
  - `src/modules/IntegrationControlCenterView.tsx`: 1
  - `src/modules/SuperIdOnboardingView.tsx`: 1

## Honest Limitations & Caveats

- **Playwright E2E:** `NOT_RUN (PLAYWRIGHT_ABSENT)` — real headless browser DOM clicks/visual screenshots must be run in a CI/local environment with Playwright + Chromium installed before production go-live.
- **Data Mode:** All V14.0/V15.0 expanded catalog entries remain strictly `isDemo: true`, `classification: "DEMO"`, `verificationStatus: "DEMO_UNVERIFIED"`. `ROAR Coffee Roastery` remains `PENDING_VERIFICATION`.
- **External Services:** Database, Auth, PayOS, Email, Storage, and live FX/API integrations remain disconnected (`liveReady: false`) in `DEMO_MODE` with all 13 commercial feature flags locked `false`.
