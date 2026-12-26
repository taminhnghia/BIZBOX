# BIZBOX 360 V15.0 — Release Notes

- **Version:** `15.0.0` (`15.0.0-demo` in Demo Mode)
- **Target deployment:** https://bizbox-nine.vercel.app/
- **Methodology:** CODE FIRST – SERVICES LAST – ONE-TIME SETUP – GO LIVE

## Summary of Changes
1. **60 Working Business Utilities (`T001`–`T060`):**
   - Modular engine in `src/lib/toolsTypes.ts`, `src/lib/toolsCatalogA.ts`, `src/lib/toolsCatalogB.ts`, and `src/lib/toolsEngine.ts`.
   - Upgraded `/tools` hub and added dedicated `/tools/:slug` pages in `src/modules/ToolsCenterView.tsx`.
   - Every tool includes real computation/generation logic, strict input validation, sample loader, formula & guide, copy text, formula-safe CSV/JSON export, offline SVG QR preview (for QR/vCard tools), browser history, 5-language support, and Tools-to-Commerce links.
2. **18 Business Pillars Hub (`/pillars`):**
   - Centralized metadata in `src/data/v15EcosystemMeta.ts` and view in `src/modules/PillarsHubView.tsx`.
3. **Business 360 Public Profiles (`/business-360` & `/business-360/:slug`):**
   - Full profile layout (`src/modules/Business360ProfileView.tsx`) with supplier role differentiation, collaboration needs, approved public contact placeholder, copyable URL, and inline SVG QR code.
4. **30-Module Administration Center (`/admin-center`):**
   - Complete `ADM01`–`ADM30` governance catalog (`src/modules/AdminCenter30View.tsx`) mapped to minimum role scopes and existing operational modules.
5. **Master Data Expansion (`src/data/v15MasterData.ts`):**
   - Added `+177` products (total **500**), `+152` businesses/suppliers (expanded **200**), `+50` services (expanded **150**), `+86` offices/spaces (expanded **100**), **50** trade opportunities, and `+18` community events (expanded **30**).
   - Every synthetic entry is explicitly marked `isDemo: true`, `classification: 'DEMO'`, and unverified.
6. **API Parity & Version Sync:**
   - Updated `package.json`, `api/_shared/platformInfo.ts`, `server.ts`, `src/lib/router.ts`, `src/components/SiteFooter.tsx`, and `README.md` to `15.0.0`.
   - Added `GET /api/v1/tools/catalog` and `GET /api/v1/v15/ecosystem-summary` in both Express (`server.ts`) and Vercel serverless (`api/v1/tools/catalog.ts`, `api/v1/v15/ecosystem-summary.ts`).
