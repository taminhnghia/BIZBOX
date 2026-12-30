# BIZBOX 360 V26.0 — Hướng dẫn Migration #17 & Rollback

## 1. File migration bổ sung (Additive)
- `supabase/migrations/20270103_v26_0_website_factory_nexo.sql`
- Không sửa đổi bất kỳ migration lịch sử nào từ #1 đến #16.
- Không tự động chạy lên Production.

## 2. Các bảng & ràng buộc chính
1. `public.v26_business_websites` — Website doanh nghiệp, khóa duy nhất 1 website miễn phí/org (`uq_v26_websites_org_free_plan`), unique `slug`, khóa `auto_published = false`, `live_billing_enabled = false`.
2. `public.v26_website_revisions` — Lịch sử phiên bản & rollback.
3. `public.v26_website_domains` — Tên miền riêng & mã DNS TXT xác minh chống chiếm đoạt (`live_activation_enabled = false`).
4. `public.v26_website_leads` — Lead / RFQ bắt buộc `consent_granted = true`, cô lập theo `org_id`.
5. `public.v26_website_entitlements` — Hạn mức gói miễn phí cấu hình được (`card_required = false`).
6. `public.v26_nexo_org_connections` — Ánh xạ `(org_id, connector_id)` ↔ `external_id`, khóa `live_sync_enabled = false`, `cross_domain_token_sharing = false`.
7. `public.v26_website_audit_logs` — Nhật ký bất biến (trigger chặn `UPDATE`/`DELETE`), không chứa PII thô.

## 3. Quy trình áp dụng an toàn (One-Time Setup)
1. **Sao lưu Supabase** (Point-in-Time / Snapshot) trước khi chạy.
2. Mở Supabase SQL Editor (project `dknrnzxwgqkfdtscrqkv`).
3. Dán và chạy file `20270103_v26_0_website_factory_nexo.sql`.
4. Kiểm tra readiness RPC (bằng `service_role`):
   ```sql
   SELECT public.bizbox_v26_readiness_check();
   ```
   Kỳ vọng toàn bộ 7 bảng trả về `true` và `rls_expected = true`.

## 4. Rollback (chỉ chạy thủ công khi cần hoàn nguyên V26)
```sql
DROP FUNCTION IF EXISTS public.bizbox_v26_readiness_check();
DROP TRIGGER IF EXISTS trg_v26_audit_no_update ON public.v26_website_audit_logs;
DROP FUNCTION IF EXISTS public.v26_block_audit_mutation();
DROP TABLE IF EXISTS public.v26_website_audit_logs;
DROP TABLE IF EXISTS public.v26_nexo_org_connections;
DROP TABLE IF EXISTS public.v26_website_entitlements;
DROP TABLE IF EXISTS public.v26_website_leads;
DROP TABLE IF EXISTS public.v26_website_domains;
DROP TABLE IF EXISTS public.v26_website_revisions;
DROP TABLE IF EXISTS public.v26_business_websites;
```
