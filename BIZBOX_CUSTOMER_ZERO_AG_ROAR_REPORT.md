# BIZBOX Customer Zero – AG & ROAR Coffee Readiness Report

- **No Duplicate Entities Created**: Zero synthetic org rows written to Production DB.
- **Draft Website Policy**: Both Customer Zero websites remain **`draft` / `noindex`** (auto-publish strictly forbidden).
- **External Official Domain**: `https://roarcoffee.vn` remains **untouched**.

## 1. CÔNG TY CỔ PHẦN ĐẦU TƯ AG (AG)

| Attribute | Value | Status |
| --- | --- | --- |
| Role | Primary platform operator / Customer Zero #1 | `VERIFIED_CODEBASE` |
| Fixture Slug (DEMO only) | `cong-ty-co-phan-dau-tu-ag` | `DEMO_FIXTURE_ONLY` |
| Production DB `org_id` | Pending TIM confirmation from Supabase `organizations` | `PENDING_OWNER_INPUT` |
| Legal Entity Name | `CÔNG TY CỔ PHẦN ĐẦU TƯ AG` | `PENDING_VERIFICATION` |
| Tax ID (MST) & Address | `null` (never fabricated) | `PENDING_OWNER_INPUT` |
| Template | `corporate` | `READY_DRAFT` |
| BIZBOX Website Status | `draft` (`noindex`) | `DRAFT_ONLY` |

## 2. ROAR Coffee

| Attribute | Value | Status |
| --- | --- | --- |
| Role | Customer Zero #2 (Commercial brand) | `VERIFIED_PUBLIC` |
| Official Website (Untouched) | `https://roarcoffee.vn` | `VERIFIED_PUBLIC` |
| Source Repo (Read-Only) | `https://github.com/taminhnghia/ROAR-Coffee-V3` | `VERIFIED_PUBLIC` |
| Tagline (VI / EN) | `Khơi bản lĩnh. Đậm chất riêng.` / `Igniting Courage. Defining Character.` | `VERIFIED_CODEBASE` |
| GS1 VN Prefix | `893531280` | `VERIFIED_CODEBASE` |
| Official Exported Parent Products | **96** | `VERIFIED_FROM_WORKBOOK` |
| Official Exported Variant SKUs | **279** (279/279 valid EAN-13 check digits, 0 dupes) | `VERIFIED_FROM_WORKBOOK` |
| Product Images | **0 / 96** verified public URLs (`PENDING_APPROVED_MEDIA_MANIFEST`) | `AWAITING_APPROVED_ASSETS` |
| Verified Public Contacts | `hello@roarcoffee.vn`, `taminhnghia.com@gmail.com` | `VERIFIED_PUBLIC` |
| Legal Entity / MST / Owner | `null` (never fabricated — must confirm if separate entity or under AG) | `PENDING_OWNER_INPUT` |
| Template | `fnb` (Primary verified UI token `#00552B` for Phin/Lion) | `READY_DRAFT` |
| BIZBOX Website Status | `draft` (`noindex`) | `DRAFT_ONLY` |
| Legacy DEMO Seed (`prod-coffee-roar`) | **Quarantined** — excluded from production import | `QUARANTINED_DEMO_SEED` |
