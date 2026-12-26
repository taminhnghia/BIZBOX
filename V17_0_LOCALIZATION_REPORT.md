# BIZBOX 360 V17.0-RC — Global 5-Language Localization Report

**Date:** `2026-12-25`  
**Default Language:** Vietnamese (`vi` / `vi-VN`)  
**Supported Languages:** `vi-VN`, `en-US`, `zh-CN`, `ja-JP`, `ko-KR`

## Verification Results
| Gate | Command | Result |
| :--- | :--- | :--- |
| Key & Registry Parity | `npm run i18n:parity` | **PASS — 100% parity** across all 5 languages |
| Pure-Language Leakage Scan | `npm run i18n:leakage` | **PASS — 0 core violations, 0 advisory visible-copy hits** (5 verified internal runtime mode literals) |
| Server AI Locale Forwarding | `api/v1/ai/assist.ts` (fixed in V17.0-RC) | **PASS** — forwards `locale` from JSON body so `ko`/`ja`/`zh`/`en`/`vi` return matching language payloads |
| Vercel Parity API Route | `api/v1/i18n/parity.ts` (added in V17.0-RC) | **PASS** — matches Express `server.ts` |

## Parity Coverage Breakdown
- `I18N_MESSAGES`: 23 namespaces × 187 keys/locale (`valid=true`)
- `TRANSLATIONS`: 68 keys × 5 locales
- `V122_TEXT`: 165 keys × 5 locales
- `NAV_SHELL_COPY`: 115 keys × 5 locales
- `ROAR_COFFEE_SLOT_I18N`: 4 keys × 5 locales
- Status/Role/Label registries: `ORDER_STATUS_LABELS` (18), `APPROVAL_STATUS_LABELS` (6), `RFQ_STATUS_LABELS` (7), `RFQ_MODE_LABELS` (3), `CHANNEL_LABELS` (4), `VERIFICATION_STATUS_LABELS` (13), `ROLE_GROUP_LABELS` (4), `ROLE_LABELS` (25), `BOOKING_STATUS_LABELS` (8), `PAYMENT_STATUS_LABELS` (5), `ENV_MODE_LABELS` (3), `PRODUCT_CATEGORY_LABELS` (30), `INDUSTRY_GROUP_LABELS` (6), `CITY_HUB_LABELS` (8), `INDUSTRY_SECTOR_KO_LABELS` (40), `PRODUCT_CATEGORIES_V4` (30).
- All 60 utilities (`T001`–`T060`) and 10 smart workflows (`WF01`–`WF10`) verified across all 5 locales.

## Pending External Verification
- Real-browser DOM language switching audit (cart/form/transaction persistence check) runs inside GitHub Actions Playwright CI (`.github/workflows/e2e-playwright.yml`) after pushing V17.0-RC.
