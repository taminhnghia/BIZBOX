# BIZBOX 360 V17.0-RC — Release Quality Gate & Test Report

**Version:** `17.0.0-RC` (`17.0.0-RC-demo`)  
**Verification Date:** `2026-12-25`  
**Local Server:** `http://localhost:3000` (Express + Vite)  
**Live Vercel Pre-Push Target:** `https://bizbox-nine.vercel.app/` (currently serving prior `16.0.0-demo` commit)

## Gate Results Matrix

| Quality Gate | Command / Evidence | Status | Exact Result |
| :--- | :--- | :--- | :--- |
| TypeScript | `npm run lint` (`tsc --noEmit`) | **PASS** | 0 errors |
| Production Build | `npm run build` (`vite build`) | **PASS** | Build succeeded (`dist/` = 13M total; initial entry JS = 208 KB gz) |
| Unit Tests | `npm test` | **PASS** | **98 passed, 0 failed** |
| Independent 60-Tool + Data + Links + Privacy | `npm run test:tools` | **PASS** | **70 passed, 0 failed** |
| Local Express HTTP & SPA Smoke | `npm run smoke` | **PASS** | **151 passed, 0 failed** |
| Vercel Handler ESM Bundle Check | `esbuild --platform=node --format=esm` (11 fixed handlers) | **PASS** | 11/11 bundled cleanly in 110ms |
| Live Vercel Smoke (pre-push `16.0.0-demo`) | `BASE_URL=https://bizbox-nine.vercel.app npm run smoke` | **FAIL (Pre-Push)** | **139 passed, 12 failed** — all 12 root causes fixed locally in V17.0-RC; must re-run after push |
| 5-Language i18n Parity | `npm run i18n:parity` | **PASS** | 100% parity (23 namespaces × 187 keys/locale × 5 locales) |
| Pure-Language Leakage Scan | `npm run i18n:leakage` | **PASS** | **0 core violations, 0 advisory visible-copy hits** (5 verified internal runtime mode literals) |
| Hardcoded Secrets Scan | Regex scan (`src/`, `api/`, `server.ts`) | **PASS** | `ZERO_HARDCODED_SECRETS` |
| SQL Migrations Static Audit | `supabase/migrations/*.sql` (6 files) | **PASS (Static)** | 73 `CREATE TABLE`, 25 indexes, 40 policies, 36 RLS enables, 97 FK references; live PostgreSQL execution `NOT_RUN` (no DB credentials) |
| Browser E2E (Playwright) | Chromium / Firefox / WebKit | **BLOCKED (Sandbox)** | `playwright` added to `devDependencies`; `CHROMIUM_ABSENT` in container; CI workflow ready in `.github/workflows/e2e-playwright.yml` |
| Commercial Live Payments / Auth | PayOS / Supabase / Google OAuth | **NOT_RUN** | Locked `false` in `DEMO_MODE` until one-time external service setup |

## What Was Verified vs Simulated

- **Real Local Execution:** TypeScript compilation, Vite production bundling, all 98 unit tests, all 70 independent tool/QR/vCard/reconciliation/privacy/cross-link tests, `jsqr` decoding, RFC 2426 vCard parsing, all 151 local Express smoke assertions, 11-handler Node ESM bundling, static migration inspection, secret regex scan, and live pre-push Vercel smoke check.
- **Not Yet Executed (Requires External Infra / Push):** Post-push live Vercel smoke re-run, GitHub Actions Playwright DOM E2E across Chromium/Firefox/WebKit, live PostgreSQL migration execution & rollback, real Supabase Auth/RLS tests, and PayOS staging webhook tests.
