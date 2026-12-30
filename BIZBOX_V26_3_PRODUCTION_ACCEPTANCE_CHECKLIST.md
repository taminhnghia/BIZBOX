# BIZBOX V26.3 – Controlled Production Acceptance Checklist

> **Pre-conditions**: Review PR merged after green GitHub CI (`i18n` + `Playwright` Chromium/WebKit/Firefox). Keep all **19/19 commercial flags `false`**, Supabase Free, `https://roarcoffee.vn` DNS untouched, and draft websites `noindex`. **Zero fictional real businesses or locations created in Production.**

## 1. Website Factory Runtime & Enterprise Context Verification
- [ ] Navigate to **Không gian doanh nghiệp → chọn doanh nghiệp → Nhà máy website** on `https://bizbox-nine.vercel.app`.
- [ ] Confirm **zero infinite loading spinner** and **zero false `NETWORK_ERROR`**.
- [ ] Confirm URL preserves `?slug=...&orgId=...` and displays clear localized HTTP status banner if auth/MFA/permission/entitlement is missing.
- [ ] Confirm UI displays **`V26.3`**, DB/RPC readiness displays **`V26.2` / `18` migrations** (zero breaking RPC error).
- [ ] Confirm Company Studio loads authorized DB orgs (not capped at 6 demo companies for MFA AAL2 admins).

## 2. Six Controlled Role Acceptance Scenarios

| # | Persona | Expected ALLOW | Expected DENY | Result |
| --- | --- | --- | --- | :---: |
| 1 | **Platform Super Admin (`MFA AAL2`)** | View real authorized org list, inspect Readiness Console (`V26.2` RPC OK), open AG & ROAR drafts | No commercial flag flips; no auto-publish | `PENDING_LIVE_RETEST` |
| 2 | **AG Organization Owner** | View consolidated `AG` legal entity + `AG` corporate brand + `ROAR Coffee` commercial brand + 1 free basic website | Cannot view/edit Independent Test Tenant; cannot bypass Draft→Publish approval | `PENDING_LIVE_RETEST` |
| 3 | **ROAR Coffee Brand Manager** | View/manage `ROAR Coffee` brand context, 96 parent / 279 SKU catalog snapshot metadata, media manifest | Cannot edit `AG` corporate brand or access consolidated legal-entity finance report | `PENDING_LIVE_RETEST` |
| 4 | **Restricted Branch Manager** | View only assigned branch/location and brands linked to that location | Cannot view other branches, unlinked brands, or consolidated reports | `PENDING_LIVE_RETEST` |
| 5 | **Restricted Location Staff** | View operational screen for assigned location only | Cannot edit org settings, other locations, pricing, or publish websites | `PENDING_LIVE_RETEST` |
| 6 | **Independent Authorized Test Tenant** | Full access inside own `org_id` only | **0 rows / HTTP 403** when querying AG or ROAR org/brand/location/website IDs | `PENDING_LIVE_RETEST` |

## 3. Data & Asset Safety Checks
- [ ] Read-only query confirms **1** legal entity row for `CÔNG TY CỔ PHẦN ĐẦU TƯ AG` (no duplicate `ROAR Coffee` legal entity).
- [ ] `ROAR_PRODUCT_MASTER.*` / `ROAR_WHOLESALE_PRICING.csv` flagged `WORKBOOK_SNAPSHOT_NOT_LIVE_ERP`.
- [ ] `ROAR_MEDIA_CONTACT_SHEET.html` visually reviewed by TIM before flipping `rightsStatus`.
- [ ] All 19/19 commercial flags verified `false`; `v26_nexo_org_connections.live_sync_enabled` = `false`.
- [ ] `public/assets/aistudio/` prompt files absent from PR diff and production `dist/`.
