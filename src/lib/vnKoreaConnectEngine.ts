/**
 * BIZBOX 360 V13.0 — Global Business Directory & Vietnam–Korea Business Connect Engine
 *
 * Extensible bilateral corridor architecture inside the unified BIZBOX platform.
 * All sample profiles are explicitly labeled isDemo: true with honest verification statuses.
 * ROAR Coffee Roastery remains strictly PENDING_VERIFICATION with insufficient_evidence.
 */
import type { Locale } from '../data/types';

export type CorridorCode = 'VN-KR' | 'VN-JP' | 'VN-CN' | 'VN-US';

export type InternationalPartnerType =
  | 'manufacturer'
  | 'supplier'
  | 'distributor'
  | 'trading_company'
  | 'oem_odm'
  | 'industrial_park'
  | 'office_operator'
  | 'brand_owner';

export type VerificationStatus = 'verified_demo' | 'pending_verification' | 'insufficient_evidence';

export type InquiryPurpose =
  | 'vn_seeking_kr_supplier'
  | 'kr_seeking_vn_distributor'
  | 'oem_odm_partnership'
  | 'import_export'
  | 'commercial_representation'
  | 'industrial_space';

export interface GlobalCompanyProfile {
  id: string;
  name: string;
  nameLocal?: Partial<Record<Locale, string>>;
  countryCode: 'VN' | 'KR' | 'JP' | 'CN' | 'US';
  provinceOrRegion: string;
  city: string;
  industrialZone?: string;
  sector: string;
  productCategories: string[];
  companySize: 'startup' | 'sme' | 'mid_market' | 'enterprise';
  businessType: InternationalPartnerType;
  capabilities: {
    manufacturing: boolean;
    distribution: boolean;
    importExport: boolean;
    oemOdm: boolean;
  };
  supportedLanguages: Locale[];
  certifications: string[];
  verificationStatus: VerificationStatus;
  trustNote: Record<Locale, string>;
  corridors: CorridorCode[];
  summary: Record<Locale, string>;
  opportunities: Record<Locale, string[]>;
  consentPublicContact: boolean;
  contactPlaceholder: string;
  isDemo: true;
}

export interface BilateralTradeInquiry {
  id: string;
  corridor: CorridorCode;
  purpose: InquiryPurpose;
  targetCompanyId: string;
  targetCompanyName: string;
  senderName: string;
  senderCompany: string;
  senderLanguage: Locale;
  targetLanguage: Locale;
  originalMessage: string;
  translatedPreview: string;
  consentGiven: boolean;
  createdAt: string;
  status: 'draft' | 'submitted_demo';
}

export const CORRIDOR_META: Record<
  CorridorCode,
  { active: boolean; flags: string; label: Record<Locale, string> }
> = {
  'VN-KR': {
    active: true,
    flags: '🇻🇳 ⇄ 🇰🇷',
    label: {
      vi: 'Việt Nam – Hàn Quốc',
      en: 'Vietnam – South Korea',
      zh: '越南 – 韩国',
      ja: 'ベトナム – 韓国',
      ko: '베트남 – 대한민국',
    },
  },
  'VN-JP': {
    active: false,
    flags: '🇻🇳 ⇄ 🇯🇵',
    label: {
      vi: 'Việt Nam – Nhật Bản (Mở rộng)',
      en: 'Vietnam – Japan (Extensible)',
      zh: '越南 – 日本（可扩展）',
      ja: 'ベトナム – 日本（拡張予定）',
      ko: '베트남 – 일본 (확장 예정)',
    },
  },
  'VN-CN': {
    active: false,
    flags: '🇻🇳 ⇄ 🇨🇳',
    label: {
      vi: 'Việt Nam – Trung Quốc (Mở rộng)',
      en: 'Vietnam – China (Extensible)',
      zh: '越南 – 中国（可扩展）',
      ja: 'ベトナム – 中国（拡張予定）',
      ko: '베트남 – 중국 (확장 예정)',
    },
  },
  'VN-US': {
    active: false,
    flags: '🇻🇳 ⇄ 🇺🇸',
    label: {
      vi: 'Việt Nam – Hoa Kỳ (Mở rộng)',
      en: 'Vietnam – United States (Extensible)',
      zh: '越南 – 美国（可扩展）',
      ja: 'ベトナム – アメリカ（拡張予定）',
      ko: '베트남 – 미국 (확장 예정)',
    },
  },
};

export const DEMO_GLOBAL_COMPANIES: GlobalCompanyProfile[] = [
  {
    id: 'glb-kr-seoul-ergo',
    name: 'Hanbit Office Systems (DEMO)',
    nameLocal: { ko: '한빛 오피스 시스템즈 (샘플)', vi: 'Hanbit Office Systems (Mẫu)' },
    countryCode: 'KR',
    provinceOrRegion: 'Gyeonggi-do',
    city: 'Suwon',
    industrialZone: 'Suwon Digital Valley',
    sector: 'Office Furniture',
    productCategories: ['Ergonomic Chairs', 'Smart Desks', 'Acoustic Pods'],
    companySize: 'mid_market',
    businessType: 'manufacturer',
    capabilities: { manufacturing: true, distribution: true, importExport: true, oemOdm: true },
    supportedLanguages: ['ko', 'en', 'vi'],
    certifications: ['ISO 9001 (Demo Claim)', 'KS G 4205 (Pending Verification)'],
    verificationStatus: 'verified_demo',
    trustNote: {
      vi: 'Hồ sơ mẫu trình diễn — không thay thế thẩm định pháp lý thực tế.',
      en: 'Demonstration profile — does not substitute live legal verification.',
      zh: '演示档案，不替代真实法律尽调。',
      ja: 'デモ用プロフィールであり、実際の法務審査の代替ではありません。',
      ko: '시연용 샘플 프로필이며 실제 법적 검증을 대체하지 않습니다.',
    },
    corridors: ['VN-KR'],
    summary: {
      vi: 'Nhà sản xuất nội thất văn phòng Hàn Quốc tìm đối tác phân phối độc quyền và dự án tại TP.HCM và Hà Nội.',
      en: 'Korean office furniture manufacturer seeking authorized distributors and project partners in Ho Chi Minh City and Hanoi.',
      zh: '韩国办公家具制造商，寻求胡志明市及河内授权分销商与工程合作伙伴。',
      ja: 'ホーチミン・ハノイで正規代理店およびプロジェクト提携先を探す韓国オフィス家具メーカー。',
      ko: '호찌민시와 하노이 지역의 공식 유통업체 및 프로젝트 파트너를 찾는 한국 사무가구 제조업체입니다.',
    },
    opportunities: {
      vi: ['Tìm nhà phân phối tại Việt Nam', 'Hợp tác OEM/ODM ghế công thái học'],
      en: ['Seeking Vietnamese distributors', 'OEM/ODM ergonomic chair partnership'],
      zh: ['招募越南分销商', '人体工学椅 OEM/ODM 合作'],
      ja: ['ベトナム販売代理店の募集', '人間工学チェア OEM/ODM 提携'],
      ko: ['베트남 유통 파트너 모집', '인체공학 의자 OEM/ODM 협력'],
    },
    consentPublicContact: true,
    contactPlaceholder: 'partner@hanbit-demo.example.kr',
    isDemo: true,
  },
  {
    id: 'glb-kr-busan-pack',
    name: 'Busan EcoPack Solutions (DEMO)',
    nameLocal: { ko: '부산 에코팩 솔루션즈 (샘플)' },
    countryCode: 'KR',
    provinceOrRegion: 'Busan',
    city: 'Busan',
    industrialZone: 'Noksan National Industrial Complex',
    sector: 'Packaging & Materials',
    productCategories: ['Biodegradable Packaging', 'Kraft Cartons', 'Export Pallets'],
    companySize: 'sme',
    businessType: 'oem_odm',
    capabilities: { manufacturing: true, distribution: false, importExport: true, oemOdm: true },
    supportedLanguages: ['ko', 'en'],
    certifications: ['ISO 14001 (Demo Claim)'],
    verificationStatus: 'pending_verification',
    trustNote: {
      vi: 'Đang chờ xác minh hồ sơ năng lực và chứng nhận.',
      en: 'Capability profile and certificates pending verification.',
      zh: '能力档案与证书待核验。',
      ja: '能力プロフィールと認証書を確認中です。',
      ko: '역량 자료 및 인증서가 검증 대기 중입니다.',
    },
    corridors: ['VN-KR'],
    summary: {
      vi: 'Chuyên gia bao bì sinh học xuất khẩu, sẵn sàng hợp tác sản xuất cùng nhà máy thực phẩm Việt Nam.',
      en: 'Export biodegradable packaging specialist open to co-manufacturing with Vietnamese food exporters.',
      zh: '环保出口包装企业，愿与越南食品出口工厂联合生产。',
      ja: 'ベトナム食品輸出工場との共同生産を希望する環境配慮型包装企業。',
      ko: '베트남 식품 수출 공장과 공동 생산을 희망하는 친환경 수출 포장 전문 기업입니다.',
    },
    opportunities: {
      vi: ['Chuyển giao công nghệ bao bì', 'Tìm nhà cung ứng giấy kraft Việt Nam'],
      en: ['Packaging tech transfer', 'Sourcing Vietnamese kraft paper suppliers'],
      zh: ['包装技术合作', '采购越南牛皮纸原料'],
      ja: ['包装技術移転', 'ベトナム産クラフト紙の調達'],
      ko: ['포장 기술 협력', '베트남 크라프트지 공급업체 소싱'],
    },
    consentPublicContact: false,
    contactPlaceholder: 'Protected (Consent required)',
    isDemo: true,
  },
  {
    id: 'glb-vn-roar-coffee',
    name: 'ROAR Coffee Roastery',
    countryCode: 'VN',
    provinceOrRegion: 'TP.HCM',
    city: 'Ho Chi Minh City',
    sector: 'Coffee & Beverages',
    productCategories: ['Specialty Coffee', 'Roasted Beans', 'Office Pantry Supply'],
    companySize: 'sme',
    businessType: 'manufacturer',
    capabilities: { manufacturing: true, distribution: true, importExport: false, oemOdm: true },
    supportedLanguages: ['vi', 'en'],
    certifications: [],
    verificationStatus: 'insufficient_evidence',
    trustNote: {
      vi: 'ROAR Coffee Roastery đang ở trạng thái PENDING_VERIFICATION (chưa đủ bằng chứng tài nguyên chính thức).',
      en: 'ROAR Coffee Roastery remains PENDING_VERIFICATION (insufficient official evidence).',
      zh: 'ROAR Coffee Roastery 仍处于待核验状态（官方凭证不足）。',
      ja: 'ROAR Coffee Roastery は確認待ち（公式証跡不足）の状態を維持しています。',
      ko: 'ROAR Coffee Roastery는 공식 증빙이 부족하여 검증 대기 상태입니다.',
    },
    corridors: ['VN-KR', 'VN-JP'],
    summary: {
      vi: 'Ô hồ sơ chờ xác minh tài nguyên chính thức trước khi kích hoạt kết nối xuất khẩu sang Hàn Quốc.',
      en: 'Prepared profile slot awaiting approved official documentation prior to activating Korea export matching.',
      zh: '预留档案，需补充官方核验资料后方可启用对韩出口配对。',
      ja: '韓国向け輸出マッチングを有効化する前に公式資料の確認が必要な予約枠です。',
      ko: '한국 수출 매칭 활성화 전 공식 자료 확인이 필요한 대기 프로필입니다.',
    },
    opportunities: {
      vi: ['Chuẩn bị hồ sơ xuất khẩu cà phê rang xay'],
      en: ['Preparing export documentation for roasted coffee'],
      zh: ['准备烘焙咖啡出口资料'],
      ja: ['焙煎コーヒー輸出書類の準備中'],
      ko: ['원두커피 수출 서류 준비 중'],
    },
    consentPublicContact: false,
    contactPlaceholder: 'Pending verification',
    isDemo: true,
  },
  {
    id: 'glb-vn-bd-industrial',
    name: 'Nam Binh Industrial Hub (DEMO)',
    countryCode: 'VN',
    provinceOrRegion: 'Binh Duong',
    city: 'Thu Dau Mot',
    industrialZone: 'VSIP II Extension (Reference Area)',
    sector: 'Industrial Real Estate',
    productCategories: ['Ready-Built Factory', 'Warehouse', 'Office Space'],
    companySize: 'enterprise',
    businessType: 'industrial_park',
    capabilities: { manufacturing: false, distribution: false, importExport: false, oemOdm: false },
    supportedLanguages: ['vi', 'en', 'ko', 'ja', 'zh'],
    certifications: ['Demo Listing Only'],
    verificationStatus: 'verified_demo',
    trustNote: {
      vi: 'Dữ liệu minh họa khu công nghiệp, không phải tin rao thuê chính thức.',
      en: 'Illustrative industrial zone listing — not a live lease offer.',
      zh: '工业园演示数据，非正式招租信息。',
      ja: '工業団地のデモデータであり、実際の賃貸募集ではありません。',
      ko: '산업 단지 시연 데이터이며 실제 임대 매물이 아닙니다.',
    },
    corridors: ['VN-KR', 'VN-JP', 'VN-CN'],
    summary: {
      vi: 'Hỗ trợ doanh nghiệp Hàn Quốc khảo sát nhà xưởng xây sẵn, kho vận và văn phòng đại diện tại Bình Dương.',
      en: 'Supports Korean investors exploring ready-built factories, logistics warehouses, and rep offices in Binh Duong.',
      zh: '协助韩国企业考察平阳省标准厂房、物流仓库及代表处办公空间。',
      ja: 'ビンズオン省の貸工場・物流倉庫・駐在員オフィスを探す韓国企業を支援。',
      ko: '빈즈엉성 임대 공장, 물류 창고 및 지사 사무실을 찾는 한국 기업을 지원합니다.',
    },
    opportunities: {
      vi: ['Cho thuê nhà xưởng xây sẵn cho FDI Hàn Quốc'],
      en: ['Ready-built factory space for Korean FDI manufacturers'],
      zh: ['面向韩资制造企业的标准厂房'],
      ja: ['韓国系製造企業向け賃貸工場'],
      ko: ['한국 제조기업 대상 임대 공장 안내'],
    },
    consentPublicContact: true,
    contactPlaceholder: 'leasing@nambinh-demo.example.vn',
    isDemo: true,
  },
  {
    id: 'glb-vn-hcm-dist',
    name: 'Mekong Tech Distribution (DEMO)',
    countryCode: 'VN',
    provinceOrRegion: 'TP.HCM',
    city: 'Ho Chi Minh City',
    sector: 'IT & Electronics',
    productCategories: ['Smart Office Devices', 'Displays', 'Network Gear'],
    companySize: 'mid_market',
    businessType: 'distributor',
    capabilities: { manufacturing: false, distribution: true, importExport: true, oemOdm: false },
    supportedLanguages: ['vi', 'en', 'ko'],
    certifications: ['Demo Authorized Trader'],
    verificationStatus: 'verified_demo',
    trustNote: {
      vi: 'Hồ sơ nhà phân phối mẫu để kiểm thử luồng kết nối Việt – Hàn.',
      en: 'Sample distributor record for testing Vietnam–Korea matching workflows.',
      zh: '用于测试越韩配对流程的示例分销商档案。',
      ja: '越韓マッチング検証用の代理店サンプルです。',
      ko: '베트남·한국 매칭 검증용 유통업체 샘플 프로필입니다.',
    },
    corridors: ['VN-KR'],
    summary: {
      vi: 'Hệ thống phân phối thiết bị văn phòng thông minh tại miền Nam, tìm nguồn cung trực tiếp từ nhà sản xuất Hàn Quốc.',
      en: 'Southern Vietnam smart-office equipment distributor seeking direct supply from Korean manufacturers.',
      zh: '越南南部智能办公设备分销商，寻求韩国工厂直供。',
      ja: '韓国メーカーからの直接調達を希望するベトナム南部のオフィス機器代理店。',
      ko: '한국 제조업체와의 직거래를 희망하는 베트남 남부 스마트 오피스 장비 유통업체입니다.',
    },
    opportunities: {
      vi: ['Nhập khẩu thiết bị phòng họp thông minh từ Hàn Quốc'],
      en: ['Import smart meeting-room devices from South Korea'],
      zh: ['进口韩国智能会议室设备'],
      ja: ['韓国製スマート会議室機器の輸入'],
      ko: ['한국산 스마트 회의실 장비 수입'],
    },
    consentPublicContact: true,
    contactPlaceholder: 'import@mekongtech-demo.example.vn',
    isDemo: true,
  },
];

export const DEMO_BILATERAL_EVENTS = [
  {
    id: 'ev-vnkr-2027-01',
    corridor: 'VN-KR' as CorridorCode,
    date: '2027-03-18',
    city: 'Ho Chi Minh City',
    title: {
      vi: 'Diễn đàn Kết nối Nhà cung cấp Hàn Quốc – Việt Nam 2027 (Mẫu)',
      en: 'Korea–Vietnam Supplier Matching Forum 2027 (Sample)',
      zh: '2027 韩越供应商对接论坛（示例）',
      ja: '2027年 韓越サプライヤー商談会（サンプル）',
      ko: '2027 한·베 공급업체 비즈니스 매칭 포럼 (샘플)',
    },
    isDemo: true,
  },
  {
    id: 'ev-vnkr-2027-02',
    corridor: 'VN-KR' as CorridorCode,
    date: '2027-04-22',
    city: 'Seoul',
    title: {
      vi: 'Tuần lễ Xuất khẩu Nội thất & Bao bì Việt Nam tại Seoul (Mẫu)',
      en: 'Vietnam Furniture & Packaging Export Week in Seoul (Sample)',
      zh: '越南家具与包装首尔出口周（示例）',
      ja: 'ソウル・ベトナム家具＆包装輸出ウィーク（サンプル）',
      ko: '서울 베트남 가구·포장재 수출 상담회 (샘플)',
    },
    isDemo: true,
  },
];

export interface GlobalDirectoryFilter {
  query?: string;
  countryCode?: string;
  city?: string;
  sector?: string;
  businessType?: string;
  verificationStatus?: string;
  language?: Locale | 'all';
  corridor?: CorridorCode | 'all';
  manufacturingOnly?: boolean;
  distributionOnly?: boolean;
  importExportOnly?: boolean;
}

export function filterGlobalCompanies(
  companies: GlobalCompanyProfile[],
  filter: GlobalDirectoryFilter
): GlobalCompanyProfile[] {
  const q = (filter.query || '').normalize('NFC').toLowerCase().trim();
  return companies.filter((c) => {
    if (filter.countryCode && filter.countryCode !== 'all' && c.countryCode !== filter.countryCode) return false;
    if (filter.city && filter.city !== 'all' && c.city.toLowerCase() !== filter.city.toLowerCase()) return false;
    if (filter.sector && filter.sector !== 'all' && c.sector !== filter.sector) return false;
    if (filter.businessType && filter.businessType !== 'all' && c.businessType !== filter.businessType) return false;
    if (filter.verificationStatus && filter.verificationStatus !== 'all' && c.verificationStatus !== filter.verificationStatus) return false;
    if (filter.language && filter.language !== 'all' && !c.supportedLanguages.includes(filter.language)) return false;
    if (filter.corridor && filter.corridor !== 'all' && !c.corridors.includes(filter.corridor)) return false;
    if (filter.manufacturingOnly && !c.capabilities.manufacturing) return false;
    if (filter.distributionOnly && !c.capabilities.distribution) return false;
    if (filter.importExportOnly && !c.capabilities.importExport) return false;
    if (q) {
      const hay = [
        c.name,
        ...Object.values(c.nameLocal || {}),
        c.countryCode,
        c.provinceOrRegion,
        c.city,
        c.industrialZone || '',
        c.sector,
        ...c.productCategories,
        ...Object.values(c.summary),
      ]
        .join(' ')
        .normalize('NFC')
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export function buildBilingualInquiryPreview(
  originalMessage: string,
  fromLocale: Locale,
  toLocale: Locale,
  targetCompanyName: string
): string {
  const clean = originalMessage.trim().slice(0, 600);
  if (!clean) return '';
  if (fromLocale === toLocale) return clean;
  const templates: Record<Locale, string> = {
    vi: `[Bản xem trước dịch mẫu → Tiếng Việt | Kính gửi ${targetCompanyName}]: "${clean}" — Vui lòng xác nhận MOQ, thời gian giao hàng và điều kiện hợp tác.`,
    en: `[Draft translation preview → English | To ${targetCompanyName}]: "${clean}" — Please confirm MOQ, lead time, and cooperation terms.`,
    zh: `[机器草稿预览 → 简体中文 | 致 ${targetCompanyName}]: “${clean}” — 请确认最小起订量、交货周期及合作条款。`,
    ja: `[翻訳下書きプレビュー → 日本語 | ${targetCompanyName} 御中]: 「${clean}」 — 最小発注数量・納期・取引条件をご確認いただけますでしょうか。`,
    ko: `[번역 초안 미리보기 → 한국어 | ${targetCompanyName} 귀하]: "${clean}" — 최소 주문 수량, 납기 및 협력 조건을 확인해 주시기 바랍니다.`,
  };
  return templates[toLocale];
}
