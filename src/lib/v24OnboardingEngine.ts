/**
 * BIZBOX 360 V24.0 — Universal Business Onboarding Engine (20 Forms, OB01–OB20)
 *
 * Security & Integrity Guarantees:
 * - Zero auto-grant of platform admin or commercial billing privileges.
 * - Strict verification provenance separation: self_declared | checked | verified.
 * - Explicit workflow state machine; blocks self-approval.
 * - Private document metadata validation (MIME allowlist, <= 10 MB, no traversal).
 * - Deduplication by normalized tax ID, email, or business slug.
 */
import type { Locale } from '../data/types';

export type OnboardingCategory =
  | 'account'
  | 'commerce'
  | 'supply'
  | 'space_rental'
  | 'ecosystem';

export type OnboardingWorkflowStatus =
  | 'draft'
  | 'submitted'
  | 'under_review'
  | 'info_required'
  | 'approved'
  | 'rejected'
  | 'suspended';

export type VerificationProvenance = 'self_declared' | 'checked' | 'verified';

export type OnboardingDocType =
  | 'business_license'
  | 'tax_certificate'
  | 'brand_authorization'
  | 'representative_id'
  | 'quality_certificate'
  | 'capability_profile'
  | 'other_supporting';

export interface LocalizedText5 {
  vi: string;
  en: string;
  zh: string;
  ja: string;
  ko: string;
}

export interface OnboardingFieldDef {
  key: string;
  type: 'text' | 'number' | 'select' | 'url' | 'textarea';
  required: boolean;
  label: LocalizedText5;
  placeholder?: string;
  options?: Array<{ value: string; label: LocalizedText5 }>;
}

export interface OnboardingFormDef {
  formId: string;
  slug: string;
  category: OnboardingCategory;
  targetWorkspaceRoute: string;
  title: LocalizedText5;
  summary: LocalizedText5;
  requiredDocs: OnboardingDocType[];
  dynamicFields: OnboardingFieldDef[];
  autoGrantsAdmin: false;
  autoGrantsCommercial: false;
  defaultProvenance: 'self_declared';
}

const F_CAPACITY: OnboardingFieldDef = {
  key: 'monthlyCapacity',
  type: 'text',
  required: true,
  label: {
    vi: 'Năng lực cung ứng hàng tháng',
    en: 'Monthly supply capacity',
    zh: '月度供应能力',
    ja: '月間供給能力',
    ko: '월간 공급 능력',
  },
};

const F_SERVICE_AREA: OnboardingFieldDef = {
  key: 'serviceArea',
  type: 'text',
  required: true,
  label: {
    vi: 'Khu vực phục vụ',
    en: 'Service coverage area',
    zh: '服务覆盖区域',
    ja: '対応エリア',
    ko: '서비스 지역',
  },
};

const F_SPECIALTY: OnboardingFieldDef = {
  key: 'primarySpecialty',
  type: 'text',
  required: true,
  label: {
    vi: 'Lĩnh vực / Nhóm sản phẩm chính',
    en: 'Primary specialty / category',
    zh: '主营行业或品类',
    ja: '主な専門分野・カテゴリ',
    ko: '주요 전문 분야 / 카테고리',
  },
};

const F_MOQ: OnboardingFieldDef = {
  key: 'typicalMoq',
  type: 'text',
  required: false,
  label: {
    vi: 'Số lượng đặt tối thiểu tham khảo (MOQ)',
    en: 'Typical MOQ',
    zh: '参考起订量 (MOQ)',
    ja: '参考最小発注数量 (MOQ)',
    ko: '참고 최소 주문 수량 (MOQ)',
  },
};

const F_EXPERIENCE_YEARS: OnboardingFieldDef = {
  key: 'yearsOperating',
  type: 'number',
  required: false,
  label: {
    vi: 'Số năm hoạt động',
    en: 'Years operating',
    zh: '经营年限',
    ja: '事業年数',
    ko: '업력(년)',
  },
};

const F_CERTIFICATIONS: OnboardingFieldDef = {
  key: 'certificationsNote',
  type: 'textarea',
  required: false,
  label: {
    vi: 'Chứng nhận, tiêu chuẩn hoặc hồ sơ năng lực',
    en: 'Certifications, standards, or capability notes',
    zh: '资质证书、标准或能力说明',
    ja: '認証・規格・能力概要',
    ko: '인증, 표준 또는 역량 설명',
  },
};

const L5 = (vi: string, en: string, zh: string, ja: string, ko: string): LocalizedText5 => ({
  vi,
  en,
  zh,
  ja,
  ko,
});

export const UNIVERSAL_ONBOARDING_FORMS_20: OnboardingFormDef[] = [
  {
    formId: 'OB01',
    slug: 'individual-account',
    category: 'account',
    targetWorkspaceRoute: '/account',
    title: L5('Tài khoản cá nhân', 'Individual Account', '个人账号注册', '個人アカウント登録', '개인 계정 등록'),
    summary: L5(
      'Khởi tạo tài khoản thống nhất để mua sắm, lưu danh bạ và tham gia mạng lưới.',
      'Create a unified account to browse, save suppliers, and join the network.',
      '创建统一账号以浏览、收藏供应商并加入商业网络。',
      '統合アカウントを作成し、検索・保存・ネットワーク参加ができます。',
      '통합 계정을 생성해 공급사 저장 및 네트워크에 참여하세요.'
    ),
    requiredDocs: [],
    dynamicFields: [F_SPECIALTY, F_SERVICE_AREA],
    autoGrantsAdmin: false,
    autoGrantsCommercial: false,
    defaultProvenance: 'self_declared',
  },
  {
    formId: 'OB02',
    slug: 'buyer-business',
    category: 'account',
    targetWorkspaceRoute: '/buyer',
    title: L5('Doanh nghiệp mua hàng', 'Buyer Business', '采购企业注册', '購買企業登録', '구매 기업 등록'),
    summary: L5(
      'Gửi RFQ, quản lý ngân sách, phê duyệt nội bộ và mua hàng định kỳ.',
      'Issue RFQs, manage budgets, run internal approvals, and schedule recurring procurement.',
      '发起询价、管理预算、内部审批及周期性采购。',
      'RFQ発行、予算管理、社内承認、定期購買に対応。',
      'RFQ 발송, 예산 관리, 내부 승인 및 정기 구매를 지원합니다.'
    ),
    requiredDocs: ['business_license'],
    dynamicFields: [F_SPECIALTY, F_SERVICE_AREA, F_EXPERIENCE_YEARS],
    autoGrantsAdmin: false,
    autoGrantsCommercial: false,
    defaultProvenance: 'self_declared',
  },
  {
    formId: 'OB03',
    slug: 'supplier',
    category: 'commerce',
    targetWorkspaceRoute: '/seller',
    title: L5('Nhà cung cấp', 'Supplier', '供应商入驻', 'サプライヤー登録', '공급사 입점'),
    summary: L5(
      'Mở gian hàng B2B, đăng bảng giá theo số lượng và nhận yêu cầu báo giá.',
      'Launch a B2B showroom, publish tiered pricing, and respond to RFQs.',
      '开设B2B展厅、发布阶梯价并响应询价。',
      'B2Bショールームを開設し、数量別価格の公開やRFQ対応が可能。',
      'B2B 쇼룸을 열고 수량별 단가표 공개 및 RFQ에 응답하세요.'
    ),
    requiredDocs: ['business_license', 'tax_certificate'],
    dynamicFields: [F_SPECIALTY, F_CAPACITY, F_MOQ, F_SERVICE_AREA],
    autoGrantsAdmin: false,
    autoGrantsCommercial: false,
    defaultProvenance: 'self_declared',
  },
  {
    formId: 'OB04',
    slug: 'manufacturer',
    category: 'commerce',
    targetWorkspaceRoute: '/factory',
    title: L5('Nhà sản xuất', 'Manufacturer', '生产厂家入驻', 'メーカー・工場登録', '제조사 입점'),
    summary: L5(
      'Giới thiệu năng lực xưởng, OEM/ODM, chứng nhận chất lượng và MOQ.',
      'Showcase factory lines, OEM/ODM capacity, quality certifications, and MOQ.',
      '展示工厂产能、OEM/ODM、质量认证与起订量。',
      '工場ライン、OEM/ODM能力、品質認証、MOQを紹介。',
      '공장 생산능력, OEM/ODM, 품질 인증 및 MOQ를 등록하세요.'
    ),
    requiredDocs: ['business_license', 'quality_certificate', 'capability_profile'],
    dynamicFields: [F_SPECIALTY, F_CAPACITY, F_MOQ, F_CERTIFICATIONS],
    autoGrantsAdmin: false,
    autoGrantsCommercial: false,
    defaultProvenance: 'self_declared',
  },
  {
    formId: 'OB05',
    slug: 'distributor',
    category: 'commerce',
    targetWorkspaceRoute: '/distribution',
    title: L5('Nhà phân phối', 'Distributor', '分销商入驻', 'ディストリビューター登録', '유통사 입점'),
    summary: L5(
      'Kết nối nguồn hàng ủy quyền, kênh đại lý và phạm vi giao hàng liên vùng.',
      'Connect authorized supply, reseller channels, and regional fulfillment.',
      '对接授权货源、经销渠道与区域履约能力。',
      '正規仕入れ先、販売代理チャネル、地域配送網を連携。',
      '정품 공급망, 대리점 채널 및 권역별 배송 역량을 연결하세요.'
    ),
    requiredDocs: ['business_license', 'brand_authorization'],
    dynamicFields: [F_SPECIALTY, F_SERVICE_AREA, F_CAPACITY],
    autoGrantsAdmin: false,
    autoGrantsCommercial: false,
    defaultProvenance: 'self_declared',
  },
  {
    formId: 'OB06',
    slug: 'dealer-agent',
    category: 'commerce',
    targetWorkspaceRoute: '/distribution',
    title: L5('Đại lý kinh doanh', 'Dealer / Agent', '经销商/代理注册', '販売代理店登録', '대리점 등록'),
    summary: L5(
      'Đăng ký mạng lưới đại lý bán hàng, trưng bày sản phẩm và chăm sóc địa bàn.',
      'Join the authorized dealer network for local sales and customer care.',
      '加入区域代理网络，开展本地销售与客户服务。',
      '地域販売と顧客サポートを担う代理店ネットワークに参加。',
      '지역 영업 및 고객 관리를 담당하는 대리점 네트워크에 참여하세요.'
    ),
    requiredDocs: ['business_license'],
    dynamicFields: [F_SPECIALTY, F_SERVICE_AREA, F_EXPERIENCE_YEARS],
    autoGrantsAdmin: false,
    autoGrantsCommercial: false,
    defaultProvenance: 'self_declared',
  },
  {
    formId: 'OB07',
    slug: 'brand-owner',
    category: 'commerce',
    targetWorkspaceRoute: '/brand-center',
    title: L5('Chủ sở hữu thương hiệu', 'Brand Owner', '品牌方入驻', 'ブランドオーナー登録', '브랜드사 입점'),
    summary: L5(
      'Xây dựng hồ sơ thương hiệu chính hãng, bảo vệ quyền sở hữu và mở rộng phân phối.',
      'Build an official brand hub, document authorization, and expand distribution.',
      '建立官方品牌中心、登记授权证明并拓展分销。',
      '公式ブランドページを構築し、正規販売網を拡大。',
      '공식 브랜드관을 구축하고 정품 인증 및 유통을 확대하세요.'
    ),
    requiredDocs: ['business_license', 'brand_authorization'],
    dynamicFields: [F_SPECIALTY, F_CERTIFICATIONS, F_SERVICE_AREA],
    autoGrantsAdmin: false,
    autoGrantsCommercial: false,
    defaultProvenance: 'self_declared',
  },
  {
    formId: 'OB08',
    slug: 'importer',
    category: 'commerce',
    targetWorkspaceRoute: '/global-directory',
    title: L5('Nhà nhập khẩu', 'Importer', '进口商入驻', '輸入事業者登録', '수입사 입점'),
    summary: L5(
      'Kết nối nguồn cung quốc tế, thủ tục hải quan và kênh phân phối nội địa.',
      'Connect global sourcing, import compliance, and domestic distribution.',
      '对接国际货源、进口清关与国内分销渠道。',
      '海外調達・輸入手続き・国内流通を連携。',
      '해외 소싱, 통관 역량 및 국내 유통망을 연결하세요.'
    ),
    requiredDocs: ['business_license', 'tax_certificate'],
    dynamicFields: [F_SPECIALTY, F_SERVICE_AREA, F_CERTIFICATIONS],
    autoGrantsAdmin: false,
    autoGrantsCommercial: false,
    defaultProvenance: 'self_declared',
  },
  {
    formId: 'OB09',
    slug: 'exporter',
    category: 'commerce',
    targetWorkspaceRoute: '/vn-korea',
    title: L5('Nhà xuất khẩu', 'Exporter', '出口商入驻', '輸出事業者登録', '수출사 입점'),
    summary: L5(
      'Quảng bá sản phẩm Việt Nam tới đối tác Hàn Quốc, Nhật Bản, Trung Quốc và quốc tế.',
      'Promote Vietnamese products to Korea, Japan, China, and global B2B buyers.',
      '向韩国、日本、中国及全球采购商推广越南产品。',
      'ベトナム製品を韓国・日本・中国・海外バイヤーへ発信。',
      '베트남 제품을 한국, 일본, 중국 및 글로벌 바이어에게 소개하세요.'
    ),
    requiredDocs: ['business_license', 'quality_certificate'],
    dynamicFields: [F_SPECIALTY, F_CAPACITY, F_MOQ, F_CERTIFICATIONS],
    autoGrantsAdmin: false,
    autoGrantsCommercial: false,
    defaultProvenance: 'self_declared',
  },
  {
    formId: 'OB10',
    slug: 'service-provider',
    category: 'supply',
    targetWorkspaceRoute: '/services',
    title: L5('Đơn vị cung cấp dịch vụ', 'Service Provider', '服务商入驻', 'サービス提供者登録', '서비스 제공사 입점'),
    summary: L5(
      'Đăng gói dịch vụ doanh nghiệp: pháp lý, kế toán, tiếp thị, nhân sự và vận hành.',
      'List business services spanning legal, accounting, marketing, HR, and ops.',
      '发布企业服务：法务、财税、营销、人力与运营。',
      '法務・会計・マーケ・人事・運用など法人サービスを掲載。',
      '법무, 회계, 마케팅, 인사, 운영 등 B2B 서비스를 등록하세요.'
    ),
    requiredDocs: ['business_license', 'capability_profile'],
    dynamicFields: [F_SPECIALTY, F_SERVICE_AREA, F_EXPERIENCE_YEARS],
    autoGrantsAdmin: false,
    autoGrantsCommercial: false,
    defaultProvenance: 'self_declared',
  },
  {
    formId: 'OB11',
    slug: 'stationery-supplier',
    category: 'supply',
    targetWorkspaceRoute: '/shopping',
    title: L5('Nhà cung cấp văn phòng phẩm', 'Office Stationery Supplier', '办公用品供应商', '事務用品サプライヤー', '사무용품 공급사'),
    summary: L5(
      'Cung ứng văn phòng phẩm, vật tư tiêu hao và gói đặt hàng định kỳ cho doanh nghiệp.',
      'Supply stationery, consumables, and recurring corporate replenishment bundles.',
      '提供文具、办公耗材及企业定期补货套餐。',
      '文房具・消耗品・法人向け定期補充パックを提供。',
      '사무용품, 소모품 및 기업 정기 납품 패키지를 등록하세요.'
    ),
    requiredDocs: ['business_license'],
    dynamicFields: [F_CAPACITY, F_MOQ, F_SERVICE_AREA],
    autoGrantsAdmin: false,
    autoGrantsCommercial: false,
    defaultProvenance: 'self_declared',
  },
  {
    formId: 'OB12',
    slug: 'food-beverage-supplier',
    category: 'supply',
    targetWorkspaceRoute: '/shopping',
    title: L5('Nhà cung cấp thực phẩm & đồ uống', 'F&B Supplier', '食品饮料供应商', '食品・飲料サプライヤー', '식음료 공급사'),
    summary: L5(
      'Cung ứng cà phê, trà, nước uống và giải pháp khu pantry văn phòng đạt chuẩn vệ sinh.',
      'Supply coffee, tea, beverages, and office pantry programs with food-safety proof.',
      '提供咖啡、茶饮及符合卫生标准的办公茶水间方案。',
      'コーヒー・飲料・オフィス向けパントリー商材を衛生証明付きで提供。',
      '커피, 음료 및 오피스 팬트리 솔루션을 위생 서류와 함께 등록하세요.'
    ),
    requiredDocs: ['business_license', 'quality_certificate'],
    dynamicFields: [F_SPECIALTY, F_CAPACITY, F_CERTIFICATIONS],
    autoGrantsAdmin: false,
    autoGrantsCommercial: false,
    defaultProvenance: 'self_declared',
  },
  {
    formId: 'OB13',
    slug: 'office-space-provider',
    category: 'space_rental',
    targetWorkspaceRoute: '/office-space',
    title: L5('Đơn vị cho thuê văn phòng', 'Office Space Provider', '办公场地出租方', 'オフィス賃貸事業者', '오피스 임대사'),
    summary: L5(
      'Đăng tòa nhà, văn phòng trọn gói, phòng họp và chỗ ngồi làm việc theo giờ/tháng.',
      'List offices, meeting rooms, and coworking seats by hour, day, or month.',
      '发布写字楼、会议室与按时/按月租赁工位。',
      'オフィス・会議室・コワーキング空間を時間/月額で掲載。',
      '오피스, 회의실 및 공유 좌석을 시간/월 단위로 등록하세요.'
    ),
    requiredDocs: ['business_license', 'other_supporting'],
    dynamicFields: [F_SERVICE_AREA, F_CAPACITY, F_CERTIFICATIONS],
    autoGrantsAdmin: false,
    autoGrantsCommercial: false,
    defaultProvenance: 'self_declared',
  },
  {
    formId: 'OB14',
    slug: 'equipment-rental',
    category: 'space_rental',
    targetWorkspaceRoute: '/rental',
    title: L5('Đơn vị cho thuê thiết bị', 'Equipment Rental Partner', '设备租赁服务商', '機器レンタル事業者', '장비 렌탈사'),
    summary: L5(
      'Cho thuê máy in, thiết bị hội nghị, máy chiếu, máy pha cà phê và thiết bị văn phòng.',
      'Rent printers, AV gear, projectors, coffee machines, and office hardware.',
      '出租打印机、会议设备、投影仪、咖啡机等办公设备。',
      '複合機・会議機器・プロジェクター・コーヒーマシン等をレンタル提供。',
      '복합기, 회의 장비, 프로젝터, 커피 머신 등 장비를 등록하세요.'
    ),
    requiredDocs: ['business_license'],
    dynamicFields: [F_SPECIALTY, F_SERVICE_AREA, F_CAPACITY],
    autoGrantsAdmin: false,
    autoGrantsCommercial: false,
    defaultProvenance: 'self_declared',
  },
  {
    formId: 'OB15',
    slug: 'logistics-partner',
    category: 'space_rental',
    targetWorkspaceRoute: '/commerce',
    title: L5('Đối tác vận chuyển & kho vận', 'Logistics Partner', '物流与仓储合作伙伴', '物流・倉庫パートナー', '물류 파트너'),
    summary: L5(
      'Hỗ trợ giao hàng nội địa, vận tải liên tỉnh, kho bãi và thủ tục xuất nhập khẩu.',
      'Offer domestic delivery, freight, warehousing, and cross-border customs support.',
      '提供同城配送、干线运输、仓储及跨境清关服务。',
      '国内配送・幹線輸送・倉庫・輸出入通関を支援。',
      '국내 배송, 화물 운송, 창고 및 수출입 통관을 지원하세요.'
    ),
    requiredDocs: ['business_license', 'capability_profile'],
    dynamicFields: [F_SERVICE_AREA, F_CAPACITY, F_CERTIFICATIONS],
    autoGrantsAdmin: false,
    autoGrantsCommercial: false,
    defaultProvenance: 'self_declared',
  },
  {
    formId: 'OB16',
    slug: 'expert-consultant',
    category: 'supply',
    targetWorkspaceRoute: '/services',
    title: L5('Chuyên gia & tư vấn', 'Expert & Consultant', '专家与顾问', '専門家・コンサルタント', '전문가 및 컨설턴트'),
    summary: L5(
      'Cung cấp tư vấn chiến lược, chuyển đổi số, tài chính, pháp chế và đào tạo doanh nghiệp.',
      'Offer strategy, digital transformation, finance, legal, and corporate training.',
      '提供战略、数字化、财务、法务及企业培训咨询。',
      '戦略・DX・財務・法務・企業研修の専門支援を提供。',
      '전략, 디지털 전환, 재무, 법무 및 기업 교육을 제공하세요.'
    ),
    requiredDocs: ['capability_profile'],
    dynamicFields: [F_SPECIALTY, F_EXPERIENCE_YEARS, F_CERTIFICATIONS],
    autoGrantsAdmin: false,
    autoGrantsCommercial: false,
    defaultProvenance: 'self_declared',
  },
  {
    formId: 'OB17',
    slug: 'affiliate-collaborator',
    category: 'ecosystem',
    targetWorkspaceRoute: '/affiliate',
    title: L5('Cộng tác viên giới thiệu', 'Collaborator / Affiliate', '推荐合作者', '紹介パートナー', '제휴 협력자'),
    summary: L5(
      'Giới thiệu doanh nghiệp và khách hàng theo cơ chế 1 cấp minh bạch (không chi trả tự động).',
      'Submit transparent single-tier referrals (no automatic live payout enabled).',
      '按透明单层机制推荐企业与客户（未开启自动真实结算）。',
      '透明な1階層紹介（自動実支払いは無効）。',
      '투명한 1단계 추천 참여 (자동 실지급 비활성화).'
    ),
    requiredDocs: [],
    dynamicFields: [F_SPECIALTY, F_SERVICE_AREA],
    autoGrantsAdmin: false,
    autoGrantsCommercial: false,
    defaultProvenance: 'self_declared',
  },
  {
    formId: 'OB18',
    slug: 'contact-sphere-partner',
    category: 'ecosystem',
    targetWorkspaceRoute: '/contact-spheres',
    title: L5('Đối tác nhóm ngành liên kết', 'Contact Sphere Partner', '互补行业圈合作伙伴', 'コンタクトスフィア提携', '컨택트 스피어 파트너'),
    summary: L5(
      'Tham gia nhóm ngành bổ trợ không cạnh tranh trực tiếp để trao đổi cơ hội kinh doanh.',
      'Join complementary non-competing sectors to share qualified business introductions.',
      '加入非直接竞争的互补行业圈，共享高质量商机。',
      '非競合の補完業種グループで質の高い紹介を交換。',
      '비경쟁 보완 업종 그룹에서 검증된 사업 기회를 공유하세요.'
    ),
    requiredDocs: ['business_license'],
    dynamicFields: [F_SPECIALTY, F_SERVICE_AREA, F_EXPERIENCE_YEARS],
    autoGrantsAdmin: false,
    autoGrantsCommercial: false,
    defaultProvenance: 'self_declared',
  },
  {
    formId: 'OB19',
    slug: 'power-team-member',
    category: 'ecosystem',
    targetWorkspaceRoute: '/power-teams',
    title: L5('Thành viên nhóm giải pháp liên minh', 'Power Team Member', '联合解决方案小组成员', 'パワーチーム参加', '파워팀 멤버'),
    summary: L5(
      'Phối hợp cùng các đối tác liên quan để xây dựng gói giải pháp trọn gói và cùng báo giá.',
      'Collaborate with complementary partners to co-build bundled solutions and quotes.',
      '与互补伙伴协作打造打包方案并联合报价。',
      '補完パートナーと共同でパッケージ提案・見積を実施。',
      '보완 파트너와 협업하여 통합 솔루션 및 공동 견적을 구성하세요.'
    ),
    requiredDocs: ['business_license', 'capability_profile'],
    dynamicFields: [F_SPECIALTY, F_SERVICE_AREA, F_CERTIFICATIONS],
    autoGrantsAdmin: false,
    autoGrantsCommercial: false,
    defaultProvenance: 'self_declared',
  },
  {
    formId: 'OB20',
    slug: 'tim-ecosystem-partner',
    category: 'ecosystem',
    targetWorkspaceRoute: '/integration-control',
    title: L5('Đối tác hệ sinh thái TIM', 'TIM Ecosystem Partner', 'TIM 生态合作伙伴', 'TIM エコシステム提携', 'TIM 생태계 파트너'),
    summary: L5(
      'Đề xuất kết nối kỹ thuật với TIM TECH HUB, NEXO ERP, VinaOffice, SOCIVI, ROAR Coffee, VietSource.',
      'Propose technical integration with TIM TECH HUB, NEXO ERP, VinaOffice, SOCIVI, ROAR Coffee, VietSource.',
      '申请与 TIM TECH HUB、NEXO ERP、VinaOffice、SOCIVI、ROAR Coffee、VietSource 技术对接。',
      'TIM TECH HUB・NEXO ERP・VinaOffice・SOCIVI・ROAR Coffee・VietSource との連携を申請。',
      'TIM TECH HUB, NEXO ERP, VinaOffice, SOCIVI, ROAR Coffee, VietSource 연동을 신청하세요.'
    ),
    requiredDocs: ['business_license', 'capability_profile'],
    dynamicFields: [F_SPECIALTY, F_SERVICE_AREA, F_CERTIFICATIONS],
    autoGrantsAdmin: false,
    autoGrantsCommercial: false,
    defaultProvenance: 'self_declared',
  },
];

export const ALLOWED_ONBOARDING_TRANSITIONS: Record<OnboardingWorkflowStatus, OnboardingWorkflowStatus[]> = {
  draft: ['draft', 'submitted'],
  submitted: ['under_review', 'info_required', 'rejected'],
  under_review: ['info_required', 'approved', 'rejected', 'suspended'],
  info_required: ['submitted', 'under_review', 'rejected'],
  approved: ['suspended'],
  rejected: ['submitted'],
  suspended: ['under_review', 'approved'],
};

const ADMIN_ONLY_TARGET_STATUSES = new Set<OnboardingWorkflowStatus>([
  'under_review',
  'info_required',
  'approved',
  'rejected',
  'suspended',
]);

export function getOnboardingFormBySlug(slug: string): OnboardingFormDef | undefined {
  return UNIVERSAL_ONBOARDING_FORMS_20.find((f) => f.slug === slug || f.formId === slug.toUpperCase());
}

export function normalizeTaxId(raw: string | undefined | null): string {
  return String(raw || '').replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, 32);
}

export interface OnboardingSubmissionInput {
  formId: string;
  applicantEmail: string;
  legalName?: string;
  brandName?: string;
  taxId?: string;
  provinceCode?: string;
  businessSlug?: string;
  isClaimRequest?: boolean;
  claimTargetOrgId?: string;
  locale?: Locale;
  payload?: Record<string, unknown>;
}

export interface OnboardingValidationResult {
  ok: boolean;
  errors: string[];
  sanitized?: {
    formId: string;
    formSlug: string;
    applicantEmail: string;
    legalName: string;
    brandName: string;
    normalizedTaxId: string | null;
    provinceCode: string;
    businessSlug: string | null;
    isClaimRequest: boolean;
    claimTargetOrgId: string | null;
    locale: Locale;
    payload: Record<string, string | number>;
    autoGrantsAdmin: false;
    autoGrantsCommercial: false;
    verificationProvenance: 'self_declared';
  };
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const SAFE_LOCALE = new Set<Locale>(['vi', 'en', 'zh', 'ja', 'ko']);
const DISALLOWED_KEYS = new Set(['__proto__', 'constructor', 'prototype', 'role', 'isAdmin', 'isPlatformAdmin', 'verified']);

export function validateOnboardingSubmission(
  input: OnboardingSubmissionInput,
  mode: 'draft' | 'submit'
): OnboardingValidationResult {
  const errors: string[] = [];
  const form = UNIVERSAL_ONBOARDING_FORMS_20.find((f) => f.formId === input.formId || f.slug === input.formId);
  if (!form) {
    return { ok: false, errors: ['INVALID_FORM_ID'] };
  }

  const email = String(input.applicantEmail || '').trim().toLowerCase();
  if (!EMAIL_RE.test(email)) {
    errors.push('INVALID_EMAIL');
  }

  const legalName = String(input.legalName || '').trim().slice(0, 160);
  const brandName = String(input.brandName || '').trim().slice(0, 120);
  const normalizedTaxId = normalizeTaxId(input.taxId) || null;
  const provinceCode = String(input.provinceCode || '').trim().slice(0, 40);
  const businessSlug = String(input.businessSlug || '').trim().toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 80) || null;
  const claimTargetOrgId = String(input.claimTargetOrgId || '').trim().slice(0, 80) || null;
  const isClaimRequest = Boolean(input.isClaimRequest);
  const locale: Locale = input.locale && SAFE_LOCALE.has(input.locale) ? input.locale : 'vi';

  if (mode === 'submit') {
    if (form.formId !== 'OB01' && legalName.length < 2) errors.push('LEGAL_NAME_REQUIRED');
    if (isClaimRequest && !claimTargetOrgId) errors.push('CLAIM_TARGET_REQUIRED');
  }

  const safePayload: Record<string, string | number> = {};
  if (input.payload && typeof input.payload === 'object') {
    for (const [k, v] of Object.entries(input.payload)) {
      if (DISALLOWED_KEYS.has(k) || k.length > 64) continue;
      if (typeof v === 'number' && Number.isFinite(v)) safePayload[k] = v;
      else if (typeof v === 'string') safePayload[k] = v.trim().slice(0, 1000);
    }
  }

  if (mode === 'submit') {
    for (const field of form.dynamicFields) {
      if (field.required) {
        const val = safePayload[field.key];
        if (val === undefined || val === null || String(val).trim().length < 2) {
          errors.push(`FIELD_REQUIRED:${field.key}`);
        }
      }
    }
  }

  if (errors.length > 0) return { ok: false, errors };

  return {
    ok: true,
    errors: [],
    sanitized: {
      formId: form.formId,
      formSlug: form.slug,
      applicantEmail: email,
      legalName,
      brandName,
      normalizedTaxId,
      provinceCode,
      businessSlug,
      isClaimRequest,
      claimTargetOrgId: isClaimRequest ? claimTargetOrgId : null,
      locale,
      payload: safePayload,
      autoGrantsAdmin: false,
      autoGrantsCommercial: false,
      verificationProvenance: 'self_declared',
    },
  };
}

export interface DuplicateCandidateRecord {
  id: string;
  normalizedTaxId?: string | null;
  applicantEmail?: string | null;
  businessSlug?: string | null;
}

export function detectOnboardingDuplicates(
  existing: DuplicateCandidateRecord[],
  candidate: { normalizedTaxId?: string | null; applicantEmail?: string | null; businessSlug?: string | null; formId?: string }
): { hasDuplicate: boolean; reasons: Array<'tax_id' | 'email' | 'slug'>; matchedIds: string[] } {
  const reasons = new Set<'tax_id' | 'email' | 'slug'>();
  const matchedIds = new Set<string>();
  const tax = normalizeTaxId(candidate.normalizedTaxId);
  const email = String(candidate.applicantEmail || '').trim().toLowerCase();
  const slug = String(candidate.businessSlug || '').trim().toLowerCase();

  for (const row of existing) {
    if (tax && row.normalizedTaxId && normalizeTaxId(row.normalizedTaxId) === tax) {
      reasons.add('tax_id');
      matchedIds.add(row.id);
    }
    if (slug && row.businessSlug && row.businessSlug.trim().toLowerCase() === slug) {
      reasons.add('slug');
      matchedIds.add(row.id);
    }
    if (email && row.applicantEmail && row.applicantEmail.trim().toLowerCase() === email) {
      reasons.add('email');
      matchedIds.add(row.id);
    }
  }

  return {
    hasDuplicate: matchedIds.size > 0,
    reasons: [...reasons],
    matchedIds: [...matchedIds],
  };
}

export function canTransitionOnboardingStatus(params: {
  from: OnboardingWorkflowStatus;
  to: OnboardingWorkflowStatus;
  actorIsPlatformAdmin: boolean;
  actorMfaAal2: boolean;
  actorUserId?: string | null;
  ownerUserId?: string | null;
  evidenceNote?: string;
}): { allowed: boolean; reasonCode: string } {
  const allowedTargets = ALLOWED_ONBOARDING_TRANSITIONS[params.from] ?? [];
  if (!allowedTargets.includes(params.to)) {
    return { allowed: false, reasonCode: 'INVALID_STATUS_TRANSITION' };
  }
  if (ADMIN_ONLY_TARGET_STATUSES.has(params.to)) {
    if (!params.actorIsPlatformAdmin) {
      return { allowed: false, reasonCode: 'PLATFORM_ADMIN_REQUIRED' };
    }
    if (!params.actorMfaAal2) {
      return { allowed: false, reasonCode: 'MFA_AAL2_REQUIRED' };
    }
    if (params.to === 'approved' && !String(params.actorUserId || '').trim()) {
      return { allowed: false, reasonCode: 'REVIEWER_REQUIRED' };
    }
    if (params.actorUserId && params.ownerUserId && params.actorUserId === params.ownerUserId && params.to === 'approved') {
      return { allowed: false, reasonCode: 'SELF_APPROVAL_BLOCKED' };
    }
    if ((params.to === 'approved' || params.to === 'rejected') && String(params.evidenceNote || '').trim().length < 5) {
      return { allowed: false, reasonCode: 'REVIEW_EVIDENCE_REQUIRED' };
    }
  }
  return { allowed: true, reasonCode: 'OK' };
}

const ALLOWED_DOC_MIMES = new Set(['application/pdf', 'image/png', 'image/jpeg', 'image/webp']);
const BLOCKED_EXTENSIONS_RE = /\.(exe|sh|bat|cmd|js|mjs|ts|html|htm|svg|php|py|rb|zip)$/i;
export const MAX_VERIFICATION_DOC_BYTES = 10 * 1024 * 1024;

export interface DocumentUploadMetaInput {
  applicationId: string;
  storageBucket?: string;
  storagePath: string;
  documentType: OnboardingDocType;
  originalFilename: string;
  mimeType: string;
  sizeBytes: number;
  sha256Checksum?: string | null;
}

export function validateVerificationDocumentMeta(input: DocumentUploadMetaInput): {
  ok: boolean;
  errors: string[];
} {
  const errors: string[] = [];
  if (!input.applicationId || input.applicationId.trim().length < 3) errors.push('INVALID_APPLICATION_ID');
  if (input.storageBucket && input.storageBucket !== 'private-verification-docs') errors.push('INVALID_BUCKET');
  const sp = String(input.storagePath || '').trim();
  if (!sp || sp.length < 5 || sp.includes('..') || sp.startsWith('/') || sp.includes('\\')) errors.push('INVALID_STORAGE_PATH');
  const fname = String(input.originalFilename || '').trim();
  if (!fname || fname.includes('..') || BLOCKED_EXTENSIONS_RE.test(fname)) errors.push('DISALLOWED_FILENAME');
  if (!ALLOWED_DOC_MIMES.has(String(input.mimeType || '').toLowerCase())) errors.push('DISALLOWED_MIME_TYPE');
  if (!Number.isFinite(input.sizeBytes) || input.sizeBytes <= 0 || input.sizeBytes > MAX_VERIFICATION_DOC_BYTES) {
    errors.push('INVALID_FILE_SIZE');
  }
  if (input.sha256Checksum && !/^[a-fA-F0-9]{64}$/.test(input.sha256Checksum)) {
    errors.push('INVALID_CHECKSUM');
  }
  return { ok: errors.length === 0, errors };
}

export interface RoarCoffeeAcceptanceStep {
  stepId: string;
  route: string;
  title: LocalizedText5;
  verificationCriteria: string;
  isolatedDemoFixture: true;
  touchesRealRoarRecord: false;
}

export const ROAR_COFFEE_CUSTOMER_ZERO_STEPS: RoarCoffeeAcceptanceStep[] = [
  {
    stepId: 'RC-01',
    route: '/onboarding/food-beverage-supplier',
    title: L5('Đăng ký / yêu cầu sở hữu hồ sơ thử nghiệm', 'Register or claim isolated test profile', '注册或认领隔离测试档案', '隔離テストプロフィールの登録・申請', '격리 테스트 프로필 등록/소유권 요청'),
    verificationCriteria: 'Creates OB12 draft with self_declared provenance; zero overwrite of real ROAR Coffee profile.',
    isolatedDemoFixture: true,
    touchesRealRoarRecord: false,
  },
  {
    stepId: 'RC-02',
    route: '/company/roar-coffee-roastery',
    title: L5('Xem showroom & hồ sơ thương hiệu mẫu', 'Inspect showroom & brand profile', '查看品牌展厅与档案', 'ショールーム・ブランド確認', '쇼룸 및 브랜드 프로필 확인'),
    verificationCriteria: 'Shows honest unverified status (PENDING_VERIFICATION / DEMO_ONLY) with no fake badge.',
    isolatedDemoFixture: true,
    touchesRealRoarRecord: false,
  },
  {
    stepId: 'RC-03',
    route: '/seller',
    title: L5('Kiểm tra danh mục cà phê & bảng giá số lượng', 'Verify coffee catalog & tiered B2B pricing', '校验咖啡目录与阶梯价', 'コーヒーカタログと数量別価格の確認', '커피 카탈로그 및 수량별 단가 확인'),
    verificationCriteria: 'Supports SKU variants, MOQ rules, and multi-tier quotes strictly inside sandbox.',
    isolatedDemoFixture: true,
    touchesRealRoarRecord: false,
  },
  {
    stepId: 'RC-04',
    route: '/rfq',
    title: L5('Nhận RFQ & tạo báo giá tổng chi phí', 'Receive RFQ & submit landed-cost quote', '接收询价并提交综合成本报价', 'RFQ受領・総コスト見積作成', 'RFQ 수신 및 총비용 견적 작성'),
    verificationCriteria: 'Calculates subtotal + tax + shipping - discount accurately with validity window.',
    isolatedDemoFixture: true,
    touchesRealRoarRecord: false,
  },
  {
    stepId: 'RC-05',
    route: '/contact-spheres',
    title: L5('Kết nối đối tác bổ trợ F&B văn phòng', 'Connect complementary office F&B partners', '对接办公茶歇互补伙伴', 'オフィス飲料の補完パートナー連携', '오피스 식음료 보완 파트너 연결'),
    verificationCriteria: 'Pairs ROAR test fixture with stationery/rental partners; zero live commission payout.',
    isolatedDemoFixture: true,
    touchesRealRoarRecord: false,
  },
  {
    stepId: 'RC-06',
    route: '/admin-center',
    title: L5('Kiểm tra phân quyền & MFA quản trị', 'Verify RBAC & MFA AAL2 enforcement', '核验 RBAC 与 MFA 权限控制', 'RBACおよびMFA制御の確認', 'RBAC 및 MFA 제어 확인'),
    verificationCriteria: 'Non-admin and AAL1 tokens fail closed with 403; self-approval blocked.',
    isolatedDemoFixture: true,
    touchesRealRoarRecord: false,
  },
];
