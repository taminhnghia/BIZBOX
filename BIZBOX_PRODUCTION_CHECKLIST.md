# BIZBOX 360 V18.2.0 — Production Activation Checklist

**Current Classification:** **`DEMO_RELEASE_READY` (local)** | **NOT `CONNECTED_STAGING_READY`** | **NOT `PRODUCTION_READY`**

## Completed & Verified in Repository (V18.2.0)
- [x] Live Vercel baseline (`18.1.0-demo`) verified: `151/151` smoke tests PASS, API `404 JSON` confirmed, HTTPS security headers verified.
- [x] Non-sensitive `GET /api/v1/version` endpoint implemented (`api/v1/version.ts` + `server.ts`, `Cache-Control: no-store`, `secretsExposed: false`).
- [x] Clean npm-only toolchain: Node `22.x` pinned (`engines.node` + `.nvmrc`), `bun.lock` removed, isolated `npm ci` (`246` pkgs) PASS.
- [x] Build & serverless verified: `tsc --noEmit` `0` errors, `vite build` `2.07s`, `32/32` API handlers bundled (`esbuild`, max `392 KB`).
- [x] Security hygiene verified: `npm audit` **`0` vulnerabilities**, `0` client secret leaks, `xlsx` removed, 13 commercial flags locked `false` in `DEMO_MODE`.
- [x] Automated suites PASS: `npm test` (`98/98`), `test:tools` (`70/70`), `test:v18` (`12/12` mock/unit/contract), `smoke` (`152/152`), `i18n:parity` & `i18n:leakage` (`0` violations).
- [x] Pilot & supplier integrity verified: `ROAR Coffee Roastery` remains `PENDING_VERIFICATION` / `mallVerified: false`; 8 distinct supplier classifications separate `original_manufacturer` from `trading_company`.
- [x] All 6 additive SQL migrations cataloged in exact repeatable order with RLS tenant isolation policies.

## Remaining Gates Before `CONNECTED_STAGING_READY`
- [ ] Push V18.2.0 to GitHub & verify live `https://bizbox-nine.vercel.app/api/v1/version` returns `18.2.0-demo` and `152/152` smoke tests pass.
- [ ] Pass GitHub Actions Playwright CI matrix (**Chromium, Firefox, WebKit**) across 5 locales & desktop/tablet/mobile.
- [ ] Provision dedicated **Supabase Staging** project, apply all 6 migrations, configure env vars in Vercel (`APP_MODE=CONNECTED_STAGING`), and verify real Auth/RLS isolation.

## Remaining Gates Before `PRODUCTION_READY`
- [ ] Live **PayOS v2** sandbox & controlled production webhook test against PostgreSQL durable ledger before enabling `FEATURE_LIVE_PAYMENTS`.
- [ ] Live email delivery verification (`Resend` or `SMTP` + `SPF`/`DKIM` DNS) and `Cloudflare Turnstile` + `Upstash Redis` distributed rate limit verification.
- [ ] Native-speaker legal/editorial review (`en`, `zh`, `ja`, `ko`) and real merchant KYC approval (`ROAR Coffee Roastery`).
- [ ] Approved fee, commission, settlement, and refund policies entered via configuration (none fabricated in code).
- [ ] Formal third-party security review/penetration test and explicit owner go-live sign-off.
