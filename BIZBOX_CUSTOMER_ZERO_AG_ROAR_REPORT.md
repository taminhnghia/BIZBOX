# BIZBOX Customer Zero – AG & ROAR Coffee Readiness Report

- **Official Owner Decision (TIM — supersedes all earlier assumptions)**: **`ROAR Coffee` is a commercial brand owned by `CÔNG TY CỔ PHẦN ĐẦU TƯ AG`**. Both share **ONE legal entity** and **ONE tax ID (MST)**.
- **No Duplicate Entities Created**: Zero synthetic org rows written to Production DB.
- **Draft Website Policy**: BIZBOX corporate draft remains **`draft` / `noindex`** (auto-publish strictly forbidden).
- **External Official Domain**: `https://roarcoffee.vn` remains **untouched**.
- **Website Entitlement Rule**: Preserves `uq_v26_websites_org_free_plan` (`1 free basic website per legal entity`, allocated to `AG`).

## 1. Legal Entity — `CÔNG TY CỔ PHẦN ĐẦU TƯ AG` (Shared by AG & ROAR Coffee)

| Attribute | Value | Status |
| --- | --- | --- |
| Role | Single canonical legal entity & parent organization | `CONFIRMED_BY_OWNER` |
| Brands Owned | `AG` (corporate brand) + `ROAR Coffee` (commercial brand) | `CONFIRMED_BY_OWNER` |
| Fixture Slug (DEMO only) | `cong-ty-co-phan-dau-tu-ag` | `DEMO_FIXTURE_ONLY` |
| Production DB `org_id` | Pending read-only query from Supabase `v14_organizations` (no DB creds in sandbox) | `PENDING_OWNER_INPUT` |
| Legal Entity Name | `CÔNG TY CỔ PHẦN ĐẦU TƯ AG` | `CONFIRMED_BY_OWNER` |
| Tax ID (MST) & Legal Address | `null` (never fabricated — 1 shared MST pending GPKD) | `PENDING_OWNER_INPUT` |
| Official Branches / Locations | `0` listed (`PENDING_OWNER_INPUT` — no fictional branches created) | `PENDING_OWNER_INPUT` |
| Corporate Template | `corporate` | `READY_DRAFT` |
| BIZBOX Website Status | `draft` (`noindex`) | `DRAFT_ONLY` |

## 2. Commercial Brand — `ROAR Coffee` (Owned by AG)

| Attribute | Value | Status |
| --- | --- | --- |
| Legal Relationship | Commercial brand owned by `CÔNG TY CỔ PHẦN ĐẦU TƯ AG` (NOT a separate legal entity) | `CONFIRMED_BY_OWNER` |
| Official Website (Untouched) | `https://roarcoffee.vn` | `VERIFIED_PUBLIC` |
| Source Repo (Read-Only) | `https://github.com/taminhnghia/ROAR-Coffee-V3` | `VERIFIED_PUBLIC` |
| Tagline (VI / EN) | `Khơi bản lĩnh. Đậm chất riêng.` / `Igniting Courage. Defining Character.` | `VERIFIED_CODEBASE` |
| GS1 VN Prefix | `893531280` | `VERIFIED_CODEBASE` |
| Official Exported Parent Products | **96** | `VERIFIED_FROM_WORKBOOK` |
| Official Exported Variant SKUs | **279** (279/279 valid EAN-13 check digits, 0 dupes) | `VERIFIED_FROM_WORKBOOK` |
| Pricing & Inventory Classification | **`WORKBOOK_SNAPSHOT_NOT_LIVE_ERP`** (do NOT treat as live ERP prices/stock) | `SNAPSHOT_ONLY` |
| Authorized Source Image Matches | **96 / 96** (`56` unique HTTP-200 `image/*` assets, `56` thumbnails `-96.3%` size) | `MATCHED_PENDING_RIGHTS_APPROVAL` |
| Image Usage Rights Approval | **0 / 96** auto-approved (held at `PENDING_TIM_RIGHTS_APPROVAL`; review `ROAR_MEDIA_CONTACT_SHEET.html`) | `PENDING_OWNER_APPROVAL` |
| Verified Public Contacts | `hello@roarcoffee.vn`, `taminhnghia.com@gmail.com` | `VERIFIED_PUBLIC` |
| Template | `fnb` (Primary verified UI token `#00552B` for Phin/Lion) | `READY_DRAFT` |
| Legacy DEMO Seed (`src/data/seed.ts:515`) | `"Công ty TNHH ROAR Coffee (VAT 8%)"` — **Quarantined**, excluded from production | `QUARANTINED_DEMO_SEED` |
