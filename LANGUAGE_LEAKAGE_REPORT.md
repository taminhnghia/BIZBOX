# BIZBOX 360 V13.1 — Language Leakage Report

Generated from `npm run i18n:leakage` (`scripts/i18n-leakage.mjs`).

## Core Pure-Language Surface Gate (PASS)
- **Files gated:** 14 core files (`NavigationShell.tsx`, `CartCheckoutDrawer.tsx`, `ActivityDrawer.tsx`, `SmartBasketPanel.tsx`, `ErrorBoundary.tsx`, `SiteFooter.tsx`, `i18n.ts`, `i18nEngine.ts`, `navI18n.ts`, `statusLabels.ts`, `demoDataI18n.ts`, `router.ts`, `workflowEngine.ts`, `AppContext.tsx`)
- **Core violations:** **0**

### Key Fixes Completed in V13.1
- Removed `DEMO_MODE` from `TRANSLATIONS.{en,zh,ja}.demoBanner` and replaced `vi` route meta references (`readiness`, `help`).
- Replaced `ja.actions.submitRfq` (`RFQを送信` → `見積依頼を送信`).
- Replaced `BIZBOX Mall`, `V12.2 Readiness`, `Super ID`, and untranslated `ai` nav labels across `src/lib/i18n.ts`.
- Aligned `I18N_MESSAGES.vi.navigation` (`dashboard`, `marketplace`) in `src/lib/i18nEngine.ts`.
- Localized `NavigationShell.tsx`, `CartCheckoutDrawer.tsx`, `ActivityDrawer.tsx`, `SmartBasketPanel.tsx`, and `ErrorBoundary.tsx` across all 5 languages using `NAV_SHELL_COPY`, `statusLabels`, and `demoDataI18n`.
- Removed `Seller Studio`, `Buyer Studio`, `Brand Center`, `Project Room`, `Admin Control Tower`, `(RFQ)`, and English breadcrumbs from Vietnamese default `getRouteMeta` entries in `src/lib/router.ts`.
- Removed mixed-language toast and audit strings from `src/context/AppContext.tsx` and `src/lib/workflowEngine.ts`.
- Added Korean (`ko`) labels for all 40 `INDUSTRY_SECTORS` and wired them into `src/modules/IndustryAtlasView.tsx`.

## Residual Advisory Legacy Hits (Outside Core Surface)
**36 lines across 18 secondary module files** are tracked as follow-up backlog items for full module-by-module localization:

| File | Advisory Hits |
| --- | ---: |
| `src/modules/EcosystemCentersView.tsx` | 6 |
| `src/modules/SellerStudioView.tsx` | 5 |
| `src/modules/AdminView.tsx` | 3 |
| `src/modules/B2BCommerceView.tsx` | 3 |
| `src/modules/CommandCenterView.tsx` | 3 |
| `src/modules/CompanyShowroomView.tsx` | 2 |
| `src/modules/PartnerView.tsx` | 2 |
| `src/modules/SecondaryViews.tsx` | 2 |
| `src/modules/CatalogView.tsx` | 1 |
| `src/modules/CommunityImpactView.tsx` | 1 |
| `src/modules/DataAcquisitionView.tsx` | 1 |
| `src/modules/FundCenterView.tsx` | 1 |
| `src/modules/NetworkClubsView.tsx` | 1 |
| `src/modules/ReadinessConsoleView.tsx` | 1 |
| `src/modules/RfqProcurementView.tsx` | 1 |
| `src/modules/SpheresPowerTeamsView.tsx` | 1 |
| `src/modules/SuperIdOnboardingView.tsx` | 1 |
| `src/modules/TradeEventsView.tsx` | 1 |

Pure English (`en: { ... }`) dictionary entries inside `SiteFooter.tsx` and `navI18n.ts` are intentionally permitted as native English copy.
