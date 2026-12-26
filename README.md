# BIZBOX 360 V15.0 — Complete Business Ecosystem & Utility Engine

**Version:** `15.0.0` (`15.0.0-demo` runtime in Demo Mode)  
**Default language:** Vietnamese (`vi` / `vi-VN`)  
**Supported languages:** `vi` (Tiếng Việt) · `en` (English) · `zh` (简体中文) · `ja` (日本語) · `ko` (한국어)  
**Deployment target:** https://bizbox-nine.vercel.app/  
**Methodology:** CODE FIRST – SERVICES LAST – ONE-TIME SETUP – GO LIVE

BIZBOX 360 V15.0 unifies **18 Business Ecosystem Pillars**, **60 working business utilities (`T001`–`T060`)**, **Business 360 shareable QR profiles**, **30 Administration Function Groups (`ADM01`–`ADM30`)**, and a **500-product / 200-business / 150-service / 100-office / 50-trade / 30-event** synthetic demonstration dataset — all in pure 5-language experiences.

> **Demo & Safety Disclosure:** All 13 commercial production feature flags remain locked `false` in `DEMO_MODE`. No real payments, escrow, payouts, or fabricated FX/tax rates are active. Every expanded V14.0/V15.0 entity is flagged `isDemo: true` and `classification: 'DEMO'`. `ROAR Coffee Roastery` remains strictly `PENDING_VERIFICATION` / `awaiting_approved_assets`.

## Key V15.0 Additions
- **BIZBOX Tools (`/tools` & `/tools/:slug`):** 60 deterministic calculators and generators across 6 categories (Finance, Procurement, Office, HR & Governance, Marketing & Sales, International Trade), with live validation, sample data, copy, formula-safe CSV/JSON export, offline SVG QR labels, browser history, and Tools-to-Commerce workflow links.
- **18 Business Pillars Hub (`/pillars`):** Single overview mapping all 18 pillars (`P01`–`P18`) to working modules with honest readiness indicators.
- **Business 360 Public Profiles (`/business-360` & `/business-360/:slug`):** Comprehensive enterprise profiles with role separation (`manufacturer`, `brand_owner`, `distributor`, `trading`), shareable URLs, and offline SVG QR codes.
- **30-Module Administration Center (`/admin-center`):** Filterable catalog of all 30 governance modules (`ADM01`–`ADM30`) with minimum role scope and server-side RBAC links.
- **Master Data Expansion (`src/data/v15MasterData.ts`):** Exact targets reached with stable IDs and 5-language labels (500 products, 200 expanded businesses, 150 expanded services, 100 offices & spaces, 50 trade opportunities, 30 events).

## Scripts & Quality Gates
```bash
npm run dev           # Start Vite + Express dev server (port 3000)
npm run typecheck     # TypeScript strict check (tsc --noEmit)
npm run build         # Production Vite bundle
npm test              # Deterministic unit tests (all V3–V15 suites)
npm run smoke         # API, route, SEO & brand asset smoke checks
npm run i18n:audit    # Repository-wide i18n & route inventory
npm run i18n:parity   # Strict 5-language parity gate
npm run i18n:leakage  # Core pure-language leakage gate
npm run i18n:e2e      # Playwright E2E (or honest HTTP fallback if Chromium absent)
```

## V15.0 Handover Documentation
- `V15_0_RELEASE_NOTES.md`
- `V15_0_TEST_REPORT.md`
- `V15_0_FEATURE_MATRIX.md`
- `V15_0_TOOLS_REPORT.md`
- `V15_0_LOCALIZATION_REPORT.md`
- `V15_0_SECURITY_REPORT.md`
- `V15_0_INTEGRATION_REPORT.md`
- `V15_0_PRODUCTION_READINESS.md`
- `BIZBOX_MASTER_DATA.md`
- Setup Guides: `SERVICE_SETUP_MASTER_GUIDE.md`, `ENVIRONMENT_VARIABLE_MASTER.md`, `DATABASE_MIGRATION_GUIDE.md`, `AUTH_SETUP_GUIDE.md`, `PAYOS_SETUP_GUIDE.md`, `EMAIL_SETUP_GUIDE.md`, `GEMINI_SETUP_GUIDE.md`, `VERCEL_DEPLOYMENT_GUIDE.md`, `PRODUCTION_ACTIVATION_CHECKLIST.md`
