# BIZBOX 360 V26.0 — Release Report (Business Website Factory & NEXO Ecosystem)

- **Phiên bản:** `26.0.0` (`V26.0`)
- **Migration SQL bổ sung:** `#17` (`supabase/migrations/20270103_v26_0_website_factory_nexo.sql`)
- **Tổng số route:** `168` (bổ sung `/website-factory`, `/website-builder/:slug`, `/site/:slug`)
- **Cờ thương mại bị khóa:** `19/19` cờ ở trạng thái `false` (`13` V23 + `3` V24 + `3` V26)

## 1. Hạng mục hoàn thành
- **Business Website Factory:** 12 mẫu ngành đáp ứng di động, gói miễn phí cơ bản (`0đ`, không yêu cầu thẻ, chống tạo trùng), CMS văn bản có cấu trúc an toàn, branding, xem trước Desktop/Mobile, mã QR, Draft/Publish/Unpublish, lịch sử & Rollback.
- **Unified Data Separation:** Tách bạch core profile, public fields, CMS content và loại trừ hoàn toàn dữ liệu nội bộ/KYC khỏi website công khai.
- **Domains, SEO & Sitemap:** Chặn SSRF/IP nội bộ/slug hệ thống, tạo mã DNS TXT xác minh quyền sở hữu, `noindex,nofollow` cho bản nháp, dynamic sitemap `/api/v1/websites/sitemap` chỉ xuất website đã xuất bản.
- **Leads / RFQ:** Rate limit, honeypot chống spam, bắt buộc privacy consent, không ghi PII thô vào audit log.
- **NEXO Ecosystem Contracts:** Chuẩn hóa 8 kết nối (`nexo-one`, `nexo-erp`, `vinaoffice`, `socivi`, `vietsource`, `viecai`, `ntrip`, `nestra`) giữ nguyên `ECOSYSTEM_CONNECTORS.length === 9`, trạng thái trung thực `not_configured`/`disabled`, `liveSyncEnabled = false`.
- **Admin Center Tab:** Tích hợp tab **Website Factory** trong `AdminCenter30View.tsx`.
- **Đa ngôn ngữ:** Từ điển `V26_I18N` đầy đủ 5 ngôn ngữ (`vi`, `en`, `zh`, `ja`, `ko`) khớp key 100%.

## 2. Phân tách kiểm thử (Simulated/Unit vs Live Backend/E2E)
- **Đã chạy & kiểm chứng tự động (Local/Unit/Contract):** `tsc --noEmit`, `vite build`, `test:v26` (12/12), toàn bộ regression suites V18–V25, `i18n:parity`, `i18n:leakage`.
- **Chưa thể thực thi trong sandbox này (cần thực hiện One-Time Setup):**
  - Chưa chạy Migration #17 lên Supabase production (`dknrnzxwgqkfdtscrqkv`).
  - Chưa có `.git` remote để push trực tiếp lên `taminhnghia/BIZBOX`.
  - Chưa có Chromium binary để chạy browser E2E headless thật.
  - Chưa cấu hình DNS wildcard subdomain hoặc API credentials thật cho NEXO.

## 3. Biến môi trường (không cần thêm khóa bắt buộc mới cho bản V26 nền tảng)
- Tiếp tục dùng các biến hiện có trong `.env.example`.
- Các biến NEXO (`NEXO_ERP_API_URL`, `NEXO_ONE_WEBHOOK_SECRET`, v.v.) chỉ cần khi TIM quyết định kích hoạt từng kết nối thật.
- Ba cờ thương mại mới mặc định `false`:
  - `LIVE_CUSTOM_DOMAINS=false`
  - `LIVE_WEBSITE_PAID_ADDONS=false`
  - `LIVE_NEXO_WEBSITE_SYNC=false`

## 4. Checklist One-Time Setup (khi GoLive)
1. Review & push code lên GitHub `taminhnghia/BIZBOX` (chờ TIM duyệt).
2. Backup Supabase và chạy Migration #17 (`20270103_v26_0_website_factory_nexo.sql`).
3. Xác nhận `SELECT public.bizbox_v26_readiness_check();` trả về `true` cho 7 bảng.
4. Duyệt nội dung thật cho Customer Zero (**CÔNG TY CỔ PHẦN ĐẦU TƯ AG** và **ROAR Coffee**) trước khi xuất bản.
5. Xác minh DNS domain `bizboxvietnam.com` & chỉ bật lập chỉ mục/cờ thương mại khi có phê duyệt chính thức.
