# Hướng dẫn vận hành BIZBOX V22.0 — Danh bạ, Import Pilot & Claim Chính chủ (Dành cho TIM / Mr. Dot)

> **Lưu ý an toàn:** Không bật *Anyone with the link* trên Google Sheet riêng tư. Không commit dữ liệu liên hệ thô lên GitHub. Không bật thanh toán thật PayOS khi chưa phê duyệt.

## Quy trình 14 bước
1. Đăng nhập tài khoản **BIZBOX Platform Admin**.
2. Mở **Quản trị dữ liệu → Import / Templates** (`/admin/data/import`).
3. Tại khung **BIZBOX V22.0 · Admin Data Studio 2.0**, chọn nguồn (**Excel `.xlsx` thật**, **Google Sheet export `.xlsx/.csv`**, hoặc **VinaSheet `.xlsx/.csv`**).
4. Xuất file `.xlsx` hoặc `.csv` (UTF-8) từ Sheet `BIZBOX – Master Data Pilot 01 doanh nghiệp` (giữ 2 tab `01_Doanh nghiệp` & `02_Quy trình QC`, định dạng cột MST và SĐT là **Text** để giữ số `0` đầu).
5. Tải file lên và chọn sheet **`01_Doanh nghiệp`**.
6. Bấm **Chạy Dry-Run Preview & Dedupe** để kiểm tra trước (chưa ghi vào database doanh nghiệp).
7. Rà soát các chỉ số: `NEW`, `UNCHANGED`, `UPDATE_METADATA`, `REVIEW`, `REJECTED`. Tải **Xuất lỗi CSV** nếu cần sửa tại file nguồn.
8. Với các dòng `REVIEW` (trùng MST khác tên, trùng domain khác pháp nhân, hoặc có cảnh báo nhãn BNI/giá trong `catalog_seed`), chọn **Bỏ qua** hoặc **Tạo tách** — hệ thống **không tự merge mù**.
9. Tích xác nhận bản quyền/dữ liệu sạch (không logo/ảnh/catalog bản quyền, không danh bạ BNI, không PII trái phép).
10. Bấm **Xác nhận Import (Idempotent Transaction)**. Nếu lỡ import lại cùng file lần 2 → tạo **0 bản ghi trùng**.
11. Mở tab **Hồ sơ Private** để kiểm tra 20 hồ sơ ở trạng thái `SOURCE_CHECKED_PRIVATE / UNCLAIMED / DRAFT_PRIVATE`. Hồ sơ này **không xuất hiện** trên trang chủ, tìm kiếm công khai, sitemap, bản đồ hay bị xóa bởi **Reset Demo**.
12. Khi doanh nghiệp chủ động đăng ký tài khoản BIZBOX và gửi **Yêu cầu nhận quyền quản lý** tại `/business-360`, kiểm tra tại tab **Duyệt Claim** (email miễn phí như `@gmail.com` tự động yêu cầu duyệt chứng từ thủ công; cùng domain vẫn cần Admin duyệt).
13. Sau khi Admin duyệt **Claim**, chủ doanh nghiệp tự hoàn thiện hồ sơ, bật/tắt công khai **từng trường** (hotline/email/MST/logo/cover), duyệt danh mục sản phẩm (chọn **"Liên hệ"** nếu chưa có giá niêm yết).
14. Admin duyệt **Duyệt xuất bản** khi chủ doanh nghiệp đã xác nhận đầy đủ. Gian hàng sẽ xuất hiện công khai và cho phép nhận RFQ.

## Rollback khẩn cấp
- Chạy phần thu hồi view/policy đầu file `supabase/rollbacks/20261228_v22_directory_taxonomy_import_claim.rollback.sql` để khóa truy cập công khai tức thì mà **không xóa dữ liệu thật**.
