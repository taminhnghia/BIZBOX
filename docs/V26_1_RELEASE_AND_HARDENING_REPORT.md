# BIZBOX 360 V26.1 — Release & Production Hardening Report

**Phiên bản:** `26.1.0` (`V26.1`)  
**Repository:** `taminhnghia/BIZBOX`  
**Tổng số SQL migrations:** **17** (`supabase/migrations/20270103_v26_0_website_factory_nexo.sql` là Migration #17 — **không tạo thêm Migration #18**)  
**Cờ thương mại bị khóa `false`:** **19/19** (13 V23 + 3 V24 + 3 V26)

---

## 1. Khắc phục lỗi CI (Workflow run `52699691158`)

- **Nguyên nhân gốc:** `scripts/smoke-test.mjs` cố định cứng `migrationsCount === 16`, trong khi `src/lib/releaseInfo.ts` và thư mục `supabase/migrations/` đã có **17** migration. Ngoài ra các workflow CI chưa chạy `test:v22_3` → `test:v26`.
- **Đã xử lý (KHÔNG làm yếu bất kỳ kiểm tra nào):**
  - `scripts/smoke-test.mjs` tự đọc `BIZBOX_VERSION_CORE`, `BIZBOX_RELEASE_LABEL`, `BIZBOX_MIGRATIONS_COUNT` trực tiếp từ `src/lib/releaseInfo.ts` và đối chiếu chéo với số lượng tệp `supabase/migrations/*.sql` thực tế (`17`).
  - Bổ sung kiểm tra smoke V26 (`/api/v1/websites?view=templates`, `/api/v1/websites/sitemap`, `/api/v1/nexo/connections`, `/website-factory`, `/site/ag-investment-test`).
  - Cập nhật `.github/workflows/e2e-playwright.yml` (giữ nguyên ma trận **Chromium, Firefox, WebKit**) và `.github/workflows/i18n-ci.yml` để chạy đầy đủ `test:v22_3`, `test:v22_4`, `test:v23`, `test:v24`, `test:v25`, `test:v26`.
  - Đồng bộ metadata phiên bản `26.1.0` / `V26.1` trên `src/lib/releaseInfo.ts`, `package.json`, `package-lock.json`, `.env.example`, header/footer, router, và toàn bộ bộ test.

---

## 2. Hoàn thiện Website Factory Production (Supabase thật)

- **Đã gỡ hoàn toàn blocker** `LIVE_WEBSITE_MUTATION_REQUIRES_MIGRATION_17` khỏi toàn bộ `api/` và `src/`.
- **Persistence Supabase REST đầy đủ** trong `api/_shared/v26WebsiteStore.ts`:
  - Đọc / tạo / cập nhật website (`v26_business_websites`), ghi và rollback phiên bản (`v26_website_revisions`), đăng ký tên miền riêng (`v26_website_domains`), đọc lead/RFQ (`v26_website_leads`), lưu trạng thái kết nối & đồng ý chia sẻ NEXO (`v26_nexo_org_connections`), và audit log (`v26_website_audit_logs`).
- **Xác minh duyệt doanh nghiệp server-side (`resolveServerOrgApproval`):**
  - Đối chiếu trực tiếp `v14_organizations` và `v24_onboarding_applications` trên máy chủ.
  - Tuyệt đối **không** tin `orgApproved` do client gửi lên khi tạo mới hay xuất bản website.
- **Tự động cấp bản nháp idempotent khi duyệt hồ sơ:**
  - `PATCH /api/v1/onboarding` gọi `autoProvisionDraftWebsiteForApprovedOrg` khi trạng thái chuyển sang `approved`.
  - Tạo tối đa **1 bản nháp** miễn phí cho mỗi doanh nghiệp, chống tạo trùng (idempotent / xử lý 409) và **không bao giờ tự động xuất bản**.
- **Xem trước bản nháp có xác thực (`?preview=1`):**
  - `PublicBusinessWebsiteView.tsx` và `WebsiteFactoryBuilderView.tsx` gửi `Authorization: Bearer` qua `useAuth().getAccessToken()`.
  - Bản nháp chỉ cho phép chủ sở hữu doanh nghiệp hoặc `platform_admin` đạt MFA AAL2 xem (`200`), chặn người lạ (`403`) và khách chưa đăng nhập (`401`), luôn gắn `noindex,nofollow`. Khách công khai chỉ thấy website `published`.

---

## 3. Hệ sinh thái NEXO & Ranh giới Dữ liệu

- `WebsiteFactoryBuilderView.tsx` tách rõ:
  - **4 Kết nối NEXO Ưu tiên:** **NEXO ONE**, **NEXO ERP**, **VinaOffice**, **SOCIVI**.
  - **4 Hợp đồng Hệ sinh thái Khác:** VietSource, ViecAI, NTrip, Nestra.
  - Giữ nguyên `ECOSYSTEM_CONNECTORS.length === 9`.
- Hiển thị tường minh bảng 5 ngôn ngữ **Trường hồ sơ công khai được chia sẻ giữa Website & Gian hàng** đối lập với **Trường nội bộ & KYC tuyệt đối KHÔNG xuất bản** (ĐKKD, tài liệu KYC, CCCD, lịch sử duyệt, token, dữ liệu tài chính/ERP).
- Mọi kết nối NEXO vẫn ở trạng thái trung thực `not_configured` / `disabled` với `liveSyncEnabled = false` và `crossDomainTokenSharing = false`. Không giả lập kết nối sống.

---

## 4. Báo cáo trung thực: Thật vs Mô phỏng / Chưa cấu hình

### Đã chạy thật ở tầng mã nguồn & API
- Xác thực HMAC/Supabase JWT server-side, RBAC, MFA AAL2 cho quản trị và chống cross-tenant (`401`/`403`).
- Kiểm tra `orgApproved` trực tiếp từ bảng server-side (`v14_organizations` / `v24_onboarding_applications`).
- Toàn bộ endpoint Website Factory (`GET/POST/PATCH /api/v1/websites`, `/domains`, `/leads`, `/sitemap`, `/api/v1/nexo/connections`) đã nối Supabase REST thật (đã kiểm chứng qua mock PostgREST trong `test:v26` checks 15–18).
- 12 mẫu giao diện ngành nghề, responsive desktop/mobile, và từ điển `V26_I18N` đồng bộ 100% key trên 5 ngôn ngữ (`vi / en / zh / ja / ko`).
- Dữ liệu kiểm thử cô lập cho Customer Zero (**CÔNG TY CỔ PHẦN ĐẦU TƯ AG** và **ROAR Coffee**) không bịa doanh thu hay số liệu pháp lý.
- Giữ nguyên `isDemoMode()`, `HelpPageView` (`/help`), `BusinessWikiView` (`/wiki`), `CommercialLandingView`, Google OAuth, MFA, RBAC, và toàn bộ 19 cờ thương mại = `false`.

### Vẫn ở trạng thái mô phỏng / chưa kích hoạt Production
- **Chưa chạy SQL Migration #17 trên Supabase Production thật** (`dknrnzxwgqkfdtscrqkv`) — cần quản trị viên chạy thủ công 1 lần qua SQL Editor (xem Mục 5).
- **Chưa kích hoạt tên miền riêng thật (DNS/SSL/Vercel Domains API):** `liveCustomDomainsEnabled = false`, chỉ cấp DNS TXT token để chuẩn bị xác minh.
- **Chưa kết nối sống NEXO ONE / NEXO ERP / VinaOffice / SOCIVI:** `liveSyncEnabled = false` (chờ endpoint HTTPS thật và bí mật webhook của từng hệ thống).
- **Chưa bật thanh toán thật:** toàn bộ 19/19 cờ thương mại khóa cứng `false`.
- **Giới hạn môi trường sandbox:**
  - Không có kết nối Supabase/Vercel thật để chạy migration hoặc smoke test trực tiếp trên URL production.
  - Không có binary trình duyệt Chromium/Firefox/WebKit để chạy Playwright headless E2E tại chỗ (cần chạy trên GitHub Actions sau khi push).
  - Không có lệnh push trực tiếp lên remote GitHub từ sandbox.

---

## 5. Hướng dẫn áp dụng & Rollback Migration #17 (One-Time Setup)

1. Mở **Supabase Dashboard → SQL Editor** của dự án `dknrnzxwgqkfdtscrqkv`.
2. Kiểm tra trước khi chạy: đảm bảo 16 migration trước đã áp dụng đầy đủ.
3. Chạy nội dung tệp **`supabase/migrations/20270103_v26_0_website_factory_nexo.sql`** (chỉ thêm bảng mới, không `DROP TABLE`, không ảnh hưởng dữ liệu cũ).
4. Kiểm tra readiness RPC (chỉ `service_role`):
   ```sql
   SELECT public.bizbox_v26_readiness_check();
   ```
5. Nếu cần rollback (chỉ khi chưa có dữ liệu khách hàng thật):
   ```sql
   -- Tạm khóa tính năng bằng cách giữ APP_MODE / không mở route ghi;
   -- Chỉ drop các bảng v26_* sau khi đã backup đầy đủ:
   DROP TABLE IF EXISTS
     public.v26_website_audit_logs,
     public.v26_nexo_org_connections,
     public.v26_website_entitlements,
     public.v26_website_leads,
     public.v26_website_domains,
     public.v26_website_revisions,
     public.v26_business_websites CASCADE;
   ```
