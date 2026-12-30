# BIZBOX 360 — V26.0.0

Unified B2B enterprise ecosystem supporting **5 pure languages** (`vi-VN` default, `en-US`, `zh-CN`, `ja-JP`, `ko-KR`), **Universal Business Onboarding Center** (`/onboarding`, `/onboarding/:formSlug`, `/dang-ky-doanh-nghiep` — 20 unified forms `OB01`–`OB20`), **Business Command Hub** (`/business-hub`), **Commercial Landing Page** (`/gioi-thieu`, `/about`), **Business Wiki & Independent Help Center** (`/wiki`, `/help`), **TIM Ecosystem Connect** (`/api/v1/ecosystem/connect`), **18 business pillars**, **60 business utilities (`T001`–`T060`)**, **10 smart cross-module workflows**, and **30 administration modules (`ADM01`–`ADM30`)**.

- **Version:** `26.0.0` (`26.0.0-demo` in `DEMO_MODE`, `26.0.0-staging` in `CONNECTED_STAGING`)
- **Migrations:** `16` additive Supabase SQL files (Migrations #14, #15 & #16 pending manual operator review/execution)
- **Repository:** `https://github.com/taminhnghia/BIZBOX.git`
- **Target Brand Domain:** `https://bizboxvietnam.com` *(Current Vercel URL: `https://bizbox-nine.vercel.app/`)*
- **Package Manager:** `npm` (`package-lock.json` committed; `npm ci` enforced)

## Quick Commands

```bash
npm ci               # Clean deterministic install from package-lock.json
npm run dev          # Express + Vite server on http://localhost:3000
npm run lint         # TypeScript check (tsc --noEmit)
npm run build        # Production Vite build (dist/)
npm run test:v25     # V26.0 Customer Zero, DB-backed state/ownership, MFA & Migration #16 suite
npm run test:v24     # V24.0 Onboarding, Workflow, Security, RFQ, CRM & Migration #15 suite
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

## Key V26.0 Docs

- `docs/V25_ONE_TIME_SETUP_AND_DOMAIN_GUIDE.md` *(Single consolidated setup pack: SQL #14–#16, env vars, `bizboxvietnam.com` DNS/OAuth/Search Console & ROAR Coffee acceptance)*
- `docs/V25_PRODUCTION_READINESS_REPORT.md` *(Simulated vs live backend verification breakdown & fixed hardening items)*
- `BIZBOX_V24_0_RELEASE_REPORT.md` *(V24 module matrix)*
- `supabase/migrations/20270101_v24_0_business_ecosystem_activation.sql` *(Additive Migration #15 — manual execution only)*
