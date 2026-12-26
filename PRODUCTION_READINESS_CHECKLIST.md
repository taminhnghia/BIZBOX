# Production Readiness Checklist — BIZBOX 360 V18.1

**Current Status:** **`DEMO_RELEASE_READY` (local)** — **NOT `PRODUCTION_READY`**

## Completed & Verified in This Repository (V18.1.0)
- [x] **Zero-credential `DEMO_MODE`** operational with all 13 commercial feature flags locked `false`.
- [x] **Clean npm-only toolchain**: `bun.lock` removed, `package-lock.json` synced to `18.1.0`, `"engines": { "node": "22.x" }` + `.nvmrc` pinned, isolated `npm ci` (`246` packages) verified.
- [x] **Type-safe & warning-clean build**: `tsc --noEmit` (`0` errors), `vite build` (`1.62s`, zero `vite.config.ts` loader warnings), `31/31` API handlers bundled cleanly via `esbuild` (max `392 KB`).
- [x] **Vercel config hardened**: `framework: "vite"`, `outputDirectory: "dist"`, `/api/(.*) -> /api/not-found` (`404 JSON`), SPA fallback, and iframe-safe security headers.
- [x] **Automated suites verified locally**: `npm test` (`98/98`), `npm run test:tools` (`70/70`), `npm run test:v18` (`9/9` mock/unit/contract), `npm run smoke` (`151/151`).
- [x] **Dependency & bundle security**: `npm audit` **`0` vulnerabilities** (`279` dependencies); `xlsx` removed; `0` server secrets referenced in `src/` or `index.html`; share-URL strips sensitive fields by default.
- [x] **5-language i18n integrity**: `23` namespaces × `187` keys × 5 locales (`vi`/`en`/`zh`/`ja`/`ko`), `0` parity gaps, `0` leakage violations.
- [x] **Fail-closed non-demo architecture**: Auth, tenant isolation, PayOS signature/amount/replay guards, durable repositories, Turnstile, and pricing providers fail closed outside `DEMO_MODE`.
- [x] **No fabricated business data**: `ROAR Coffee Roastery` preserved as `PENDING_VERIFICATION` / `insufficient_evidence`; unverified exchange rates return `null`.
- [x] **Safe indexing default**: `robots` stays `noindex, nofollow` unless `VITE_PUBLIC_INDEXING_ENABLED="true"` on non-private routes.

## External Blockers Remaining Before Live Production Launch
- [ ] **Push V18.1.0 & verify Vercel deployment**: Confirm `GET https://bizbox-nine.vercel.app/api/v1/health` returns `18.1.0-demo` (not `17.0.0-RC-demo`) and `BASE_URL=https://bizbox-nine.vercel.app npm run smoke` passes `151/151`.
- [ ] **Run Playwright E2E in CI**: Verify Chromium, Firefox, and WebKit matrix passes in `.github/workflows/e2e-playwright.yml` (blocked locally by `CHROMIUM_ABSENT`).
- [ ] **Provision live Supabase** (PostgreSQL + Auth + Storage), apply SQL migrations, and verify RLS cross-tenant isolation against a real database.
- [ ] **Configure production secrets** strictly in Vercel dashboard (`SESSION_SIGNING_KEY`, `DATABASE_URL`, `SUPABASE_*`, `RESEND_API_KEY`, `TURNSTILE_SECRET_KEY`, optional `GEMINI_API_KEY` + `AI_ENABLED="true"`, `PAYOS_*`).
- [ ] **Verify PayOS v2 sandbox & live webhook** end-to-end against PostgreSQL durable webhook ledger before toggling `FEATURE_LIVE_PAYMENTS=true`.
- [ ] **Legal, compliance & editorial sign-off**: Native-speaker review for `en`/`zh`/`ja`/`ko` terms/privacy/inquiry templates; real merchant KYC (`ROAR Coffee Roastery`); owner approval.
- [ ] **Enable commercial feature flags gradually** only after staging soak tests and penetration testing sign-off.
