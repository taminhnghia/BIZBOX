# BIZBOX V26.3 – CI & Automated Acceptance Report

## Automated Checks Executed in Workspace

| Check | Command | Result | Exact Output / Evidence |
| --- | --- | :---: | --- |
| Production build | `compile_applet` (`npm run build`) | **PASS** | `Build succeeded - the applet is compiled` |
| TypeScript typecheck | `lint_applet` (`tsc --noEmit`) | **PASS** | `Linting completed successfully` (0 errors) |
| V26.3 Compact Workspace & Hardening | `npm run test:v26_3` | **PASS** | `13/13 PASS` (includes Website Factory, Company Studio context, and all 8 ROAR export SHA-256 checks) |
| V26.2 Security Closure | `npm run test:v26_2` | **PASS** | Exit code `0` |
| V26 Website Factory | `npm run test:v26` | **PASS** | Exit code `0` |
| V25 Customer Zero Hardening | `npm run test:v25` | **PASS** | Exit code `0` |
| V24 Business Ecosystem | `npm run test:v24` | **PASS** | Exit code `0` |
| V23 Commercial Membership | `npm run test:v23` | **PASS** | Exit code `0` |
| Unit tests | `npm test` | **PASS** | `98 passed, 0 failed` |
| i18n parity (5 locales) | `npm run i18n:parity` | **PASS** | `100% parity achieved across all 5 languages (vi/en/zh/ja/ko)` |
| i18n leakage scan | `npm run i18n:leakage` | **PASS** | `Core violations: 0` (2 advisory `V26.2` compatibility hits preserved) |
| HTTP Smoke test | `node scripts/smoke-test.mjs http://127.0.0.1:3000` | **PASS** | `158 passed, 0 failed` |
| Playwright E2E + Screenshots | `.github/workflows/e2e-playwright.yml` | **NOT RUN** | No local Chromium binary in AIS sandbox; must run in GitHub Actions on the review PR |
| Live Production authenticated retest | `https://bizbox-nine.vercel.app` | **NOT RUN** | Requires merge/deploy + authenticated Super Admin MFA AAL2 session |

## Honest Note
Unit and static regression tests **never** substitute for GitHub Actions Playwright CI or authenticated live Production acceptance.
