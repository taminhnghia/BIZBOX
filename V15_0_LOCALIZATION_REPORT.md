# BIZBOX 360 V15.0 — Localization Report

- **Default Language:** Vietnamese (`vi` / `vi-VN`)
- **Supported Languages:** `vi`, `en`, `zh`, `ja`, `ko`
- **Architecture:** Unified facade (`src/lib/i18nUnified.ts`), typed registries (`src/lib/statusLabels.ts`), ID-keyed demo datasets (`src/lib/demoDataI18n.ts`), and native 5-language objects across all V14.0/V15.0 modules (`toolsCatalogA.ts`, `toolsCatalogB.ts`, `toolsEngine.ts`, `v15EcosystemMeta.ts`, `v15MasterData.ts`, `PillarsHubView.tsx`, `Business360ProfileView.tsx`, `AdminCenter30View.tsx`, `ToolsCenterView.tsx`).

## Key Rules Enforced
- Single canonical record per entity ID with embedded 5-language labels (no duplicate business rows per locale).
- Zero silent English fallback in `i18nUnified` for Vietnamese.
- Formula-safe UTF-8 BOM CSV export preserves Vietnamese/CJK/Hangul scripts cleanly.
- Brand names, SKUs, codes, URLs, and Incoterms codes preserved as controlled exceptions.

## Browser Verification Honesty Note
- Automated DOM Playwright + Chromium verification is **NOT_RUN (`PLAYWRIGHT_ABSENT`)** in this build container because Playwright/Chromium binaries are not installed here. Run `npm run i18n:e2e` inside a CI runner with Chromium installed to capture rendered DOM screenshots and assert zero cross-language leakage.
