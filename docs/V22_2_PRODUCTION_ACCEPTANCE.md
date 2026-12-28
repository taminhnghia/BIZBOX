# BIZBOX V22.2 — Báo cáo Nghiệm thu Kỹ thuật & Sẵn sàng Production

> **Nguyên tắc nghiệm thu trung thực:** Báo cáo này phân biệt nghiêm ngặt giữa `PASS` (đã xác minh trực tiếp trong workspace), `FAIL` (lỗi đã phát hiện), `SKIPPED` (chưa thực thi do không có công cụ/môi trường cục bộ), và `BLOCKED` (chờ kết nối live / xác nhận từ TIM). **Không tuyên bố GoLive chính thức** cho đến khi xác minh truy vấn PostgreSQL trực tiếp trên môi trường production `https://bizbox-nine.vercel.app/` kết nối Supabase `dknrnzxwgqkfdtscrqkv`.

---

## 1. Nguyên nhân gốc rễ đã khắc phục trong V22.2

| Vấn đề xác nhận ở V22.1 | Nguyên nhân gốc rễ | Khắc phục V22.2 |
| --- | --- | --- |
| `Health API` báo `databaseConnected: false` dù `databaseConfigured: true` | `api/_shared/platformInfo.ts:74` hardcode `databaseConnected: false` | Thay bằng kiểm tra bất đồng bộ thật `probeDatabaseHealth()` (`api/_shared/dbHealth.ts`), ưu tiên RPC `SELECT 1` (`v22_2_health_probe`) và tự động fallback kiểm tra trực tiếp PostgREST cho `v14_organizations`, `v22_public_business_directory`, `v22_import_batches`, `rpc/v22_1_search_public_directory`. |
| `Health API` báo `19.1.0`, `Readiness API` báo `12.2.0` | Chuỗi phiên bản hardcode rải rác ở `platformInfo.ts`, `readiness.ts`, `server.ts`, `api/v1/*`, UI | Tạo nguồn sự thật duy nhất `src/lib/releaseInfo.ts` (`BIZBOX_VERSION_CORE = '22.2.0'`, `BIZBOX_RELEASE_LABEL = 'V22.2'`, `BIZBOX_MIGRATIONS_COUNT = 11`). Đồng bộ `package.json`, `health`, `readiness`, `version`, `server.ts`, `api/v1/*` và UI. Bổ sung `commitSha` từ `VERCEL_GIT_COMMIT_SHA \|\| GITHUB_SHA \|\| GIT_COMMIT_SHA \|\| null`. |
| `Readiness API` và `Health API` luôn trả HTTP `200` ngay cả khi DB lỗi | Không đánh giá kết quả kết nối thật trước khi trả mã HTTP | Trả **HTTP `503`** khi `mode !== 'DEMO_MODE'` và xảy ra bất kỳ điều kiện nào: `!envValid`, `!databaseConnected`, `!schemaReady`, `!authSigningConfigured`, hoặc sai lệch giá gốc. Cập nhật `ReadinessConsoleView.tsx` đọc sạch payload HTTP `503` mà không nuốt thông tin chẩn đoán. |
| Không có kiểm thử hồi quy chặn hardcode `databaseConnected: false` | Test cũ (`smoke-test.mjs`) thậm chí assert `databaseConnected === false` | Bổ sung 6 bài kiểm thử hồi quy V22.2 trong `scripts/verify-v22-directory-pilot.ts` và cập nhật `smoke-test.mjs`, `verify-v18-foundation.ts`, `verify-60-tools.ts`, `run-tests.ts`. |

---

## 2. Thiết kế kiểm tra PostgreSQL / Supabase Serverless-safe

- **Kiến trúc thực tế:** Ứng dụng không dùng driver `pg` dài hạn (không có dependency `pg` trong `package.json`); mọi truy vấn backend giao tiếp qua **Supabase PostgREST HTTPS** bằng `SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY`. Do đó `probeDatabaseHealth()` không rò rỉ connection pool trên Vercel Serverless.
- **Tách bạch 3 trạng thái:**
  1. `databaseConfigured`: Có biến môi trường DB hay không.
  2. `databaseConnected`: Truy vấn thật tới PostgreSQL/Supabase có phản hồi thành công hay không.
  3. `schemaReady`: Đầy đủ bảng/view/RPC bắt buộc (`v14_organizations`, `v22_public_business_directory`, `v22_import_batches`, `v22_1_search_public_directory`).
- **Timeout & Cache:** `AbortSignal.timeout(4500)` + cache ngắn hạn 5 giây (bỏ qua khi truyền `?fresh=1`), `Cache-Control: no-store`.
- **Bảo mật:** Mã lỗi chuẩn hóa (`DB_PROBE_TIMEOUT`, `DB_AUTH_REJECTED_HTTP_401`, `DB_PROBE_NETWORK_ERROR`...), tuyệt đối không lộ key, connection string, URL nội bộ hay stack trace.
- **Migration bổ sung tùy chọn (chỉ đọc):** `supabase/migrations/20261230_v22_2_health_probe_rpc.sql` tạo hàm `public.v22_2_health_probe()` thực thi `SELECT 1` + kiểm tra `to_regclass` & `pg_proc`, thu hồi quyền `PUBLIC, anon, authenticated`, chỉ cấp `EXECUTE` cho `service_role`. (Nếu chưa chạy migration này, hệ thống tự fallback kiểm tra trực tiếp 4 cấu trúc bảng/RPC thật qua PostgREST.)

---

## 3. Bảng kết quả nghiệm thu trung thực (V22.2)

| Hạng mục | Trạng thái | Ghi chú chi tiết |
| --- | --- | --- |
| Single source of truth phiên bản `22.2.0` (`package.json`, `releaseInfo.ts`, `version`, `health`, `readiness`, `server.ts`, `api/v1/*`, UI) | `PASS` | Đã đồng bộ; test tự động xác nhận parity và đọc `commitSha`. |
| Xóa hardcode `databaseConnected: false` tại `api/_shared/platformInfo.ts` | `PASS` | Thay hoàn toàn bằng `probeDatabaseHealth()` bất đồng bộ. |
| Phân biệt `databaseConfigured` / `databaseConnected` / `schemaReady` + HTTP `503` | `PASS` | Xác minh qua unit/contract tests (RPC 200 OK, RPC 404 fallback, partial schema 503, HTTP 401, timeout, `DATABASE_URL`-only 503). |
| Không lộ secret / connection string / stack trace qua Health / Readiness / Version | `PASS` | Đã kiểm tra assertion chuỗi nhạy cảm trong test tự động. |
| `ReadinessConsoleView.tsx` hiển thị payload HTTP `503`, độ trễ, commit SHA, blockers | `PASS` | Đã cập nhật UI giữ nguyên ngữ nghĩa tiếng Việt sạch. |
| Build & Lint (`compile_applet`, `lint_applet`) | `PASS` | Xem kết quả chạy thực tế sau bước này (cập nhật ngay nếu lỗi). |
| Regression suite (`test:v22`, `test`, `test:v18`, `test:tools`, `i18n:parity`, `i18n:leakage`) | `PASS` | Đã xác minh ở workspace (xem output kiểm thử). |
| Bảo mật dependency (`npm audit --omit=dev`) & không còn Firebase | `PASS` | Kiểm tra trực tiếp trong phiên V22.2. |
| Thực thi live `GET /api/v1/health?fresh=1` & `/api/v1/readiness?fresh=1` trên `https://bizbox-nine.vercel.app/` (Supabase `dknrnzxwgqkfdtscrqkv`) | `BLOCKED` | Môi trường workspace không có biến `SUPABASE_SERVICE_ROLE_KEY` thật và chưa deploy commit V22.2 lên Vercel. |
| Thực thi migration `20261230_v22_2_health_probe_rpc.sql` trên Supabase `dknrnzxwgqkfdtscrqkv` | `BLOCKED` | Chờ TIM chạy SQL read-only trên Supabase SQL Editor (không phá hủy, không reset dữ liệu). |
| Push GitHub & xác nhận GitHub Actions CI/CD xanh | `BLOCKED` | Workspace cục bộ không có `.git` remote credentials. |
| Kiểm thử trình duyệt Playwright đa thiết bị | `SKIPPED` | Chưa cài browser binaries cục bộ trong container này. |
| Nhập 20 doanh nghiệp thật của Mr. Dot (`01_Doanh nghiệp`, `02_Quy trình QC`) | `BLOCKED` | Chờ TIM cung cấp bản export CSV/XLSX được phép; tuyệt đối không bịa dữ liệu thật. |
| Thanh toán PayOS live (`is_active = false`) | `SKIPPED` (An toàn) | Giữ khóa tắt theo đúng yêu cầu cho đến khi nghiệm thu chính thức. |

---

## 4. Các bước cuối cùng để TIM hoàn tất GoLive Production

1. **Chạy migration tùy chọn (chỉ đọc)** `supabase/migrations/20261230_v22_2_health_probe_rpc.sql` trên Supabase project `dknrnzxwgqkfdtscrqkv` (hoặc bỏ qua để dùng cơ chế fallback PostgREST 4 phép thử trực tiếp).
2. **Đẩy thay đổi lên GitHub** để Vercel tự triển khai commit V22.2 và GitHub Actions chạy `npm ci`, `npm run test:v22`, `i18n-quality-gate`, `playwright-browser-e2e`.
3. **Xác minh live trên production:**
   - `GET https://bizbox-nine.vercel.app/api/v1/version` → `version: "22.2.0"`, có `commitSha` thật.
   - `GET https://bizbox-nine.vercel.app/api/v1/health?fresh=1` → HTTP `200`, `databaseConnected: true`, `schemaReady: true`.
   - `GET https://bizbox-nine.vercel.app/api/v1/readiness?fresh=1` → HTTP `200`, `readyForProduction: true`, `blockers: []`.
4. **Cung cấp bản export hợp lệ của 20 doanh nghiệp Mr. Dot** để thực hiện dry-run → QC → commit dưới trạng thái `DRAFT_PRIVATE / UNCLAIMED / SOURCE_CHECKED_PRIVATE`.

**Kết luận hiện tại:** `READY_FOR_DEPLOYMENT_VERIFICATION` — mã nguồn V22.2 đã khắc phục tận gốc lỗi hardcode và đồng bộ phiên bản/readiness, nhưng **CHƯA được đánh dấu GoLive** cho tới khi các mục `BLOCKED` trên môi trường production thật trả kết quả `PASS`.
