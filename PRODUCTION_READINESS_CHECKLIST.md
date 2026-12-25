# Production Readiness Checklist — BIZBOX 360 V13.0

## Completed in This Repository (Verified)
- [x] **Zero-credential `DEMO_MODE`** operational with all 13 commercial feature flags locked `false`.
- [x] **Fail-closed backend architecture** outside `DEMO_MODE` (`/api/v1/commerce/overview`, `/api/v1/office/overview`, `/api/v1/trust/overview`, `/api/v1/events/overview`, `/api/v1/finance/simulation`, `/api/v1/international/vn-korea` return `503 DATABASE_UNAVAILABLE` without live Postgres).
- [x] **Type-safe build & checks**: `vite build` PASS, `tsc --noEmit` PASS, `npm test` 82/82 PASS, `npm run smoke` 127/127 PASS.
- [x] **Dependency security**: `xlsx@0.18.5` removed; `bun audit` 0 vulnerabilities (298 packages checked).
- [x] **5-Language i18n parity**: 23 namespaces × 187 keys × 5 languages = 935 entries, 0 missing, 0 empty.
- [x] **No fabricated business data**: `ROAR Coffee Roastery` preserved as `PENDING_VERIFICATION` / `insufficient_evidence`; exchange-rate conversion refuses unverified rates (`null`).
- [x] **Additive reversible SQL migration**: `supabase/migrations/20261224_v13_0_international_ecosystem.sql` authored with RLS policies and rollback notes.
- [x] **Safe indexing default**: `robots` stays `noindex, nofollow` unless `VITE_PUBLIC_INDEXING_ENABLED="true"` on non-private routes.

## External Blockers Remaining Before Live Production Launch
- [ ] Provision & verify live **Supabase PostgreSQL** database and apply migrations (including `20261224_v13_0_international_ecosystem.sql`).
- [ ] Configure server-side secrets (`AUTH_SIGNING_SECRET`, database URL, verified webhook secrets, optional `GEMINI_API_KEY` + `AI_ENABLED="true"`).
- [ ] Run **Playwright Chromium E2E** in CI (`npx playwright install chromium && npm run e2e`) to verify live rendered layout/overflow across 5 locales × desktop/mobile.
- [ ] Obtain native-speaker legal & B2B editorial sign-off for `en`, `zh`, `ja`, and especially `ko` terms/privacy/inquiry templates.
- [ ] Complete real-world company verification for `ROAR Coffee Roastery` and replace all `DEMO` profiles before enabling commercial transactions.
- [ ] Integrate and verify a licensed exchange-rate provider if live currency conversion is desired (do **not** hardcode rates).
- [ ] Enable commercial feature flags one by one only after legal, payment/escrow, KYC, and security penetration testing sign-off.
