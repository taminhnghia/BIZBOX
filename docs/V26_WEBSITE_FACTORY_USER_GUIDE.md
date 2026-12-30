# BIZBOX 360 V26.0 — Hướng dẫn sử dụng Business Website Factory

Triết lý: **One Business – One Website – One Storefront – One Ecosystem.**

## 1. Quyền lợi Gói Website Cơ Bản Miễn Phí
- Mỗi doanh nghiệp đã được duyệt hồ sơ nhận **1 website cơ bản miễn phí** (`free_basic_v26`).
- **Không thu phí, không yêu cầu thẻ thanh toán** (`card_required = false`, `live_billing_enabled = false`).
- Hạn mức mặc định: 10 trang/section, 25 MB lưu trữ, 10.000 lượt xem/tháng (cấu hình được).
- Mặc định cấp dưới dạng **bản nháp** (`/site/:slug`), không tạo trùng và không tự động xuất bản doanh nghiệp chưa duyệt.

## 2. Đường dẫn chính
- `/website-factory`: Trung tâm tạo và quản trị website doanh nghiệp.
- `/website-builder/:slug`: Trình chỉnh sửa theo slug cụ thể.
- `/site/:slug`: Trang website công khai của doanh nghiệp.
- `/admin-center` → Tab **Website Factory**: Quản trị tổng hợp, hạn mức, kiểm duyệt, và trạng thái NEXO.

## 3. Quy trình 6 bước vận hành
1. Chọn **1 trong 12 mẫu ngành** (Corporate, Manufacturing, Trading, Retail, F&B, Real Estate, Travel, Education, Technology, Logistics, Agriculture, Professional Services).
2. Cập nhật nội dung **CMS có cấu trúc** (Trang chủ, Giới thiệu, Sản phẩm & Dịch vụ, Catalogue, Thư viện ảnh, Dự án, Tin tức, Tuyển dụng, Liên hệ, Call/Zalo/Facebook). Trình tạo tự động chặn JavaScript tùy ý và raw HTML.
3. Chỉnh **Thương hiệu** (màu chủ đạo, màu nhấn, phông chữ an toàn, logo HTTPS, banner HTTPS) và xem trước **Desktop / Mobile**.
4. Kiểm tra **SEO & Sitemap**: bản nháp/gỡ xuất bản luôn gắn `noindex,nofollow` và bị loại khỏi `/api/v1/websites/sitemap`.
5. Đăng ký **Tên miền riêng** (tùy chọn chuẩn bị sẵn): tạo mã DNS TXT `bizbox-site-verification=<token>` để xác minh quyền sở hữu chống chiếm đoạt.
6. Nhấn **Xuất bản website** khi nội dung đã sẵn sàng. Có thể **Gỡ xuất bản** hoặc **Khôi phục phiên bản (Rollback)** bất cứ lúc nào.

## 4. Liên kết hai chiều & Lead / RFQ
- Website doanh nghiệp liên kết trực tiếp với Gian hàng BIZBOX (`/company/:slug`) và Hồ sơ Business 360° kèm mã QR.
- Biểu mẫu liên hệ / RFQ bắt buộc người gửi tích chọn đồng ý chia sẻ thông tin, tích hợp honeypot chống spam và giới hạn tần suất (rate limit).

## 5. Doanh nghiệp kiểm thử (Customer Zero)
- **CÔNG TY CỔ PHẦN ĐẦU TƯ AG** (`/site/ag-investment-test`)
- **ROAR Coffee** (`/site/roar-coffee-test`)
- Cả hai đang ở chế độ **Test Fixture bản nháp** — không chứa doanh thu, sản phẩm hay tuyên bố pháp lý chưa xác minh.
