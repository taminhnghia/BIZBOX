# BIZBOX 360 V18.1 — Release Stabilization, Security & Readiness Report

**Version:** `18.1.0` (`18.1.0-demo` in `DEMO_MODE`)  
**Release Classification:** **`DEMO_RELEASE_READY` (local)** | **NOT `PRODUCTION_READY`**  
**Methodology:** `Code First – Services Last – One-Time Setup – Go Live`

---

## 1. Executive Summary
V18.1.0 stabilizes the V18.0.0 codebase for clean npm-only builds, Vercel Node 22.x deployment, security hygiene, and full version synchronization across UI, API, scripts, and lockfile — without deleting existing features or adding unrequested scope.

## 2. Changes Applied in V18.1.0
1. **Vercel Build Recovery & Lockfile Hygiene:**
   - Added `"engines": { "node": "22.x" }` in `package.json` and `.nvmrc` (`22`).
   - Removed legacy `bun.lock` (`38 KB`) so `npm ci` + `package-lock.json` is the single source of truth across local, GitHub Actions, and Vercel.
   - Replaced `__dirname` with `path.dirname(fileURLToPath(import.meta.url))` in `vite.config.ts` (removes Vite 8 native config warning).
   - Added explicit `"framework": "vite"` and `"outputDirectory": "dist"` to `vercel.json`.
   - Verified clean isolated `npm ci && npm run typecheck && npm run build` and `31/31` serverless handler bundles (`esbuild`).
2. **Version Sync (`18.0.0` → `18.1.0`):**
   - Updated 25 runtime/API/UI/script files (`79` replacements), `package.json`, `package-lock.json`, and `README.md`.
   - Verified `0` remaining `18.0.0` / `V18.0` references in code.
3. **Security Audit & Hygiene:**
   - `npm audit --json`: **`0` vulnerabilities** across 279 dependencies.
   - Zero server secrets found in `src/` or `index.html`.
   - All 13 commercial feature flags locked `false`; fail-closed guards verified by `npm run test:v18` (`9/9 PASS`).

## 3. Release Gate Status
- **Local automated suites:** `typecheck` PASS, `build` PASS, `audit` 0 vulns, `i18n:parity` PASS, `i18n:leakage` 0 violations, `test` 98/98 PASS, `test:tools` 70/70 PASS, `test:v18` 9/9 PASS, `smoke` 151/151 PASS.
- **Browser E2E (`npm run e2e`):** **BLOCKED** locally (`CHROMIUM_ABSENT`) — run in GitHub Actions (`.github/workflows/e2e-playwright.yml`).
- **Live Vercel (`bizbox-nine.vercel.app`):** Currently serves **`17.0.0-RC-demo`**. Private Vercel build logs are inaccessible from this workspace.

## 4. Why This Is NOT `PRODUCTION_READY` Yet
1. Live **Supabase** (PostgreSQL + RLS + Auth + Storage), **PayOS v2**, **Resend/SMTP**, **Turnstile**, and **Upstash Redis** have not been provisioned or end-to-end tested.
2. **Playwright Chromium/Firefox/WebKit** browser E2E has not yet completed in CI.
3. **Vercel live deployment** of `18.1.0-demo` has not yet been confirmed post-push.
4. Legal/privacy review, native-speaker QA (`en`/`zh`/`ja`/`ko`), real merchant KYC (e.g., `ROAR Coffee Roastery`), and owner sign-off remain pending.

## 5. Required Next Steps
1. Push V18.1.0 to `https://github.com/taminhnghia/BIZBOX.git`.
2. In Vercel, confirm Node.js Version = `22.x` and run **Redeploy without cache** if needed; inspect Build Logs if any platform-level error occurs.
3. Run `BASE_URL=https://bizbox-nine.vercel.app npm run smoke` and check GitHub Actions `playwright-browser-e2e`.
4. Proceed with one-time external setup using `BIZBOX_ONE_TIME_SETUP_V18.md` when ready for `CONNECTED_STAGING`.
