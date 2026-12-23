# BIZBOX 360 V11.0 — Kiến trúc Hệ thống (Phases 141–180)

## 1. Tổng quan
BIZBOX 360 `11.0.0-demo` nâng cấp nền tảng hợp nhất từ `10.1.0` lên kiến trúc **Business Intelligence & Market Activation**, duy trì **zero-credential Vercel `DEMO_MODE`** và khóa toàn bộ **13 feature flag thương mại ở trạng thái `false`**.

## 2. Các lớp kiến trúc chính
1. **Master Data Governance (`src/lib/masterDataGovernance.ts`)**
   - Kiểm toán toàn bộ 40 miền chuẩn (`MD01`–`MD40`).
   - Hỗ trợ dung lượng kiến trúc: 500 DN, 100 doanh nhân, 200 thương hiệu, 100 nhà máy, 200 văn phòng, 100 bài tri thức, 3.000+ SKU và 500+ dịch vụ.
   - Máy trạng thái xác minh (`VerificationState`) bắt buộc nguyên tắc **Maker-Checker**, `evidenceRef` hợp lệ và **tuyệt đối không cấp `verified` chỉ nhờ gói trả phí**.
   - Phát hiện nghi trùng theo `exact_id`, `tax_code` và `normalized_name`.

2. **High-Capacity Catalog & Supplier Role Separation (`src/lib/catalogScaleEngine.ts`)**
   - Đánh chỉ mục bộ nhớ (`buildCatalogIndex` / `queryCatalogIndex`) cho 3.000+ SKU và 500+ dịch vụ.
   - Phân tách vai trò nguồn cung rõ ràng: `manufacturer`, `authorized_distributor`, `brand_owner`, `trading_company`.
   - Tính **Landed Cost** (bậc giá sỉ + VAT + vận chuyển + kiểm tra MOQ + bảo hành + ủy quyền thương hiệu). Giữ nguyên **ROAR Coffee Roastery** ở trạng thái `PENDING_VERIFICATION` / `mallVerified: false`.

3. **Hardened Data Import/Export (`src/lib/importExport.ts`)**
   - **Đã gỡ bỏ hoàn toàn `xlsx@0.18.5`** khỏi `package.json`.
   - Sử dụng bộ phân tích RFC 4180 CSV/TSV & JSON không phụ thuộc ngoài: giới hạn 5 MB, giới hạn lô 500 dòng, loại bỏ khóa nguy hiểm (`__proto__`, `constructor`, `prototype`), và trung hòa công thức bảng tính khi xuất CSV UTF-8 BOM.

4. **Database Adapters & Security (`src/lib/db/repositoryAdapters.ts`, `api/_shared/security.ts`)**
   - Lớp trừu tượng `BizboxRepositoryAdapter` gồm `LocalDemoRepositoryAdapter` (cô lập theo `orgId` trên trình duyệt) và `SupabasePostgresAdapter` (chặn truy cập DB trực tiếp từ trình duyệt).
   - Migration PostgreSQL/Supabase (`supabase/migrations/20261223_bizbox_v11_schema.sql`) kèm **Row-Level Security (RLS)**, ràng buộc `CHECK` cho consent/chứng cứ/dữ liệu mô phỏng và chỉ mục cho quy mô 3.000+ SKU.
   - Bảo mật máy chủ: phiên ký HMAC-SHA256 (khóa dự phòng ngẫu nhiên tạm thời, so sánh `timingSafeEqual`), kiểm tra vai trò (RBAC), cô lập tổ chức (`orgId`), giới hạn tốc độ (sliding-window rate limiter), kho chống trùng `IdempotencyStore` tách theo `orgId`, nhật ký kiểm toán và header bảo mật chuẩn.

5. **Explainable Matching & AI Guard (`src/lib/matchingEngine.ts`)**
   - Gợi ý kết nối có giải thích trọng số minh bạch xuyên suốt ngành (`IND01`–`IND40`), doanh nghiệp, nhà cung cấp, dịch vụ, Contact Spheres, Product Spheres, Power Teams và chuỗi cung ứng.
   - Bộ lọc `sanitizeAiDiscoveryOutput()` chặn tuyên bố xác minh chưa kiểm chứng, sai lệch trạng thái ROAR Coffee hoặc nội dung đa cấp/MLM.

6. **Community Trust Integrity (`src/lib/bizbox360Engine.ts`)**
   - `assertNoMedicalFields()` chặn lưu trữ dữ liệu y tế nhạy cảm trong đăng ký hiến máu/cộng đồng.
   - `verifySimulatedLedgerIntegrity()` kiểm tra chuỗi băm kiểm toán cho sổ cái quỹ mô phỏng.
   - `evaluateTrustAntiAbuse()` đánh dấu bất thường khi có dồn dập tín hiệu đánh giá cùng cặp người gửi/nhận trong ngày.

7. **NEXO Ecosystem Contracts (`src/lib/integrationGateway.ts`)**
   - 9 connector phiên bản `v1.0.0-draft`: NEXO ERP, VinaOffice, NESTRA, NTrip, NEXO One, ROAR Coffee, VietSource, ViecAI, SOCIVI.
   - Mọi thao tác kiểm thử khô qua `executeGuardedContractDryRun()` bắt buộc kiểm tra đồng thuận tổ chức, khóa `X-Idempotency-Key` và khóa live-sync trong `DEMO_MODE`.

## 3. Giao diện & API mới
- **UI routes**: `/matching` (`MatchingHubView`), `/governance` (`GovernanceSecurityView`).
- **API routes** (đồng bộ giữa `server.ts` và `api/v1/*`):
  - `GET /api/v1/health` (`version: "11.0.0-demo"`)
  - `GET /api/v1/integrations/contracts`
  - `GET /api/v1/catalog/search`
  - `GET /api/v1/matching`
  - `GET /api/v1/admin/audit`
