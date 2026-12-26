# BIZBOX 360 V19.0.0-RC.1 — Release Candidate Report

**Version:** `19.0.0-RC.1` (`19.0.0-RC.1-demo` | `19.0.0-RC.1-staging` | `19.0.0-RC.1`)  
**Release Classification:** **`DEMO_RELEASE_READY` (local)** *(NOT `ENGINEERING_RC_READY` until GitHub Actions Playwright CI completes; NOT `PRODUCTION_READY` until live services, legal review & owner approval complete)*  
**Live Baseline Verified:** `https://bizbox-nine.vercel.app` is live on **`18.2.0-demo`** (`152/152` smoke PASS, `GET /api/v1/version` HTTP 200 JSON, API `404 JSON`, HSTS + security headers confirmed).

---

## 1. Key Engineering Achievements in V19.0.0-RC.1
1. **Main JS Bundle Optimization (`-47.7%` Uncompressed / `-53.2%` Gzip):**
   - Split seed catalogs (`data-core-seed`, `data-ecosystem-seed`) and 5-language dictionaries (`i18n-core`) into dedicated cacheable chunks in `vite.config.ts`.
   - Entry bundle `index-*.js` dropped from **`666.17 kB` (`191.63 kB` gzip)** → **`348.64 kB` (`89.64 kB` gzip)** — decisively under the 400 KB target with **zero Vite chunk-size warnings** and zero removed features.
2. **Integration Control Center V19 State Enum:**
   - Added explicit `v19Status` (`NOT_CONFIGURED`, `CONFIGURED_UNVERIFIED`, `CONNECTED`, `DEGRADED`, `FAILED`, `DISABLED`) alongside backward-compatible `canonicalStatus` in `api/_shared/integrationRegistry.ts` (25 records: 16 platform + 9 NEXO).
3. **Security & `Permissions-Policy` Audit:**
   - Confirmed zero camera API usage (`getUserMedia`/`mediaDevices`/`BarcodeDetector`) in `src/` and `api/` (QR feature generates ISO/IEC 18004 SVGs via `qrcode`, does not access camera). Retained strict least-privilege `Permissions-Policy: camera=(), microphone=(), geolocation=(self)`.
4. **CI Hardening (`.github/workflows/e2e-playwright.yml`):**
   - Added `npm run build` gate ahead of Playwright matrix (`chromium`, `firefox`, `webkit`) on Node `22.x` with `npm ci` and failure screenshot/trace uploads.
5. **Full Version Sync:** `18.2.0` → `19.0.0-RC.1` across 25 code/config/script files (`84` replacements), `package.json`, `package-lock.json`, and `README.md` (`0` stale refs).

## 2. Actual Test Results
- **PASS:** `npm ci` (`246` pkgs), `tsc --noEmit` (`0` errors), `vite build` (`1.50s`, `0` warnings), `32/32` API handlers (`esbuild`, max `392 KB`), `npm audit` (`0` vulns), `i18n:parity` (`100%`), `i18n:leakage` (`0` violations), `npm test` (`98/98`), `test:tools` (`70/70`), `test:v18` (`12/12` mock/unit/contract), `smoke` local (`152/152`).
- **BLOCKED:** Playwright real browser E2E (`CHROMIUM_ABSENT` locally; HTTP locale route check `15/15 PASS`).
- **PRE_PUSH / NOT_RUN:** Live V19.0.0-RC.1 Vercel smoke (currently serving `18.2.0-demo`), live Supabase migrations/RLS, live PayOS v2 webhook reconciliation, live Resend/SMTP delivery, legal/native-speaker review, and owner approval.
