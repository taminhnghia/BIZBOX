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
| Verified official source image matches | **96 / 96** (`56` unique assets) | HTTP 200 `image/*` from `roarcoffee.vn/roar-snapshot.json`; **0** unmatched; **0** fabricated packaging |
| Optimized thumbnails generated | **56 / 56** (`23.70 MB → 902.0 KB`, `-96.3%`) | Saved in `public/assets/roar-thumbs/` (`<=320×320`, progressive JPEG) |
| Image usage rights approved | **0 / 96** | Strictly held at `PENDING_TIM_RIGHTS_APPROVAL` (see `ROAR_MEDIA_CONTACT_SHEET.html`) |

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

1. **Source Resolution**: Workbook `public/exports/ROAR-COFFEE-SKU-Barcode-893531280.xlsx` supplied the 96 parent products / 279 SKUs / 279 valid GS1 EAN-13 barcodes. Authorized product image keys were resolved read-only from `https://roarcoffee.vn/roar-snapshot.json` (`96/96` matched, `0` unmatched, `56` unique HTTP-200 `image/*` source files).
2. **Snapshot vs. Live Prices & Inventory (CRITICAL DISTINCTION)**: All VND/USD prices and stock quantities in `ROAR_PRODUCT_MASTER.*`, `ROAR_PRODUCT_VARIANTS.csv`, and `ROAR_WHOLESALE_PRICING.csv` are **`WORKBOOK_SNAPSHOT_NOT_LIVE_ERP`** (`roar_v3_xlsx_snapshot`), **NOT live ERP prices or live warehouse stock**. Live checkout MUST NOT use snapshot numbers without real ERP confirmation.
3. **Wholesale 5-Tier Rates**: The 5-tier bracket definitions (`1 kg`, `5–19 kg`, `20–49 kg`, `50–99 kg`, `≥100 kg`) come from `src/lib/pricing.ts`; per-SKU contract rates remain `PENDING_LIVE_ERP_TIER_RATES`.
4. **Media Rights Hold**: Real thumbnails are generated strictly from authorized ROAR-Coffee-V3 images without altering packaging identity. All `96` entries remain `PENDING_TIM_RIGHTS_APPROVAL` until TIM reviews `ROAR_MEDIA_CONTACT_SHEET.html` and approves usage rights.
5. **Legal Entity (TIM Official Decision)**: `ROAR Coffee` is a commercial brand owned by **`CÔNG TY CỔ PHẦN ĐẦU TƯ AG`** (ONE legal entity, ONE shared tax ID). Tax ID (MST), legal street address, official branches, and hotline remain `null` / `PENDING_OWNER_INPUT`.

## Reusable Package Files

1. `ROAR_PRODUCT_MASTER.json` (preserved byte-for-byte — 96 parents / 279 SKUs)
2. `ROAR_PRODUCT_MASTER.csv` (preserved byte-for-byte)
3. `ROAR_PRODUCT_VARIANTS.csv` (preserved byte-for-byte)
4. `ROAR_PRODUCT_IMAGES.json` (`v1.1` — 96/96 matched official source URLs + thumbnails + SHA-256, `rightsStatus: PENDING_TIM_RIGHTS_APPROVAL`)
5. `ROAR_WHOLESALE_PRICING.csv` (preserved byte-for-byte — **SNAPSHOT ONLY**)
6. `ROAR_BRAND_PROFILE.json` (updated for TIM's official AG ownership decision)
7. `ROAR_CATALOG_EXPORT_REPORT.md`
8. `ROAR_EXPORT_SHA256.txt` (7/7 verified matching SHA-256 checksums)
9. `ROAR_MEDIA_CONTACT_SHEET.html` (visual approval contact sheet for all 96 products) + `public/assets/roar-thumbs/` (56 optimized thumbnails)
