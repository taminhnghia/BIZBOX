# BIZBOX 360 V18.1 — Test & Verification Report

**Version:** `18.1.0` (`18.1.0-demo` in `DEMO_MODE`)  
**Runtime Tested:** Node.js `v22.24.0`, npm `10.9.9`  
**Honest Classification Key:** `PASS` (executed & passed) | `BLOCKED` (missing sandbox capability/external service) | `PRE_PUSH` (requires push to GitHub/Vercel) | `NOT_RUN`

---

## 1. Automated Gate Matrix

| Gate | Command / Check | Status | Exact Result |
| :--- | :--- | :-: | :--- |
| Clean Install (Isolated) | `npm ci --no-audit --no-fund` | **PASS** | `246` packages installed in `12s` (`bun.lock` removed) |
| TypeScript | `npm run typecheck` (`tsc --noEmit`) | **PASS** | `0` errors |
| Production Build | `npm run build` (`vite v8.4.5`) | **PASS** | `2417` modules, `1.62s`, zero config loader warnings |
| Serverless Handlers | `esbuild` bundle check across `api/` | **PASS** | `31/31` bundled cleanly; largest `392 KB` |
| Dependency Security | `npm audit --json` | **PASS** | `0` vulnerabilities (`279` deps: `216` prod, `51` dev, `39` optional) |
| Client Secret Scan | `grep` across `src/` & `index.html` | **PASS** | `0` server secret references leaked (only a comment in `supabaseClient.ts`) |
| i18n Parity | `npm run i18n:parity` | **PASS** | `23` namespaces × `187` keys × 5 locales (`vi`/`en`/`zh`/`ja`/`ko`), `valid=true` |
| i18n Leakage Scan | `npm run i18n:leakage` | **PASS** | `0` core violations across 14 files, `0` advisory visible-copy hits |
| Unit Tests | `npm test` | **PASS** | **`98 passed, 0 failed`** |
| 60 Tools & Master Data | `npm run test:tools` | **PASS** | **`70 passed, 0 failed`** (500 products, 206 businesses, 174 services, 100 offices, 53 trade, 30 unified events) |
| V18 Foundation Suite | `npm run test:v18` | **PASS** | **`9 passed, 0 failed`** *(MOCK / UNIT / CONTRACT only)* |
| Local HTTP Smoke Suite | `BASE_URL=http://localhost:3000 npm run smoke` | **PASS** | **`151 passed, 0 failed`** (includes `404 JSON` on missing API route) |
| HTTP Locale Route Check | `npm run e2e` (HTTP portion) | **PASS** | **`15 passed, 0 failed`** (NOT browser E2E) |
| Real Browser E2E | Playwright Chromium / Firefox / WebKit | **BLOCKED** | `CHROMIUM_ABSENT` in this container — must run in GitHub Actions (`.github/workflows/e2e-playwright.yml`) |
| Live Vercel Smoke | `https://bizbox-nine.vercel.app` | **PRE_PUSH** | Currently serving stale `17.0.0-RC-demo`; re-run post-push |
| Live Supabase / PayOS / Email | External staging & production services | **NOT_RUN** | Pending one-time service provisioning per `BIZBOX_ONE_TIME_SETUP_V18.md` |

## 2. Security & Hardening Spot Checks
- **Demo Safety:** All 13 commercial feature flags remain locked `false`.
- **Fail-Closed Auth/Tenant/Payments:** Non-demo sessions reject forged headers & invalid Bearer tokens; cross-org access returns `403`; PayOS HMAC rejects invalid signatures & `AMOUNT_MISMATCH`; duplicate webhook `(provider, event_id)` replays are rejected; `xlsx` dependency remains removed.
- **HTTP Headers:** `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=(self)`. `X-Frame-Options` intentionally omitted to preserve iframe preview compatibility.
- **Share-URL Privacy:** `encodeToolShareParams` strips sensitive personal/financial keys by default.
- **Version Sync Check:** `0` stale `18.0.0` / `V18.0` references remain in runtime code (`api/`, `src/`, `scripts/`, `server.ts`, `package.json`, `package-lock.json`, `README.md`).

## 3. Known Warnings (Non-Blocking)
- Vite reporter advisory: `vendor-charts` (`481 KB`), `index` (`666 KB` minified / `191.65 KB` gzip) — single bundle exceeds 500 KB default advisory threshold. Acceptable for V18.1 stabilization; candidate for future route/library chunking.
