# BIZBOX 360 — V19.0.0-RC.1

Unified B2B enterprise ecosystem supporting **5 pure languages** (`vi-VN` default, `en-US`, `zh-CN`, `ja-JP`, `ko-KR`), **18 business pillars**, **60 business utilities (`T001`–`T060`)**, **10 smart cross-module workflows**, **30 administration modules (`ADM01`–`ADM30`)**, and **reconciled DEMO master data** (`500` products, `206` businesses, `174` services, `100` offices, `53` trade opportunities, `30` unified events).

- **Version:** `19.0.0-RC.1` (`19.0.0-RC.1-demo` in `DEMO_MODE`)
- **Repository:** `https://github.com/taminhnghia/BIZBOX.git`
- **Live Deployment:** `https://bizbox-nine.vercel.app/`
- **Package Manager:** `npm` (`package-lock.json` committed; `npm ci` enforced in GitHub Actions & Vercel)

## Quick Commands

```bash
npm ci               # Clean deterministic install from package-lock.json
npm run dev          # Express + Vite server on http://localhost:3000
npm run lint         # TypeScript check (tsc --noEmit)
npm run build        # Production Vite build (dist/)
npm test             # Unit tests (98 assertions)
npm run test:tools   # Independent 60-tool, QR/jsQR, vCard, data reconciliation, privacy & link tests (70 assertions)
npm run test:v18     # V19.0.0-RC.1 auth/tenant/PayOS/DB/Integration Control contract tests (9 assertions)
npm run smoke        # HTTP + SPA smoke test (151 assertions)
npm run i18n:parity  # 5-language key & registry parity gate
npm run i18n:leakage # Pure-language leakage scanner
npm run e2e          # Multi-viewport Playwright E2E runner (Chromium / Firefox / WebKit)
```

## Key Docs

- `BIZBOX_ONE_TIME_SETUP_V18.md` *(Single master setup document)*
- `V18_0_RELEASE_REPORT.md` *(Honest PASS/FAIL/BLOCKED/NOT_RUN matrix)*
- `V17_1_RELEASE_REPORT.md`
- `MASTER_DATA_RECONCILIATION_REPORT.md`
- `PRODUCTION_OPERATIONS_RUNBOOK.md`
