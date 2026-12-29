# BIZBOX 360 V25.0 — GÓI CẤU HÌNH MỘT LẦN (ONE-TIME SETUP) & TÊN MIỀN `bizboxvietnam.com`

> Tài liệu hợp nhất duy nhất cho TIM. Không tạo dự án mới, không xóa dữ liệu Production/Pilot, không bật dịch vụ trả phí hay thanh toán thật.

---

## 1. Dự án hiện hữu đang sử dụng
- **Repository GitHub:** `taminhnghia/BIZBOX` (nhánh `main`)
- **Production Vercel:** `https://bizbox-nine.vercel.app`
- **Tên miền thương hiệu chính:** `https://bizboxvietnam.com`
- **Supabase Project ID:** `dknrnzxwgqkfdtscrqkv`
- **Customer Zero:** **ROAR Coffee** (thử nghiệm cô lập, không tự ghi đè hồ sơ thật)

---

## 2. Thứ tự chạy SQL Migrations (THỦ CÔNG trên Supabase SQL Editor)

Sao lưu database (Database → Backups / `pg_dump`) **trước khi chạy**. Chỉ chạy các migration chưa có trong project:

1. **Migration #14 (nếu chưa chạy):** `supabase/migrations/20261231_v23_0_commercial_membership.sql`
2. **Migration #15 (mới từ V24.0):** `supabase/migrations/20270101_v24_0_business_ecosystem_activation.sql`
   - Tạo 6 bảng `v24_onboarding_applications`, `v24_verification_documents`, `v24_application_audit_logs`, `v24_rfq_negotiation_events`, `v24_growth_crm_records`, `v24_ecosystem_connection_logs` (bật RLS, least-privilege `service_role`).
3. **Migration #16 (mới từ V25.0):** `supabase/migrations/20270102_v25_0_customer_zero_hardening.sql`
   - Cập nhật bucket `private-verification-docs` (`public = false`, tối đa `10 MB`, cho phép `application/pdf`, `image/jpeg`, `image/png`, `image/webp`).
   - Thêm partial unique index chống trùng MST cho hồ sơ `approved` thật.
   - Thêm ràng buộc `chk_v25_no_self_approval` cấp database.
   - Thêm RPC `public.bizbox_v25_readiness_check()` (chỉ `service_role` được gọi, không trả PII/secret).

Kiểm chứng nhanh sau khi chạy xong (chạy bằng `service_role` trong SQL Editor):
```sql
SELECT public.bizbox_v25_readiness_check();
```
Kỳ vọng: tất cả 6 bảng `true`, tất cả `rls_enabled` = `true`, `private_docs_bucket_private = true`, `self_approval_guard_present = true`.

---

## 3. Biến môi trường cần có trên Vercel (Settings → Environment Variables)

### Nhóm bắt buộc để chạy Production thực tế (không mất phí)
| Biến | Giá trị / Ghi chú | Prefix client? |
|---|---|---|
| `APP_MODE` | `PRODUCTION_MODE` | Không |
| `VITE_APP_MODE` | `PRODUCTION_MODE` | Có |
| `APP_URL` | `https://bizboxvietnam.com` (trước khi cutover DNS giữ `https://bizbox-nine.vercel.app`) | Không |
| `VITE_CANONICAL_BASE_URL` | `https://bizboxvietnam.com` | Có |
| `VITE_PUBLIC_INDEXING_ENABLED` | `false` khi chưa nghiệm thu xong; đổi `true` khi GoLive công khai | Có |
| `FEATURE_ALLOW_DEMO_FALLBACK` | `false` | Không |
| `SUPABASE_URL` | `https://dknrnzxwgqkfdtscrqkv.supabase.co` | Không |
| `SUPABASE_ANON_KEY` | Anon key của project `dknrnzxwgqkfdtscrqkv` | Không |
| `SUPABASE_SERVICE_ROLE_KEY` | Service Role key (CHỈ server, tuyệt đối KHÔNG dùng `VITE_`) | Không |
| `VITE_SUPABASE_URL` | `https://dknrnzxwgqkfdtscrqkv.supabase.co` | Có |
| `VITE_SUPABASE_ANON_KEY` | Anon key của project `dknrnzxwgqkfdtscrqkv` | Có |
| `SESSION_SIGNING_KEY` | Chuỗi ngẫu nhiên >= 32 ký tự | Không |
| `SUPABASE_AUTH_SITE_URL` | `https://bizboxvietnam.com` | Không |

### Nhóm tùy chọn / kết nối mở rộng (chưa bắt buộc cho Customer Zero)
- `TIM_ECOSYSTEM_WEBHOOK_SECRET` (khóa HMAC >= 32 ký tự khi bật đồng bộ webhook TIM Connect)
- `GOOGLE_OAUTH_CLIENT_ID` / `GOOGLE_OAUTH_CLIENT_SECRET` (nếu muốn API `/api/v1/auth/config` hiển thị `configured_via_env`; Supabase Dashboard vẫn quản lý OAuth trực tiếp)
- `RESEND_API_KEY`, `TURNSTILE_SECRET_KEY`, `VITE_TURNSTILE_SITE_KEY` (tùy chọn miễn phí tier)

### 16 Commercial Feature Flags — GIỮ NGUYÊN `false`
```
FEATURE_LIVE_PAYMENTS="false"
FEATURE_REAL_SETTLEMENT="false"
FEATURE_REAL_SUBSCRIPTIONS="false"
FEATURE_LIVE_INVOICING="false"
FEATURE_LIVE_ECOSYSTEM_SYNC="false"
FEATURE_REAL_CUSTOMER_DATA="false"
FEATURE_PUBLIC_COMMERCIAL_LISTINGS="false"
FEATURE_LIVE_BROKER_PAYOUTS="false"
FEATURE_LIVE_DONATIONS="false"
FEATURE_LIVE_FUND_DISBURSEMENTS="false"
FEATURE_LIVE_REWARD_REDEMPTION="false"
FEATURE_LIVE_EVENT_PAYMENTS="false"
FEATURE_PUBLIC_IMPACT_RANKINGS="false"
FEATURE_LIVE_VERIFICATION_FEES="false"
FEATURE_LIVE_RFQ_TRANSACTIONS="false"
FEATURE_LIVE_LOYALTY_SETTLEMENT="false"
```

---

## 4. Cấu hình Tên miền `bizboxvietnam.com`, OAuth Redirect & Search Console

### 4.1. Vercel Domains & DNS
1. Vào **Vercel → Project BIZBOX → Settings → Domains**.
2. Thêm `bizboxvietnam.com` (Primary) và `www.bizboxvietnam.com` (Redirect → `bizboxvietnam.com`).
3. Tại nhà cung cấp DNS của `bizboxvietnam.com`:
   - Bản ghi `A` cho `@` → `76.76.21.21` (hoặc giá trị Vercel hiển thị trực tiếp).
   - Bản ghi `CNAME` cho `www` → `cname.vercel-dns.com`.
4. Chờ HTTPS SSL status = **Valid Configuration**.

### 4.2. Supabase Auth & Google OAuth Redirect URLs
1. Vào **Supabase → Authentication → URL Configuration**:
   - **Site URL:** `https://bizboxvietnam.com`
   - **Redirect URLs** (thêm đầy đủ, giữ song song URL cũ trong giai đoạn chuyển tiếp):
     - `https://bizboxvietnam.com/auth/callback`
     - `https://bizboxvietnam.com/**`
     - `https://bizbox-nine.vercel.app/auth/callback`
     - `http://localhost:3000/auth/callback`
2. Vào **Google Cloud Console → Credentials → OAuth 2.0 Client ID**:
   - **Authorized JavaScript origins:**
     - `https://bizboxvietnam.com`
     - `https://bizbox-nine.vercel.app`
   - **Authorized redirect URIs:**
     - `https://dknrnzxwgqkfdtscrqkv.supabase.co/auth/v1/callback`

### 4.3. Google Search Console & SEO
- File xác minh hiện hữu `public/google95f1c32760f29c98.html` đã được **bảo toàn nguyên vẹn**.
- `public/robots.txt` và `public/sitemap.xml` đã trỏ về `https://bizboxvietnam.com/sitemap.xml` (10 route công khai chính × 5 ngôn ngữ `vi/en/zh/ja/ko`).
- Sau khi cutover DNS:
  1. Vào Google Search Console → Add property `https://bizboxvietnam.com`.
  2. Xác minh bằng file HTML sẵn có hoặc DNS TXT.
  3. Gửi sitemap: `https://bizboxvietnam.com/sitemap.xml`.
  4. Khi sẵn sàng mở tìm kiếm công khai, đổi `VITE_PUBLIC_INDEXING_ENABLED="true"` trên Vercel và redeploy.

---

## 5. Kịch bản nghiệm thu ROAR Coffee (Customer Zero)
1. Đăng nhập tài khoản thử nghiệm riêng (KHÔNG dùng hồ sơ thật để test phá hủy) hoặc đăng nhập tài khoản đại diện ROAR Coffee đã được ủy quyền.
2. Vào `/onboarding`, chọn biểu mẫu phù hợp (ví dụ `OB03` Nhà cung cấp / `OB07` Thương hiệu / bật cờ **Claim** nếu hồ sơ đã tồn tại).
3. Điền MST chuẩn hóa, kiểm tra cảnh báo trùng MST, đính kèm metadata chứng từ (PDF/PNG/JPG/WEBP ≤ 10 MB) → lưu nháp → gửi hồ sơ (`submitted`).
4. Đăng nhập tài khoản **TIM (`platform_admin`)**, hoàn thành **MFA TOTP AAL2** tại `/account`.
5. Mở `/admin` → tab **Xét duyệt Onboarding**:
   - Chuyển `submitted → under_review`.
   - Kiểm tra chứng từ & nhập ghi chú xét duyệt (>= 5 ký tự) → duyệt `approved` (hoặc `info_required` nếu thiếu giấy tờ).
6. Kiểm tra showroom `/business-360`, tạo RFQ mẫu, kiểm thử tính landed-cost tại `/business-hub`, và kiểm tra Contact Sphere / Power Team tại `/contact-spheres`.
7. Xác nhận `/api/v1/ecosystem/connect` vẫn hiển thị trung thực `not_configured` cho các ứng dụng ngoài chưa cấu hình secret, và **0/16** commercial flags được bật.
