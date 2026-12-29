# BIZBOX 360 — V23.0.0

Unified B2B enterprise ecosystem supporting **5 pure languages** (`vi-VN` default, `en-US`, `zh-CN`, `ja-JP`, `ko-KR`), **Commercial Landing Page** (`/gioi-thieu`, `/about`), **Business Wiki & Help Center** (`/wiki`, `/help` — 100-topic blueprint `WK001`–`WK100`), **TIM Ecosystem Membership Center** (`/entitlements`, `/integrations` — official `0 / 99k / 199k / 499k` VND proposal, live billing disabled), **18 business pillars**, **60 business utilities (`T001`–`T060`)**, **10 smart cross-module workflows**, **30 administration modules (`ADM01`–`ADM30`)**, and **reconciled DEMO master data**.

- **Version:** `23.0.0` (`23.0.0-demo` in `DEMO_MODE`, `23.0.0-staging` in `CONNECTED_STAGING`)
- **Migrations:** `14` additive Supabase SQL files (Migration #14 pending manual operator execution)
- **Repository:** `https://github.com/taminhnghia/BIZBOX.git`
- **Live Deployment:** `https://bizbox-nine.vercel.app/`
- **Package Manager:** `npm` (`package-lock.json` committed; `npm ci` enforced)

## Quick Commands

```bash
npm ci               # Clean deterministic install from package-lock.json
npm run dev          # Express + Vite server on http://localhost:3000
npm run lint         # TypeScript check (tsc --noEmit)
npm run build        # Production Vite build (dist/)
npm run test:v23     # V23.0 Commercial Landing, TIM Ecosystem, Wiki & Hero verification
npm run test:v22_4   # V22.4 Production Operations, Admin Center & Security suite
npm run test:v22_3   # V22.3/V22.3.1 Identity, RBAC & MFA suite
npm run test:v22     # V22.0–V22.2 Directory Pilot & Health suite
npm test             # Core unit tests
npm run test:tools   # Independent 60-tool, QR/jsQR, vCard, data reconciliation & link tests
npm run test:v18     # Security, auth/tenant, PayOS & Integration Control contract tests
npm run i18n:parity  # 5-language key & registry parity gate
npm run i18n:leakage # Pure-language leakage scanner
```

## Key V23.0 Docs

- `BIZBOX_V23_COMMERCIAL_MEMBERSHIP_RELEASE_REPORT.md` *(AC01–AC42 matrix, image manifest, Wiki summary, DEMO-to-LIVE plan)*
- `docs/TIM_ECOSYSTEM_WIKI_STANDARD_V1.md` *(Reusable multi-app Wiki & Help Center blueprint for TIM Ecosystem)*
- `supabase/migrations/20261231_v23_0_commercial_membership.sql` *(Additive Migration #14 — manual execution only)*
