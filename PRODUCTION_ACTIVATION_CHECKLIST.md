# BIZBOX 360 V17.0-RC — Production Activation Checklist

## Pre-Push (Completed in V17.0-RC)
- [x] TypeScript `tsc --noEmit` — 0 errors.
- [x] Production build `vite build` — succeeded (`dist/` 13M, initial gzip 329 KB).
- [x] Unit tests `npm test` — **98 passed, 0 failed**.
- [x] Independent 60-tool / QR / vCard / Master Data / Privacy / Links suite `npm run test:tools` — **70 passed, 0 failed**.
- [x] Local Express smoke `npm run smoke` — **151 passed, 0 failed**.
- [x] 5-language parity `npm run i18n:parity` — **100%**; leakage scan — **0 core, 0 advisory**.
- [x] Secrets scan — `ZERO_HARDCODED_SECRETS`.
- [x] Fixed all 12 live Vercel serverless divergences (49 `.js` ESM imports, 2 missing handlers, AI locale forwarding, contracts shape, `vercel.json` 404 fallback).
- [x] Reconciled master data (`500` products, `206` businesses, `174` services, `100` offices, `53` trade opps, `30` unified events; 0 dupes).
- [x] Declared `playwright` in `package.json` and configured multi-browser CI in `.github/workflows/e2e-playwright.yml`.

## Post-Push & One-Time Staging Gate (Required Before Commercial Go-Live)
- [ ] Push V17.0-RC to `https://github.com/taminhnghia/BIZBOX.git`.
- [ ] Verify GitHub Actions `playwright-browser-e2e` passes on Chromium, Firefox, and WebKit; inspect uploaded screenshots & traces.
- [ ] Run `BASE_URL=https://bizbox-nine.vercel.app npm run smoke` — confirm **151/151 PASS** and `"version": "17.0.0-RC-demo"`.
- [ ] Provision Supabase staging & production; apply all 6 migrations in `supabase/migrations/` in filename order (do NOT run `seed_demo.sql` on production).
- [ ] Verify RLS policies across all 73 tables (especially `20261226_bizbox_v14_production_foundation.sql` tables before exposing real customer data).
- [ ] Create 3 Supabase Storage buckets (`public-product-media`, `private-verification-docs`, `private-financial-docs`).
- [ ] Configure Vercel env vars (`APP_MODE`, `SESSION_SIGNING_KEY`, `FEATURE_ALLOW_DEMO_FALLBACK=false`, `FEATURE_DEMO_ROLE_SWITCH=false`, Google OAuth, Email, Turnstile, Upstash Redis).
- [ ] Test PayOS v2 sandbox webhook HMAC + idempotency on `CONNECTED_STAGING`.
- [ ] Complete legal review of Privacy Policy, Terms of Service, Refund Policy, and Dispute Resolution.
- [ ] Explicit written owner approval before enabling any of the 13 commercial feature flags.
