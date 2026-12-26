# BIZBOX 360 V16.0 — Performance & Accessibility Report

**Date:** `2026-12-25`  
**Note:** No synthetic Lighthouse scores are fabricated. Metrics below are measured directly from the Vite production build (`dist/`).

## Measured Production Build Output (`dist/`)

- **Total `dist/` size:** `13M` (includes bundled media assets in `public/` & `src/assets/`).
- **Largest lazy/vendor JS chunks (uncompressed):**
  - `vendor-charts`: `1.1M` (Recharts / d3 — loaded only on analytics/insight routes)
  - `index`: `817K` (app shell, router, i18n)
  - `vendor-react`: `529K` (`react` + `react-dom`)
  - `ToolsCenterView`: `317K` (60 utilities engine — lazy-loaded on `/tools`)
  - `BizboxMap`: `254K` (Leaflet map — lazy-loaded on atlas/near-me routes)
  - `V14ExpandedCatalogSection`: `133K` (lazy-loaded catalog table)
  - `v14CatalogExpansion`: `91K` (lazy-loaded demo dataset)
  - `QrCodeSvg`: `71K` (`qrcode` ISO/IEC 18004 encoder — shared chunk, offline)
  - `SellerStudioView`: `62K`
  - `vendor-icons`: `58K` (`lucide-react`)

## Optimization & Accessibility Practices in Place

- **Code splitting:** All heavy modules (`ToolsCenterView`, `SmartWorkflowsView`, `Business360ProfileView`, `AdminCenter30View`, `PillarsHubView`, `BizboxMap`) are `React.lazy()` loaded.
- **Explicit vendor chunking:** `recharts`/`d3`, `lucide-react`, and `react`/`react-dom` split in `vite.config.ts`.
- **Accessibility:**
  - `role="img"` and descriptive `aria-label` on real QR SVGs.
  - `aria-pressed` on favorite star toggles and workflow step checkboxes.
  - `role="alert"` on tool validation error panels.
  - `aria-label` on search input controls.
  - Print stylesheet utility classes (`print:hidden`) on interactive toolbars in `/tools/:slug`.
- **Future recommended optimization (before high-traffic launch):** Split `v15MasterData` / `toolsCatalogA/B` further if initial chunk exceeds budget, and run real Lighthouse audits in CI against the deployed Vercel Preview URL.
