# BIZBOX 360 V13.0.0 — Test & Verification Report

**Executed On:** 2026-12-24  
**Environment:** Local container (`DEMO_MODE`, port 3000)

## Exact Command Outcomes

| Check | Command | Result |
| --- | --- | --- |
| Production Build | `compile_applet` (Vite build) | **PASS** — Build succeeded |
| TypeScript Check | `lint_applet` (`tsc --noEmit`) | **PASS** — Exit code 0, zero errors |
| Unit & Regression Tests | `npm test` (`tsx scripts/run-tests.ts`) | **PASS** — **82 passed, 0 failed** (up from 76 in V12.2) |
| API & Route Smoke Tests | `npm run smoke` (`node scripts/smoke-test.mjs`) | **PASS** — **127 passed, 0 failed** (up from 112 in V12.2) |
| i18n Parity Endpoint | `GET /api/v1/i18n/parity` | **PASS** — 23 namespaces, 187 keys/locale × 5 locales, `valid: true`, 0 missing, 0 empty |
| Dependency Audit | `bun audit` | **PASS** — 0 vulnerabilities found (298 packages checked) |
| Browser E2E Script | `node scripts/e2e-check.mjs` | **PARTIAL / HONEST SKIP** — Playwright browser binary not installed in container; HTTP fallback executed: **15 passed, 0 failed** |

## New V13.0 Automated Test Coverage
1. `i18nEngine` 100% key parity across 23 namespaces × 5 languages (`vi`, `en`, `zh`, `ja`, `ko`).
2. `mapApiError` returns safe localized text without leaking internal error codes (`DATABASE_UNAVAILABLE`, `IDEMPOTENCY_CONFLICT`, `NOT_FOUND`).
3. `intlFormat` formats `VND`/`KRW`, rejects unverified FX conversion (`null`), validates matching `baseCurrency`, validates international phone numbers, postal codes, business registration IDs (`VN`, `KR`, `JP`, `CN`), Korean address formatting, and locale-aware sorting.
4. `vnKoreaConnectEngine` preserves `ROAR Coffee Roastery` as `insufficient_evidence` with zero certifications, supports Hangul filtering (`한빛`), and generates bilingual inquiry previews.
5. Multilingual Unicode search preserves Hangul/CJK in NFC, folds Vietnamese diacritics, expands cross-language synonyms (`의자` → `ghe`, `コーヒー` → `coffee`), and returns localized `typeLabel` (`상품`).
6. Locale-prefix routing (`/ko/vn-korea`, `/ja/global-directory`), dynamic `getRouteMeta` localization, and 5-language deterministic AI responses.

## Known Unexecuted Automated Checks
- **Headless Chromium visual/layout E2E** (`overflow`, live `document.documentElement.lang` after client hydration, font rendering screenshots) was **not** executed inside this container because Playwright/Chromium binaries are not installed. Run `npx playwright install chromium && npm run e2e` in CI or a developer machine with browser support before public launch.
