# BIZBOX 360 V13.1 — Deployment Checklist

Target deployment: `https://bizbox-nine.vercel.app/`  
Release version: `13.1.0` (`13.1.0-demo`)

## Pre-Deployment Gates (Verified in Workspace)
- [x] `package.json` version updated to `13.1.0`.
- [x] `api/_shared/platformInfo.ts` and `server.ts` return `13.1.0-demo`.
- [x] `npm run i18n:parity` passes with 100% 5-language coverage.
- [x] `npm run i18n:leakage` passes with 0 core violations across 14 core files.
- [x] `npm test` passes (86 passed, 0 failed).
- [x] `npm run smoke` passes (133 passed, 0 failed, including `/favicon.ico` and `/brand/*`).
- [x] Brand assets verified: `public/favicon.svg`, `public/favicon.ico`, `public/apple-touch-icon.png`, `public/manifest.json`, `public/brand/*`, `index.html` OG/Twitter tags.
- [x] All 13 production commercial feature flags remain `false` by default.
- [x] `ROAR Coffee Roastery` remains `PENDING_VERIFICATION` / `awaiting_approved_assets` / `insufficient_evidence`.
- [x] `xlsx@0.18.5` dependency remains removed.
- [x] GitHub Actions workflow `.github/workflows/i18n-ci.yml` added.
- [ ] Run Playwright/Chromium browser E2E in an environment with Chromium installed before production sign-off.
- [ ] Optional follow-up: eliminate remaining 36 advisory legacy hits inside 18 secondary modules.

## Post-Deployment Verification Commands
```bash
BASE_URL=https://bizbox-nine.vercel.app npm run smoke
BASE_URL=https://bizbox-nine.vercel.app npm run i18n:e2e
```
Confirm live `/api/v1/health` returns `"version": "13.1.0-demo"`, `"databaseConnected": false`, and all 13 feature flags set to `false`.
Confirm `/favicon.ico` and `/brand/og-thumbnail.jpg` return HTTP `200` on the deployed host.
