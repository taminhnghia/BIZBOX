# BIZBOX 360 V13.1 — Playwright Localization Verification Report

## Honest Execution Status

| Verification Mode | Status | Result |
| --- | --- | --- |
| Playwright / Chromium browser E2E (`1440×900` desktop & `390×844` mobile) | **NOT EXECUTED (SKIPPED)** | Playwright package and Chromium binary are **not installed** in this container (`~/.cache/ms-playwright` empty). |
| HTTP-level multi-locale route fallback (`scripts/e2e-check.mjs`) | **EXECUTED & PASSED** | **15 passed, 0 failed** across `/{vi,en,zh,ja,ko}/`, `/{loc}/vn-korea`, and `/{loc}/global-directory` (verifying HTTP 200, `BIZBOX`, `Noto+Sans+KR`, `ko-KR`, and `og-thumbnail.jpg`). |

> **Important:** HTTP fallback checks do **not** replace real browser E2E verification. Do not represent these 15 HTTP checks as Chromium rendering, DOM interaction, or horizontal-overflow tests.

## How to Run Full Playwright Browser E2E Locally or in CI
1. Install Playwright and Chromium in an environment with browser support:
   ```bash
   npm install -D playwright
   npx playwright install --with-deps chromium
   ```
2. Start the server (or point `BASE_URL` at a staging URL) and run:
   ```bash
   BASE_URL=http://localhost:3000 npm run i18n:e2e
   ```
3. `scripts/e2e-check.mjs` automatically detects Playwright when installed and checks:
   - Desktop (`1440×900`) and Mobile (`390×844`) viewports
   - All 5 locales (`vi`, `en`, `zh`, `ja`, `ko`)
   - Zero horizontal overflow (`scrollWidth <= innerWidth + 2`)
   - `<html lang="...">` matches active URL locale
   - Zero uncaught runtime `pageerror` exceptions.
