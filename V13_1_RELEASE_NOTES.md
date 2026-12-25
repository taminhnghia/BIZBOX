# BIZBOX 360 V13.1 — Release Notes

**Release version:** `13.1.0` (`13.1.0-demo` API runtime)  
**Previous baseline:** `13.0.0`  
**Release date:** 2026-12-24  
**Default language:** Vietnamese (`vi` / `vi-VN`)  
**Supported languages:** `vi`, `en`, `zh`, `ja`, `ko`

## Highlights
- **Pure-Language Core Experience:** Eliminated mixed-language tokens (`DEMO_MODE`, `(RFQ)`, `Seller Studio`, `Buyer Studio`, `Brand Center`, `Project Room`, `Admin Control Tower`, raw `snake_case` statuses) across base dictionaries, navigation shell, cart/activity/basket drawers, footer, error boundary, route metadata (147 routes), and `AppContext` notifications.
- **Unified Localization Architecture:** Added:
  - `src/lib/i18nUnified.ts` — unified facade (`tUnified`, `formatTemplate`, `pluralize`, `pickLocaleText`, `getUnifiedDictionaries`) and documented 36-entry `I18N_ALLOWLIST`.
  - `src/lib/statusLabels.ts` — pure 5-language label registries covering orders, approvals, RFQs, RFQ modes, channels, verification statuses, role groups (4), roles (25), bookings, payments, and environment modes.
  - `src/lib/demoDataI18n.ts` — ID-keyed 5-language layer for 30 product categories, all 40 missing Korean (`ko`) industry sector labels, 6 industry groups, 8 city hubs, and the pending `ROAR Coffee Roastery` prepared slot.
  - `src/lib/navI18n.ts` — 115 keys × 5 locales powering `NavigationShell.tsx` and accessible `aria-label` copy.
- **Brand Identity Assets (Preserved & Verified):** Integrated official bento-B logo mark, circular avatar (`bizbox-avatar-256.png`), multi-size `favicon.ico` / `favicon.svg` / `apple-touch-icon.png`, PWA manifest icons (32/192/512), and branded 1200×630 OpenGraph thumbnail (`og-thumbnail.jpg`) with explicit dev-server `/favicon.ico` handling.
- **Automated Localization Quality Gates:** Added `npm run i18n:audit`, `npm run i18n:parity`, `npm run i18n:leakage`, `npm run i18n:e2e`, and `.github/workflows/i18n-ci.yml`.
- **Safety & Integrity Controls Unchanged:** All 13 production commercial feature flags remain `false`; no real payments, escrow, payouts, or fabricated FX rates; `ROAR Coffee Roastery` remains strictly `PENDING_VERIFICATION` / `awaiting_approved_assets`; `xlsx@0.18.5` stays removed.

## Verification Snapshot
- `npm run i18n:parity`: PASS (100% parity across all 5 languages and registries)
- `npm run i18n:leakage`: PASS (0 core violations across 14 core files; 36 advisory legacy hits across 18 secondary modules documented)
- `npm test`: 86 passed, 0 failed
- `npm run smoke`: 133 passed, 0 failed
- `npm run i18n:e2e`: Playwright/Chromium not installed in container — browser E2E NOT executed; HTTP locale fallback 15 passed, 0 failed.
