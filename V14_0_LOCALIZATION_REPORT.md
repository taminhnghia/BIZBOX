# BIZBOX 360 V14.0 — Global Localization Report

- **Supported Locales (5):** `vi` (default, `vi-VN`), `en` (`en-US`), `zh` (`zh-CN`), `ja` (`ja-JP`), `ko` (`ko-KR`).
- **Parity Gate (`npm run i18n:parity`):** **100% PASS** across 23 namespaces (187 keys/locale), `TRANSLATIONS` (68 keys), `V122_TEXT` (165 keys), `NAV_SHELL_COPY` (115 keys), `ROAR_COFFEE_SLOT_I18N`, all status/role/channel/mode registries, 30 product categories, 40 Korean sector labels, 6 industry groups, and 8 city hubs.
- **Leakage Gate (`npm run i18n:leakage`):** **0 core violations** across 14 core files. Only 2 advisory hits remain — both are internal TypeScript state enum values (`useState('DEMO_MODE')`), never rendered directly to users.
- **V14.0 New Coverage:**
  - `src/data/v14CatalogExpansion.ts` (60 products + 48 businesses/service providers) — 100% localized in all 5 languages.
  - `src/components/V14ExpandedCatalogSection.tsx` — 100% localized in all 5 languages.
  - `src/modules/IntegrationControlCenterView.tsx` & `src/modules/AuthPortalView.tsx` — 100% localized in all 5 languages.
  - `src/lib/router.ts` V14.0 route metadata & breadcrumbs — 100% localized in all 5 languages.
  - `src/modules/ReadinessConsoleView.tsx`, `src/modules/IntegrationsEntitlementsView.tsx`, `src/App.tsx` toast `aria-label` — purified for Vietnamese default.
  - `api/_shared/emailAdapter.ts` — 13 transactional email templates × 5 languages.
