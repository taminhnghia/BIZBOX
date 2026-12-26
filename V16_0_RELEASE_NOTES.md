# BIZBOX 360 V16.0 — Release Notes

**Version:** `16.0.0` (`16.0.0-demo` in `DEMO_MODE`)  
**Previous Version:** `15.0.0`  
**Release Date:** `2026-12-25`  
**Methodology:** `CODE FIRST – SERVICES LAST – ONE-TIME SETUP – GO LIVE`

## Key Upgrades in V16.0

1. **Real Scannable ISO/IEC 18004 QR Codes (`qrcode` + `jsqr` verification):**
   - Replaced the deterministic visual QR placeholder in `src/components/QrCodeSvg.tsx` with a real offline ISO/IEC 18004 QR matrix SVG generator (error correction level `M`, quiet zone margin `2`).
   - Independently decoded both `T046` and Business 360 URLs back to their exact original strings using `jsqr`.
2. **Tools Experience 2.0 (`/tools` & `/tools/:slug`):**
   - Added favorites (`localStorage`, filter tab & star toggle on hub cards and detail pages).
   - Added recently opened tools strip.
   - Added use-case intent filters (`launch`, `pricing`, `sourcing`, `workspace`, `growth`, `global`).
   - Added side-by-side Scenario Comparison (pin up to 3 snapshots per tool).
   - Added Print Result (`window.print()`) and Share Link (URL-safe base64 `?v=` input pre-loader).
   - Added `ToolHistorySyncAdapter` contract ready for Supabase user sync while keeping all basic tools free with zero login required.
3. **10 Smart Cross-Module Business Workflows (`/workflows`):**
   - Added `src/data/businessWorkflowsV16.ts` and `src/modules/SmartWorkflowsView.tsx` localized in all 5 languages (`vi`, `en`, `zh`, `ja`, `ko`).
   - Covers: company formation, office setup, recurring procurement, supplier sourcing, distributor sourcing, business partner matching, office leasing, equipment rental, event organization, and international expansion.
   - Fixed 9 stale `toolSlug` references in `src/data/businessWorkflowsV16.ts` so every workflow step links directly to its canonical tool (`T011`–`T060`).
   - Local checklist progress only — never creates orders, contracts, or obligations without explicit user confirmation.
4. **Business 360 Ownership Claim Flow (`/business-360/:slug`):**
   - Added an interactive Ownership Verification Request form (corporate email, tax/registration ID, verification method, explicit authorization checkbox).
   - Records claims strictly as `PENDING_VERIFICATION` locally — never auto-grants ownership or exposes private personal data.
5. **Independent 60-Tool & Master Data Verification Suite (`npm run test:tools`):**
   - Created `scripts/verify-60-tools.ts` testing `T001`–`T060` across 5 locales, invalid/zero/negative/empty/large boundary inputs, copy/CSV/JSON/share-URL round-trips, independent margin vs markup math, `jsqr` decoding, RFC 2426 vCard 3.0 parsing, V15.0/V16.0 master data integrity, and cross-module link integrity across 18 pillars, 30 admin modules, 10 workflows, and 60 tools (**68 passed, 0 failed**).
6. **Expanded Pure-Language Leakage Gate & Zero Advisory Hits:**
   - Expanded `scripts/i18n-leakage.mjs` across `src/components`, `src/modules`, `src/lib`, and `src/data`.
   - Verified the 2 prior warnings (`IntegrationControlCenterView.tsx:265`, `SuperIdOnboardingView.tsx:94`) were internal runtime `'DEMO_MODE'` enum literals, not UI text. Result: **0 core violations, 0 advisory visible-copy hits**.
   - Cleaned Vietnamese eyebrow in `src/modules/AdminCenter30View.tsx` to pure Vietnamese (`Trung tâm quản trị · BIZBOX 360 V16.0`).
7. **Playwright Multi-Browser CI Workflow:**
   - Added `.github/workflows/e2e-playwright.yml` matrix for Chromium, Firefox, and WebKit and upgraded `scripts/e2e-check.mjs` for desktop/tablet/mobile viewports and 8 key routes.
8. **Full Version Synchronization (`16.0.0`):**
   - Synced `package.json`, `README.md`, `server.ts`, `api/_shared/platformInfo.ts`, `api/v1/integrations/control.ts`, `api/v1/tools/catalog.ts`, `api/v1/v15/ecosystem-summary.ts`, `src/lib/router.ts`, `src/lib/toolsEngine.ts`, `src/components/SiteFooter.tsx`, `src/components/V14ExpandedCatalogSection.tsx`, `src/modules/AdminCenter30View.tsx`, `src/modules/PillarsHubView.tsx`, and `scripts/smoke-test.mjs`.

## Guardrails Preserved

- All 13 commercial feature flags remain `false` in `DEMO_MODE`.
- `ROAR Coffee Roastery` remains strictly `PENDING_VERIFICATION`.
- All V14.0/V15.0 synthetic catalog records remain tagged `isDemo: true`, `classification: "DEMO"`, `verificationStatus: "DEMO_UNVERIFIED"`.
- Zero hardcoded secrets; server-side pricing, RBAC, and fail-closed startup guards unchanged.
