# BIZBOX 360 V11.0 — Hướng dẫn Chuyển đổi từ V10.1 & Kích hoạt PostgreSQL

## 1. Thay đổi phá vỡ tương thích cần lưu ý
- **Gỡ bỏ `xlsx@0.18.5`**: Các biểu mẫu tải lên nay chỉ chấp nhận `.csv` (UTF-8), `.tsv` hoặc `.json`. Người dùng Excel chỉ cần chọn **Save As → CSV UTF-8 (Comma delimited) (*.csv)**. Các tệp xuất ra vẫn mở trực tiếp bằng Excel nhờ UTF-8 BOM và được bảo vệ chống chèn công thức.
- **Biến môi trường bổ sung (tùy chọn, server-only)**:
  - `SESSION_SIGNING_KEY`: khóa ký phiên Bearer (HMAC-SHA256). Không bắt buộc trong `DEMO_MODE` vì hệ thống dùng khóa ngẫu nhiên tạm thời khi chưa đặt.
  - `API_RATE_LIMIT_PER_MINUTE`: mặc định `120`.
  - `ENABLE_NEXO_LIVE_CONTRACTS`: mặc định `"false"`.
  - 5 cờ cộng đồng/tài chính mới trong `.env.example`, tất cả mặc định `"false"`.

## 2. Quy trình nâng cấp schema PostgreSQL / Supabase (khi chuyển sang CONNECTED_MODE)
1. Sao lưu toàn bộ database hiện có trước khi chạy migration.
2. Áp dụng file migration:
   - `supabase/migrations/20261223_bizbox_v11_schema.sql`
3. Kiểm tra các bảng cốt lõi:
   - `master_data_domains`, `industry_sectors`, `v11_companies`, `v11_entrepreneurs`, `v11_brands`, `v11_factories`, `v11_canonical_products`, `v11_supplier_offers`, `v11_services`, `api_idempotency_keys`, `audit_logs`, `simulated_reserve_ledger`, `integration_consents`.
4. Kiểm tra các ràng buộc dữ liệu:
   - `v11_entrepreneurs` yêu cầu `consent_confirmed = true`.
   - `v11_brands` yêu cầu `source_url` và `authorization_doc_ref` khi `mall_verified = true`.
   - `simulated_reserve_ledger` khóa `simulated_only = true`.
5. Xác nhận Row-Level Security (RLS) đang bật trên tất cả các bảng theo `bizbox_current_org_id()` và `bizbox_is_admin()`.

## 3. Kế hoạch sao lưu & phục hồi (khi chạy sản xuất)
- Bật sao lưu tự động hằng ngày (PITR) trên nhà cung cấp PostgreSQL/Supabase.
- Kiểm thử khôi phục trên môi trường staging trước khi kích hoạt bất kỳ feature flag thương mại nào.
- Tuyệt đối không đưa `service_role` key hoặc `SESSION_SIGNING_KEY` vào biến `VITE_*`.

## 4. Triển khai Vercel DEMO_MODE
Không cần cấu hình database hay API key trả phí. Giữ `APP_MODE=DEMO_MODE` và tất cả 13 feature flag ở `false`.
