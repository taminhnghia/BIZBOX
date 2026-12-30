# BIZBOX V26.3 – Minimal Owner Actions Required (TIM)

Already confirmed by TIM: **`ROAR Coffee` is a commercial brand owned by `CÔNG TY CỔ PHẦN ĐẦU TƯ AG` (1 legal entity, 1 shared tax ID).**

Remaining owner-exclusive actions before any Production merge, Migration #19 execution, or Go Live:

1. **Sync Review Branch & Open One Draft PR** (no `.git`/GitHub write token in sandbox)
   - Base on latest verified `main`: `3a2fe29664727113fa93fe67e415ac91af62ab9c` (see `BIZBOX_V26_3_GITHUB_SYNC_REPORT.md`).
   - Run full CI (`i18n`, `Playwright` Chromium/WebKit/Firefox) on the new PR commit.
   - Confirm accidentally saved `public/assets/aistudio/` prompt files are removed in the PR diff.
2. **Run Read-Only AG / ROAR Entity Discovery & Supply Legal Fields**
   - Execute the read-only discovery SQL in `BIZBOX_V26_3_MIGRATION_19_PROPOSAL.md` on `dknrnzxwgqkfdtscrqkv` to record the exact existing `v14_organizations.id` UUID for AG (and confirm zero duplicate ROAR legal entity rows).
   - Provide verified MST/tax ID, legal street address, hotline, and official branches/stores/warehouses/factories (if any).
3. **Review & Approve ROAR Coffee Media Rights**
   - Open `ROAR_MEDIA_CONTACT_SHEET.html` (96/96 parent products matched to 56 real HTTP-200 assets from `roarcoffee.vn`, thumbnails in `public/assets/roar-thumbs/`, `-96.3%` size).
   - Approve usage rights per SKU or batch before flipping `rightsStatus` from `PENDING_TIM_RIGHTS_APPROVAL`.
4. **Verify Live ERP Prices & Inventory**
   - Remember `ROAR_PRODUCT_MASTER.*`, `ROAR_PRODUCT_VARIANTS.csv`, and `ROAR_WHOLESALE_PRICING.csv` are **`WORKBOOK_SNAPSHOT_NOT_LIVE_ERP`**. Confirm live ERP prices/stock before public checkout.
5. **Review Migration #19 Package (Technical Review Only — Do NOT Run on Production Yet)**
   - Review all 7 `BIZBOX_V26_3_MIGRATION_19*` files and run `BIZBOX_V26_3_MIGRATION_19_DRY_RUN.sql` only in a staging/dry-run transaction (`ROLLBACK`) when ready.
6. **Execute Controlled Production Acceptance Checklist**
   - Follow `BIZBOX_V26_3_PRODUCTION_ACCEPTANCE_CHECKLIST.md` with MFA AAL2 Super Admin, AG Owner, ROAR Brand Manager, Branch Manager, Location Staff, and an independent test tenant.
7. **Keep Safety Locks Active Until Sign-Off**
   - Supabase Free, Migrations `#1–#18`, `19/19` commercial flags strictly `false`, live NEXO sync OFF, no auto-publish, `https://roarcoffee.vn` DNS untouched, no V27.
