# BIZBOX 360 V25.0 — PRODUCTION READINESS & HARDENING REPORT

> Ngày phát hành mã nguồn: **2026-12-29** · Baseline: **V24.0.0** · Target version: **25.0.0** (`16` migrations)

## 1. Phân loại trạng thái sẵn sàng
| Hạng mục | Trạng thái | Ghi chú |
|---|---|---|
| **Code Ready** | **CÓ** | Đã vá toàn bộ lỗ hổng logic/phân quyền phát hiện trong đợt rà soát V25, đạt typecheck, production build, V18–V25 regression tests, i18n parity & leakage. |
| **Deployment Ready** | **Chờ thao tác ngoài sandbox** | Cần đồng bộ GitHub `main`, Vercel deploy, chạy tay Migration #14–#16 trên Supabase và thêm biến môi trường tên miền `bizboxvietnam.com`. |
| **Commercial Ready** | **KHÔNG (chủ động khóa)** | Toàn bộ **16/16** commercial feature flags đang ở trạng thái `false`. Không kích hoạt thanh toán thật, hoa hồng, payout hay dịch vụ trả phí. |

## 2. Phân biệt rõ Kiểm thử Mô phỏng vs Backend Thật
- **ĐÃ THỰC HIỆN (Simulated / Unit / Contract / Mock-Fetch inside sandbox):**
  - Toàn bộ regression suites V18, V22, V22.3, V22.4, V23, V24, V25, 60 Tools, core unit tests, `i18n:parity`, `i18n:leakage`, `tsc --noEmit`, `vite build`, kiểm tra 165 route & 87 lazy imports.
  - Kiểm thử API handler với mock `fetch` cho: chặn giả mạo `currentStatus`/`ownerUserId` trên `PATCH /api/v1/onboarding`, chống trùng MST xuyên tài khoản (che email người khác), kiểm tra quyền sở hữu & ghi DB `v24_verification_documents`, xác thực async JWT trên `/api/v1/orders`, chặn duyệt claim không có MFA AAL2 và chặn tự duyệt claim trên `/api/v1/directory/claims`.
- **CHƯA THỰC HIỆN (Live Backend / Browser E2E — bị giới hạn môi trường sandbox):**
  - Không có `.git` remote trong container → chưa push lên `taminhnghia/BIZBOX`.
  - Không có Playwright Chromium binary → chưa chạy browser E2E render trực tiếp.
  - Không kết nối ghi vào Supabase Production `dknrnzxwgqkfdtscrqkv` → chưa chạy Migration #14–#16 và chưa xác nhận dữ liệu live ROAR Coffee.
  - Chưa xác minh DNS/SSL/Google OAuth redirect trên tên miền thật `https://bizboxvietnam.com`.

## 3. Các lỗi thực tế đã phát hiện và khắc phục trong V25.0
1. **`PATCH /api/v1/onboarding` (Quan trọng):** Trước đây tin tưởng `body.currentStatus` và `body.ownerUserId` từ client trong Production → nay **bắt buộc đọc bản ghi gốc từ Supabase** theo UUID đã kiểm tra định dạng trước khi kiểm tra state machine và chống tự duyệt.
2. **`POST /api/v1/onboarding` (Cao):** Trước đây chỉ kiểm tra trùng trong phạm vi cùng `ownerUserId` → nay kiểm tra trùng MST/slug trên toàn bộ hồ sơ `is_demo = false` và ẩn email của người nộp khác để bảo vệ dữ liệu cá nhân.
3. **`POST /api/v1/onboarding/documents` (Cao):** Trước đây chưa kiểm tra quyền sở hữu hồ sơ và chưa ghi metadata vào `v24_verification_documents` trong non-DEMO mode → nay kiểm tra UUID, xác minh chủ sở hữu hoặc `platform_admin` AAL2, rồi ghi bản ghi thật vào Supabase.
4. **`UniversalOnboardingView.tsx` (Cao):** Đã bổ sung header `Authorization: Bearer <token>` trên cả `GET` và `POST` `/api/v1/onboarding`, hiển thị lỗi trung thực thay vì im lặng trả mảng rỗng.
5. **`POST /api/v1/orders` (Cao):** Chuyển từ `resolveRequestSession` (sync) sang `await resolveRequestSessionAsync(req)` để xác thực đúng Supabase JWT trong Production; đồng thời báo đúng `demoOnly` và `paymentStatus` theo chế độ vận hành.
6. **`/api/v1/directory/claims` (Cao):** Bắt buộc **MFA AAL2** cho `platform_admin` khi liệt kê toàn bộ claim và khi ra quyết định (`action === 'decision'`), đồng thời chặn tự duyệt claim của chính mình.
7. **`api/_shared/supabaseAdapter.ts` (Trung bình):** Bổ sung `'image/webp'` vào bucket `private-verification-docs` để đồng bộ với engine V24 và Migration #15/#16.
8. **`/api/v1/ecosystem/webhook`, `interest`, `membership` (Trung bình):** Bổ sung rate limiting, ưu tiên raw body cho HMAC verification, và báo rõ `simulatedOnly: true` / `source: 'memory_simulation_pending_sync_table'` ở endpoint membership.
9. **`AuthPortalView.tsx` (Trung bình):** Bảo toàn `returnTo` an toàn qua Google OAuth callback và thông báo rõ nếu Supabase trả `?code=` (PKCE) thay vì implicit hash token.
10. **`AdminCenter30View.tsx` (Vận hành Customer Zero):** Tích hợp tab **Xét duyệt Onboarding** trực tiếp trong Super Admin Command Center (yêu cầu MFA AAL2 ở Production, ghi chú bắt buộc khi duyệt/từ chối/yêu cầu bổ sung).
11. **SEO & Tên miền `bizboxvietnam.com`:** Cập nhật `public/robots.txt`, `public/sitemap.xml` (10 route công khai × 5 ngôn ngữ), `index.html` (`og:url`, JSON-LD `url`), `src/lib/router.ts` (`VITE_CANONICAL_BASE_URL` + mở rộng `PRIVATE_NOINDEX_ROUTES`), `.env.example` (đầy đủ 16 flags `false`).

## 4. Migration #16 (Additive — Chưa tự chạy)
- File: `supabase/migrations/20270102_v25_0_customer_zero_hardening.sql`
- Nội dung: cấu hình bucket riêng tư `private-verification-docs` (`image/webp`), unique partial index chống trùng MST cho hồ sơ `approved`, ràng buộc `chk_v25_no_self_approval` cấp DB, index tối ưu hàng đợi xét duyệt và RPC `public.bizbox_v25_readiness_check()` (`service_role` only).
