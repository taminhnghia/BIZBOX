# BIZBOX 360 V12.2 Test Report

**Version:** `12.2.0` / `12.2.0-demo`  
**Date:** 2026-12-23  
**Environment:** Local sandbox (`DEMO_MODE`, zero external database, port `3000`)

## Summary Matrix

| Verification Suite | Command / Method | Status | Result |
| --- | --- | --- | --- |
| Production Frontend Build | `compile_applet` (Vite build) | **PASSED** | Build succeeded (0 errors) |
| TypeScript Type Check | `lint_applet` (`tsc --noEmit`) | **PASSED** | Exit code 0 (0 errors) |
| Automated Deterministic Unit & Async Tests | `npm test` (`tsx scripts/run-tests.ts`) | **PASSED** | **76 passed, 0 failed** (up from 69 in V12.1) |
| Live Dev Server Smoke Suite | `npm run smoke` (`node scripts/smoke-test.mjs` against `http://localhost:3000`) | **PASSED** | **112 passed, 0 failed** (up from 104 in V12.1) |
| Targeted Endpoint Spot Checks | `curl` on `/api/v1/health`, `/api/v1/pricing/parity`, `/api/v1/office/overview`, `/api/v1/trust/overview`, `/api/v1/events/overview`, `/api/v1/finance/simulation` | **PASSED** | All returned HTTP `200`; `driftCount: 0` |
| Dependency Vulnerability Audit | `npm audit --omit=dev` | **NOT RUN** | Repository uses `bun.lock`; no `package-lock.json` present |
| Live PostgreSQL Migration & RLS Enforcement | Execute `supabase/migrations/20261225_bizbox_v12_2_ecosystem.sql` against real DB | **BLOCKED / NOT RUN** | No live PostgreSQL / Supabase credentials provisioned in sandbox |
| External Connector Live Sync | NESTRA, NESTRA Pro, NTrip, NTrip Pro, NEXO, etc. | **BLOCKED / NOT RUN** | Pending vendor API credentials & docs (`verifiedConnected: false`) |
| Automated Headless Browser E2E | Playwright/Cypress visual & mobile sweep | **NOT RUN** | Not configured in this workspace |

## New V12.2 Tests Verified (`npm test`)

1. **Office & Space Engine:** 14 categories in `vi`/`en`/`zh`/`ja`, 12 stages, 14 `DEMO` listings, hourly/daily/monthly/yearly pricing estimation, `DOUBLE_BOOKING_CONFLICT` overlap rejection, payments/payouts disabled, illegal jump blocked, Maker-Checker commission approval, and dispute marking.
2. **Business Trust 2.0:** 10 dimensions in 4 locales, separation of `commercialScore` and `communityScore`, `paidBoostApplied: false`, `ROAR Coffee Roastery` strictly `null`/`insufficient`, duplicate review prevention, conflict-of-interest disclosure note enforcement, self-moderation block, and evidence requirement for corrections.
3. **Community Events V2:** 15 program types in 4 locales, 8 lifecycle stages, blood donation medical/incentive compliance guard, outdoor route status guard, waitlist overflow, QR check-in token verification, and Maker-Checker approval guard.
4. **Revenue 2.0 & Fund Governance:** 10 revenue streams and 4 ledgers in 4 locales, duplicate `recognitionKey` guard, negative amount rejection, exact gross/refund/net/margin/profit math, `50/20/5/3/2/20` sums to 100% with exact VND reconciliation, invalid sum rejection, Maker-Checker approval with mandatory `evidenceRef`, and `realPayoutEnabled: false`.
5. **NEXO Interlink & Webhook Security:** `ECOSYSTEM_CONNECTORS.length === 9`, `OPTIONAL_PRO_CONNECTOR_EXTENSIONS.length === 2`, `ALL_ECOSYSTEM_CONNECTOR_CONTRACTS.length === 11`, health snapshot verifies all 11 unverified/offline, `nestra-pro` & `ntrip-pro` dry-runs honestly fail closed (`mode: 'disabled'`, `recordsProcessed: 0`) with idempotent replay support, and HMAC-SHA256 `verifyWebhookSignature` accepts valid signatures and rejects tampered payloads, expired timestamps (`> ±300s`), and short/missing secrets.
6. **DEMO Expansion, Pure i18n & Routing:** `DEMO_ROUTED_PRODUCTS.length >= 24`, `DEMO_ROUTED_SERVICES.length >= 18`, all tagged `isDemo: true` and `classification: 'DEMO'`, `V122_TEXT` populated for `vi`/`en`/`zh`/`ja` including 12 rental stages, 8 event stages, 6 product channels, and 5 service lanes, plus router parsing for `/office-space`, `/trust-v2`, `/community-events`, and `/revenue-fund`.
7. **Durable Repository Fail-Closed Check:** `getV122DomainRepository('PRODUCTION_MODE')` throws `DATABASE_UNAVAILABLE` when no live PostgreSQL executor is attached.

## Bugs Found & Fixed During V12.2 Verification

1. Fixed missing `formatVnd` import in `OfficeSpaceEngineView.tsx` and `RevenueFundV2View.tsx` to use exported `formatVND` from `src/lib/tokens.ts`.
2. Localized remaining raw enum/key tokens in the 4 new V12.2 views through `V122_TEXT[locale]`.
3. Fixed `getConnectorHealthSnapshot()` assertion in `scripts/run-tests.ts` to match its array return contract and verified `nestra-pro`/`ntrip-pro` fail closed in `disabled` adapter mode.
4. Aligned `scripts/smoke-test.mjs` property assertions to singular response keys `paymentEnabled`, `payoutEnabled`, and `realPayoutEnabled`.
