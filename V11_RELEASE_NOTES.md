# BIZBOX 360 V11.0.0 — Release Notes

**Phiên bản:** `11.0.0` (`11.0.0-demo`)  
**Chủ đề:** Business Intelligence & Market Activation (Phases 141–180)  
**Chế độ:** Zero-credential Vercel `DEMO_MODE` (13/13 feature flag thương mại = `false`)

## Điểm nổi bật
- **Quản trị Dữ liệu Chuẩn (MD01–MD40):** Thêm bộ kiểm toán dữ liệu, máy trạng thái xác minh Maker-Checker (gói trả phí không tự cấp xác minh) và phát hiện nghi trùng. Sẵn sàng kiến trúc cho 500 DN, 100 doanh nhân, 200 thương hiệu, 100 nhà máy, 200 văn phòng, 100 bài tri thức, 3.000+ SKU và 500+ dịch vụ mà không bịa dữ liệu thật.
- **Danh mục & So sánh Landed Cost:** Phân biệt rõ nhà sản xuất, nhà phân phối ủy quyền, chủ thương hiệu và đơn vị thương mại. Bổ sung công cụ đánh chỉ mục tốc độ cao và bảng so sánh Landed Cost (bậc giá sỉ, VAT, giao hàng, MOQ, ủy quyền). **ROAR Coffee Roastery** tiếp tục giữ trạng thái `PENDING_VERIFICATION` / `mallVerified: false`.
- **Bảo mật & Cơ sở dữ liệu:** Gỡ bỏ hoàn toàn gói `xlsx@0.18.5` cũ và thay bằng bộ đọc/ghi CSV/TSV/JSON an toàn. Bổ sung lớp điều hợp Supabase PostgreSQL kèm migration SQL/RLS, xác thực phiên ký số, phân quyền vai trò (RBAC), cô lập tổ chức (`orgId`), giới hạn tốc độ, kho chống trùng và nhật ký kiểm toán máy chủ.
- **Matching Hub (`/matching`) & AI Guard:** Gợi ý kết nối có giải thích trọng số minh bạch xuyên suốt ngành nghề, sản phẩm, dịch vụ, Contact Spheres, Product Spheres, Power Teams và chuỗi cung ứng. Bộ lọc tự động chặn tuyên bố xác minh chưa kiểm chứng và nội dung đa cấp/MLM.
- **Governance & Ecosystem (`/governance`):** Giao diện quản trị chất lượng dữ liệu, ma trận phân quyền, trạng thái adapter và trình kiểm thử khô hợp đồng `v1.0.0-draft` cho 9 connector NEXO (yêu cầu đồng thuận, khóa chống trùng và khóa live-sync).
- **An toàn Cộng đồng & Tín nhiệm:** Chặn hoàn toàn trường dữ liệu y tế nhạy cảm trong đăng ký hiến máu, kiểm tra chuỗi băm sổ cái mô phỏng và phát hiện tín hiệu đánh giá dồn dập.

## Giới hạn còn lại
- Chưa kết nối PostgreSQL/Supabase thật hoặc SSO sản xuất trong `DEMO_MODE`.
- Kho idempotency và audit buffer ở phía server hiện lưu tạm trong bộ nhớ tiến trình; chuyển sang bảng `api_idempotency_keys` và `audit_logs` khi bật `CONNECTED_MODE`.
- Số lượng dữ liệu mẫu thực tế vẫn thấp hơn mục tiêu thương mại vì chính sách không bịa đặt hồ sơ thật.
- Các hợp đồng tích hợp NEXO đang ở trạng thái bản nháp `v1.0.0-draft`, chưa xác minh kết nối live.
