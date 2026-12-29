/**
 * BIZBOX 360 V23.0 — TIM Ecosystem Membership Registry & Integration Contract
 *
 * Implements the 4-layer architecture strictly WITHOUT cross-database sharing,
 * without god-mode privileges, and without claiming unverified live connections:
 *   Layer 1: Identity Layer (Supabase Auth / shared ecosystemOrgId mapping)
 *   Layer 2: Membership Layer (Canonical plan, lifecycle, dedup, version ordering)
 *   Layer 3: Integration Registry Layer (Honest readiness statuses & capabilities)
 *   Layer 4: Application Layer (Independent per-app tenant isolation & quotas)
 *
 * Pure TypeScript — safe for both browser and Node/Serverless imports.
 */

import type { CommercialLocale, CommercialPlanCode, LocalizedText } from './commercialMembership.js';

export type EcosystemReadinessStatus =
  | 'LIVE_VERIFIED'
  | 'READY_FOR_ACCEPTANCE'
  | 'DEMO_ONLY'
  | 'MOCK_ADAPTER'
  | 'PENDING_CREDENTIALS'
  | 'UNDER_DEVELOPMENT'
  | 'BLOCKED'
  | 'DISABLED';

export type EcosystemAppGroup = 'priority' | 'expansion';

export type MembershipLifecycleState =
  | 'free'
  | 'pending_activation'
  | 'active'
  | 'pending_upgrade'
  | 'pending_downgrade'
  | 'grace_period'
  | 'past_due'
  | 'expired'
  | 'cancelled'
  | 'revoked';

export type EcosystemSyncEventType =
  | 'organization.verified'
  | 'membership.created'
  | 'membership.activated'
  | 'membership.upgraded'
  | 'membership.downgraded'
  | 'membership.grace_period_started'
  | 'membership.expired'
  | 'membership.cancelled'
  | 'membership.revoked'
  | 'entitlement.updated'
  | 'app.integration.status_changed';

export interface EcosystemAppDefinition {
  appId: string;
  code: string;
  name: string;
  group: EcosystemAppGroup;
  readinessStatus: EcosystemReadinessStatus;
  includedInStarterWhenConnected: boolean;
  liveConnected: boolean;
  liveVerified: boolean;
  ssoVerified: boolean;
  billingSyncVerified: boolean;
  contractVersion: string;
  apiBasePlaceholder: string;
  isSupplyExampleOnly?: boolean;
  category: LocalizedText;
  summary: LocalizedText;
  capabilityKeys: string[];
  honestDisclosure: LocalizedText;
}

export const ECOSYSTEM_STATUS_LABELS: Record<EcosystemReadinessStatus, LocalizedText> = {
  LIVE_VERIFIED: {
    vi: 'Đang hoạt động (đã xác minh)',
    en: 'Live verified',
    zh: '已上线（已核验）',
    ja: '稼働中（検証済み）',
    ko: '운영 중 (검증됨)',
  },
  READY_FOR_ACCEPTANCE: {
    vi: 'Sẵn sàng nghiệm thu',
    en: 'Ready for acceptance',
    zh: '待验收确认',
    ja: '検収準備完了',
    ko: '검수 준비 완료',
  },
  DEMO_ONLY: {
    vi: 'Chỉ trình diễn mẫu',
    en: 'Demo only',
    zh: '仅限演示',
    ja: 'デモのみ',
    ko: '데모 전용',
  },
  MOCK_ADAPTER: {
    vi: 'Bộ điều hợp mô phỏng',
    en: 'Mock adapter',
    zh: '模拟适配器',
    ja: 'モックアダプター',
    ko: '모의 어댑터',
  },
  PENDING_CREDENTIALS: {
    vi: 'Chờ cấu hình khóa kết nối',
    en: 'Pending credentials',
    zh: '等待配置凭证',
    ja: '認証情報待ち',
    ko: '자격증명 대기',
  },
  UNDER_DEVELOPMENT: {
    vi: 'Đang phát triển — Đăng ký quan tâm',
    en: 'In development — Register interest',
    zh: '开发中 — 可登记意向',
    ja: '開発中 — 事前相談可',
    ko: '개발 중 — 관심 등록',
  },
  BLOCKED: {
    vi: 'Đang tạm chặn phụ thuộc',
    en: 'Blocked by dependency',
    zh: '依赖项阻塞中',
    ja: '依存待ちブロック',
    ko: '종속성 차단됨',
  },
  DISABLED: {
    vi: 'Đã tạm tắt',
    en: 'Disabled',
    zh: '已停用',
    ja: '無効',
    ko: '비활성화됨',
  },
};

export const TIM_ECOSYSTEM_APPS: readonly EcosystemAppDefinition[] = [
  // --- PRIORITY APPS (6) ---
  {
    appId: 'bizbox',
    code: 'BIZBOX',
    name: 'BIZBOX 360',
    group: 'priority',
    readinessStatus: 'READY_FOR_ACCEPTANCE',
    includedInStarterWhenConnected: true,
    liveConnected: true,
    liveVerified: false,
    ssoVerified: false,
    billingSyncVerified: false,
    contractVersion: 'v23.0-contract',
    apiBasePlaceholder: '/api/v1/ecosystem',
    category: {
      vi: 'Danh bạ & Sàn B2B',
      en: 'B2B Directory & Marketplace',
      zh: 'B2B 名录与交易市场',
      ja: 'B2B ディレクトリ＆市場',
      ko: 'B2B 디렉터리·거래소',
    },
    summary: {
      vi: 'Trung tâm danh bạ doanh nghiệp, gian hàng B2B, RFQ, dịch vụ văn phòng và công cụ vận hành.',
      en: 'Core B2B directory, storefronts, RFQs, office services, and business tools hub.',
      zh: '企业名录、B2B 展示馆、询价采购、办公服务与工具核心枢纽。',
      ja: '企業ディレクトリ、B2Bストア、RFQ、オフィスサービス・業務ツールの中核。',
      ko: '기업 디렉터리, B2B 쇼룸, 견적 요청, 오피스 서비스 및 도구 허브.',
    },
    capabilityKeys: ['directory_profile', 'storefront', 'rfq', 'contact_sphere', 'tools'],
    honestDisclosure: {
      vi: 'Ứng dụng chủ quản hiện tại; thanh toán thương mại và đồng bộ liên ứng dụng chưa bật.',
      en: 'Current host application; live billing and cross-app sync are not enabled yet.',
      zh: '当前主应用；实时计费与跨应用同步暂未启用。',
      ja: '現在のホストアプリ。実課金とアプリ間同期は未有効です。',
      ko: '현재 호스트 앱이며 실결제 및 앱 간 동기화는 미활성 상태입니다.',
    },
  },
  {
    appId: 'vinaoffice',
    code: 'VINAOFFICE',
    name: 'VinaOffice',
    group: 'priority',
    readinessStatus: 'UNDER_DEVELOPMENT',
    includedInStarterWhenConnected: true,
    liveConnected: false,
    liveVerified: false,
    ssoVerified: false,
    billingSyncVerified: false,
    contractVersion: 'v1.0-draft',
    apiBasePlaceholder: 'PENDING_EXTERNAL_ENDPOINT',
    category: {
      vi: 'Không gian & Văn phòng',
      en: 'Workspace & Office',
      zh: '办公与空间管理',
      ja: 'オフィス＆ワークスペース',
      ko: '오피스·워크스페이스',
    },
    summary: {
      vi: 'Giải pháp văn phòng số và phối hợp vận hành nơi làm việc cho doanh nghiệp Việt Nam.',
      en: 'Digital office and workplace coordination suite for Vietnamese enterprises.',
      zh: '面向越南企业的数字化办公与工作空间协作方案。',
      ja: 'ベトナム企業向けデジタルオフィス・ワークプレイス連携。',
      ko: '베트남 기업용 디지털 오피스 및 업무 공간 협업.',
    },
    capabilityKeys: ['shared_docs_basic', 'workspace_directory_link'],
    honestDisclosure: {
      vi: 'Chưa kết nối API thật; chỉ hiển thị trong lộ trình hệ sinh thái TIM.',
      en: 'Not connected via live API yet; listed as part of the TIM Ecosystem roadmap.',
      zh: '尚未接入真实 API；当前仅展示于 TIM 生态路线图。',
      ja: '実API未接続。TIM エコシステム計画として表示しています。',
      ko: '실제 API 미연결 상태이며 TIM 생태계 로드맵 항목으로 표시됩니다.',
    },
  },
  {
    appId: 'viecai',
    code: 'VIECAI',
    name: 'ViecAI',
    group: 'priority',
    readinessStatus: 'UNDER_DEVELOPMENT',
    includedInStarterWhenConnected: true,
    liveConnected: false,
    liveVerified: false,
    ssoVerified: false,
    billingSyncVerified: false,
    contractVersion: 'v1.0-draft',
    apiBasePlaceholder: 'PENDING_EXTERNAL_ENDPOINT',
    category: {
      vi: 'Tuyển dụng & Nhân sự',
      en: 'Hiring & Workforce',
      zh: '招聘与人力资源',
      ja: '採用＆人材管理',
      ko: '채용·인사',
    },
    summary: {
      vi: 'Nền tảng kết nối nhu cầu tuyển dụng và hỗ trợ nghiệp vụ nhân sự doanh nghiệp.',
      en: 'Hiring connection and workforce operations support platform.',
      zh: '企业招聘对接与人事运营辅助平台。',
      ja: '企業向け採用マッチングおよび人事業務支援基盤。',
      ko: '기업 채용 매칭 및 인사 운영 지원 플랫폼.',
    },
    capabilityKeys: ['job_listing_basic', 'company_profile_sync'],
    honestDisclosure: {
      vi: 'Đang phát triển — chưa mở khóa quyền lợi tự động từ gói Starter.',
      en: 'In development — not yet unlocked automatically by Starter.',
      zh: '开发中 — 暂未随 Starter 自动解锁。',
      ja: '開発中 — Starter から自動解放されません。',
      ko: '개발 중 — 스타터에서 아직 자동 해제되지 않습니다.',
    },
  },
  {
    appId: 'hochanh',
    code: 'HOCHANH',
    name: 'Học Hành',
    group: 'priority',
    readinessStatus: 'UNDER_DEVELOPMENT',
    includedInStarterWhenConnected: true,
    liveConnected: false,
    liveVerified: false,
    ssoVerified: false,
    billingSyncVerified: false,
    contractVersion: 'v1.0-draft',
    apiBasePlaceholder: 'PENDING_EXTERNAL_ENDPOINT',
    category: {
      vi: 'Đào tạo nội bộ',
      en: 'Learning & Training',
      zh: '企业培训学习',
      ja: '社内研修・学習',
      ko: '기업 교육·학습',
    },
    summary: {
      vi: 'Không gian học tập, chia sẻ quy trình và nâng cao năng lực đội ngũ SME.',
      en: 'Learning hub and SOP onboarding space for SME teams.',
      zh: '面向中小企业团队的培训课程与流程沉淀空间。',
      ja: '中小企業チーム向けの学習・業務手順共有スペース。',
      ko: '중소기업 팀을 위한 교육 및 업무 프로세스 학습 공간.',
    },
    capabilityKeys: ['basic_courses_access', 'org_seat_mapping'],
    honestDisclosure: {
      vi: 'Đang phát triển — đăng ký quan tâm để nhận lịch nghiệm thu.',
      en: 'In development — register interest for acceptance timeline updates.',
      zh: '开发中 — 可登记意向以获取验收排期通知。',
      ja: '開発中 — 検収スケジュールのご案内を受け取れます。',
      ko: '개발 중 — 관심 등록 시 검수 일정을 안내드립니다.',
    },
  },
  {
    appId: 'vista24',
    code: 'VISTA24',
    name: 'VISTA24',
    group: 'priority',
    readinessStatus: 'UNDER_DEVELOPMENT',
    includedInStarterWhenConnected: true,
    liveConnected: false,
    liveVerified: false,
    ssoVerified: false,
    billingSyncVerified: false,
    contractVersion: 'v1.0-draft',
    apiBasePlaceholder: 'PENDING_EXTERNAL_ENDPOINT',
    category: {
      vi: 'Thông tin & Vận hành 24/7',
      en: 'Media & 24/7 Updates',
      zh: '资讯与全天候服务',
      ja: '情報配信・運用',
      ko: '정보·운영 24/7',
    },
    summary: {
      vi: 'Kênh cập nhật thông tin thị trường và bản tin hỗ trợ ra quyết định doanh nghiệp.',
      en: 'Market briefings and operational update channel for business owners.',
      zh: '面向企业经营者的市场简报与动态更新频道。',
      ja: '経営者向けの市況ブリーフィング・最新情報チャネル。',
      ko: '기업 경영진을 위한 시장 브리핑 및 소식 채널.',
    },
    capabilityKeys: ['market_briefings_basic'],
    honestDisclosure: {
      vi: 'Đang phát triển — chưa có xác thực SSO hoặc webhook thật.',
      en: 'In development — no live SSO or webhooks configured yet.',
      zh: '开发中 — 暂未配置真实 SSO 或 webhook。',
      ja: '開発中 — 実SSOおよびWebhookは未設定です。',
      ko: '개발 중 — 실제 SSO 또는 웹훅이 아직 설정되지 않았습니다.',
    },
  },
  {
    appId: 'imix',
    code: 'IMIX',
    name: 'iMix',
    group: 'priority',
    readinessStatus: 'UNDER_DEVELOPMENT',
    includedInStarterWhenConnected: true,
    liveConnected: false,
    liveVerified: false,
    ssoVerified: false,
    billingSyncVerified: false,
    contractVersion: 'v1.0-draft',
    apiBasePlaceholder: 'PENDING_EXTERNAL_ENDPOINT',
    category: {
      vi: 'Truyền thông & Nội dung',
      en: 'Media & Content',
      zh: '媒体与内容协作',
      ja: 'メディア＆制作',
      ko: '미디어·콘텐츠',
    },
    summary: {
      vi: 'Tiện ích sáng tạo nội dung và ấn phẩm thương hiệu doanh nghiệp trong hệ sinh thái.',
      en: 'Content and brand asset collaboration utility in the ecosystem.',
      zh: '生态内企业内容创作与品牌素材协作工具。',
      ja: 'エコシステム内の企業コンテンツ・ブランド素材連携ツール。',
      ko: '생태계 내 기업 콘텐츠 및 브랜드 에셋 협업 도구.',
    },
    capabilityKeys: ['brand_kit_basic'],
    honestDisclosure: {
      vi: 'Đang phát triển — chỉ bật khi hoàn tất tích hợp và chấp thuận bảo mật.',
      en: 'In development — enabled only after integration and security sign-off.',
      zh: '开发中 — 仅在完成集成与安全审核后启用。',
      ja: '開発中 — 連携およびセキュリティ承認後に有効化されます。',
      ko: '개발 중 — 연동 및 보안 승인 후 활성화됩니다.',
    },
  },
  // --- EXPANSION APPS (8) ---
  {
    appId: 'nexo_erp',
    code: 'NEXO_ERP',
    name: 'NEXO ERP',
    group: 'expansion',
    readinessStatus: 'PENDING_CREDENTIALS',
    includedInStarterWhenConnected: false,
    liveConnected: false,
    liveVerified: false,
    ssoVerified: false,
    billingSyncVerified: false,
    contractVersion: 'v1.0-draft',
    apiBasePlaceholder: 'PENDING_EXTERNAL_ENDPOINT',
    category: { vi: 'Hoạch định ERP', en: 'ERP Operations', zh: 'ERP 管理', ja: 'ERP 運用', ko: 'ERP 운영' },
    summary: {
      vi: 'Phân hệ ERP doanh nghiệp mở rộng, không tự động chia sẻ cơ sở dữ liệu trực tiếp.',
      en: 'Enterprise ERP extension — never shares raw database tables directly.',
      zh: '企业 ERP 扩展模块，严禁跨库直接共享原始数据。',
      ja: '法人向けERP拡張。生データベースの直接共有は行いません。',
      ko: '기업 ERP 확장 모듈이며 원본 데이터베이스 직접 공유를 금지합니다.',
    },
    capabilityKeys: ['erp_invoice_ref', 'erp_order_sync'],
    honestDisclosure: {
      vi: 'Chờ cấu hình khóa kết nối và hợp đồng API chính thức.',
      en: 'Pending server credentials and signed API contract.',
      zh: '等待服务端凭证与正式 API 契约。',
      ja: 'サーバー認証情報とAPI契約確定待ち。',
      ko: '서버 자격증명 및 정식 API 계약 대기 중입니다.',
    },
  },
  {
    appId: 'socivi',
    code: 'SOCIVI',
    name: 'SOCIVI',
    group: 'expansion',
    readinessStatus: 'MOCK_ADAPTER',
    includedInStarterWhenConnected: false,
    liveConnected: false,
    liveVerified: false,
    ssoVerified: false,
    billingSyncVerified: false,
    contractVersion: 'v1.0-draft',
    apiBasePlaceholder: 'PENDING_EXTERNAL_ENDPOINT',
    category: { vi: 'Cộng đồng & Xã hội', en: 'Social & Community', zh: '社交与社区', ja: 'コミュニティ', ko: '커뮤니티' },
    summary: {
      vi: 'Kênh kết nối cộng đồng doanh nhân mở rộng (bộ điều hợp mô phỏng).',
      en: 'Extended business community channel (mock adapter only).',
      zh: '扩展企业家社区频道（当前为模拟适配器）。',
      ja: '拡張ビジネスコミュニティ連携（モックのみ）。',
      ko: '확장 기업가 커뮤니티 채널 (모의 어댑터).',
    },
    capabilityKeys: ['community_event_link'],
    honestDisclosure: {
      vi: 'Bộ điều hợp mô phỏng; chưa kết nối tài khoản thật.',
      en: 'Mock adapter only; no live account connection.',
      zh: '仅模拟适配器，未连接真实账户。',
      ja: 'モックアダプターのみ。実アカウント未接続。',
      ko: '모의 어댑터이며 실제 계정은 연결되지 않았습니다.',
    },
  },
  {
    appId: 'nexo_one',
    code: 'NEXO_ONE',
    name: 'NEXO One',
    group: 'expansion',
    readinessStatus: 'PENDING_CREDENTIALS',
    includedInStarterWhenConnected: false,
    liveConnected: false,
    liveVerified: false,
    ssoVerified: false,
    billingSyncVerified: false,
    contractVersion: 'v1.0-draft',
    apiBasePlaceholder: 'PENDING_EXTERNAL_ENDPOINT',
    category: { vi: 'Tài khoản thống nhất', en: 'Unified Suite', zh: '统一套件', ja: '統合スイート', ko: '통합 스위트' },
    summary: {
      vi: 'Lớp điều phối tài khoản thống nhất tương lai giữa các ứng dụng đối tác.',
      en: 'Future unified account orchestration layer across partner apps.',
      zh: '面向未来跨伙伴应用的统一账户编排层。',
      ja: 'パートナーアプリ間の将来的な統合アカウント層。',
      ko: '향후 파트너 앱 간 통합 계정 오케스트레이션 계층.',
    },
    capabilityKeys: ['org_identity_link'],
    honestDisclosure: {
      vi: 'Chờ cấu hình và nghiệm thu bảo mật SSO.',
      en: 'Pending SSO configuration and security review.',
      zh: '等待 SSO 配置与安全审查。',
      ja: 'SSO設定とセキュリティ審査待ち。',
      ko: 'SSO 설정 및 보안 검토 대기 중입니다.',
    },
  },
  {
    appId: 'vietsource',
    code: 'VIETSOURCE',
    name: 'VietSource',
    group: 'expansion',
    readinessStatus: 'MOCK_ADAPTER',
    includedInStarterWhenConnected: false,
    liveConnected: false,
    liveVerified: false,
    ssoVerified: false,
    billingSyncVerified: false,
    contractVersion: 'v1.0-draft',
    apiBasePlaceholder: 'PENDING_EXTERNAL_ENDPOINT',
    category: { vi: 'Nguồn hàng & Xuất khẩu', en: 'Sourcing & Export', zh: '寻源与出口', ja: '調達・輸出', ko: '소싱·수출' },
    summary: {
      vi: 'Cổng kết nối nguồn cung sản xuất và nhà cung cấp Việt Nam.',
      en: 'Manufacturing sourcing connector for Vietnamese suppliers.',
      zh: '越南制造业寻源连接器。',
      ja: 'ベトナム製造業サプライヤー調達コネクタ。',
      ko: '베트남 제조 공급사 소싱 커넥터.',
    },
    capabilityKeys: ['sourcing_catalog_link'],
    honestDisclosure: {
      vi: 'Bộ điều hợp mô phỏng; dữ liệu chưa đồng bộ trực tiếp.',
      en: 'Mock adapter; catalog data is not live-synced.',
      zh: '模拟适配器；目录数据尚未实时同步。',
      ja: 'モックアダプター。カタログはリアルタイム未同期。',
      ko: '모의 어댑터이며 카탈로그 실시간 동기화 전입니다.',
    },
  },
  {
    appId: 'nestra',
    code: 'NESTRA',
    name: 'NESTRA',
    group: 'expansion',
    readinessStatus: 'MOCK_ADAPTER',
    includedInStarterWhenConnected: false,
    liveConnected: false,
    liveVerified: false,
    ssoVerified: false,
    billingSyncVerified: false,
    contractVersion: 'v1.0-draft',
    apiBasePlaceholder: 'PENDING_EXTERNAL_ENDPOINT',
    category: { vi: 'Bất động sản & Tòa nhà', en: 'Property & Space', zh: '不动产与楼宇', ja: '不動産・施設', ko: '부동산·빌딩' },
    summary: {
      vi: 'Đầu nối bất động sản thương mại và không gian tòa nhà (đang mô phỏng).',
      en: 'Commercial property and building space connector (simulated).',
      zh: '商业物业与楼宇空间连接器（模拟中）。',
      ja: '商業不動産・ビルスペース連携（シミュレーション）。',
      ko: '상업용 부동산 및 빌딩 공간 커넥터 (모의).',
    },
    capabilityKeys: ['space_listing_link'],
    honestDisclosure: {
      vi: 'Chưa kết nối đặt chỗ thật hoặc thu tiền cọc.',
      en: 'No live booking or deposit collection enabled.',
      zh: '未启用真实预订或押金收取。',
      ja: '実予約・保証金決済は無効です。',
      ko: '실제 예약 및 보증금 수납은 미활성입니다.',
    },
  },
  {
    appId: 'ntrip',
    code: 'NTRIP',
    name: 'NTrip',
    group: 'expansion',
    readinessStatus: 'MOCK_ADAPTER',
    includedInStarterWhenConnected: false,
    liveConnected: false,
    liveVerified: false,
    ssoVerified: false,
    billingSyncVerified: false,
    contractVersion: 'v1.0-draft',
    apiBasePlaceholder: 'PENDING_EXTERNAL_ENDPOINT',
    category: { vi: 'Công tác & Di chuyển', en: 'Business Travel', zh: '商旅与出行', ja: '出張・移動', ko: '출장·이동' },
    summary: {
      vi: 'Đầu nối công tác và lưu trú doanh nghiệp mở rộng.',
      en: 'Extended business travel and corporate stay connector.',
      zh: '企业商旅与差旅住宿扩展连接器。',
      ja: '法人出張・宿泊連携コネクタ。',
      ko: '기업 출장 및 숙박 확장 커넥터.',
    },
    capabilityKeys: ['travel_request_link'],
    honestDisclosure: {
      vi: 'Bộ điều hợp mô phỏng; chưa kết nối đặt vé thật.',
      en: 'Mock adapter; live ticketing is not connected.',
      zh: '模拟适配器；未接入真实订票系统。',
      ja: 'モックアダプター。実手配システムは未接続。',
      ko: '모의 어댑터이며 실제 예약 시스템은 미연결입니다.',
    },
  },
  {
    appId: 'tth_v1',
    code: 'TTH_V1',
    name: 'TTH-V1 Orchestrator',
    group: 'expansion',
    readinessStatus: 'PENDING_CREDENTIALS',
    includedInStarterWhenConnected: false,
    liveConnected: false,
    liveVerified: false,
    ssoVerified: false,
    billingSyncVerified: false,
    contractVersion: 'v1.0-contract',
    apiBasePlaceholder: 'PENDING_EXTERNAL_ENDPOINT',
    category: { vi: 'Điều phối hệ sinh thái', en: 'Ecosystem Orchestrator', zh: '生态编排核心', ja: 'エコシステム統括', ko: '생태계 오케스트레이터' },
    summary: {
      vi: 'Nền tảng điều phối Membership và định danh tổ chức liên ứng dụng của TIM.',
      en: 'TIM central membership & organization identity orchestrator.',
      zh: 'TIM 统一会员与跨应用组织身份编排平台。',
      ja: 'TIM 共通メンバーシップおよび組織ID統括基盤。',
      ko: 'TIM 공통 멤버십 및 조직 신원 오케스트레이션 기반.',
    },
    capabilityKeys: ['membership_sync', 'webhook_dispatch', 'entitlement_verify'],
    honestDisclosure: {
      vi: 'Đã định nghĩa hợp đồng API/Webhook; chờ khóa ký HMAC và triển khai đầu cuối.',
      en: 'API/webhook contract ready; pending HMAC signing secret and end-to-end acceptance.',
      zh: '已定义 API/Webhook 契约；等待 HMAC 密钥与端到端验收。',
      ja: 'API/Webhook契約定義済み。HMAC署名鍵とE2E検収待ち。',
      ko: 'API/웹훅 계약 정의 완료; HMAC 서명 키 및 E2E 검수 대기 중.',
    },
  },
  {
    appId: 'roar_coffee',
    code: 'ROAR_COFFEE',
    name: 'ROAR Coffee',
    group: 'expansion',
    readinessStatus: 'DEMO_ONLY',
    includedInStarterWhenConnected: false,
    liveConnected: false,
    liveVerified: false,
    ssoVerified: false,
    billingSyncVerified: false,
    contractVersion: 'v1.0-example',
    apiBasePlaceholder: 'NONE_SUPPLY_EXAMPLE',
    isSupplyExampleOnly: true,
    category: { vi: 'Ví dụ cung ứng F&B', en: 'F&B Supply Example', zh: 'F&B 供应示例', ja: 'F&B 供給事例', ko: 'F&B 공급 사례' },
    summary: {
      vi: 'Ví dụ gian hàng cung ứng mẫu cho văn phòng — KHÔNG phải quyền lợi tặng cà phê miễn phí.',
      en: 'Illustrative office supply example — NOT a free coffee perk.',
      zh: '办公供应展示示例 —— 绝非免费咖啡福利承诺。',
      ja: 'オフィス向け供給の参考事例であり、無料コーヒー特典ではありません。',
      ko: '오피스 공급 예시 항목이며 무료 커피 혜택이 아닙니다.',
    },
    capabilityKeys: ['supply_example_reference'],
    honestDisclosure: {
      vi: 'Chỉ minh họa ngành cung ứng, đang chờ xác minh thực tế.',
      en: 'Supply example only; pending real-world verification.',
      zh: '仅作行业示例，等待真实核验。',
      ja: '供給事例のみ。実在・契約確認待ち。',
      ko: '공급 사례이며 실제 검증 대기 중입니다.',
    },
  },
];

export interface SharedOrganizationIdentity {
  ecosystemOrgId: string;
  localOrgId: string;
  appId: string;
  taxCountry: string;
  normalizedTaxId: string | null;
  verifiedBy: string | null;
  verifiedAt: string | null;
  status: 'unlinked' | 'pending_review' | 'verified' | 'revoked';
}

export interface MembershipRecord {
  membershipId: string;
  ecosystemOrgId: string;
  sourceAppId: string;
  planCode: CommercialPlanCode;
  status: MembershipLifecycleState;
  membershipVersion: number;
  updatedAt: string;
  periodEnd: string | null;
  graceEndsAt: string | null;
  activeEntitlements: string[];
  isDemoSimulation: boolean;
}

export interface EcosystemSyncEvent {
  eventId: string;
  eventType: EcosystemSyncEventType;
  ecosystemOrgId: string;
  sourceAppId: string;
  membershipVersion: number;
  planCode?: CommercialPlanCode;
  newStatus?: MembershipLifecycleState;
  occurredAt: string;
  payload?: Record<string, unknown>;
}

/**
 * Check if an organization already has an active/grace subscription covering the requested plan
 * across another TIM ecosystem app to prevent double billing.
 */
export function checkMembershipDeduplication(
  existingRecords: MembershipRecord[],
  candidate: { ecosystemOrgId: string; sourceAppId: string; planCode: CommercialPlanCode }
): {
  duplicateDetected: boolean;
  shouldBlockDoubleCharge: boolean;
  coveringRecord: MembershipRecord | null;
  reason: string;
} {
  const rank: Record<CommercialPlanCode, number> = { free: 0, starter: 1, growth: 2, pro: 3 };
  const activeStates = new Set<MembershipLifecycleState>(['active', 'grace_period', 'pending_upgrade']);
  const match = existingRecords.find(
    (r) =>
      r.ecosystemOrgId === candidate.ecosystemOrgId &&
      activeStates.has(r.status) &&
      rank[r.planCode] >= rank[candidate.planCode]
  );

  if (!match) {
    return {
      duplicateDetected: false,
      shouldBlockDoubleCharge: false,
      coveringRecord: null,
      reason: 'NO_OVERLAPPING_MEMBERSHIP',
    };
  }

  return {
    duplicateDetected: true,
    shouldBlockDoubleCharge: candidate.planCode !== 'free',
    coveringRecord: match,
    reason:
      match.sourceAppId === candidate.sourceAppId
        ? 'SAME_APP_ACTIVE_SUBSCRIPTION'
        : `COVERED_BY_${match.sourceAppId.toUpperCase()}_${match.planCode.toUpperCase()}`,
  };
}

/**
 * Fail-closed entitlement decision check.
 * - Disconnects or stale caches fail closed for paid capabilities.
 * - Unaccepted apps NEVER grant paid cross-app access.
 * - DEMO simulation records NEVER grant real production entitlements.
 */
export function verifyEntitlementDecision(params: {
  record: MembershipRecord | null;
  targetAppId: string;
  requiredCapability: string;
  currentUsage?: number;
  quotaLimit?: number | null;
  nowIso?: string;
  cacheMaxAgeSeconds?: number;
  integrationConnected: boolean;
  inProductionMode: boolean;
}): {
  allowed: boolean;
  reasonCode:
    | 'ALLOWED_FREE_CAPABILITY'
    | 'ALLOWED_ACTIVE_ENTITLEMENT'
    | 'DENIED_DEMO_RECORD_IN_PROD'
    | 'DENIED_NO_MEMBERSHIP'
    | 'DENIED_INTEGRATION_DISCONNECTED'
    | 'DENIED_APP_NOT_ACCEPTED'
    | 'DENIED_MEMBERSHIP_INACTIVE'
    | 'DENIED_CACHE_EXPIRED'
    | 'DENIED_QUOTA_EXCEEDED'
    | 'DENIED_MISSING_CAPABILITY';
} {
  const freeCapabilities = new Set(['directory_profile', 'storefront', 'rfq', 'tools', 'directory_profile_basic']);
  if (freeCapabilities.has(params.requiredCapability)) {
    if (params.quotaLimit !== null && params.quotaLimit !== undefined && (params.currentUsage ?? 0) >= params.quotaLimit) {
      return { allowed: false, reasonCode: 'DENIED_QUOTA_EXCEEDED' };
    }
    return { allowed: true, reasonCode: 'ALLOWED_FREE_CAPABILITY' };
  }

  if (!params.integrationConnected) {
    return { allowed: false, reasonCode: 'DENIED_INTEGRATION_DISCONNECTED' };
  }

  if (!params.record) {
    return { allowed: false, reasonCode: 'DENIED_NO_MEMBERSHIP' };
  }

  if (params.inProductionMode && params.record.isDemoSimulation) {
    return { allowed: false, reasonCode: 'DENIED_DEMO_RECORD_IN_PROD' };
  }

  const appDef = TIM_ECOSYSTEM_APPS.find((a) => a.appId === params.targetAppId);
  if (!appDef || (params.targetAppId !== 'bizbox' && appDef.readinessStatus !== 'LIVE_VERIFIED')) {
    return { allowed: false, reasonCode: 'DENIED_APP_NOT_ACCEPTED' };
  }

  const allowedStates = new Set<MembershipLifecycleState>(['active', 'grace_period', 'pending_downgrade']);
  if (!allowedStates.has(params.record.status)) {
    return { allowed: false, reasonCode: 'DENIED_MEMBERSHIP_INACTIVE' };
  }

  const nowMs = params.nowIso ? Date.parse(params.nowIso) : Date.now();
  const updatedMs = Date.parse(params.record.updatedAt);
  const maxAgeMs = (params.cacheMaxAgeSeconds ?? 300) * 1000;
  if (!Number.isFinite(updatedMs) || nowMs - updatedMs > maxAgeMs) {
    return { allowed: false, reasonCode: 'DENIED_CACHE_EXPIRED' };
  }

  if (!params.record.activeEntitlements.includes(params.requiredCapability)) {
    return { allowed: false, reasonCode: 'DENIED_MISSING_CAPABILITY' };
  }

  if (params.quotaLimit !== null && params.quotaLimit !== undefined && (params.currentUsage ?? 0) >= params.quotaLimit) {
    return { allowed: false, reasonCode: 'DENIED_QUOTA_EXCEEDED' };
  }

  return { allowed: true, reasonCode: 'ALLOWED_ACTIVE_ENTITLEMENT' };
}

/**
 * Apply an ecosystem sync event with strict idempotency and monotonic membershipVersion ordering.
 * Downgrades and expirations NEVER delete company data.
 */
export function applyMembershipEvent(
  current: MembershipRecord,
  event: EcosystemSyncEvent,
  seenEventIds: Set<string>
): {
  applied: boolean;
  reason: 'APPLIED' | 'DUPLICATE_EVENT' | 'STALE_VERSION' | 'ORG_MISMATCH';
  record: MembershipRecord;
  dataPreserved: true;
} {
  if (event.ecosystemOrgId !== current.ecosystemOrgId) {
    return { applied: false, reason: 'ORG_MISMATCH', record: current, dataPreserved: true };
  }
  if (seenEventIds.has(event.eventId)) {
    return { applied: false, reason: 'DUPLICATE_EVENT', record: current, dataPreserved: true };
  }
  if (event.membershipVersion <= current.membershipVersion) {
    return { applied: false, reason: 'STALE_VERSION', record: current, dataPreserved: true };
  }

  seenEventIds.add(event.eventId);

  let nextStatus: MembershipLifecycleState = event.newStatus ?? current.status;
  let nextPlan: CommercialPlanCode = event.planCode ?? current.planCode;

  switch (event.eventType) {
    case 'membership.activated':
      nextStatus = 'active';
      break;
    case 'membership.upgraded':
      nextStatus = 'active';
      break;
    case 'membership.downgraded':
      nextStatus = 'active';
      break;
    case 'membership.grace_period_started':
      nextStatus = 'grace_period';
      break;
    case 'membership.expired':
      nextStatus = 'expired';
      nextPlan = 'free';
      break;
    case 'membership.cancelled':
      nextStatus = 'cancelled';
      break;
    case 'membership.revoked':
      nextStatus = 'revoked';
      nextPlan = 'free';
      break;
    default:
      break;
  }

  const next: MembershipRecord = {
    ...current,
    planCode: nextPlan,
    status: nextStatus,
    membershipVersion: event.membershipVersion,
    updatedAt: event.occurredAt,
  };

  return { applied: true, reason: 'APPLIED', record: next, dataPreserved: true };
}

export function getEcosystemReadinessLabel(status: EcosystemReadinessStatus, locale: CommercialLocale = 'vi'): string {
  return ECOSYSTEM_STATUS_LABELS[status]?.[locale] ?? ECOSYSTEM_STATUS_LABELS[status].vi;
}
