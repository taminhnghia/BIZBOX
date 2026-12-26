# BIZBOX 360 V16.0 — 60 Utilities Independent Verification Report

**Suite:** `scripts/verify-60-tools.ts` (`npm run test:tools`)  
**Result:** **68 passed, 0 failed** (includes cross-module link integrity across 18 pillars, 30 admin modules, 10 workflows, and 60 tool handoffs)

## Coverage Summary

| Category | Range | Count | Valid (5 Locales) | Invalid / Boundary Safety | Export (Copy / CSV / JSON / Share) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Finance & Business | `T001`–`T010` | 10 | PASS | PASS | PASS |
| Procurement & Supply | `T011`–`T020` | 10 | PASS | PASS | PASS |
| Office & Workspace | `T021`–`T030` | 10 | PASS | PASS | PASS |
| HR & Governance | `T031`–`T040` | 10 | PASS | PASS | PASS |
| Marketing & Sales | `T041`–`T050` | 10 | PASS | PASS | PASS |
| International Trade | `T051`–`T060` | 10 | PASS | PASS | PASS |

## Special Independent Validations

1. **Margin vs Markup Distinction (`T001`, `T003`, `T004`):**
   - `T003` (`cost=100, price=125`) → `margin = 20%`.
   - `T004` (`cost=100, markupPct=25`) → `price = 125`, `equivalent margin = 20%`.
   - `T001` (`cost=100000, marginPct=100`) → rejected cleanly (`valid = false`, prevents divide-by-zero).
   - `T001` (`cost=100000, marginPct=20`) → `preTax = 125000`, `markup = 25%`.
2. **VAT Extraction (`T008` in `npm test`):**
   - `amount=108000000, rate=8, mode='extract'` → `net = 100000000`.
3. **FX Converter (`T051` in `npm test`):**
   - Rejects `rate=0` cleanly; requires user-entered exchange rate (zero fabricated live FX rates).
4. **ISO/IEC 18004 QR Code Decode (`T046` & Business 360):**
   - Matrix generated offline by `qrcode` (`buildQrMatrix` in `src/components/QrCodeSvg.tsx`, error correction `M`).
   - Rendered to RGBA buffer and independently decoded by `jsqr` → exact string match for both `T046` and `https://bizbox-nine.vercel.app/business-360/biz-demo-001`.
5. **RFC 2426 vCard 3.0 Structural Validation (`T047`):**
   - Verified `BEGIN:VCARD`, `VERSION:3.0`, non-empty `FN`, non-empty `ORG`, and `END:VCARD`.

## Disclaimers & Data Honesty

- Tax, payroll/social insurance, FX conversion, and import landed-cost tools display explicit parameter/source disclaimers and accept user-entered statutory/FX values rather than inventing live rates or legal guarantees.
- Basic usage of all 60 tools requires **no login**. Favorites, recents, scenarios, and history persist in `localStorage` in `DEMO_MODE` with a typed `ToolHistorySyncAdapter` ready for Supabase sync.
