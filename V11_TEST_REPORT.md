# BIZBOX 360 V11.0.0 — Báo cáo Kiểm thử Thực tế

**Thời điểm kiểm thử:** 2026-12-23  
**Phiên bản:** `bizbox-platform@11.0.0` / API `11.0.0-demo`  
**Môi trường:** Local Express + Vite dev server (`http://localhost:3000`, zero-credential `DEMO_MODE`)

## 1. Kết quả đã thực thi

| Hạng mục | Lệnh | Kết quả thực tế |
| --- | --- | --- |
| Build sản xuất | `compile_applet` (`vite build`) | **Thành công** |
| Kiểm tra kiểu dữ liệu | `lint_applet` (`tsc --noEmit`) | **Thành công (0 lỗi)** |
| Kiểm thử đơn vị & bảo mật | `npm test` (`tsx scripts/run-tests.ts`) | **57 passed, 0 failed** |
| Kiểm thử khói API & SPA | `npm run smoke` (`node scripts/smoke-test.mjs`) | **91 passed, 0 failed** |
| Kiểm tra `GET /api/v1/health` | `curl -s http://localhost:3000/api/v1/health` | `version: "11.0.0-demo"`, `mode: "DEMO_MODE"`, `databaseConnected: false`, `securityControls.xlsxDependencyRemoved: true`, **13/13 commercial flags `false`** |
| Kiểm tra gỡ bỏ `xlsx@0.18.5` | `grep` trên `package.json`, `src/`, `api/`, `server.ts` | **CLEAN** (không còn dependency hay import `xlsx`) |

## 2. Các nhóm kiểm thử mới trong V11.0
- Kiểm toán 40/40 miền dữ liệu chuẩn (`MD01`–`MD40`), năng lực lưu trữ 3.000+ SKU / 500+ dịch vụ và giữ nguyên **ROAR Coffee Roastery** ở trạng thái `PENDING_VERIFICATION` / `mallVerified: false`.
- Máy trạng thái xác minh thực thể bắt buộc **Maker-Checker**, `evidenceRef` hợp lệ và từ chối nâng cấp `verified` chỉ nhờ gói trả phí.
- Benchmark lập chỉ mục và tìm kiếm bộ nhớ với **3.000 sản phẩm** và **500 dịch vụ** giả lập, tách biệt vai trò nhà cung cấp và kiểm tra ủy quyền thương hiệu trong Landed Cost.
- Bộ đọc/ghi CSV/TSV/JSON an toàn: từ chối tệp `.xlsx`, trung hòa công thức bảng tính (`=`, `+`, `-`, `@`) và loại bỏ khóa `__proto__`.
- Kiểm thử máy chủ: phiên ký số HMAC-SHA256 (từ chối token giả mạo và hết hạn), phân quyền vai trò (RBAC), **cô lập tổ chức (`orgId`)**, giới hạn tốc độ, kho idempotency tách theo `orgId` và nhật ký kiểm toán theo `orgId`.
- Matching Hub giải thích trọng số và bộ lọc chặn tuyên bố xác minh chưa có bằng chứng / nội dung đa cấp.
- An toàn cộng đồng: chặn trường dữ liệu y tế nhạy cảm, kiểm tra toàn vẹn chuỗi băm sổ cái mô phỏng và phát hiện dồn dập tín hiệu đánh giá.
- Kiểm thử khô hợp đồng `v1.0.0-draft` cho 9 connector NEXO (chặn thiếu đồng thuận, chống trùng `X-Idempotency-Key`, khóa live-sync).
- Định tuyến và HTTP 200 SPA cho `/matching` và `/governance`, cùng các API mới `/api/v1/integrations/contracts`, `/api/v1/catalog/search`, `/api/v1/matching`, `/api/v1/admin/audit`.

## 3. Hạng mục chưa kiểm thử tự động / Còn lại
- Chưa kết nối PostgreSQL/Supabase thật để kiểm thử trực tiếp thực thi SQL migration và RLS trên database live.
- Chưa kiểm thử E2E bằng trình duyệt tự động hoặc deploy thực tế lên domain Vercel trong phiên này.
- Chưa xác minh API production thật cho 9 connector hệ sinh thái NEXO (`v1.0.0-draft`).
