# ROAR COFFEE — OFFICIAL CATALOG EXPORT REPORT

- **Source Repository**: `https://github.com/taminhnghia/ROAR-Coffee-V3` (`main`, read-only)
- **Primary Source File**: `public/exports/ROAR-COFFEE-SKU-Barcode-893531280.xlsx`
- **Source Workbook SHA-256**: `db6a54896c8103df89ad04ba5adc82faba238abbeee04894bfffd3c2b1e2ddd6`
- **Official Website (Untouched)**: `https://roarcoffee.vn`
- **GS1 VN Prefix**: `893531280`
- **Exported At (UTC)**: `2026-12-30T12:54:52.428379+00:00`
- **Production DB Writes**: `0` (read-only export)

## Verified Export Summary

| Metric | Value | Verification |
| --- | ---: | --- |
| Parent products (`SanPham_Cha`) | **96** | Exact row match from official workbook |
| Variant SKUs (`ToanBo_SKU_Barcode`) | **279** | Exact row match from official workbook |
| Valid GS1 EAN-13 check digits | **279 / 279** | Mathematically verified modulo-10 |
| Invalid EAN-13 check digits | **0** | PASS (0 invalid) |
| Duplicate Variant SKUs | **0** | PASS (0 duplicates) |
| Duplicate EAN-13 Barcodes | **0** | PASS (0 duplicates) |
| Active SKUs | **204** | Verified from column `Trạng Thái SP` |
| Configurable On Request SKUs | **75** | Verified from column `Trạng Thái SP` |
| Verified public image URLs | **0 / 96** | Marked `PENDING_APPROVED_MEDIA_MANIFEST` (zero fabricated URLs) |

## GS1 VN Barcode Range Breakdown (`893531280`)

| Category Key | Name (VI) | Sequence | Parent Products | Variant SKUs | First – Last Barcode | Remaining |
| --- | --- | :---: | ---: | ---: | --- | ---: |
| `roasted` | Cà Phê Rang Xay | `001–099` | 14 | 30 | `8935312800012` – `8935312800302` | 69 |
| `roasted_beans` | Cà Phê Hạt Rang | `101–199` | 9 | 33 | `8935312801019` – `8935312801330` | 66 |
| `drip_bag` | Cà Phê Phin Giấy | `201–249` | 3 | 6 | `8935312802016` – `8935312802061` | 43 |
| `instant` | Cà Phê Hòa Tan | `251–299` | 5 | 7 | `8935312802511` – `8935312802573` | 42 |
| `nuts_snacks_cacao` | Hạt Dinh Dưỡng, Đồ Ăn Nhẹ & Cacao | `301–499` | 22 | 44 | `8935312803013` – `8935312803440` | 155 |
| `pepper` | Hồ Tiêu Tây Nguyên | `501–549` | 6 | 6 | `8935312805017` – `8935312805062` | 43 |
| `gift_voucher` | Quà Tặng, E-Voucher & Phụ Kiện | `551–599` | 10 | 18 | `8935312805512` – `8935312805680` | 31 |
| `green_bean` | Cà Phê Nhân Xanh B2B | `601–799` | 27 | 135 | `8935312806014` – `8935312807356` | 64 |
| `reserve` | Dự phòng sản phẩm mới (Tự sinh EAN-13) | `801–999` | 0 | 0 | `—` – `—` | 199 |

## Honest Data Boundaries & Pending Owner Confirmations

1. **Missing JSON File in ROAR-Coffee-V3**: `public/assets/aistudio/ROAR-COFFEE-Catalog-AIStudio-893531280-20261214_814685dd.json` returned HTTP 404 on GitHub `main`, and `https://roarcoffee.vn/api/products` returned `NOT_FOUND`. The official workbook `public/exports/ROAR-COFFEE-SKU-Barcode-893531280.xlsx` returned HTTP 200 and was used as the authoritative source.
2. **Prices & Inventory**: All VND/USD prices and stock counts exported here are **workbook snapshots** (`roar_v3_xlsx_snapshot`), NOT live ERP inventory. Confirm live pricing/stock before enabling public checkout.
3. **Wholesale 5-Tier Rates**: The 5-tier bracket definitions (`1 kg`, `5–19 kg`, `20–49 kg`, `50–99 kg`, `≥100 kg`) come directly from `src/lib/pricing.ts`; per-SKU contract rates remain `PENDING_LIVE_ERP_TIER_RATES`.
4. **Images**: No image URLs were fabricated. Exported entries carry `PENDING_APPROVED_MEDIA_MANIFEST` until TIM approves a public media CDN manifest.
5. **Legal Entity**: Legal name, tax ID (MST), legal street address, and hotline remain `null` / `PENDING_OWNER_INPUT`.

## Reusable Package Files

1. `ROAR_PRODUCT_MASTER.json`
2. `ROAR_PRODUCT_MASTER.csv`
3. `ROAR_PRODUCT_VARIANTS.csv`
4. `ROAR_PRODUCT_IMAGES.json`
5. `ROAR_WHOLESALE_PRICING.csv`
6. `ROAR_BRAND_PROFILE.json`
7. `ROAR_CATALOG_EXPORT_REPORT.md`
8. `ROAR_EXPORT_SHA256.txt`
