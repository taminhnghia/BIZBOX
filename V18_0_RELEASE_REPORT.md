# BIZBOX 360 V18.0 — Production Foundation & Release Gate Report

**Version:** `18.0.0` (`18.0.0-demo` in `DEMO_MODE`)  
**Date:** `2026-12-26`  
**Repository:** `https://github.com/taminhnghia/BIZBOX.git`  
**Overall Verdict:** **CODE_FOUNDATION_READY — NOT YET `PRODUCTION_READY`** *(live external service testing, post-push Vercel smoke check, GitHub Actions Playwright CI, and legal approval remain required before enabling commercial transactions).*

## 1. Release Gate Matrix (Honest Status)

| Gate | Category | Status | Exact Result |
| :--- | :--- | :--- | :--- |
| TypeScript (`tsc --noEmit`) | Build | **PASS** | 0 errors |
| Production Build (`vite build`) | Build | **PASS** | Compiled cleanly |
| Clean `npm ci` (`package-lock.json`) | CI / Lockfile | **PASS** | Verified in isolated temp dir (`246` packages) |
| Unit Tests (`npm test`) | Mock / Unit | **PASS** | **98 passed, 0 failed** |
| 60 Tools, QR/jsQR, vCard, Data & Links (`npm run test:tools`) | Unit / Contract | **PASS** | **70 passed, 0 failed** |
| V18.0 Foundation Suite (`npm run test:v18`) | Mock / Unit / Contract | **PASS** | **9 passed, 0 failed** |
| Local Express HTTP & SPA Smoke (`npm run smoke`) | Local HTTP | **PASS** | **151 passed, 0 failed** |
| 5-Language Parity (`npm run i18n:parity`) | Localization | **PASS** | 100% parity (23 namespaces × 187 keys × 5 locales) |
| Pure-Language Leakage (`npm run i18n:leakage`) | Localization | **PASS** | 0 core violations, 0 advisory visible-copy hits |
| HTTP Locale Route Fallback (`npm run e2e`) | Local HTTP | **PASS (NOT Browser E2E)** | 15 passed, 0 failed |
| Playwright Chromium / Firefox / WebKit | Real Browser E2E | **BLOCKED (Sandbox)** | `CHROMIUM_ABSENT` locally; CI matrix ready in `.github/workflows/e2e-playwright.yml` |
| Live Vercel Smoke (pre-push `17.0.0-RC-demo`) | Live HTTPS | **FAIL (Pre-Push)** | `146 passed, 5 failed` (old `17.0.0-RC-demo` live deployment lacked V17.1 `api/not-found.ts` + V18.0 version sync); re-run post-push! |
| Live Supabase Auth / DB / RLS Isolation | Live Service | **NOT_RUN** | Deferred until one-time setup per `BIZBOX_ONE_TIME_SETUP_V18.md` |
| Live PayOS Sandbox Webhook / HMAC / Replay | Live Service | **NOT_RUN** | Deferred; `FEATURE_LIVE_PAYMENTS` locked `false` |

> **Total automated checks verified locally:** `98 + 70 + 9 + 151 + 15 = 343` checks passed (+ `138` parity/registry/asset checks covered across `i18n:parity` & build gates; exact suite totals always shown separately to avoid inflation).

## 2. Key V18.0 Hardening Changes
1. **Real Supabase Auth Server Helpers (`api/_shared/supabaseAdapter.ts`):** Added `verifySupabaseAccessToken`, `refreshSupabaseSession`, `revokeSupabaseSession`, and `V14_AUTH_SQL_BLUEPRINTS` matching `public.v14_organization_memberships`. Never trusts client `role`/`orgId`, never falls back to demo in staging/production.
2. **Real PayOS Payment Safety (`api/_shared/payosAdapter.ts`, `api/v1/payments/payos-link.ts`, `api/webhooks/payos.ts`):** Added `generateUniquePayosOrderCode`, `reconcilePayosWebhookAmount` (`AMOUNT_MISMATCH`), `assertOrderOwnershipForPayment` (`403`), `V14_PAYMENT_SQL_BLUEPRINTS` (matching real `v14_orders`/`v14_payments`/`v14_webhook_events` schema with `UNIQUE (provider, event_id)` and atomic paid transition), and fail-closed `503` outside `DEMO_MODE` without attached PostgreSQL.
3. **Integration Control Center Canonical 5 States (`api/_shared/integrationRegistry.ts`):** Added `canonicalStatus` (`NOT_CONFIGURED`, `CONFIGURED`, `CONNECTED`, `CONNECTION_FAILED`, `DISABLED`) — env vars alone return `CONFIGURED`, **never** `CONNECTED`.
4. **Unified Setup Guide:** Created `BIZBOX_ONE_TIME_SETUP_V18.md` with exact setup order, env scope, SQL migration order, callbacks/webhooks, cost estimates, checklist, backup & rollback.

## 3. Required Next Steps (Owner / CI)
1. Push **V18.0** to `https://github.com/taminhnghia/BIZBOX.git`.
2. Confirm GitHub Actions `i18n-quality-gate` and `playwright-browser-e2e` pass across Chromium, Firefox, WebKit.
3. Run `BASE_URL=https://bizbox-nine.vercel.app npm run smoke` and confirm **`151/151 PASS`** + **`18.0.0-demo`**.
4. Follow `BIZBOX_ONE_TIME_SETUP_V18.md` once on `CONNECTED_STAGING` before reviewing commercial activation.
