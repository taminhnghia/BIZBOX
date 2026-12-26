# BIZBOX 360 V17.0-RC — Browser E2E & CI Verification Report

**Honest Status:** **BLOCKED (Sandbox Browser Absent) — CI Workflow Ready**

## Exact Environment Findings
- `playwright` is now explicitly declared in `package.json` `devDependencies` (lockfile updated via `npm install`).
- Browser binary check inside this container: `which chromium chromium-browser google-chrome` → **`CHROMIUM_ABSENT`**.
- `~/.cache/ms-playwright` contains no browser executables.
- In accordance with release honesty rules, **HTTP smoke tests are NOT counted as browser E2E PASS**.

## Automated Multi-Browser CI Setup (Ready on Push)
- File: `.github/workflows/e2e-playwright.yml`
- Matrix: **`chromium`**, **`firefox`**, **`webkit`** on `ubuntu-latest` (Node 22).
- Steps executed automatically on push/PR/manual dispatch:
  1. `npm ci`
  2. `npx playwright install --with-deps ${{ matrix.browser }}` (uses exact version from `package.json` lockfile)
  3. `npm run typecheck && npm run i18n:parity && npm run i18n:leakage && npm test && npm run test:tools`
  4. Starts `server.ts`, waits for `/api/v1/health`, runs `npm run smoke` and `npm run e2e` (`scripts/e2e-check.mjs`).
  5. Uploads `test-results/` and `playwright-report/` with `if: always()` (14-day retention) so screenshots, traces, and reports are collected on both PASS and FAIL.

## Script Coverage (`scripts/e2e-check.mjs`)
- Viewports: `desktop` (1440×900), `tablet` (768×1024), `mobile` (390×844).
- Key routes: `/`, `/tools`, `/tools/selling-price-calculator`, `/workflows`, `/pillars`, `/business-360`, `/admin-center`, `/vn-korea`.
- Locales: `vi`, `en`, `zh`, `ja`, `ko`.
- Browser selection via `BROWSER` env var (`chromium`, `firefox`, `webkit`).

## Required Action After GitHub Push
Trigger or inspect the `playwright-browser-e2e` workflow in GitHub Actions to capture real DOM screenshots, traces, console errors, and network results across all 3 browsers.
