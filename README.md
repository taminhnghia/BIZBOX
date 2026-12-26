# BIZBOX 360 V16.0 — Complete Business Ecosystem, Verified Utilities & Production Readiness

**Version:** `16.0.0` (`16.0.0-demo` runtime in Demo Mode)  
**Default language:** Vietnamese (`vi` / `vi-VN`)  
**Supported languages:** `vi` (Tiếng Việt) · `en` (English) · `zh` (简体中文) · `ja` (日本語) · `ko` (한국어)  
**Repository:** https://github.com/taminhnghia/BIZBOX.git  
**Deployment target:** https://bizbox-nine.vercel.app/  
**Methodology:** CODE FIRST – SERVICES LAST – ONE-TIME SETUP – GO LIVE

BIZBOX 360 V16.0 stabilizes and independently verifies **18 Business Ecosystem Pillars**, **60 working business utilities (`T001`–`T060`)**, **10 Smart Cross-Module Business Workflows (`/workflows`)**, **Business 360 shareable QR profiles with ownership claim workflow (`/business-360`)**, **30 Administration Function Groups (`ADM01`–`ADM30`)**, and the **500-product / 200-business / 150-service / 100-office / 50-trade / 30-event** synthetic demonstration dataset — all in pure 5-language experiences.

> **Demo & Safety Disclosure:** All 13 commercial production feature flags remain locked `false` in `DEMO_MODE`. No real payments, escrow, payouts, or fabricated FX/tax rates are active. Every expanded V14.0/V15.0/V16.0 entity is flagged `isDemo: true` and `classification: 'DEMO'`. `ROAR Coffee Roastery` remains strictly `PENDING_VERIFICATION` / `awaiting_approved_assets`.

## Key V16.0 Upgrades
- **Real Scannable ISO/IEC 18004 QR Codes (`src/components/QrCodeSvg.tsx`):** Replaced placeholder SVG hashes with real offline QR matrices via `qrcode`, independently decoded back with `jsqr`.
- **Tools Experience 2.0 (`/tools` & `/tools/:slug`):** Favorites, recently opened tools, use-case intent filters, side-by-side scenario comparison (up to 3), print result, URL share links (`?v=...`), formula-safe CSV/JSON export, zero login required, and Supabase-ready sync adapter contract.
- **10 Smart Cross-Module Business Workflows (`/workflows`):** Guided local checklists linking tools, directory, spaces, and commerce without auto-creating transactions.
- **Business 360 Ownership Claim Flow (`/business-360/:slug`):** Verification request form requiring corporate email, tax/registration ID, method selection, and explicit confirmation (`PENDING_VERIFICATION`).
- **Expanded Pure-Language Leakage Gate (`scripts/i18n-leakage.mjs`):** Checks core files plus `src/components`, `src/modules`, `src/lib`, and `src/data` — **0 core violations, 0 advisory visible-copy hits**.
- **Cross-Module Route & Link Integrity Verification (`npm run test:tools`):** Independently verifies all 60 tools, margin vs markup math, QR decode, vCard 3.0 parse, master data integrity, and all pillar/admin/workflow/tool links.
- **Multi-Browser Playwright CI (`.github/workflows/e2e-playwright.yml`):** Ready for Chromium, Firefox, and WebKit across desktop, tablet, and mobile viewports.

## Scripts & Quality Gates
```bash
npm run dev           # Start Vite + Express dev server (port 3000)
npm run typecheck     # TypeScript strict check (tsc --noEmit)
npm run build         # Production Vite bundle
npm test              # Deterministic unit tests (all V3–V16 suites)
npm run test:tools    # Independent 60-tool, QR, vCard, data & link verification
npm run smoke         # API, route, SEO & brand asset smoke checks
npm run i18n:audit    # Repository-wide i18n & route inventory
npm run i18n:parity   # Strict 5-language parity gate
npm run i18n:leakage  # Extended pure-language leakage gate
npm run i18n:e2e      # Playwright E2E (or honest HTTP fallback if Chromium absent)
```

## V16.0 Handover Documentation
- `V16_0_RELEASE_NOTES.md`
- `V16_0_TEST_REPORT.md`
- `V16_0_FULL_FEATURE_MATRIX.md`
- `V16_0_60_TOOLS_VERIFICATION.md`
- `V16_0_BROWSER_E2E_REPORT.md`
- `V16_0_LOCALIZATION_REPORT.md`
- `V16_0_PERFORMANCE_REPORT.md`
- `V16_0_SECURITY_REPORT.md`
- `V16_0_VERCEL_REPORT.md`
- `V16_0_PRODUCTION_READINESS.md`
- Setup Guides: `SERVICE_SETUP_MASTER_GUIDE.md`, `ENVIRONMENT_VARIABLE_MASTER.md`, `PRODUCTION_ACTIVATION_CHECKLIST.md`, `DATABASE_MIGRATION_GUIDE.md`, `AUTH_SETUP_GUIDE.md`, `PAYOS_SETUP_GUIDE.md`, `EMAIL_SETUP_GUIDE.md`, `GEMINI_SETUP_GUIDE.md`, `VERCEL_DEPLOYMENT_GUIDE.md`
