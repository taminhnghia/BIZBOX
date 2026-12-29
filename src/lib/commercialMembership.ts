/**
 * BIZBOX 360 V23.0 — Commercial Membership Registry (Single Source of Truth)
 *
 * Pure TypeScript module shared safely by both Frontend (Vite) and Backend (Express / Serverless).
 * Do NOT import browser-only assets or image paths here.
 *
 * Official public pricing tiers:
 *   - free:    0 VND / month (no card required)
 *   - starter: 99,000 VND / month (recommended starting tier)
 *   - growth:  199,000 VND / month
 *   - pro:     499,000 VND / month
 * Enterprise is quote-only (contact inquiry), NOT a 5th mandatory public plan.
 *
 * Live recurring billing, PayOS commercial checkout, and cross-app activation remain
 * disabled behind feature flags until TIM approves acceptance tests and credentials.
 */

export type CommercialLocale = 'vi' | 'en' | 'zh' | 'ja' | 'ko';

export type CommercialPlanCode = 'free' | 'starter' | 'growth' | 'pro';

export type CommercialPlanStatus = 'draft_proposal' | 'public_launch_pending_billing' | 'active' | 'deprecated';

export type LocalizedText = Record<CommercialLocale, string>;

export interface PlanLimitDefinition {
  maxActiveSkusProposal: number | null; // null = custom / high quota subject to policy
  maxTeamSeatsProposal: number;
  maxMonthlyRfqsProposal: number | null;
  maxShowroomGalleryItems: number;
  priorityDirectoryListing: boolean;
  contactSphereAccess: 'view' | 'participate' | 'host_coordination';
  ecosystemSharedUtilities: 'none' | 'basic_pending_integration' | 'expanded_pending_integration' | 'full_pending_integration';
  isPolicyProposal: boolean;
}

export interface CommercialMembershipPlan {
  planId: string;
  planCode: CommercialPlanCode;
  monthlyPriceVnd: number;
  currency: 'VND';
  billingInterval: 'month';
  status: CommercialPlanStatus;
  marketingVisibility: 'public';
  recommended: boolean;
  requiresCard: boolean;
  entitlementPolicyVersion: string;
  ecosystemEligible: boolean;
  effectiveFrom: string;
  approvedAt: string | null;
  approvedBy: string;
  featureKeys: string[];
  limitDefinitions: PlanLimitDefinition;
  name: LocalizedText;
  tagline: LocalizedText;
  priceNote: LocalizedText;
  ctaLabel: LocalizedText;
  bullets: Record<CommercialLocale, string[]>;
  ecosystemBenefitSummary: LocalizedText;
}

export const COMMERCIAL_POLICY_VERSION = 'v23.0.0-draft-proposal';

/**
 * Explicit guardrails: all commercial live-charge switches remain FALSE in V23.0.
 */
export const COMMERCIAL_FEATURE_FLAGS_V23 = {
  REAL_SUBSCRIPTIONS: false,
  LIVE_PAYMENTS: false,
  LIVE_INVOICING: false,
  REAL_SETTLEMENT: false,
  LIVE_ESCROW: false,
  REAL_PAYOUTS: false,
  LIVE_BILLING_AUTOPAY: false,
  CROSS_APP_LIVE_SSO: false,
  CROSS_APP_LIVE_BILLING_SYNC: false,
  PAYOS_LIVE_CHECKOUT: false,
  REAL_MARKETING_AUTOMATION: false,
  REAL_CRM_WEBHOOKS: false,
  LIVE_ENTERPRISE_PROVISIONING: false,
} as const;

export const COMMERCIAL_MEMBERSHIP_REGISTRY: readonly CommercialMembershipPlan[] = [
  {
    planId: 'bbx-mem-free',
    planCode: 'free',
    monthlyPriceVnd: 0,
    currency: 'VND',
    billingInterval: 'month',
    status: 'public_launch_pending_billing',
    marketingVisibility: 'public',
    recommended: false,
    requiresCard: false,
    entitlementPolicyVersion: COMMERCIAL_POLICY_VERSION,
    ecosystemEligible: false,
    effectiveFrom: '2026-12-29',
    approvedAt: null,
    approvedBy: 'PENDING_TIM_COMMERCIAL_APPROVAL',
    featureKeys: [
      'directory_profile_basic',
      'business_storefront_basic',
      'product_listing_up_to_20_proposal',
      'buyer_rfq_submit',
      'contact_sphere_browse',
      'free_business_tools',
    ],
    limitDefinitions: {
      maxActiveSkusProposal: 20,
      maxTeamSeatsProposal: 1,
      maxMonthlyRfqsProposal: 5,
      maxShowroomGalleryItems: 5,
      priorityDirectoryListing: false,
      contactSphereAccess: 'view',
      ecosystemSharedUtilities: 'none',
      isPolicyProposal: true,
    },
    name: {
      vi: 'Free',
      en: 'Free',
      zh: '免费版',
      ja: 'フリー',
      ko: '무료',
    },
    tagline: {
      vi: 'Bắt đầu hiện diện doanh nghiệp và tìm nguồn hàng không rủi ro.',
      en: 'Start your business presence and discover suppliers with zero risk.',
      zh: '零门槛建立企业展示并开始寻找供应商。',
      ja: 'リスクゼロで企業ページを公開し、取引先を検索できます。',
      ko: '부담 없이 기업 프로필을 등록하고 공급사를 탐색하세요.',
    },
    priceNote: {
      vi: 'Không cần thẻ thanh toán',
      en: 'No payment card required',
      zh: '无需绑定银行卡',
      ja: 'クレジットカード不要',
      ko: '결제 카드 등록 불필요',
    },
    ctaLabel: {
      vi: 'Bắt đầu miễn phí',
      en: 'Start free',
      zh: '免费开始',
      ja: '無料で始める',
      ko: '무료로 시작하기',
    },
    bullets: {
      vi: [
        'Hồ sơ doanh nghiệp và gian hàng cơ bản trên danh bạ BIZBOX',
        'Đề xuất tối đa 20 sản phẩm hoặc dịch vụ (chính sách đang trình duyệt)',
        'Tìm kiếm nhà cung cấp, xem Contact Sphere & Power Team',
        'Gửi yêu cầu báo giá và dùng bộ công cụ doanh nghiệp miễn phí',
      ],
      en: [
        'Basic company profile and storefront in the BIZBOX directory',
        'Proposed limit of up to 20 products or services (policy pending approval)',
        'Search suppliers and browse Contact Spheres & Power Teams',
        'Submit quote requests and use free business calculators',
      ],
      zh: [
        '在 BIZBOX 名录中创建基础企业档案与展示馆',
        '建议上限 20 项产品或服务（政策待最终批准）',
        '检索供应商并浏览行业协作圈与 Power Team',
        '发起询价并使用免费商业工具箱',
      ],
      ja: [
        'BIZBOX ディレクトリ上の基本企業プロフィールとストアフロント',
        '商品・サービス掲載上限は20件を目安（方針承認待ち）',
        'サプライヤー検索および Contact Sphere・Power Team の閲覧',
        '見積依頼の送信と無料ビジネスツールの利用',
      ],
      ko: [
        'BIZBOX 디렉터리 기본 기업 프로필 및 쇼룸 생성',
        '상품/서비스 최대 20개 등록 제안 (정책 최종 승인 대기)',
        '공급사 검색 및 Contact Sphere·Power Team 열람',
        '견적 요청 작성 및 무료 비즈니스 도구 이용',
      ],
    },
    ecosystemBenefitSummary: {
      vi: 'Chưa bao gồm tiện ích chung hệ sinh thái TIM.',
      en: 'Shared TIM Ecosystem utilities are not included in Free.',
      zh: '免费版不含 TIM 生态共享权益。',
      ja: 'フリープランには TIM エコシステム共通特典は含まれません。',
      ko: '무료 플랜에는 TIM 생태계 공통 유틸리티가 포함되지 않습니다.',
    },
  },
  {
    planId: 'bbx-mem-starter',
    planCode: 'starter',
    monthlyPriceVnd: 99_000,
    currency: 'VND',
    billingInterval: 'month',
    status: 'public_launch_pending_billing',
    marketingVisibility: 'public',
    recommended: true,
    requiresCard: false,
    entitlementPolicyVersion: COMMERCIAL_POLICY_VERSION,
    ecosystemEligible: true,
    effectiveFrom: '2026-12-29',
    approvedAt: null,
    approvedBy: 'PENDING_TIM_COMMERCIAL_APPROVAL',
    featureKeys: [
      'directory_profile_basic',
      'business_storefront_enhanced',
      'product_listing_expanded_proposal',
      'buyer_rfq_submit',
      'supplier_quote_respond',
      'contact_sphere_participate',
      'free_business_tools',
      'tim_ecosystem_basic_pending',
    ],
    limitDefinitions: {
      maxActiveSkusProposal: 100,
      maxTeamSeatsProposal: 3,
      maxMonthlyRfqsProposal: 30,
      maxShowroomGalleryItems: 20,
      priorityDirectoryListing: false,
      contactSphereAccess: 'participate',
      ecosystemSharedUtilities: 'basic_pending_integration',
      isPolicyProposal: true,
    },
    name: {
      vi: 'Starter',
      en: 'Starter',
      zh: '入门版',
      ja: 'スターター',
      ko: '스타터',
    },
    tagline: {
      vi: 'Điểm khởi đầu được khuyến nghị cho SME và nhà cung cấp mới.',
      en: 'Recommended starting tier for SMEs and emerging suppliers.',
      zh: '推荐中小企业和成长型供应商首选的起步方案。',
      ja: '中小企業や新規サプライヤーにおすすめの開始プラン。',
      ko: '중소기업 및 신규 공급사를 위한 권장 시작 플랜.',
    },
    priceNote: {
      vi: 'Đề xuất thương mại — chưa bật thu phí tự động',
      en: 'Commercial proposal — live billing not enabled yet',
      zh: '商业定价方案 — 暂未开启自动扣费',
      ja: '商用提案価格 — 自動課金は未有効',
      ko: '상업 제안 요금 — 자동 결제 미활성',
    },
    ctaLabel: {
      vi: 'Đăng ký quan tâm Starter',
      en: 'Register interest in Starter',
      zh: '登记 Starter 意向',
      ja: 'Starter を事前相談',
      ko: 'Starter 관심 등록',
    },
    bullets: {
      vi: [
        'Gian hàng mở rộng, nhận và phản hồi báo giá trực tiếp',
        'Đề xuất tới 100 sản phẩm/dịch vụ & 3 thành viên vận hành',
        'Tham gia kết nối theo Contact Sphere và Power Team',
        'Đủ điều kiện mở khóa tiện ích cơ bản dùng chung hệ sinh thái TIM khi ứng dụng hoàn tất kết nối và nghiệm thu',
      ],
      en: [
        'Enhanced storefront with direct quote submission and response',
        'Proposed quota of up to 100 listings & 3 team seats',
        'Participate in Contact Sphere and Power Team matching',
        'Eligible for shared basic TIM Ecosystem utilities once connected apps pass acceptance',
      ],
      zh: [
        '升级版企业展示馆，支持直接接收与回复报价',
        '建议上限 100 项商品/服务与 3 个协作席位',
        '参与 Contact Sphere 与 Power Team 商机对接',
        '关联应用完成集成与验收后，可享 TIM 生态基础共享权益',
      ],
      ja: [
        '拡張ストアフロントで直接見積の受領・回答に対応',
        '掲載目安100件・運用メンバー3名まで（提案上限）',
        'Contact Sphere・Power Team でのビジネスマッチング参加',
        '対象アプリの連携・検収完了後、TIM エコシステム基本特典の対象',
      ],
      ko: [
        '확장 쇼룸 및 직접 견적 수신·회신 기능',
        '상품/서비스 최대 100개 및 팀원 3석 제안',
        'Contact Sphere 및 Power Team 매칭 참여',
        '연동 앱 검수 완료 후 TIM 생태계 기본 공통 유틸리티 자격 부여',
      ],
    },
    ecosystemBenefitSummary: {
      vi: 'Mốc khởi điểm hướng tới Membership dùng chung TIM (chỉ mở khóa thật khi app đích đã kết nối & nghiệm thu).',
      en: 'Entry point for shared TIM Membership (unlocked only after target apps are connected and accepted).',
      zh: 'TIM 共享会员体系起点（仅在目标应用完成连接与验收后真实解锁）。',
      ja: 'TIM 共通メンバーシップの対象起点（各アプリの接続・検収完了後に有効化）。',
      ko: 'TIM 공통 멤버십 시작 등급 (대상 앱 연동 및 검수 완료 후 실제 활성화).',
    },
  },
  {
    planId: 'bbx-mem-growth',
    planCode: 'growth',
    monthlyPriceVnd: 199_000,
    currency: 'VND',
    billingInterval: 'month',
    status: 'public_launch_pending_billing',
    marketingVisibility: 'public',
    recommended: false,
    requiresCard: false,
    entitlementPolicyVersion: COMMERCIAL_POLICY_VERSION,
    ecosystemEligible: true,
    effectiveFrom: '2026-12-29',
    approvedAt: null,
    approvedBy: 'PENDING_TIM_COMMERCIAL_APPROVAL',
    featureKeys: [
      'directory_profile_basic',
      'business_storefront_enhanced',
      'product_listing_growth_proposal',
      'buyer_rfq_submit',
      'supplier_quote_respond',
      'contact_sphere_participate',
      'priority_search_placement_policy',
      'procurement_approval_workflows',
      'free_business_tools',
      'tim_ecosystem_expanded_pending',
    ],
    limitDefinitions: {
      maxActiveSkusProposal: 500,
      maxTeamSeatsProposal: 10,
      maxMonthlyRfqsProposal: 150,
      maxShowroomGalleryItems: 60,
      priorityDirectoryListing: true,
      contactSphereAccess: 'participate',
      ecosystemSharedUtilities: 'expanded_pending_integration',
      isPolicyProposal: true,
    },
    name: {
      vi: 'Growth',
      en: 'Growth',
      zh: '成长版',
      ja: 'グロース',
      ko: '그로스',
    },
    tagline: {
      vi: 'Dành cho đội ngũ bán hàng & thu mua B2B đang mở rộng nhiều tỉnh thành.',
      en: 'Built for B2B sales and procurement teams scaling across regions.',
      zh: '适合跨区域拓展业务与采购协作的成长型 B2B 团队。',
      ja: '複数地域へ展開するB2B営業・調達チーム向けプラン。',
      ko: '여러 지역으로 확장하는 B2B 영업·구매 팀을 위한 플랜.',
    },
    priceNote: {
      vi: 'Đề xuất thương mại — chưa bật thu phí tự động',
      en: 'Commercial proposal — live billing not enabled yet',
      zh: '商业定价方案 — 暂未开启自动扣费',
      ja: '商用提案価格 — 自動課金は未有効',
      ko: '상업 제안 요금 — 자동 결제 미활성',
    },
    ctaLabel: {
      vi: 'Đăng ký quan tâm Growth',
      en: 'Register interest in Growth',
      zh: '登记 Growth 意向',
      ja: 'Growth を事前相談',
      ko: 'Growth 관심 등록',
    },
    bullets: {
      vi: [
        'Tối đa 500 sản phẩm/dịch vụ & 10 thành viên (hạn mức đề xuất)',
        'Ưu tiên hiển thị minh bạch trong tìm kiếm danh bạ theo khu vực phục vụ',
        'Quy trình phê duyệt thu mua & quản lý nhiều yêu cầu báo giá',
        'Quyền lợi mở rộng hệ sinh thái TIM theo lộ trình tích hợp từng ứng dụng',
      ],
      en: [
        'Proposed quota of up to 500 listings & 10 team seats',
        'Transparent regional visibility boost in directory search',
        'Procurement approval flows and multi-RFQ management',
        'Expanded TIM Ecosystem eligibility following each app’s integration rollout',
      ],
      zh: [
        '建议上限 500 项商品/服务与 10 个团队席位',
        '按服务区域在名录检索中获得透明优先展示',
        '支持采购审批流与多询价单协同管理',
        '随各应用集成进度逐步解锁 TIM 生态扩展权益',
      ],
      ja: [
        '掲載目安500件・運用メンバー10名まで（提案上限）',
        '対応エリアに応じたディレクトリ検索での透明な優先表示',
        '購買承認フローと複数見積依頼の統合管理',
        '各アプリの連携状況に応じた TIM エコシステム拡張特典',
      ],
      ko: [
        '상품/서비스 최대 500개 및 팀원 10석 제안',
        '서비스 지역 기반 디렉터리 검색 우선 노출 (투명 정책)',
        '구매 승인 워크플로 및 다중 견적 관리',
        '각 앱 연동 일정에 따른 TIM 생태계 확장 혜택 자격',
      ],
    },
    ecosystemBenefitSummary: {
      vi: 'Hạn mức mở rộng cho đội ngũ nhiều phòng ban; từng app liên kết hiển thị rõ trạng thái nghiệm thu.',
      en: 'Expanded capacity for multi-team workflows; each ecosystem app displays its live readiness state.',
      zh: '面向多部门协作扩容；每个生态应用均如实展示验收状态。',
      ja: '複数部門の運用向け拡張枠。各連携アプリの稼働状況を明示します。',
      ko: '다부서 협업을 위한 확장 한도. 연동 앱별 준비 상태를 투명하게 표시합니다.',
    },
  },
  {
    planId: 'bbx-mem-pro',
    planCode: 'pro',
    monthlyPriceVnd: 499_000,
    currency: 'VND',
    billingInterval: 'month',
    status: 'public_launch_pending_billing',
    marketingVisibility: 'public',
    recommended: false,
    requiresCard: false,
    entitlementPolicyVersion: COMMERCIAL_POLICY_VERSION,
    ecosystemEligible: true,
    effectiveFrom: '2026-12-29',
    approvedAt: null,
    approvedBy: 'PENDING_TIM_COMMERCIAL_APPROVAL',
    featureKeys: [
      'directory_profile_basic',
      'business_storefront_enhanced',
      'product_listing_pro_proposal',
      'buyer_rfq_submit',
      'supplier_quote_respond',
      'contact_sphere_host_coordination',
      'priority_search_placement_policy',
      'procurement_approval_workflows',
      'multi_branch_operations',
      'analytics_reporting_suite',
      'free_business_tools',
      'tim_ecosystem_full_pending',
    ],
    limitDefinitions: {
      maxActiveSkusProposal: null,
      maxTeamSeatsProposal: 30,
      maxMonthlyRfqsProposal: null,
      maxShowroomGalleryItems: 200,
      priorityDirectoryListing: true,
      contactSphereAccess: 'host_coordination',
      ecosystemSharedUtilities: 'full_pending_integration',
      isPolicyProposal: true,
    },
    name: {
      vi: 'Pro',
      en: 'Pro',
      zh: '专业版',
      ja: 'プロ',
      ko: '프로',
    },
    tagline: {
      vi: 'Dành cho nhà máy, tổng thầu phân phối và tập đoàn vận hành đa chi nhánh.',
      en: 'For manufacturers, master distributors, and multi-branch enterprises.',
      zh: '面向工厂、核心经销商及多分支机构运营的企业。',
      ja: 'メーカー・総代理店・複数拠点企業向けの本格運用プラン。',
      ko: '제조사, 총판 및 다지점 운영 기업을 위한 전문 플랜.',
    },
    priceNote: {
      vi: 'Đề xuất thương mại — chưa bật thu phí tự động',
      en: 'Commercial proposal — live billing not enabled yet',
      zh: '商业定价方案 — 暂未开启自动扣费',
      ja: '商用提案価格 — 自動課金は未有効',
      ko: '상업 제안 요금 — 자동 결제 미활성',
    },
    ctaLabel: {
      vi: 'Đăng ký tư vấn Pro',
      en: 'Request Pro consultation',
      zh: '预约 Pro 咨询',
      ja: 'Pro を相談する',
      ko: 'Pro 상담 신청',
    },
    bullets: {
      vi: [
        'Hạn mức danh mục & báo giá mở rộng cho 30 thành viên (theo chính sách)',
        'Điều phối nhóm ngành Power Team và quản trị đa chi nhánh',
        'Báo cáo vận hành B2B, xuất dữ liệu kiểm soát quyền nội bộ',
        'Gói trả phí KHÔNG tự động cấp tích xác thực — xác thực pháp lý luôn độc lập',
      ],
      en: [
        'High-capacity listings & RFQ workflows for up to 30 team seats',
        'Power Team coordination and multi-branch organization management',
        'B2B operational reports with permission-controlled exports',
        'Paid plans NEVER grant verification badges — legal verification stays independent',
      ],
      zh: [
        '面向最多 30 个席位的高容量目录与询价协作（按政策执行）',
        'Power Team 行业组协同与多分支机构管理',
        'B2B 运营报表与权限受控的数据导出',
        '付费套餐绝不自动授予官方认证标记，合规核验保持独立',
      ],
      ja: [
        '最大30名までの大容量カタログ・見積運用（方針基準）',
        'Power Team 調整機能と複数拠点の組織管理',
        '権限管理された B2B 運用レポートおよびデータ出力',
        '有料プランでも認証バッジは自動付与されません（独立審査）',
      ],
      ko: [
        '최대 30석 규모의 대용량 카탈로그 및 견적 운영 (정책 기준)',
        'Power Team 협업 조정 및 다지점 조직 관리',
        '권한 기반 B2B 운영 리포트 및 데이터 내보내기',
        '유료 플랜은 공식 인증 배지를 자동 부여하지 않습니다 (독립 심사)',
      ],
    },
    ecosystemBenefitSummary: {
      vi: 'Đầy đủ khung quyền lợi liên thông TIM khi hệ sinh thái hoàn tất tích hợp & SSO.',
      en: 'Full TIM cross-app entitlement scope once ecosystem integrations and SSO are approved.',
      zh: '待生态集成与 SSO 验收完成后，开放完整 TIM 跨应用权益框架。',
      ja: 'エコシステム連携・SSO承認後、TIM クロスアプリ特典フレームをフル適用。',
      ko: '생태계 연동 및 SSO 승인 후 TIM 교차 앱 혜택 범위가 전체 적용됩니다.',
    },
  },
];

export const ENTERPRISE_INQUIRY_NOTE: Record<CommercialLocale, { title: string; desc: string; cta: string }> = {
  vi: {
    title: 'Nhu cầu doanh nghiệp lớn / Tùy chỉnh riêng (Enterprise)',
    desc: 'Không phải gói giá cố định thứ 5. Nếu doanh nghiệp cần tích hợp ERP, hạn mức riêng hoặc triển khai đa pháp nhân, hãy gửi biểu mẫu quan tâm để nhận báo giá theo phạm vi.',
    cta: 'Gửi yêu cầu báo giá riêng',
  },
  en: {
    title: 'Enterprise / Custom Requirements',
    desc: 'Not a fixed 5th tier. Organizations requiring custom ERP integration, dedicated quotas, or multi-entity rollout may request a tailored quote.',
    cta: 'Request custom quote',
  },
  zh: {
    title: '大型企业 / 定制部署 (Enterprise)',
    desc: '非第 5 个固定套餐。如需定制 ERP 对接、专属配额或多法人主体部署，请提交意向单获取专项报价。',
    cta: '申请定制报价',
  },
  ja: {
    title: 'エンタープライズ / 個別カスタマイズ',
    desc: '固定の第5プランではありません。ERP連携・専用上限・複数法人導入が必要な企業様は個別見積をご依頼ください。',
    cta: '個別見積を依頼',
  },
  ko: {
    title: '엔터프라이즈 / 맞춤형 도입',
    desc: '고정 5번째 요금제가 아닙니다. ERP 연동, 전용 한도, 다법인 운영이 필요한 경우 맞춤 견적을 요청하세요.',
    cta: '맞춤 견적 요청',
  },
};

export interface CommercialFaqItem {
  id: string;
  question: LocalizedText;
  answer: LocalizedText;
}

/**
 * 12 honest, registry-aligned FAQs (zero fabricated metrics, zero fake guarantees).
 */
export const COMMERCIAL_FAQ_12: readonly CommercialFaqItem[] = [
  {
    id: 'faq-01',
    question: {
      vi: 'BIZBOX có phải chỉ là trang bán hàng trực tuyến thông thường không?',
      en: 'Is BIZBOX just another retail shopping site?',
      zh: 'BIZBOX 只是普通的网上零售商城吗？',
      ja: 'BIZBOX は一般的なECショップと同じですか？',
      ko: 'BIZBOX는 단순한 소매 쇼핑몰인가요?',
    },
    answer: {
      vi: 'Không. BIZBOX kết hợp danh bạ doanh nghiệp B2B toàn quốc, gian hàng giới thiệu năng lực, mạng lưới Contact Sphere / Power Team, yêu cầu báo giá (RFQ), dịch vụ văn phòng và công cụ vận hành trong cùng một nền tảng.',
      en: 'No. BIZBOX combines a nationwide B2B directory, capability storefronts, Contact Sphere / Power Team networks, RFQ procurement, office services, and business tools on one platform.',
      zh: '不是。BIZBOX 将全国 B2B 企业名录、能力展示馆、Contact Sphere/Power Team 协作网络、询价采购、办公服务与商业工具整合于同一平台。',
      ja: 'いいえ。BIZBOX は全国のB2B企業ディレクトリ、企業ショーケース、Contact Sphere / Power Team、見積依頼（RFQ）、オフィスサービス、業務ツールを統合した基盤です。',
      ko: '아닙니다. BIZBOX는 전국 B2B 기업 디렉터리, 역량 쇼룸, Contact Sphere / Power Team 네트워크, 견적 요청(RFQ), 오피스 서비스 및 업무 도구를 통합한 플랫폼입니다.',
    },
  },
  {
    id: 'faq-02',
    question: {
      vi: 'Gói Free 0đ có yêu cầu thẻ thanh toán không?',
      en: 'Does the Free 0 VND plan require a credit card?',
      zh: '免费版（0越盾）需要绑定银行卡吗？',
      ja: 'フリープラン（0 VND）にクレジットカードは必要ですか？',
      ko: '무료 플랜(0동)은 결제 카드가 필요한가요?',
    },
    answer: {
      vi: 'Không. Bạn có thể tạo tài khoản, mở hồ sơ doanh nghiệp cơ bản và khám phá danh bạ, công cụ miễn phí mà không cần cung cấp thông tin thẻ.',
      en: 'No. You can register, create a basic company profile, and explore the directory and free tools without entering payment card details.',
      zh: '不需要。无需提供任何银行卡信息即可注册、建立基础企业档案并使用目录及免费工具。',
      ja: '不要です。カード情報を入力することなく、アカウント作成・基本プロフィール登録・ディレクトリ閲覧・無料ツール利用ができます。',
      ko: '아니요. 카드 정보 입력 없이 회원가입, 기본 기업 프로필 생성, 디렉터리 탐색 및 무료 도구 이용이 가능합니다.',
    },
  },
  {
    id: 'faq-03',
    question: {
      vi: 'Gói 99.000đ/tháng (Starter) có được thu tiền tự động ngay hôm nay không?',
      en: 'Will the 99,000 VND/month Starter plan charge automatically today?',
      zh: 'Starter 99,000 越盾/月目前会立即自动扣费吗？',
      ja: 'スターター（月額99,000 VND）は現在自動課金されますか？',
      ko: '스타터(월 99,000동)는 지금 바로 자동 결제되나요?',
    },
    answer: {
      vi: 'Chưa. Bảng giá 0đ / 99.000đ / 199.000đ / 499.000đ là cơ cấu thương mại chính thức đang ở giai đoạn đăng ký quan tâm và nghiệm thu thanh toán. BIZBOX hiện khóa toàn bộ thanh toán tự động để tránh phát sinh giao dịch ngoài ý muốn.',
      en: 'No. The 0 / 99,000 / 199,000 / 499,000 VND lineup is the official commercial structure currently open for interest registration while live billing undergoes acceptance. Automated charges remain locked.',
      zh: '不会。0 / 99,000 / 199,000 / 499,000 越盾为官方正式定价方案，目前开放意向登记，实时扣费与自动续费仍保持锁定状态。',
      ja: 'いいえ。0 / 99,000 / 199,000 / 499,000 VND は公式料金構成ですが、現在は事前相談受付段階であり自動課金はロックされています。',
      ko: '아니요. 0 / 99,000 / 199,000 / 499,000동은 공식 상업 요금 체계이며, 현재는 관심 등록 단계로 자동 결제는 잠겨 있습니다.',
    },
  },
  {
    id: 'faq-04',
    question: {
      vi: 'Các ứng dụng trong hệ sinh thái TIM đã dùng chung ngay khi mua gói 99k chưa?',
      en: 'Are all TIM Ecosystem apps immediately unlocked with the 99k plan?',
      zh: '购买 99k 套餐后能立即解锁所有 TIM 生态应用吗？',
      ja: '99k プランですぐにすべての TIM エコシステムアプリが使えますか？',
      ko: '99k 플랜 가입 즉시 모든 TIM 생태계 앱이 열리나요?',
    },
    answer: {
      vi: 'Không. Chỉ những ứng dụng đã hoàn tất kết nối API, xác thực danh tính và nghiệm thu mới được hiển thị “Đã bao gồm”. Các ứng dụng đang phát triển hoặc chờ cấu hình sẽ ghi rõ trạng thái “Đang phát triển — Đăng ký quan tâm”.',
      en: 'No. Only apps that have completed API integration, identity verification, and acceptance are labeled “Included”. Apps still in development or awaiting credentials are explicitly labeled as developing.',
      zh: '不能。仅已完成 API 集成、身份核验并验收通过的应用才会标注“已包含”；仍在开发或等待配置的应用会明确标注状态。',
      ja: 'いいえ。API連携・本人確認・検収を完了したアプリのみ「対象に含む」と表示されます。開発中・認証待ちのアプリはその旨を明記します。',
      ko: '아니요. API 연동, 신원 검증 및 검수를 마친 앱만 "포함됨"으로 표시되며, 개발 중이거나 설정 대기 중인 앱은 상태를 명확히 구분합니다.',
    },
  },
  {
    id: 'faq-05',
    question: {
      vi: 'Nếu doanh nghiệp đã có gói trả phí ở một ứng dụng TIM khác thì có bị tính phí trùng không?',
      en: 'If our organization already subscribes in another TIM app, will we be billed twice?',
      zh: '如果企业已在其他 TIM 应用付费，会被重复扣费吗？',
      ja: '他の TIM アプリで既に契約している場合、二重課金されますか？',
      ko: '다른 TIM 앱에서 이미 구독 중이라면 중복 과금되나요?',
    },
    answer: {
      vi: 'Không theo nguyên tắc thiết kế Membership chung: quyền lợi được đối chiếu theo mã tổ chức dùng chung (ecosystemOrgId) và trạng thái gói nguồn để phát hiện chồng lấn. Tính năng tự động đồng bộ liên ứng dụng đang ở giai đoạn hợp đồng tích hợp.',
      en: 'No by design: entitlements are evaluated by shared organization identity (ecosystemOrgId) and source subscription status to prevent double billing. Live cross-app billing sync is currently at the integration-contract stage.',
      zh: '按统一会员设计原则不会：系统通过共享组织标识（ecosystemOrgId）核对来源权益以防止重复计费。实时跨应用计费同步目前处于集成契约阶段。',
      ja: '設計上、二重課金は防止されます。共通組織ID（ecosystemOrgId）と契約元ステータスを照合して重複を検知します。リアルタイム連携は契約インターフェース段階です。',
      ko: '공통 멤버십 설계 원칙상 중복 과금을 방지합니다. 공통 조직 ID(ecosystemOrgId)와 원본 구독 상태를 대조합니다. 실시간 연동은 계약 인터페이스 단계입니다.',
    },
  },
  {
    id: 'faq-06',
    question: {
      vi: 'Mua gói trả phí có tự động được gắn huy hiệu “Đã xác thực” không?',
      en: 'Does paying for a higher plan automatically grant a Verified badge?',
      zh: '购买付费套餐会自动获得“已认证”徽章吗？',
      ja: '有料プランを購入すると認証バッジが自動付与されますか？',
      ko: '유료 플랜 결제 시 인증 배지가 자동 부여되나요?',
    },
    answer: {
      vi: 'Không. Gói thành viên mở rộng năng lực gian hàng và vận hành, còn xác thực pháp lý / chính hãng luôn được thẩm định độc lập theo hồ sơ thực tế.',
      en: 'No. Membership tiers expand storefront and workflow capacity, while legal and authenticity verification is always reviewed independently.',
      zh: '不会。会员等级仅扩展展示与运营能力，企业合规及品牌官方认证始终独立审核。',
      ja: 'いいえ。メンバーシップは運用機能を拡張するものであり、法的・正規認証は常に独立した審査で行われます。',
      ko: '아니요. 멤버십은 쇼룸 및 운영 기능을 확장할 뿐, 법적/정품 인증은 항상 독립 심사합니다.',
    },
  },
  {
    id: 'faq-07',
    question: {
      vi: 'Contact Sphere và Power Team trên BIZBOX có phải mô hình BNI hay đa cấp không?',
      en: 'Are Contact Spheres and Power Teams on BIZBOX tied to BNI or MLM?',
      zh: 'BIZBOX 的 Contact Sphere 和 Power Team 是 BNI 或多层级模式吗？',
      ja: 'BIZBOX の Contact Sphere・Power Team は BNI や MLM ですか？',
      ko: 'BIZBOX의 Contact Sphere·Power Team은 BNI 또는 다단계 모델인가요?',
    },
    answer: {
      vi: 'Không. Đây là cấu trúc phân nhóm ngành nghề B2B nhiều-nhiều giúp các doanh nghiệp bổ trợ tìm thấy nhau theo khu vực phục vụ; không giới hạn Chapter, không phải BNI và không có cơ chế hoa hồng đa cấp.',
      en: 'No. They are many-to-many B2B industry groupings helping complementary businesses discover each other by service region — not Chapter-locked, not BNI, and strictly non-MLM.',
      zh: '不是。这是多对多的 B2B 互补行业分组，帮助企业按服务区域对接；不绑定分会、不属于 BNI，且严禁多层级返佣。',
      ja: 'いいえ。対応エリアで補完企業同士がつながる多対多のB2B業種グルーピングであり、Chapter制限・BNI帰属・MLM制度はありません。',
      ko: '아니요. 서비스 지역 기반으로 상호 보완 기업을 연결하는 다대다 B2B 업종 그룹이며, Chapter 제한·BNI 소속·다단계 구조가 아닙니다.',
    },
  },
  {
    id: 'faq-08',
    question: {
      vi: 'Dữ liệu có bị xóa khi hạ cấp gói hoặc hết hạn không?',
      en: 'Is company data deleted if a plan is downgraded or expires?',
      zh: '套餐降级或到期后企业数据会被删除吗？',
      ja: 'プランのダウングレードや期限切れでデータは削除されますか？',
      ko: '플랜 다운그레이드 또는 만료 시 데이터가 삭제되나요?',
    },
    answer: {
      vi: 'Không. Hệ thống áp dụng chính sách bảo toàn dữ liệu: khi hạ cấp hoặc hết hạn, dữ liệu hiện hữu được giữ nguyên và chỉ giới hạn việc tạo thêm mới vượt hạn mức gói hiện tại.',
      en: 'No. BIZBOX preserves existing company data on downgrade or expiration; only creating new records above the active tier quota is restricted.',
      zh: '不会。系统保留全部现有数据；降级或到期后仅限制新增超出当前套餐额度的记录。',
      ja: 'いいえ。既存データは保持され、現在プランの上限を超える新規作成のみ制限されます。',
      ko: '아니요. 기존 데이터는 보존되며 현재 플랜 한도를 초과하는 신규 생성만 제한됩니다.',
    },
  },
  {
    id: 'faq-09',
    question: {
      vi: 'Hồ sơ doanh nghiệp có thể nằm ở nhiều ngành nghề và tỉnh/thành không?',
      en: 'Can a single business belong to multiple industries and service provinces?',
      zh: '一家企业可以属于多个行业和服务省市吗？',
      ja: '1社が複数の業種や対応地域に所属できますか？',
      ko: '하나의 기업이 여러 업종과 서비스 지역에 속할 수 있나요?',
    },
    answer: {
      vi: 'Có. Mô hình dữ liệu của BIZBOX hỗ trợ quan hệ nhiều-nhiều giữa doanh nghiệp, ngành nghề, Contact Sphere, Power Team và tỉnh/thành hoặc khu vực phục vụ toàn quốc.',
      en: 'Yes. BIZBOX supports many-to-many relationships across businesses, industries, Contact Spheres, Power Teams, and nationwide service regions.',
      zh: '可以。BIZBOX 支持企业与行业、协作圈、Power Team 以及全国服务省市之间的多对多关联。',
      ja: 'はい。企業・業種・Contact Sphere・Power Team・全国対応エリア間の多対多リレーションに対応しています。',
      ko: '네. 기업, 업종, Contact Sphere, Power Team 및 전국 서비스 지역 간 다대다 관계를 지원합니다.',
    },
  },
  {
    id: 'faq-10',
    question: {
      vi: 'Thông tin gửi qua biểu mẫu đăng ký quan tâm được xử lý như thế nào?',
      en: 'How is data submitted via the Business Interest Form handled?',
      zh: '通过意向登记表提交的信息如何处理？',
      ja: '事前相談フォームの送信情報はどう扱われますか？',
      ko: '관심 등록 폼으로 제출한 정보는 어떻게 처리되나요?',
    },
    answer: {
      vi: 'Chúng tôi chỉ thu thập trường tối thiểu để liên hệ tư vấn. Tùy chọn nhận bản tin tiếp thị được tách riêng và không chọn sẵn. Dữ liệu không được ghi vào log hệ thống dưới dạng thông tin cá nhân thô.',
      en: 'Only minimal fields are collected to follow up on your inquiry. Marketing opt-in is separate and unchecked by default. Raw personal information is never logged.',
      zh: '仅收集联系咨询所需的最小字段。营销订阅选项独立且默认未勾选，系统日志不记录原始个人信息。',
      ja: 'ご相談対応に必要な最小限の項目のみ収集します。配信許諾は別チェックで初期値はオフです。生の個人情報はログに出力しません。',
      ko: '상담 연락에 필요한 최소 항목만 수집합니다. 마케팅 수신 동의는 분리되어 기본 미체크 상태이며 원본 개인정보는 로그에 기록하지 않습니다.',
    },
  },
  {
    id: 'faq-11',
    question: {
      vi: 'Chữ ROAR Coffee trong tài liệu hệ sinh thái có phải quyền lợi tặng cà phê miễn phí không?',
      en: 'Does ROAR Coffee in ecosystem docs mean free coffee for members?',
      zh: '生态资料中的 ROAR Coffee 代表赠送免费咖啡权益吗？',
      ja: 'エコシステム資料の ROAR Coffee は無料コーヒー特典のことですか？',
      ko: '생태계 자료의 ROAR Coffee는 무료 커피 혜택을 의미하나요?',
    },
    answer: {
      vi: 'Không. ROAR Coffee chỉ là ví dụ ngành cung ứng mẫu trong hệ sinh thái; không có cam kết tặng cà phê miễn phí hay ưu đãi thương mại chưa được phê duyệt.',
      en: 'No. ROAR Coffee is solely an illustrative supply-side example within the ecosystem and does not represent any free-coffee perk or approved discount.',
      zh: '不是。ROAR Coffee 仅作为生态供应链示例，不代表任何免费咖啡或已批准的商业优惠。',
      ja: 'いいえ。ROAR Coffee はエコシステム上の供給事例にすぎず、無料提供や承認済み特典を意味しません。',
      ko: '아니요. ROAR Coffee는 생태계 내 공급 사례일 뿐 무료 커피 제공이나 승인된 혜택을 의미하지 않습니다.',
    },
  },
  {
    id: 'faq-12',
    question: {
      vi: 'Tôi cần làm gì nếu muốn chuyển từ trải nghiệm sang vận hành doanh nghiệp thật?',
      en: 'How can my company move from exploration to real business onboarding?',
      zh: '如何从体验探索过渡到真实企业入驻？',
      ja: '閲覧・体験から実際の企業オンボーディングへ進むには？',
      ko: '탐색 단계에서 실제 기업 입점으로 전환하려면 어떻게 하나요?',
    },
    answer: {
      vi: 'Bạn có thể tạo tài khoản miễn phí, hoàn thiện hồ sơ doanh nghiệp, hoặc gửi biểu mẫu đăng ký quan tâm ngay trên trang này. Khi đội ngũ xác minh thông tin hợp lệ và kích hoạt phân hệ thương mại, chúng tôi sẽ thông báo lộ trình cụ thể.',
      en: 'Create a free account, complete your organization profile, or submit the interest form on this page. Our team will share onboarding steps once verification and commercial activation milestones are ready.',
      zh: '您可免费注册账号、完善企业资料或在本页提交意向表。完成核验及商业启用节点后，团队将通知具体上线流程。',
      ja: '無料アカウント登録、企業プロフィールの作成、または本ページの相談フォームからお申し込みください。確認・商用有効化の準備が整い次第ご案内します。',
      ko: '무료 계정 생성, 기업 프로필 작성 또는 이 페이지의 관심 등록 폼을 제출하세요. 검증 및 상업 활성화 단계가 준비되면 절차를 안내합니다.',
    },
  },
];

export type CommercialConversionEvent =
  | 'commercial_landing_viewed'
  | 'hero_primary_cta_clicked'
  | 'hero_secondary_cta_clicked'
  | 'category_grid_clicked'
  | 'pricing_plan_selected'
  | 'ecosystem_app_clicked'
  | 'faq_opened'
  | 'interest_form_started'
  | 'interest_form_submitted'
  | 'interest_form_failed'
  | 'register_navigation_clicked';

export function getCommercialPlanByCode(code: string): CommercialMembershipPlan | undefined {
  return COMMERCIAL_MEMBERSHIP_REGISTRY.find((p) => p.planCode === code || p.planId === code);
}

/**
 * Strictly validate an internal returnTo path against an allowlist of safe route prefixes.
 * Prevents open-redirect vulnerabilities (blocks //evil.com, http://, javascript:, etc.).
 */
const SAFE_RETURN_PREFIXES = [
  '/',
  '/gioi-thieu',
  '/about',
  '/pricing',
  '/directory',
  '/company-onboarding',
  '/company-studio',
  '/one-request',
  '/power-teams',
  '/contact-spheres',
  '/entitlements',
  '/integrations',
  '/integration-control',
  '/account',
  '/orders',
  '/bookings',
  '/messages',
  '/inbox',
  '/buyer',
  '/seller',
  '/crm',
  '/business',
  '/partner',
  '/founding-partner',
  '/project-room',
  '/affiliate',
  '/ads',
  '/revenue-fund',
  '/command-center',
  '/approvals',
  '/super-id',
  '/readiness',
  '/governance',
  '/admin',
  '/admin-center',
  '/data-acquisition',
  '/en/',
  '/zh/',
  '/ja/',
  '/ko/',
  '/vi/',
];

export function sanitizeReturnToPath(raw: string | null | undefined, fallback = '/'): string {
  if (!raw || typeof raw !== 'string') return fallback;
  const trimmed = raw.trim();
  if (!trimmed.startsWith('/') || trimmed.startsWith('//') || trimmed.includes('\\')) {
    return fallback;
  }
  const lower = trimmed.toLowerCase();
  if (lower.includes('javascript:') || lower.includes('data:') || lower.includes('http://') || lower.includes('https://')) {
    return fallback;
  }
  const pathname = trimmed.split('?')[0].split('#')[0] || '/';
  if (pathname === '/login' || pathname === '/register' || pathname === '/auth/callback') {
    return fallback;
  }
  const allowed = SAFE_RETURN_PREFIXES.some((prefix) =>
    prefix === '/' ? pathname === '/' : pathname === prefix || pathname.startsWith(`${prefix}/`) || (prefix.endsWith('/') && pathname.startsWith(prefix))
  );
  if (!allowed) return fallback;
  return pathname.slice(0, 200);
}

/**
 * Lightweight, privacy-safe client event recorder tagged honestly by environment mode.
 * Does NOT call any paid external analytics SDK or transmit PII.
 */
export function recordCommercialEvent(
  event: CommercialConversionEvent,
  payload: Record<string, string | number | boolean | null> = {},
  isDemo = true
): { event: CommercialConversionEvent; recordedAt: string; environment: 'DEMO' | 'PILOT'; payload: Record<string, string | number | boolean | null> } {
  const entry = {
    event,
    recordedAt: new Date().toISOString(),
    environment: (isDemo ? 'DEMO' : 'PILOT') as 'DEMO' | 'PILOT',
    payload,
  };
  if (typeof window !== 'undefined') {
    try {
      const key = 'bizbox_v23_commercial_events';
      const prev = JSON.parse(window.sessionStorage.getItem(key) || '[]');
      const next = Array.isArray(prev) ? [entry, ...prev].slice(0, 50) : [entry];
      window.sessionStorage.setItem(key, JSON.stringify(next));
    } catch {
      // sessionStorage may be blocked in strict privacy contexts
    }
  }
  return entry;
}
