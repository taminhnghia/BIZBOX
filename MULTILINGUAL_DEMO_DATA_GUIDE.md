# BIZBOX 360 V13.1 — Multilingual Demo Data Guide

## Design Principle: ID-Keyed Overlay (No Duplicate Records)
BIZBOX 360 never duplicates companies, products, categories, or sectors per language. Every entity keeps a single canonical ID/slug record, and user-facing taxonomy labels are resolved dynamically through `src/lib/demoDataI18n.ts` and `src/lib/statusLabels.ts`.

## Localization Layers

### 1. Product Categories (`PRODUCT_CATEGORY_LABELS`)
- Covers all **30** categories from `src/data/catalogV4.ts` (`PRODUCT_CATEGORIES_V4`), keyed by `slug`.
- Use helper:
  ```ts
  getLocalizedProductCategoryName(cat.slug, locale, cat.name);
  ```

### 2. Industry Sectors (`INDUSTRY_SECTOR_KO_LABELS`) & Groups (`INDUSTRY_GROUP_LABELS`)
- Original `INDUSTRY_SECTORS` (`IND01–IND40`) contained `vi`, `en`, `zh`, and `ja`.
- V13.1 adds **all 40 Korean (`ko`) sector labels** keyed by `slug` without mutating legacy taxonomy schemas.
- All 6 sector groups (`all`, `agriculture_food`, `commerce_life`, `industrial_mfg`, `office_tech`, `services_pro`) are localized in 5 languages.
- Use helpers:
  ```ts
  getLocalizedSectorLabel(sector, locale);
  getLocalizedIndustryGroupLabel(groupKey, locale);
  ```

### 3. City Hubs (`CITY_HUB_LABELS`)
- Covers all 8 hubs (`all`, `hcm`, `hn`, `dn`, `bd`, `hp`, `ct`, `bn`) across 5 languages.
- Use helper: `getLocalizedCityHubLabel(hubId, locale, fallback)`.

### 4. Status & Role Labels (`src/lib/statusLabels.ts`)
- Never render raw internal codes (`pending_approval`, `DEMO_MODE`, `mall`, etc.).
- Use typed getters:
  - `getOrderStatusLabel`
  - `getApprovalStatusLabel`
  - `getRfqStatusLabel`
  - `getRfqModeLabel`
  - `getChannelLabel`
  - `getVerificationStatusLabel`
  - `getRoleGroupLabel` / `getRoleLabel`
  - `getBookingStatusLabel` / `getPaymentStatusLabel`
  - `getEnvModeLabel`

### 5. Prepared Partner Slot Honesty (`ROAR Coffee Roastery`)
- `ROAR_COFFEE_SLOT_I18N` translates descriptive slot copy across all 5 languages while preserving:
  - Brand name `ROAR Coffee Roastery` verbatim
  - Status strictly `PENDING_VERIFICATION` / `awaiting_approved_assets` / `insufficient_evidence`
  - `mallVerified: false`, zero fabricated pricing or unlicensed imagery.

## Adding New Demo Taxonomies
1. Add the single canonical record to `src/data/*`.
2. Add the matching 5-language entry in `src/lib/demoDataI18n.ts` or `src/lib/statusLabels.ts`.
3. Run `npm run i18n:parity` and `npm test` — both fail automatically if any locale key is missing or empty.
