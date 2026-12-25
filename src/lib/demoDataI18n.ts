/**
 * BIZBOX 360 V13.1 — ID-Keyed Multilingual Demo Data Localization Layer
 *
 * Translates BIZBOX-authored taxonomy labels, product categories, industry sectors
 * (including Korean `ko` labels missing in the original V10.1 taxonomy), and prepared
 * partner slots without duplicating business records per language.
 *
 * User-entered data and external partner trademarks (e.g., ROAR Coffee Roastery)
 * are always preserved verbatim.
 */
import type { Locale } from '../data/types';
import type { LocaleTextMap } from './statusLabels';

/** All 30 Product Categories (catalogV4.ts) keyed by slug across 5 languages */
export const PRODUCT_CATEGORY_LABELS: Record<string, LocaleTextMap> = {
  stationery: { vi: 'Văn phòng phẩm', en: 'Stationery', zh: '文具用品', ja: '文房具', ko: '문구류' },
  'paper-printing': { vi: 'Giấy in và mực in', en: 'Paper & Printing Supplies', zh: '纸张与耗材', ja: '用紙・インク', ko: '복사용지 및 토너' },
  'office-furniture': { vi: 'Nội thất văn phòng', en: 'Office Furniture', zh: '办公家具', ja: 'オフィス家具', ko: '사무용 가구' },
  'ergonomic-seating': { vi: 'Ghế công thái học', en: 'Ergonomic Seating', zh: '人体工学椅', ja: 'エルゴノミクスチェア', ko: '인체공학 의자' },
  'computers-laptops': { vi: 'Máy tính và máy tính xách tay', en: 'Computers & Laptops', zh: '电脑与笔记本', ja: 'パソコン・ノートPC', ko: '컴퓨터 및 노트북' },
  'it-accessories': { vi: 'Phụ kiện công nghệ', en: 'IT Accessories', zh: 'IT配件', ja: 'ITアクセサリー', ko: 'IT 주변기기' },
  networking: { vi: 'Thiết bị mạng và không dây', en: 'Networking & Wi-Fi', zh: '网络设备', ja: 'ネットワーク機器', ko: '네트워크 장비' },
  'printers-copiers': { vi: 'Máy in và máy sao chụp', en: 'Printers & Photocopiers', zh: '打印机与复印机', ja: 'プリンター・複合機', ko: '프린터 및 복합기' },
  'meeting-equipment': { vi: 'Thiết bị phòng họp', en: 'Meeting Equipment', zh: '会议室设备', ja: '会議室機器', ko: '회의실 장비' },
  'security-cctv': { vi: 'An ninh và máy quay giám sát', en: 'Security & CCTV', zh: '安防与监控', ja: '防犯・監視カメラ', ko: '보안 및 CCTV' },
  'smart-locks': { vi: 'Khóa thông minh', en: 'Smart Locks', zh: '智能门锁', ja: 'スマートロック', ko: '스마트 도어락' },
  'attendance-devices': { vi: 'Máy chấm công', en: 'Attendance Devices', zh: '考勤设备', ja: '勤怠管理機器', ko: '근태 관리 기기' },
  'office-appliances': { vi: 'Thiết bị điện văn phòng', en: 'Office Appliances', zh: '办公电器', ja: 'オフィス家電', ko: '사무용 가전' },
  'air-conditioning': { vi: 'Điều hòa và thông gió', en: 'Air Conditioning', zh: '空调与新风', ja: '空調・換気設備', ko: '냉난방 및 공조' },
  lighting: { vi: 'Đèn chiếu sáng văn phòng', en: 'Office Lighting', zh: '办公照明', ja: 'オフィス照明', ko: '사무실 조명' },
  'cleaning-equipment': { vi: 'Thiết bị vệ sinh', en: 'Cleaning Equipment', zh: '清洁设备', ja: '清掃機器', ko: '청소 장비' },
  'cleaning-consumables': { vi: 'Vật tư vệ sinh tiêu hao', en: 'Cleaning Consumables', zh: '清洁耗材', ja: '清掃消耗品', ko: '청소 소모품' },
  'coffee-beverages': { vi: 'Cà phê và đồ uống văn phòng', en: 'Coffee & Beverages', zh: '咖啡与饮品', ja: 'コーヒー・飲料', ko: '커피 및 음료' },
  'pantry-supplies': { vi: 'Tiện ích khu vực bếp văn phòng', en: 'Pantry Supplies', zh: '茶水间用品', ja: 'パントリー用品', ko: '탕비실 용품' },
  'plants-flowers': { vi: 'Cây xanh và hoa tươi văn phòng', en: 'Plants & Flowers', zh: '绿植与鲜花', ja: '観葉植物・生花', ko: '조경 및 플랜테리어' },
  'office-decor': { vi: 'Trang trí và biển hiệu', en: 'Office Decor & Signage', zh: '装饰与标识', ja: '内装装飾・サイン', ko: '인테리어 및 사인물' },
  uniforms: { vi: 'Đồng phục doanh nghiệp', en: 'Corporate Uniforms', zh: '企业工装', ja: '企業ユニフォーム', ko: '기업 유니폼' },
  'corporate-gifts': { vi: 'Quà tặng doanh nghiệp', en: 'Corporate Gifts', zh: '商务礼品', ja: '法人ギフト', ko: '기업 판촉물 및 선물' },
  packaging: { vi: 'Bao bì và đóng gói', en: 'Packaging Supplies', zh: '包装材料', ja: '包装・梱包材', ko: '포장재' },
  'safety-ppe': { vi: 'Bảo hộ lao động và phòng cháy', en: 'Safety & Fire Equipment', zh: '劳保与消防', ja: '安全保護具・防災', ko: '안전보호구 및 소방' },
  'warehouse-equipment': { vi: 'Thiết bị kho vận', en: 'Warehouse Equipment', zh: '仓储设备', ja: '物流・倉庫機器', ko: '물류 및 창고 장비' },
  'business-software': { vi: 'Phần mềm và bản quyền', en: 'Business Software', zh: '软件与授权', ja: '法人ソフトウェア', ko: '기업용 소프트웨어' },
  'event-supplies': { vi: 'Vật tư sự kiện', en: 'Event Supplies', zh: '活动物资', ja: 'イベント備品', ko: '행사 용품' },
  'modular-fitout': { vi: 'Thi công nội thất lắp ghép', en: 'Modular Fit-out', zh: '装配式装修', ja: 'オフィス内装工事', ko: '모듈형 인테리어 시공' },
  'circular-assets': { vi: 'Thanh lý và kinh tế tuần hoàn', en: 'Circular & Clearance', zh: '循环资产清仓', ja: '循環型・在庫処分', ko: '순환 자원 및 재고 정리' },
};

/** Korean (ko) labels for all 40 INDUSTRY_SECTORS (IND01–IND40) keyed by slug */
export const INDUSTRY_SECTOR_KO_LABELS: Record<string, string> = {
  agriculture: '농업',
  food: '식품',
  beverage: '음료',
  'coffee-tea': '커피 및 차',
  fmcg: '일용소비재',
  cosmetics: '화장품',
  'personal-care': '퍼스널 케어',
  'mother-baby': '유아동 및 출산',
  machinery: '기계 및 설비',
  'mechanical-engineering': '기계 제조 및 가공',
  'industrial-electrical': '산업용 전기',
  plastics: '플라스틱 및 고무',
  packaging: '포장 및 인쇄',
  textiles: '섬유 및 유니폼',
  chemicals: '산업 화학',
  energy: '에너지',
  stationery: '문구',
  'office-equipment': '사무기기',
  furniture: '가구',
  construction: '건설 및 시공',
  'real-estate': '부동산',
  'building-management': '빌딩 관리',
  cleaning: '산업 청소',
  hvac: '냉난방 및 공조',
  technology: '정보기술 인프라',
  software: '소프트웨어',
  telecommunications: '통신',
  marketing: '마케팅 및 홍보',
  accounting: '회계 및 세무',
  legal: '법률 및 지식재산',
  'human-resources': '인사 및 채용',
  'finance-insurance': '금융 및 보험',
  logistics: '물류 및 창고',
  'import-export': '수출입',
  retail: '소매 및 매장',
  ecommerce: '전자상거래',
  education: '교육 및 훈련',
  healthcare: '의료 및 헬스케어',
  'tourism-horeca': '관광 및 호스피탈리티',
  'events-sports': '행사 및 스포츠',
};

/** Pure 5-language labels for the 6 industry atlas sector groups */
export const INDUSTRY_GROUP_LABELS: Record<string, LocaleTextMap> = {
  all: { vi: 'Tất cả nhóm ngành', en: 'All sectors', zh: '全部行业', ja: '全業種', ko: '전체 업종' },
  agriculture_food: { vi: 'Nông sản và thực phẩm', en: 'Agriculture & Food', zh: '农食产业', ja: '農産・食品', ko: '농산물 및 식품' },
  commerce_life: { vi: 'Thương mại và đời sống', en: 'Commerce & Lifestyle', zh: '商贸生活', ja: '商業・生活', ko: '유통 및 라이프' },
  industrial_mfg: { vi: 'Công nghiệp và sản xuất', en: 'Industrial & Manufacturing', zh: '工业制造', ja: '工業・製造', ko: '산업 및 제조' },
  office_tech: { vi: 'Văn phòng và công nghệ', en: 'Office & Technology', zh: '办公科技', ja: 'オフィス・IT', ko: '오피스 및 기술' },
  services_pro: { vi: 'Dịch vụ chuyên nghiệp', en: 'Professional Services', zh: '专业服务', ja: '専門サービス', ko: '전문 서비스' },
};

/** City Hub short labels localized across 5 languages (keeps official city proper names natural) */
export const CITY_HUB_LABELS: Record<string, LocaleTextMap> = {
  all: { vi: 'Toàn quốc', en: 'Nationwide', zh: '全国', ja: '全国', ko: '전국' },
  hcm: { vi: 'TP. Hồ Chí Minh', en: 'Ho Chi Minh City', zh: '胡志明市', ja: 'ホーチミン市', ko: '호찌민시' },
  hn: { vi: 'Hà Nội', en: 'Hanoi', zh: '河内市', ja: 'ハノイ市', ko: '하노이시' },
  dn: { vi: 'Đà Nẵng', en: 'Da Nang', zh: '岘港市', ja: 'ダナン市', ko: '다낭시' },
  bd: { vi: 'Bình Dương', en: 'Binh Duong', zh: '平阳省', ja: 'ビンズオン省', ko: '빈즈엉성' },
  hp: { vi: 'Hải Phòng', en: 'Hai Phong', zh: '海防市', ja: 'ハイフォン市', ko: '하이퐁시' },
  ct: { vi: 'Cần Thơ', en: 'Can Tho', zh: '芹苴市', ja: 'カントー市', ko: '껀터시' },
  bn: { vi: 'Bắc Ninh', en: 'Bac Ninh', zh: '北宁省', ja: 'バクニン省', ko: '박닌성' },
};

/** Prepared Partner Slot copy (ROAR Coffee Roastery remains pending verification!) */
export const ROAR_COFFEE_SLOT_I18N: Record<
  Locale,
  { category: string; description: string; assetReadinessNote: string; contactActionLabel: string }
> = {
  vi: {
    category: 'Cà phê và đồ uống khu bếp văn phòng',
    description:
      'Gian hàng mẫu được chuẩn bị sẵn cho đối tác cà phê văn phòng. Sẵn sàng cập nhật logo chính thức, bộ ảnh sản phẩm được cấp phép, quy cách đóng gói và bảng giá sỉ khi thương hiệu bàn giao tư liệu.',
    assetReadinessNote:
      'Đang chờ ảnh sản phẩm chính thức và bảng giá xác nhận từ thương hiệu. Không sử dụng ảnh chưa có bản quyền hoặc giá giả định.',
    contactActionLabel: 'Gửi yêu cầu báo giá cà phê văn phòng',
  },
  en: {
    category: 'Office Pantry Coffee & Beverages',
    description:
      'Prepared brand showcase for our prospective office coffee partner. Ready for official logo, licensed photography, pack specifications, and verified wholesale pricing once supplied by the brand.',
    assetReadinessNote:
      'Awaiting official product photos and confirmed price lists from the brand. Unlicensed images and fabricated prices are strictly prohibited.',
    contactActionLabel: 'Request office coffee quotation',
  },
  zh: {
    category: '办公茶水间咖啡与饮品',
    description:
      '为办公咖啡合作伙伴预留的展示位。待品牌方提供官方标识、授权产品图片、包装规格及核实后的批发价后即可上线。',
    assetReadinessNote: '正在等待品牌方正式产品图片与确认价格表，绝不使用未授权图片或虚构价格。',
    contactActionLabel: '申请办公咖啡报价',
  },
  ja: {
    category: 'オフィス向けコーヒー・飲料',
    description:
      'オフィス向けコーヒーパートナー用の事前準備枠です。ブランド公式ロゴ、利用許諾済み写真、梱包仕様、正式卸売価格の受領後に公開します。',
    assetReadinessNote: 'ブランド公式の商品写真と価格表の受領待ちです。無許諾画像や架空価格は使用しません。',
    contactActionLabel: 'オフィスコーヒー見積を依頼',
  },
  ko: {
    category: '오피스 커피 및 음료',
    description:
      '오피스 커피 파트너사를 위해 사전 준비된 브랜드 쇼케이스입니다. 공식 로고, 라이선스 이미지, 포장 규격 및 확정 도매가를 전달받는 즉시 반영됩니다.',
    assetReadinessNote: '브랜드 공식 제품 사진 및 확정 단가표 대기 중입니다. 무단 이미지나 임의 가격은 사용하지 않습니다.',
    contactActionLabel: '오피스 커피 견적 요청',
  },
};

export function getLocalizedProductCategoryName(
  slug: string,
  locale: Locale,
  fallbackVi?: string
): string {
  const entry = PRODUCT_CATEGORY_LABELS[slug];
  if (entry) return entry[locale] ?? entry.vi;
  return fallbackVi || slug;
}

export function getLocalizedSectorLabel(
  sector: { slug: string; labels: { vi: string; en: string; zh: string; ja: string; ko?: string } },
  locale: Locale
): string {
  if (locale === 'ko') {
    return sector.labels.ko || INDUSTRY_SECTOR_KO_LABELS[sector.slug] || sector.labels.vi;
  }
  return sector.labels[locale] || sector.labels.vi;
}

export function getLocalizedIndustryGroupLabel(group: string, locale: Locale): string {
  return INDUSTRY_GROUP_LABELS[group]?.[locale] ?? INDUSTRY_GROUP_LABELS.all[locale];
}

export function getLocalizedCityHubLabel(hubId: string, locale: Locale, fallback?: string): string {
  const entry = CITY_HUB_LABELS[hubId];
  if (entry) return entry[locale] ?? entry.vi;
  return fallback || hubId;
}
