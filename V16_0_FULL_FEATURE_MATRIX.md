# BIZBOX 360 V16.0 — Full Feature Matrix & Honest Audit

Status taxonomy (never equating a UI route with a live connected workflow):
- **COMPLETE_LOCAL:** Real logic/UI working end-to-end offline/in-memory in `DEMO_MODE`.
- **SIMULATED_DEMO:** Functional workflow running strictly on synthetic `DEMO` datasets with real commercial flags locked `false`.
- **WAITING_EXTERNAL_SERVICE:** Real server adapter + env contract implemented; awaits owner credentials & staging test.

| Area / Module | Route(s) | Status | Notes |
| :--- | :--- | :--- | :--- |
| 60 Business Utilities (`T001`–`T060`) | `/tools`, `/tools/:slug` | COMPLETE_LOCAL | Tools UX 2.0 (favorites, recents, need filters, scenario compare, share `?v=`, print, CSV/JSON); 68/68 verified |
| Real QR Generator (`QrCodeSvg`) | `/tools/qr-code-generator`, `/business-360/:slug` | COMPLETE_LOCAL | Real ISO/IEC 18004 QR decoded independently with `jsqr` |
| 10 Smart Business Workflows | `/workflows` | COMPLETE_LOCAL | Interactive local checklists linking tools, directory, spaces & commerce; explicit confirmation guard |
| 18 Business Pillars Hub | `/pillars` | COMPLETE_LOCAL | Unified navigation directory linking existing modules without duplication |
| Business 360 Public Profiles | `/business-360`, `/business-360/:slug` | SIMULATED_DEMO | Scannable QR, share link, local ownership claim flow (`PENDING_VERIFICATION`) |
| 30-Module Admin Center (`ADM01`–`ADM30`) | `/admin-center` | SIMULATED_DEMO | Governance hub with minimum role metadata & server-side RBAC enforcement outside `DEMO_MODE` |
| Marketplace & Procurement (B2B) | `/mall`, `/factory`, `/commerce`, `/rfq` | SIMULATED_DEMO | Server-side repricing, MOQ, tier pricing, idempotency conflict (409), stock aggregation |
| Office & Space Engine | `/office-space`, `/rental`, `/atlas` | SIMULATED_DEMO | 14 categories, 12 stages, overlap guard, double-booking prevention |
| Trust 2.0 / Community / Finance | `/trust-v2`, `/community-events`, `/revenue-fund` | SIMULATED_DEMO | Insufficient-evidence handling (`ROAR Coffee` pending), non-MLM rules, no paid trust boosts, simulated ledgers only |
| 5-Language Localization (`vi`/`en`/`zh`/`ja`/`ko`) | All routes + `/vi/`..`/ko/` | COMPLETE_LOCAL | 100% parity (23 namespaces × 187 keys/locale), 0 core & 0 advisory leakage hits |
| Supabase Auth / DB / Storage | `/login`, `/register`, `/api/v1/auth/config` | WAITING_EXTERNAL_SERVICE | 6 SQL migrations in `supabase/migrations/`; storage policy & fail-closed guards ready |
| PayOS Payment Links & Webhooks | `/api/v1/payments/payos-link` | WAITING_EXTERNAL_SERVICE | Canonical HMAC verify + replay guard implemented; `liveEnabled: false` |
| Email (Resend / SMTP) | `api/_shared/emailAdapter.ts` | WAITING_EXTERNAL_SERVICE | 13 templates × 5 locales implemented; live sending disabled |
| Gemini AI Assist | `/api/v1/ai/assist` | WAITING_EXTERNAL_SERVICE | Deterministic 5-language fallback active; live Gemini disabled until `GEMINI_API_KEY` + `AI_ENABLED=true` |
| Cloudflare Turnstile & NEXO Connectors | `/integration-control`, `/api/v1/integrations/control` | WAITING_EXTERNAL_SERVICE | 25 honest service cards, zero secret exposure; fails closed outside `DEMO_MODE` |
| Multi-Browser Playwright E2E | `.github/workflows/e2e-playwright.yml` | WAITING_EXTERNAL_SERVICE | CI workflow ready for Chromium/Firefox/WebKit; `CHROMIUM_ABSENT` in sandbox container |
