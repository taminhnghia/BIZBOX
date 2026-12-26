# BIZBOX 360 — V17.0-RC

Unified B2B enterprise ecosystem supporting **5 pure languages** (`vi-VN` default, `en-US`, `zh-CN`, `ja-JP`, `ko-KR`), **18 business pillars**, **60 business utilities (`T001`–`T060`)**, **10 smart cross-module workflows**, **30 administration modules (`ADM01`–`ADM30`)**, and **reconciled DEMO master data** (`500` products, `206` businesses, `174` services, `100` offices, `53` trade opportunities, `30` unified events).

- **Version:** `17.0.0-RC` (`17.0.0-RC-demo` in `DEMO_MODE`)
- **Repository:** `https://github.com/taminhnghia/BIZBOX.git`
- **Target Deployment:** `https://bizbox-nine.vercel.app/`
- **Methodology:** `CODE FIRST. SERVICES LAST. ONE-TIME SETUP. VERIFIED GO-LIVE.`

## Quick Commands

```bash
npm install
npm run dev          # Express + Vite server on http://localhost:3000
npm run lint         # TypeScript check (tsc --noEmit)
npm run build        # Production Vite build (dist/)
npm test             # Unit tests (98 assertions)
npm run test:tools   # Independent 60-tool, QR/jsQR, vCard, data reconciliation, privacy & link tests (70 assertions)
npm run smoke        # HTTP + SPA smoke test (151 assertions)
npm run i18n:parity  # 5-language key & registry parity gate
npm run i18n:leakage # Pure-language leakage scanner
npm run e2e          # Multi-viewport Playwright E2E runner (requires installed Chromium/Firefox/WebKit)
```

## V17.0-RC Handover & Setup Docs

- `V17_0_RELEASE_NOTES.md`
- `V17_0_TEST_REPORT.md`
- `V17_0_FEATURE_CERTIFICATION.md`
- `V17_0_BROWSER_E2E_REPORT.md`
- `V17_0_SECURITY_REPORT.md`
- `V17_0_LOCALIZATION_REPORT.md`
- `V17_0_PERFORMANCE_REPORT.md`
- `V17_0_VERCEL_REPORT.md`
- `V17_0_INTEGRATION_REPORT.md`
- `V17_0_PRODUCTION_READINESS.md`
- `MASTER_DATA_RECONCILIATION_REPORT.md`
- `SERVICE_SETUP_MASTER_GUIDE.md`
- `ENVIRONMENT_VARIABLE_MASTER.md`
- `PRODUCTION_ACTIVATION_CHECKLIST.md`
- `PRODUCTION_OPERATIONS_RUNBOOK.md`
