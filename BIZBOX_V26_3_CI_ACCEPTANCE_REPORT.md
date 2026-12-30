# BIZBOX V26.3 – CI & Automated Acceptance Report

## 1. Verified GitHub Actions CI on Canonical `main` (`3a2fe29664727113fa93fe67e415ac91af62ab9c`)

| Workflow / Job | Run ID | Status | Evidence |
| --- | --- | :---: | --- |
| `i18n` workflow | `52755328172` | **SUCCESS** | Independently verified on GitHub `main` |
| `Playwright` workflow | `52755328066` | **SUCCESS** | Chromium, WebKit, and Firefox jobs all **SUCCESS** |

## 2. Automated Checks Executed on Reconciled Workspace (Local Sandbox)

*(Final numbers refreshed after this turn's full verification run.)*

| Check | Command | Scope |
| --- | --- | --- |
| Production build | `compile_applet` (`npm run build`) | Vite + TypeScript bundle |
| TypeScript typecheck | `lint_applet` (`tsc --noEmit`) | Zero type errors |
| V26.3 Compact Workspace, ROAR SHA-256 & Multi-Location | `npm run test:v26_3` | 15/15 checks (updated for `ROAR_EXPORT_SHA256.txt`) |
| V26.2 Security Closure | `npm run test:v26_2` | Security ACL & least-privilege checks |
| V26 Website Factory | `npm run test:v26` | 19/19 commercial flags locked `false` |
| Unit tests | `npm test` | Full regression suite (98 tests) |
| i18n parity & leakage | `npm run i18n:parity` & `npm run i18n:leakage` | 5 locales (`vi/en/zh/ja/ko`), 0 core leakage |
| HTTP Smoke test | `node scripts/smoke-test.mjs http://127.0.0.1:3000` | 158 route/asset/SEO checks |
| Playwright E2E on **new uncommitted local edits** | `.github/workflows/e2e-playwright.yml` | **NOT RUN** (must re-run in GitHub Actions after pushing review branch) |
| Live Production DB read-only discovery & MFA AAL2 retest | `dknrnzxwgqkfdtscrqkv` / `https://bizbox-nine.vercel.app` | **NOT RUN** (no DB/GitHub/MFA credentials in sandbox) |

## Honest Note
Prior `main` CI runs (`52755328172`, `52755328066`) confirm the committed baseline is green across Chromium, WebKit, and Firefox. **Any newly reconciled local files must pass a fresh CI run on the review PR before merge.**
