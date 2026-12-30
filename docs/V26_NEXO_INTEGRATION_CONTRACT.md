# BIZBOX 360 V26.0 — Hợp đồng tích hợp Hệ sinh thái NEXO

Tài liệu này mở rộng lớp `src/lib/integrationGateway.ts` hiện hữu (giữ nguyên độ dài `ECOSYSTEM_CONNECTORS.length === 9`) để chuẩn hóa kết nối từng doanh nghiệp (`org_id`) với hệ sinh thái NEXO.

## 1. Danh sách 8 nền tảng NEXO V26
| Connector ID | Tên | Trạng thái mặc định | `liveSyncEnabled` |
| --- | --- | --- | --- |
| `nexo-one` | NEXO One Partner Network | `not_configured` | `false` |
| `nexo-erp` | NEXO ERP | `not_configured` | `false` |
| `vinaoffice` | VinaOffice | `not_configured` | `false` |
| `socivi` | SOCIVI | `not_configured` | `false` |
| `vietsource` | VietSource | `not_configured` | `false` |
| `viecai` | ViecAI | `disabled` | `false` |
| `ntrip` | NTrip & NTrip Pro | `disabled` | `false` |
| `nestra` | NESTRA & NESTRA Pro | `not_configured` | `false` |

## 2. Nguyên tắc bảo mật & trung thực
- **Không giả lập trạng thái `connected`:** Chừng nào chưa cấu hình secret + xác minh bắt tay live, API luôn trả về `not_configured` hoặc `disabled`.
- **Không chia sẻ token / session chéo domain** (`crossDomainTokenSharing: false`).
- **Xác thực Webhook:** chuẩn chữ ký HMAC-SHA256 qua header `X-Bizbox-Signature-256`.
- **Chống xử lý trùng:** bắt buộc `X-Idempotency-Key`.
- **Cô lập theo doanh nghiệp:** mỗi kết nối gắn cặp duy nhất `(org_id, connector_id)` và lưu `external_id` + `consent_scopes`.
- **Chính sách thử lại:** `maxRetries` (2–3), `backoffMs` (1000–2000ms), đánh dấu `deadLetterQueue: true`.
- **Cờ khóa thương mại:** `LIVE_NEXO_WEBSITE_SYNC = false`, `LIVE_ECOSYSTEM_SYNC = false`.

## 3. Endpoints
- `GET /api/v1/nexo/connections?orgId=<uuid>` — Danh sách hợp đồng & trạng thái kết nối của doanh nghiệp.
- `POST /api/v1/nexo/connections` — Cập nhật `externalId` & `consentGranted` / `consentScopes` (không trả secret, không bật live sync).
