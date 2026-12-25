# BIZBOX 360 V13.1 — Test Report

**Target version:** `13.1.0` (`13.1.0-demo`)  
**Environment:** Local Linux container (Node.js v22.24.0, Vite + Express dev server on port 3000)

## Automated Checks Summary

| Command | Result | Verified Output |
| --- | --- | --- |
| `npm run i18n:parity` | PASS | 100% key parity across 5 locales (`vi`, `en`, `zh`, `ja`, `ko`) for all dictionaries, status maps, and demo data registries |
| `npm run i18n:leakage` | PASS | 0 violations across 14 core pure-language files; 36 advisory hits across 18 secondary modules |
| `npm run i18n:audit` | PASS | 149 files scanned (`src/`: 121, `api/`: 28), 106 with Vietnamese copy, 147 routes inventoried |
| `npm test` | PASS | **86 passed, 0 failed** (82 V1–V13.0 regression tests + 4 new V13.1 localization tests) |
| `npm run smoke` | PASS | **133 passed, 0 failed** (includes `13.1.0-demo` API checks, 5-locale routes, and 6 brand asset HTTP 200 checks) |
| `npm run i18n:e2e` | SKIPPED (Playwright) / PASS (HTTP) | Playwright/Chromium not installed — browser E2E NOT executed; HTTP fallback **15 passed, 0 failed** |

## New V13.1 Unit Tests Added (`scripts/run-tests.ts`)
1. `V13.1 i18nUnified formats templates, pluralizes, preserves allowlist, and avoids silent EN fallback for VI`
2. `V13.1 statusLabels registries cover all 5 languages with zero empty strings`
3. `V13.1 demoDataI18n provides 5-language categories, 40 Korean sectors, and pending ROAR Coffee copy`
4. `V13.1 TRANSLATIONS and NAV_SHELL_COPY have zero DEMO_MODE/RFQ mixed-language leaks`

## Known Limitations (Honest Disclosure)
- Chromium browser E2E verification (computed layout overflow, live DOM switching across modals/drawers, rendered font verification) was **not** executed in this container because Playwright/Chromium binaries are absent. See `PLAYWRIGHT_LOCALIZATION_REPORT.md`.
- 36 advisory mixed-language string literals remain inside 18 specialized legacy module views outside the core shell/drawer/router/dictionary surface. See `LANGUAGE_LEAKAGE_REPORT.md`.
