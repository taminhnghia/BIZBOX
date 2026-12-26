# BIZBOX 360 V17.0-RC — Security & Tenant Isolation Report

**Date:** `2026-12-25`  
**Result:** **PASS (Static & Unit Verified; Live RLS/Auth Testing Pending Supabase Setup)**

## Verified Safeguards
1. **Zero Hardcoded Secrets:** Full regex scan across `src/`, `api/`, and `server.ts` returned **`ZERO_HARDCODED_SECRETS`**. All private keys are read strictly from server-side `process.env`.
2. **Server-Side Pricing & Fail-Closed Production Guards:** `canonicalPricing.ts` recalculates order totals server-side. Durable stores, pricing providers, Turnstile, and runtime startup fail closed outside `DEMO_MODE` if credentials are missing (`npm test` verified).
3. **Demo Role Switch Locked Outside Demo:** `FEATURE_DEMO_ROLE_SWITCH` is blocked outside `DEMO_MODE` (`securityControls.demoRoleSwitchBlockedOutsideDemo: true`).
4. **Tool Share-URL Privacy Hardening (New in V17.0-RC):** `encodeToolShareParams` now strips personal/sensitive keys (`email`, `phone`, `contact`, `taxId`, `address`, `salary`, `gross`, `bank`, `account`, `idNumber`, etc.) by default (`includeSensitive: false`). Verified by `npm run test:tools`.
5. **CSV Formula Neutralization & Input Hardening:** `exportToolResultCsv` prefixes UTF-8 BOM and neutralizes spreadsheet formulas; AI prompt sanitizer strips control override phrases; `xlsx@0.18.5` removed.
6. **Payment Safety (PayOS v2 Adapter):** Webhook signature verification (`PAYOS_CHECKSUM_KEY`), idempotency store, and server-side order checks are implemented; **never confirms payment from return URL alone**. All 13 commercial flags remain locked `false`.
7. **HTTP Security Headers (`vercel.json` & `server.ts`):** `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=(self)`.
8. **Database Schema & RLS Static Inventory (`supabase/migrations/*.sql`):**
   - `20261222_bizbox_v2_schema.sql`: 6 tables, 4 RLS, 1 policy, 4 FKs
   - `20261223_bizbox_v11_schema.sql`: 13 tables, 11 RLS, 9 policies, 13 indexes, 5 FKs
   - `20261224_bizbox_v12_production.sql`: 8 tables, 8 RLS, 9 policies, 2 indexes, 4 FKs
   - `20261224_v13_0_international_ecosystem.sql`: 3 tables, 3 RLS, 5 policies, 5 indexes, 8 FKs
   - `20261225_bizbox_v12_2_ecosystem.sql`: 9 tables, 9 RLS, 3 policies, 0 indexes, 0 FKs
   - `20261226_bizbox_v14_production_foundation.sql`: 34 tables, 1 RLS, 13 policies, 5 indexes, 76 FKs
   - **Total:** **73 `CREATE TABLE` statements, 36 `ENABLE ROW LEVEL SECURITY`, 40 policies, 25 indexes, 97 FK references.**

## Pending External Security Verification
- Execute all 6 migrations on a real Supabase staging instance and test cross-tenant RLS isolation with non-admin JWTs.
- Run PayOS HMAC webhook replay & negative-signature tests on `CONNECTED_STAGING`.
- Review `src/data/v14` & RLS on `20261226_bizbox_v14_production_foundation.sql` tables before turning on `REAL_CUSTOMER_DATA` (enable RLS on any newly exposed public-schema tables during staging activation).
