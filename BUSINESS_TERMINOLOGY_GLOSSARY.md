# BIZBOX 360 V13.1 — Business Terminology Glossary

Canonical 5-language B2B terminology enforced across core UI, dictionaries, navigation, drawers, and route metadata.

| Internal / Concept | `vi` (Tiếng Việt) | `en` (English) | `zh` (简体中文) | `ja` (日本語) | `ko` (한국어) |
| --- | --- | --- | --- | --- | --- |
| `demo_mode` | Chế độ trải nghiệm | Demo Mode | 演示模式 | デモモード | 체험 모드 |
| `dashboard` | Tổng quan | Dashboard | 总览 | ダッシュボード | 대시보드 |
| `marketplace` | Sàn thương mại | Marketplace | 交易市场 | マーケットプレイス | 마켓플레이스 |
| `rfq` | Yêu cầu báo giá | Request for Quotation | 询价单 | 見積依頼 | 견적 요청 |
| `submitRfq` | Gửi yêu cầu báo giá | Submit Quotation Request | 提交询价单 | 見積依頼を送信 | 견적 요청 제출 |
| `mall` | Gian hàng chính hãng | Official Mall | 官方商城 | 公式モール | 공식 몰 |
| `factory` | Trực tiếp nhà máy | Factory Direct | 工厂直供 | 工場直販 | 공장 직거래 |
| `buyer_workspace` | Không gian thu mua | Buyer Studio | 采购工作台 | 購買スタジオ | 구매 스튜디오 |
| `seller_workspace` | Không gian nhà cung cấp | Seller Studio | 卖家工作台 | 販売スタジオ | 판매 스튜디오 |
| `brand_center` | Trung tâm thương hiệu | Brand Center | 品牌中心 | ブランドセンター | 브랜드 센터 |
| `project_room` | Không gian dự án | Project Room | 项目协作室 | プロジェクトルーム | 프로젝트 룸 |
| `admin_tower` | Trung tâm quản trị | Admin Control Tower | 管理控制台 | 管理タワー | 관리 콘솔 |
| `super_id` | Định danh doanh nghiệp hợp nhất | Unified Business ID | 企业统一身份 | 統合ビジネスID | 통합 비즈니스 ID |
| `maker_checker` | Phê duyệt hai cấp | Dual Approval | 双人复核 | 二重承認 | 이중 승인 |
| `landed_cost` | Tổng chi phí nhận hàng | Total Landed Cost | 到岸总成本 | 着地総コスト | 총 도착 원가 |
| `pending_verification` | Chờ xác minh | Pending Verification | 待核实 | 確認待ち | 검증 대기 |
| `delivered` | Đã giao hàng | Delivered | 已送达 | 配達済み | 배송 완료 |

## Pure-Language Rules
1. Never render bilingual UI strings such as `Tổng quan / Dashboard` or `Yêu cầu báo giá (RFQ)`.
2. Never expose raw `SCREAMING_SNAKE_CASE` or `snake_case` enum tokens (`DEMO_MODE`, `pending_approval`) in user-facing labels.
3. Preserve official brand names, legal entity names, product model codes, URLs, international technical standards (`ISO`, `VAT`, `OEM/ODM`, `MOQ`, `CSV`, `UTF-8`), and user-entered input verbatim.
