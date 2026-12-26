import type { Locale } from './types';
import type { LocalizedText5, V14Channel, V14ExpandedProduct, V14SectorKey } from './v14CatalogExpansion';
import type { V14ExpandedService, V14ServicePricingModel } from './v14CatalogBulk300';

const L = (vi: string, en: string, zh: string, ja: string, ko: string): LocalizedText5 => ({
  vi,
  en,
  zh,
  ja,
  ko,
});

export type V15SupplierRole = 'manufacturer' | 'brand_owner' | 'distributor' | 'trading';

export interface V15DemoBusiness {
  id: string;
  slug: string;
  code: string;
  name: string;
  sector: V14SectorKey;
  supplierRole: V15SupplierRole;
  city: string;
  country: 'VN' | 'KR' | 'JP' | 'CN';
  tagline: LocalizedText5;
  capacityNote: LocalizedText5;
  productsSummary: LocalizedText5;
  servicesSummary: LocalizedText5;
  branchCount: number;
  factoryCount: number;
  certifications: string[];
  collaborationNeeds: LocalizedText5;
  publicEmail: string;
  verificationStatus: 'DEMO_UNVERIFIED';
  isDemo: true;
  classification: 'DEMO';
}

export interface V15DemoOfficeSpace {
  id: string;
  code: string;
  name: LocalizedText5;
  spaceType: 'traditional' | 'serviced' | 'virtual' | 'meeting_room' | 'coworking' | 'warehouse' | 'factory' | 'training_room';
  city: string;
  areaSqm: number;
  capacitySeats: number;
  monthlyRentVnd: number;
  serviceFeePerSqmVnd: number;
  depositMonths: number;
  isDemo: true;
  classification: 'DEMO';
}

export interface V15DemoTradeOpportunity {
  id: string;
  code: string;
  type: 'buy_request' | 'sell_offer' | 'oem_odm' | 'distribution' | 'agency' | 'export_import';
  corridor: 'domestic_vn' | 'vn_kr' | 'vn_jp' | 'vn_cn';
  sector: V14SectorKey;
  title: LocalizedText5;
  summary: LocalizedText5;
  budgetHintVnd: number;
  isDemo: true;
  classification: 'DEMO';
}

export interface V15DemoEvent {
  id: string;
  code: string;
  eventType: 'trade_fair' | 'seminar' | 'networking' | 'sports' | 'environment' | 'charity';
  city: string;
  quarterLabel: string;
  title: LocalizedText5;
  summary: LocalizedText5;
  capacity: number;
  isDemo: true;
  classification: 'DEMO';
}

const SECTORS: V14SectorKey[] = [
  'office_furniture',
  'it_cloud',
  'network_security',
  'stationery_print',
  'packaging',
  'industrial_ppe',
  'warehouse_logistics',
  'energy_solar',
  'mep_hvac',
  'cleaning_facility',
  'legal_tax',
  'hr_training',
  'marketing_events',
  'cold_chain_fnb',
  'testing_esg',
  'interior_fitout',
  'translation_trade',
];

const CITIES = ['TP.HCM', 'Hà Nội', 'Bình Dương', 'Đồng Nai', 'Đà Nẵng', 'Hải Phòng', 'Bắc Ninh', 'Cần Thơ'];
const COUNTRIES: ('VN' | 'KR' | 'JP' | 'CN')[] = ['VN', 'VN', 'VN', 'KR', 'JP', 'CN'];
const CHANNELS: V14Channel[] = ['mall', 'factory_direct', 'wholesale', 'clearance', 'recurring', 'group_buy', 'rental'];
const PRICING_MODELS: V14ServicePricingModel[] = ['fixed_package', 'per_m2', 'per_hour', 'monthly_retainer', 'custom_quote'];
const SUPPLIER_ROLES: V15SupplierRole[] = ['manufacturer', 'brand_owner', 'distributor', 'trading'];

const PRODUCT_ARCHETYPES: { sector: V14SectorKey; name: LocalizedText5; unit: LocalizedText5; price: number }[] = [
  { sector: 'office_furniture', name: L('Bàn họp chữ nhật chân thép', 'Steel-leg conference table', '钢脚长会议桌', 'スチール脚会議テーブル', '스틸 프레임 회의 테이블'), unit: L('bộ', 'set', '套', 'セット', '세트'), price: 11800000 },
  { sector: 'it_cloud', name: L('Bộ chuyển mạch mạng 24 cổng', '24-port managed network switch', '24口网管交换机', '24ポート管理スイッチ', '24포트 매니지드 스위치'), unit: L('chiếc', 'unit', '台', '台', '대'), price: 6900000 },
  { sector: 'network_security', name: L('Thiết bị lưu trữ sao lưu NAS', 'Enterprise NAS backup unit', '企业级NAS备份设备', '法人向けNASストレージ', '기업용 NAS 백업 장비'), unit: L('bộ', 'unit', '台', '台', '대'), price: 18500000 },
  { sector: 'stationery_print', name: L('Giấy in A4 định lượng 80gsm', 'A4 copy paper 80gsm carton', 'A4复印纸80g整箱', 'A4コピー用紙80g箱', 'A4 복사용지 80g 박스'), unit: L('thùng', 'carton', '箱', '箱', '박스'), price: 425000 },
  { sector: 'packaging', name: L('Thùng carton 5 lớp sóng BC', '5-ply corrugated shipping carton', '五层BC瓦楞纸箱', '5層段ボール箱', '5겹 골판지 택배박스'), unit: L('lô 100', 'lot/100', '批/100', 'ロット100', '로트 100'), price: 2450000 },
  { sector: 'industrial_ppe', name: L('Giày bảo hộ mũi thép chống trượt', 'Steel-toe safety boots', '防砸防滑劳保鞋', '先芯入り安全靴', '안전화(스틸토)'), unit: L('đôi', 'pair', '双', '足', '켤레'), price: 540000 },
  { sector: 'warehouse_logistics', name: L('Pallet nhựa công nghiệp tải nặng', 'Heavy-duty plastic pallet', '重型工业塑料托盘', '重荷重プラスチックパレット', '중하중 플라스틱 파렛트'), unit: L('chiếc', 'unit', '块', '枚', '개'), price: 780000 },
  { sector: 'energy_solar', name: L('Biến tần hòa lưới 3 pha', '3-phase grid-tie inverter', '三相并网逆变器', '三相パワーコンディショナ', '3상 계통연계 인버터'), unit: L('bộ', 'unit', '台', '台', '대'), price: 32500000 },
  { sector: 'mep_hvac', name: L('Đèn LED panel âm trần 600×600', 'Recessed LED panel 600×600', '600×600嵌入式LED面板灯', '埋込型LEDパネル照明', '매입형 LED 패널등'), unit: L('chiếc', 'unit', '盏', '台', '개'), price: 460000 },
  { sector: 'cleaning_facility', name: L('Xe đẩy dọn vệ sinh đa năng', 'Multipurpose janitorial cart', '多功能清洁手推车', '多機能清掃カート', '다목적 청소 카트'), unit: L('xe', 'cart', '辆', '台', '대'), price: 3850000 },
  { sector: 'cold_chain_fnb', name: L('Thùng giữ nhiệt vận chuyển lạnh', 'Insulated cold-chain box', '冷链保温转运箱', '保冷輸送ボックス', '콜드체인 보냉 박스'), unit: L('thùng', 'box', '个', '個', '개'), price: 2150000 },
  { sector: 'interior_fitout', name: L('Vách ngăn tiêu âm nỉ văn phòng', 'Acoustic felt partition panel', '吸音毛毡办公隔断', '吸音フェルトパーテーション', '흡음 펠트 파티션'), unit: L('tấm', 'panel', '块', '枚', '장'), price: 980000 },
];

// +177 new V15.0 demo products (combines with 8+24+65+226 = 323 to reach EXACTLY 500 products!)
export const V15_PRODUCTS_EXPANSION: V14ExpandedProduct[] = Array.from({ length: 177 }, (_, i) => {
  const arch = PRODUCT_ARCHETYPES[i % PRODUCT_ARCHETYPES.length];
  const tier = Math.floor(i / PRODUCT_ARCHETYPES.length) + 1;
  const numLabel = String(i + 1).padStart(3, '0');
  const price = Math.round((arch.price * (1 + (tier % 5) * 0.08)) / 1000) * 1000;
  return {
    id: `V15-P-${numLabel}`,
    sku: `BBX15-P${numLabel}`,
    name: L(
      `${arch.name.vi} — Mẫu ${numLabel}`,
      `${arch.name.en} — Series ${numLabel}`,
      `${arch.name.zh} — 型号 ${numLabel}`,
      `${arch.name.ja} — モデル ${numLabel}`,
      `${arch.name.ko} — 모델 ${numLabel}`
    ),
    summary: L(
      `Sản phẩm doanh nghiệp mẫu dòng ${tier}, phục vụ so sánh nhà cung cấp, báo giá số lượng và lập dự toán.`,
      `Demo B2B series ${tier} product supporting supplier comparison, bulk quoting, and budgeting.`,
      `第${tier}系列演示企业产品，支持供应商比价、批量询价与预算测算。`,
      `デモ法人向けシリーズ${tier}製品。仕入先比較・数量見積・予算試算に対応。`,
      `데모 B2B 시리즈 ${tier} 상품으로 공급사 비교, 대량 견적, 예산 산출을 지원합니다.`
    ),
    sector: arch.sector,
    channel: CHANNELS[i % CHANNELS.length],
    region: CITIES[i % CITIES.length],
    unit: arch.unit,
    moq: [1, 5, 10, 20, 50][i % 5],
    unitPriceVnd: price,
    leadTimeDays: 3 + (i % 14),
    warrantyMonths: [0, 6, 12, 24, 36][i % 5],
    isDemo: true,
    classification: 'DEMO',
  };
});

const ROLE_LABELS_5: Record<V15SupplierRole, LocalizedText5> = {
  manufacturer: L('Nhà sản xuất trực tiếp', 'Direct Manufacturer', '生产制造商', '直接メーカー', '직접 제조사'),
  brand_owner: L('Chủ sở hữu thương hiệu', 'Brand Owner', '品牌方', 'ブランドオーナー', '브랜드 오너'),
  distributor: L('Nhà phân phối khu vực', 'Regional Distributor', '区域分销商', '地域代理店', '지역 유통사'),
  trading: L('Đơn vị thương mại tổng hợp', 'Trading Company', '综合贸易商', '総合商社', '종합 무역상'),
};

export const V15_SUPPLIER_ROLE_LABELS = ROLE_LABELS_5;

// +152 new V15.0 demo businesses (48 V14 + 152 V15 = EXACTLY 200 expanded businesses & suppliers)
export const V15_BUSINESSES_EXPANSION: V15DemoBusiness[] = Array.from({ length: 152 }, (_, i) => {
  const numLabel = String(i + 1).padStart(3, '0');
  const sector = SECTORS[i % SECTORS.length];
  const role = SUPPLIER_ROLES[i % SUPPLIER_ROLES.length];
  const country = COUNTRIES[i % COUNTRIES.length];
  const city =
    country === 'KR'
      ? 'Seoul / Busan'
      : country === 'JP'
      ? 'Tokyo / Osaka'
      : country === 'CN'
      ? 'Shenzhen / Shanghai'
      : CITIES[i % CITIES.length];
  const name = `BIZBOX Demo ${country}-${numLabel}`;
  return {
    id: `V15-B-${numLabel}`,
    slug: `demo-business-${country.toLowerCase()}-${numLabel}`,
    code: `BBX15-B${numLabel}`,
    name,
    sector,
    supplierRole: role,
    city,
    country,
    tagline: L(
      `Hồ sơ mẫu (${ROLE_LABELS_5[role].vi}) tại ${city}, chưa xác minh pháp nhân thực tế.`,
      `Demo ${ROLE_LABELS_5[role].en} profile in ${city} — unverified synthetic record.`,
      `${city} 演示${ROLE_LABELS_5[role].zh}档案（未经实体验证）。`,
      `${city} のデモ${ROLE_LABELS_5[role].ja}（未検証サンプル）。`,
      `${city} 데모 ${ROLE_LABELS_5[role].ko} 프로필(미검증 샘플).`
    ),
    capacityNote: L(
      `Năng lực mô phỏng: ${(20 + (i % 15) * 10)} đơn hàng doanh nghiệp/tháng.`,
      `Demo capacity: ${(20 + (i % 15) * 10)} B2B orders/month.`,
      `模拟产能：每月 ${(20 + (i % 15) * 10)} 笔企业订单。`,
      `デモ対応力: 月間 ${(20 + (i % 15) * 10)} 件の法人受注。`,
      `데모 처리량: 월 ${(20 + (i % 15) * 10)}건 기업 주문.`
    ),
    productsSummary: L(
      'Danh mục sản phẩm mẫu theo tiêu chuẩn doanh nghiệp và đặt hàng theo bậc số lượng.',
      'Demo corporate product line supporting tiered bulk orders.',
      '演示企业级产品系列，支持阶梯批量采购。',
      '数量別価格に対応するデモ法人製品群。',
      '수량별 단가를 지원하는 데모 기업 상품군.'
    ),
    servicesSummary: L(
      'Tư vấn giải pháp, giao hàng theo tiến độ và hỗ trợ bảo hành mẫu.',
      'Solution consulting, scheduled delivery, and demo warranty support.',
      '方案咨询、按期交付与模拟售后支持。',
      '提案相談・納期管理・デモ保守対応。',
      '솔루션 컨설팅, 일정 납품 및 데모 지원.'
    ),
    branchCount: 1 + (i % 4),
    factoryCount: role === 'manufacturer' ? 1 + (i % 2) : 0,
    certifications: i % 3 === 0 ? ['ISO-9001 (DEMO REF)'] : [],
    collaborationNeeds: L(
      'Tìm đối tác mua sắm doanh nghiệp, đại lý khu vực và dự án thiết lập trọn gói.',
      'Seeking B2B buyers, regional distributors, and turnkey fit-out projects.',
      '寻求企业采购方、区域代理及整包项目合作。',
      '法人購買先・地域代理店・一括導入案件を募集中。',
      '기업 구매처, 지역 총판, 턴키 프로젝트 협력 희망.'
    ),
    publicEmail: `demo-${numLabel}@example.invalid`,
    verificationStatus: 'DEMO_UNVERIFIED',
    isDemo: true,
    classification: 'DEMO',
  };
});

// +50 new V15.0 demo services (100 V14 + 50 V15 = EXACTLY 150 expanded services)
export const V15_SERVICES_EXPANSION: V14ExpandedService[] = Array.from({ length: 50 }, (_, i) => {
  const numLabel = String(i + 1).padStart(3, '0');
  const sector = SECTORS[i % SECTORS.length];
  const model = PRICING_MODELS[i % PRICING_MODELS.length];
  const corridor = (['domestic_vn', 'vn_kr', 'vn_jp', 'vn_cn'] as const)[i % 4];
  const country = corridor === 'vn_kr' ? 'KR' : corridor === 'vn_jp' ? 'JP' : corridor === 'vn_cn' ? 'CN' : 'VN';
  return {
    id: `V15-S-${numLabel}`,
    code: `BBX15-SVC${numLabel}`,
    name: L(
      `Gói dịch vụ doanh nghiệp chuyên sâu #${numLabel}`,
      `Specialized B2B service package #${numLabel}`,
      `专项企业服务方案 #${numLabel}`,
      `法人向け専門サービス #${numLabel}`,
      `전문 기업 서비스 패키지 #${numLabel}`
    ),
    summary: L(
      'Dịch vụ mẫu có SLA rõ ràng, phục vụ so sánh nhà cung cấp và lập dự toán nhanh.',
      'Demo service offering with sample SLA for vendor comparison and budgeting.',
      '含参考SLA的演示服务，用于供应商对比与预算估算。',
      'SLA目安付きのデモサービス。比較・予算計画向け。',
      '참고 SLA가 포함된 데모 서비스로 비교 및 예산 산정에 활용됩니다.'
    ),
    sector,
    pricingModel: model,
    referencePriceVnd: 2500000 + (i % 10) * 1750000,
    unit: model === 'per_m2' ? L('m²', 'sqm', '㎡', '㎡', '㎡') : model === 'per_hour' ? L('giờ', 'hour', '小时', '時間', '시간') : model === 'monthly_retainer' ? L('tháng', 'month', '月', '月', '월') : L('gói', 'package', '包', 'パック', '패키지'),
    slaHours: [4, 8, 12, 24, 48][i % 5],
    city: CITIES[i % CITIES.length],
    country,
    corridor,
    isDemo: true,
    classification: 'DEMO',
  };
});

// +96 new demo offices & spaces (4 SEED_SPACES + 96 expansion = EXACTLY 100 unique offices & spaces)
const SPACE_TYPES: V15DemoOfficeSpace['spaceType'][] = [
  'traditional',
  'serviced',
  'virtual',
  'meeting_room',
  'coworking',
  'warehouse',
  'factory',
  'training_room',
];

export const V15_OFFICES_EXPANSION: V15DemoOfficeSpace[] = Array.from({ length: 96 }, (_, i) => {
  const numLabel = String(i + 1).padStart(3, '0');
  const spaceType = SPACE_TYPES[i % SPACE_TYPES.length];
  const area = spaceType === 'warehouse' || spaceType === 'factory' ? 400 + (i % 6) * 200 : spaceType === 'virtual' ? 10 : 40 + (i % 8) * 35;
  const city = CITIES[i % CITIES.length];
  return {
    id: `V15-O-${numLabel}`,
    code: `BBX15-SPC${numLabel}`,
    name: L(
      `Không gian làm việc mẫu #${numLabel} (${city})`,
      `Demo workspace #${numLabel} (${city})`,
      `演示办公空间 #${numLabel}（${city}）`,
      `デモスペース #${numLabel}（${city}）`,
      `데모 업무 공간 #${numLabel} (${city})`
    ),
    spaceType,
    city,
    areaSqm: area,
    capacitySeats: spaceType === 'virtual' ? 1 : Math.max(4, Math.round(area / 7.5)),
    monthlyRentVnd: spaceType === 'virtual' ? 1200000 : area * (spaceType === 'warehouse' || spaceType === 'factory' ? 115000 : 480000),
    serviceFeePerSqmVnd: spaceType === 'virtual' || spaceType === 'warehouse' ? 0 : 95000,
    depositMonths: spaceType === 'meeting_room' || spaceType === 'training_room' ? 0 : 3,
    isDemo: true,
    classification: 'DEMO',
  };
});

// 50 Trade opportunities
export const V15_TRADE_OPPORTUNITIES_50: V15DemoTradeOpportunity[] = Array.from({ length: 50 }, (_, i) => {
  const numLabel = String(i + 1).padStart(3, '0');
  const type = (['buy_request', 'sell_offer', 'oem_odm', 'distribution', 'agency', 'export_import'] as const)[i % 6];
  const corridor = (['domestic_vn', 'vn_kr', 'vn_jp', 'vn_cn'] as const)[i % 4];
  const sector = SECTORS[i % SECTORS.length];
  return {
    id: `V15-TRD-${numLabel}`,
    code: `BBX15-TRD${numLabel}`,
    type,
    corridor,
    sector,
    title: L(
      `Cơ hội giao thương mẫu #${numLabel}`,
      `Demo trade opportunity #${numLabel}`,
      `演示商贸机会 #${numLabel}`,
      `デモ商談機会 #${numLabel}`,
      `데모 무역 기회 #${numLabel}`
    ),
    summary: L(
      'Nhu cầu kết nối mua bán, phân phối hoặc gia công mẫu phục vụ trải nghiệm quy trình giao thương.',
      'Sample sourcing, distribution, or OEM inquiry for testing B2B trade workflows.',
      '用于体验商贸流程的演示采购、分销或OEM对接需求。',
      '商談フロー検証用のデモ調達・代理店・OEM案件。',
      '거래 프로세스 체험용 데모 구매·유통·OEM 기회입니다.'
    ),
    budgetHintVnd: (100 + (i % 15) * 50) * 1_000_000,
    isDemo: true,
    classification: 'DEMO',
  };
});

// +25 Community events (5 SEED_UNIFIED_EVENTS + 25 expansion = EXACTLY 30 unique unified events)
export const V15_EVENTS_EXPANSION: V15DemoEvent[] = Array.from({ length: 25 }, (_, i) => {
  const numLabel = String(i + 1).padStart(3, '0');
  const eventType = (['trade_fair', 'seminar', 'networking', 'sports', 'environment', 'charity'] as const)[i % 6];
  const city = CITIES[i % CITIES.length];
  return {
    id: `V15-EVT-${numLabel}`,
    code: `BBX15-EVT${numLabel}`,
    eventType,
    city,
    quarterLabel: `Q${(i % 4) + 1} 2027`,
    title: L(
      `Sự kiện kết nối doanh nghiệp mẫu #${numLabel} (${city})`,
      `Demo business event #${numLabel} (${city})`,
      `演示商务活动 #${numLabel}（${city}）`,
      `デモ交流イベント #${numLabel}（${city}）`,
      `데모 비즈니스 행사 #${numLabel} (${city})`
    ),
    summary: L(
      'Sự kiện trải nghiệm giao thương, chia sẻ chuyên đề và hoạt động cộng đồng (không thu phí thật).',
      'Demo networking summit, seminar, or community activity with no live ticket charges.',
      '用于体验报名与签到的演示活动，不涉及真实收费。',
      'デモ用の展示会・セミナー・地域活動（実決済なし）。',
      '체험용 네트워킹·세미나·커뮤니티 행사(실결제 없음).'
    ),
    capacity: 80 + (i % 5) * 40,
    isDemo: true,
    classification: 'DEMO',
  };
});

export const V15_MASTER_DATA_TARGETS = {
  productsTotal: 323 + V15_PRODUCTS_EXPANSION.length, // 8 seed + 24 demoRouted + 65 v14Exp + 226 v14Bulk + 177 v15 = 500
  businessesExpandedTotal: 48 + V15_BUSINESSES_EXPANSION.length, // 48 v14Exp + 152 v15 = 200 (+ 6 seedComp = 206)
  servicesExpandedTotal: 100 + V15_SERVICES_EXPANSION.length, // 100 v14Bulk + 50 v15 = 150 (+ 6 seed + 18 demoRouted = 174)
  officesExpandedTotal: 4 + V15_OFFICES_EXPANSION.length, // 4 seed + 96 expansion = 100
  tradeOpportunitiesTotal: V15_TRADE_OPPORTUNITIES_50.length, // 50 (+ 3 seedTrade = 53)
  eventsExpandedTotal: 5 + V15_EVENTS_EXPANSION.length, // 5 unified seed + 25 expansion = 30 (+ 3 tradeEvents = 33)
  toolsTotal: 60,
  adminModulesTotal: 30,
};

export function getV15LocaleText(text: LocalizedText5, locale: Locale): string {
  return text[locale] ?? text.vi;
}
