# BIZBOX 360 V19.0.0-RC.2 — Production Activation Checklist

**Current Classification:** **`DEMO_RELEASE_READY` (local)** | **NOT `ENGINEERING_RC_READY`** *(CI browser E2E pending)* | **NOT `PRODUCTION_READY`**

## Completed & Verified in Repository (V19.0.0-RC.2)
- [x] Live Vercel baseline (`19.0.0-RC.1-demo`) verified: `152/152` smoke tests PASS, `GET /api/v1/version` HTTP 200 JSON, API `404 JSON`, HTTPS security headers verified.
- [x] Real initial JS transfer optimized: removed lazy `vendor-charts` preload (`1,576.25 kB` → **`1,094.66 kB` / `321.88 kB` gz**, **`-30.6%`**, `CHARTS_PRELOADED: false`); entry `index-*.js` **`348.48 kB` (`89.64 kB` gz)**.
- [x] Playwright CI & harness hardened: `22` critical routes, `console`/`pageerror`/`requestfailed` capture, traces, failure screenshots, JSON reports, explicit `CI: 'true'`, `target_url` dispatch input.
- [x] `Permissions-Policy` audited: zero camera API usage found; least-privilege `camera=(), microphone=(), geolocation=(self)` retained.
- [x] Integration Control explicit V19 states (`v19Status`): `NOT_CONFIGURED`, `CONFIGURED_UNVERIFIED`, `CONNECTED`, `DEGRADED`, `FAILED`, `DISABLED` (`25` cards, zero secrets).
- [x] Clean npm-only toolchain: Node `22.x` pinned (`engines.node` + `.nvmrc`), `bun.lock` removed, isolated `npm ci` (`246` pkgs, `11s`) PASS.
- [x] Build & serverless verified: `tsc --noEmit` `0` errors, `vite build` `1.44s`, `32/32` API handlers bundled (`esbuild`, max `392 KB`).
- [x] Security hygiene verified: `npm audit` **`0` vulnerabilities**, `0` client secret leaks, `xlsx` removed, 13 commercial flags locked `false` in `DEMO_MODE`.
- [x] Automated suites PASS: `npm test` (`98/98`), `test:tools` (`70/70`), `test:v18` (`12/12` mock/unit/contract), `smoke` (`152/152`), `i18n:parity` & `i18n:leakage` (`0` violations).
- [x] Pilot & supplier integrity verified: `ROAR Coffee Roastery` remains `PENDING_VERIFICATION` / `mallVerified: false`; 8 distinct supplier classifications separate `original_manufacturer` from `trading_company`.
- [x] All 6 additive SQL migrations statically audited: `76` RLS/policy lines, `0` destructive `DROP DATABASE` / `TRUNCATE` statements.

## Remaining Gates Before `ENGINEERING_RC_READY` / `CONNECTED_STAGING_READY`
- [ ] Push V19.0.0-RC.2 to GitHub & verify live `https://bizbox-nine.vercel.app/api/v1/version` returns `19.0.0-RC.2-demo` and `152/152` smoke tests pass.
- [ ] Pass GitHub Actions Playwright CI matrix (**Chromium, Firefox, WebKit**) across 5 locales & desktop/tablet/mobile.
- [ ] Provision dedicated **Supabase Staging** project, apply all 6 migrations, configure env vars in Vercel (`APP_MODE=CONNECTED_STAGING`), and verify real Auth/RLS isolation.

## Remaining Gates Before `PRODUCTION_READY`
- [ ] Live **PayOS v2** sandbox & controlled production webhook test against PostgreSQL durable ledger before enabling `FEATURE_LIVE_PAYMENTS`.
- [ ] Live email delivery verification (`Resend` or `SMTP` + `SPF`/`DKIM` DNS) and `Cloudflare Turnstile` + `Upstash Redis` distributed rate limit verification.
- [ ] Native-speaker legal/editorial review (`en`, `zh`, `ja`, `ko`) and real merchant KYC approval (`ROAR Coffee Roastery`).
- [ ] Approved fee, commission, settlement, and refund policies entered via configuration (none fabricated in code).
- [ ] Formal third-party security review/penetration test and explicit owner go-live sign-off.
