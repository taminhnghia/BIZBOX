# BIZBOX 360 V13.1 — International Business Operating Ecosystem

**Version:** `13.1.0` (`13.1.0-demo` runtime)  
**Default language:** Vietnamese (`vi` / `vi-VN`)  
**Supported languages:** `vi` (Tiếng Việt) · `en` (English) · `zh` (简体中文) · `ja` (日本語) · `ko` (한국어)  
**Deployment target:** https://bizbox-nine.vercel.app/

BIZBOX 360 is a multi-pillar B2B operating marketplace and international networking demonstration platform covering Marketplace, Business Atlas, Business Network, Trade Center, Office & Space, Business Trust, Community Impact, Business Intelligence, and Vietnam–Korea Business Connect.

> **Demo Disclosure:** This build runs in **Chế độ trải nghiệm (Demo Mode)** with all 13 commercial production feature flags locked to `false`. No real payments, escrow, payouts, or fabricated exchange rates are active. `ROAR Coffee Roastery` remains strictly `PENDING_VERIFICATION` / `awaiting_approved_assets`.

## Key V13.1 Capabilities
- **Pure-Language Core Architecture:** Unified localization facade (`src/lib/i18nUnified.ts`), typed 5-language status & role label registries (`src/lib/statusLabels.ts`), ID-keyed multilingual demo data layer (`src/lib/demoDataI18n.ts` including all 40 Korean `ko` industry sectors), and fully localized navigation shell/drawers/error boundary (`src/lib/navI18n.ts`).
- **Complete Brand Identity Assets:** Bento-B logo mark, circular avatar, multi-size `favicon.ico`, `favicon.svg`, `apple-touch-icon.png`, PWA icons (`192`/`512`), and branded `1200×630` OpenGraph thumbnail (`public/brand/og-thumbnail.jpg`).
- **Automated Localization CI & Scanners:** `scripts/i18n-audit.mjs`, `scripts/i18n-parity.mjs`, `scripts/i18n-leakage.mjs`, `scripts/e2e-check.mjs`, and `.github/workflows/i18n-ci.yml`.

## Scripts & Quality Gates
```bash
npm run dev           # Start Vite + Express dev server (port 3000)
npm run typecheck     # TypeScript strict check (tsc --noEmit)
npm run build         # Production Vite bundle
npm test              # Deterministic unit tests (86 passing)
npm run smoke         # API, route, SEO & brand asset smoke checks (133 passing)
npm run i18n:audit    # Repository-wide i18n & route inventory (147 routes)
npm run i18n:parity   # Strict 5-language parity gate
npm run i18n:leakage  # Core pure-language leakage gate (0 core violations)
npm run i18n:e2e      # Playwright E2E (or honest HTTP fallback if Chromium absent)
```

## V13.1 Documentation Deliverables
- `V13_1_RELEASE_NOTES.md`
- `V13_1_TEST_REPORT.md`
- `PURE_LANGUAGE_AUDIT_REPORT.md`
- `LANGUAGE_LEAKAGE_REPORT.md`
- `LOCALIZATION_COVERAGE_MATRIX.md`
- `BUSINESS_TERMINOLOGY_GLOSSARY.md`
- `MULTILINGUAL_DEMO_DATA_GUIDE.md`
- `PLAYWRIGHT_LOCALIZATION_REPORT.md`
- `V13_1_DEPLOYMENT_CHECKLIST.md`
