# BIZBOX 360 V13.1 — Localization Coverage Matrix

Verified via `npm run i18n:parity` (`tsx scripts/i18n-parity.mjs`).

| Registry / Dictionary | Keys / Codes | `vi` | `en` | `zh` | `ja` | `ko` | Status |
| --- | ---: | :---: | :---: | :---: | :---: | :---: | --- |
| `I18N_MESSAGES` (23 namespaces) | 187 | 100% | 100% | 100% | 100% | 100% | PASS |
| `TRANSLATIONS` (`src/lib/i18n.ts`) | 68 | 100% | 100% | 100% | 100% | 100% | PASS |
| `V122_TEXT` (`src/lib/v122I18n.ts`) | 165 | 100% | 100% | 100% | 100% | 100% | PASS |
| `NAV_SHELL_COPY` (`src/lib/navI18n.ts`) | 115 | 100% | 100% | 100% | 100% | 100% | PASS |
| `ROAR_COFFEE_SLOT_I18N` | 4 | 100% | 100% | 100% | 100% | 100% | PASS |
| `ORDER_STATUS_LABELS` | 18 | 100% | 100% | 100% | 100% | 100% | PASS |
| `APPROVAL_STATUS_LABELS` | 6 | 100% | 100% | 100% | 100% | 100% | PASS |
| `RFQ_STATUS_LABELS` | 7 | 100% | 100% | 100% | 100% | 100% | PASS |
| `RFQ_MODE_LABELS` | 3 | 100% | 100% | 100% | 100% | 100% | PASS |
| `CHANNEL_LABELS` | 4 | 100% | 100% | 100% | 100% | 100% | PASS |
| `VERIFICATION_STATUS_LABELS` | 13 | 100% | 100% | 100% | 100% | 100% | PASS |
| `ROLE_GROUP_LABELS` | 4 | 100% | 100% | 100% | 100% | 100% | PASS |
| `ROLE_LABELS` | 25 | 100% | 100% | 100% | 100% | 100% | PASS |
| `BOOKING_STATUS_LABELS` | 8 | 100% | 100% | 100% | 100% | 100% | PASS |
| `PAYMENT_STATUS_LABELS` | 5 | 100% | 100% | 100% | 100% | 100% | PASS |
| `ENV_MODE_LABELS` | 3 | 100% | 100% | 100% | 100% | 100% | PASS |
| `PRODUCT_CATEGORY_LABELS` (`catalogV4`) | 30 | 100% | 100% | 100% | 100% | 100% | PASS |
| `INDUSTRY_GROUP_LABELS` | 6 | 100% | 100% | 100% | 100% | 100% | PASS |
| `CITY_HUB_LABELS` | 8 | 100% | 100% | 100% | 100% | 100% | PASS |
| `INDUSTRY_SECTOR_KO_LABELS` (`IND01–IND40`) | 40 | N/A (`vi` in data) | N/A (`en` in data) | N/A (`zh` in data) | N/A (`ja` in data) | 100% | PASS |

## Core Shell Components
- `NavigationShell.tsx`: 5 languages (header, logo, avatar, search, voice/image search, region selector, notifications, account switcher, mega-menu, mobile drawer, ARIA labels)
- `CartCheckoutDrawer.tsx`: 5 languages (`getChannelLabel`)
- `ActivityDrawer.tsx`: 5 languages (`getApprovalStatusLabel`, `getOrderStatusLabel`, `getRfqStatusLabel`, `getRfqModeLabel`, `getLocalizedProductCategoryName`)
- `SmartBasketPanel.tsx`: 5 languages (`getChannelLabel`)
- `ErrorBoundary.tsx`: 5 languages (reads `document.documentElement.lang`)
- `SiteFooter.tsx`: 5 languages (V13.1 build notes, links, safety notice)
- `IndustryAtlasView.tsx`: 5 languages including Korean `ko` sectors and groups
