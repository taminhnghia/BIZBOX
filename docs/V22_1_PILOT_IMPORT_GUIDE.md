# BIZBOX V22.1 — Master Data Pilot Import Guide (Customer Zero: TIM / Mr. Dot)

## Preconditions
- **Do NOT** change sharing permissions of the private Google Sheet (`01_Doanh nghiệp` / `02_Quy trình QC`).
- Export an authorized copy as `.xlsx` (preferred) or `.csv` UTF-8.
- Do **NOT** use synthetic test fixtures as real pilot companies.

## Step-by-Step Workflow in `/admin/data/import`

1. Sign in as **Platform Admin** or **Data Steward**.
2. Confirm the persistence badge reads **`DB thật (Supabase Atomic RPC)`** (if it shows `Chưa cấu hình DB (Fail-Closed 503)`, verify `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` are set on Vercel server env).
3. Upload the authorized `.xlsx` or `.csv` export (max 5 MB, max 500 rows/batch).
   - Leading zeros in `tax_id` and `business_phone` are preserved as TEXT strings.
   - Empty `tax_id` and `business_email` stay `NULL`.
   - Macros, zip bombs, XXE payloads, and unsafe URLs (`javascript:`, `data:`) are rejected/ignored.
   - `chapter_reference` containing BNI labels on pilot records is flagged and cleared.
4. Select sheet `01_Doanh nghiệp` (tab `02_Quy trình QC` is parsed automatically into the QC checklist).
5. Click **Chạy Dry-Run Preview & Dedupe**.
   - Preview batches and rows are stored in Supabase (`v22_import_batches` + `v22_import_rows`) and survive reloads, logout/login, and cold starts.
6. Review any rows in `REVIEW` status (tax ID mismatch, domain conflict, or collision with an `OWNER_APPROVED_REAL` org) and choose **Bỏ qua** or **Tạo tách**.
7. Check the rights attestation box confirming no copyrighted logos/images/catalogs, BNI rosters, or unauthorized PII are included.
8. Click **Xác nhận Import (Atomic DB Transaction)**.
   - Executes `public.v22_1_commit_import_batch` atomically inside a locked transaction.
   - All new pilot businesses land in `SOURCE_CHECKED_PRIVATE / UNCLAIMED / DRAFT_PRIVATE / public_visible = false / is_demo = false`.
9. Verify idempotency: re-uploading the same file reports `UNCHANGED` rows and creates **0 duplicates**.
10. To undo a draft batch safely, open **Lịch sử lô** and click **Rollback lô** (only removes unclaimed `DRAFT_PRIVATE` records created by that batch).
