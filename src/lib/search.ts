import type {
  Brand,
  CanonicalProduct,
  Locale,
  Manufacturer,
  OfficeSpaceListing,
  RentalEquipment,
  RfqRequest,
  Seller,
  ServiceOffering,
} from '../data/types';
import { slugify } from './router.js';

export interface JournalArticle {
  slug: string;
  title: string;
  category: string;
  readTime: string;
  summary: string;
  content: string;
  date: string;
}

export const JOURNAL_ARTICLES: JournalArticle[] = [
  {
    slug: 'huong-dan-toi-uu-chi-phi-van-phong-2027',
    title: 'Hướng dẫn tính Tổng chi phí sở hữu văn phòng (Total Occupancy Cost) năm 2027',
    category: 'Vận hành VP',
    readTime: '6 phút đọc',
    date: '2026-12-18',
    summary: 'Phân tách tiền thuê, phí quản lý, điện lạnh, gửi xe và tiền đặt cọc hoàn lại để tránh sai số ngân sách.',
    content:
      'Nhiều doanh nghiệp chỉ so sánh đơn giá m² niêm yết mà bỏ qua phí quản lý ngoài giờ, chi phí gửi xe theo đầu người, hạ tầng mạng và gói vệ sinh định kỳ. BIZBOX khuyến nghị quy đổi toàn bộ về chi phí/nhân sự/tháng và tách riêng khoản cọc hoàn lại.',
  },
  {
    slug: 'checklist-thu-mua-van-phong-pham-dinh-ky',
    title: 'Checklist chuẩn hóa hợp đồng cung ứng vật tư tiêu hao định kỳ cho SME',
    category: 'Thu mua B2B',
    readTime: '4 phút đọc',
    date: '2026-12-12',
    summary: 'Cách chốt SLA giao hàng, điều khoản đổi trả và gom đơn đa thương hiệu để giảm số lượng hóa đơn đầu vào.',
    content:
      'Thay vì đặt lẻ nhiều lần với nhiều nhà bán khác nhau, doanh nghiệp nên thiết lập ngưỡng đặt lại (reorder threshold) cho giấy in A4, khăn giấy, cà phê pantry và gộp vào 1–2 nhà cung cấp hợp đồng khung để tối ưu công đối chiếu kế toán.',
  },
  {
    slug: 'phan-biet-mall-chinh-hang-va-factory-direct',
    title: 'Khi nào nên mua trên BIZBOX Mall và khi nào đặt trực tiếp nhà máy (Factory Direct)?',
    category: 'Chiến lược nguồn hàng',
    readTime: '5 phút đọc',
    date: '2026-12-05',
    summary: 'So sánh MOQ, chứng từ ủy quyền CO/CQ, thời gian giao hàng và khả năng tùy biến OEM/ODM.',
    content:
      'Kênh Official Mall phù hợp với nhu cầu mua số lượng vừa và nhỏ, cần giao nhanh, hóa đơn chính hãng và bảo hành tiêu chuẩn. Kênh Factory Direct phát huy hiệu quả khi doanh nghiệp cần số lượng đạt MOQ, tùy biến màu sắc/logo hoặc tìm đối tác đại lý vùng.',
  },
];

export function normalizeVietnamese(input: string): string {
  return (input || '')
    .normalize('NFC')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Normalizes multilingual queries (Vietnamese accent-insensitive, Korean Hangul NFC,
 * Chinese/Japanese Unicode scripts, English case-folding).
 */
export function normalizeMultilingualQuery(input: string): string {
  const nfc = (input || '').normalize('NFC').toLowerCase().trim();
  // Fold Latin/Vietnamese diacritics while strictly preserving Hangul syllables/jamo & CJK characters
  return nfc
    .split('')
    .map((ch) => {
      const code = ch.charCodeAt(0);
      // Hangul syllables/jamo, CJK Unified Ideographs, Hiragana, Katakana stay untouched in NFC
      if (
        (code >= 0x1100 && code <= 0x11ff) ||
        (code >= 0x3040 && code <= 0x30ff) ||
        (code >= 0x3130 && code <= 0x318f) ||
        (code >= 0x4e00 && code <= 0x9fff) ||
        (code >= 0xac00 && code <= 0xd7af)
      ) {
        return ch;
      }
      return ch
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/đ/g, 'd');
    })
    .join('')
    .replace(/\s+/g, ' ')
    .trim();
}

export const CROSS_LANGUAGE_SYNONYMS: readonly string[][] = [
  ['ghe', 'chair', 'ergonomic', '办公椅', '椅子', '의자', '사무용 의자'],
  ['ban', 'desk', 'table', '办公桌', 'デスク', '책상', '테이블'],
  ['ca phe', 'coffee', 'pantry', '咖啡', 'コーヒー', '커피', '원두'],
  ['van phong', 'office', '办公室', 'オフィス', '사무실', '오피스'],
  ['nha may', 'factory', 'oem', 'odm', '工厂', '工場', '공장', '제조업체'],
  ['nha cung cap', 'supplier', '供应商', 'サプライヤー', '공급업체'],
  ['nha phan phoi', 'distributor', '分销商', '代理店', '유통업체'],
  ['bao gia', 'rfq', 'quote', 'quotation', '询价', '見積', '견적', '견적 요청'],
  ['may in', 'printer', 'giay a4', 'a4', '打印机', 'プリンター', '프린터', '복사기'],
  ['ve sinh', 'cleaning', '清洁', '清掃', '청소'],
  ['kho', 'warehouse', '仓库', '倉庫', '창고', '물류'],
  ['han quoc', 'korea', 'korean', 'seoul', '韩国', '韓国', '한국', '대한민국', '서울'],
];

export function expandSearchTerms(query: string): string[] {
  const norm = normalizeMultilingualQuery(query);
  if (!norm) return [];
  const terms = new Set<string>([norm]);
  for (const group of CROSS_LANGUAGE_SYNONYMS) {
    const normalizedGroup = group.map(normalizeMultilingualQuery);
    if (normalizedGroup.some((syn) => norm.includes(syn) || (norm.length >= 2 && syn.includes(norm)))) {
      normalizedGroup.forEach((syn) => terms.add(syn));
    }
  }
  return Array.from(terms);
}

const HIT_TYPE_LABELS: Record<SearchHit['type'], Record<Locale, string>> = {
  product: { vi: 'Sản phẩm', en: 'Product', zh: '产品', ja: '商品', ko: '상품' },
  brand: { vi: 'Thương hiệu', en: 'Brand', zh: '品牌', ja: 'ブランド', ko: '브랜드' },
  manufacturer: { vi: 'Nhà máy', en: 'Factory', zh: '工厂', ja: '工場', ko: '공장' },
  seller: { vi: 'Nhà cung cấp', en: 'Supplier', zh: '供应商', ja: 'サプライヤー', ko: '공급업체' },
  service: { vi: 'Dịch vụ', en: 'Service', zh: '服务', ja: 'サービス', ko: '서비스' },
  space: { vi: 'Văn phòng', en: 'Office Space', zh: '办公空间', ja: 'オフィス空間', ko: '사무실 공간' },
  rental: { vi: 'Thuê thiết bị', en: 'Equipment Rental', zh: '设备租赁', ja: '機器レンタル', ko: '장비 렌탈' },
  rfq: { vi: 'Yêu cầu báo giá', en: 'RFQ', zh: '询价单', ja: '見積依頼', ko: '견적 요청' },
  article: { vi: 'Bài viết', en: 'Article', zh: '文章', ja: '記事', ko: '아티클' },
};

export interface SearchHit {
  id: string;
  type: 'product' | 'brand' | 'manufacturer' | 'seller' | 'service' | 'space' | 'rental' | 'rfq' | 'article';
  typeLabel: string;
  title: string;
  subtitle: string;
  path: string;
}

export function runUniversalSearch(
  query: string,
  data: {
    products: CanonicalProduct[];
    brands: Brand[];
    manufacturers: Manufacturer[];
    sellers: Seller[];
    services: ServiceOffering[];
    spaces: OfficeSpaceListing[];
    rentals: RentalEquipment[];
    rfqs: RfqRequest[];
  },
  locale: Locale = 'vi'
): SearchHit[] {
  const expanded = expandSearchTerms(query);
  if (expanded.length === 0) return [];
  const matches = (raw: string) => {
    const hay = normalizeMultilingualQuery(raw);
    return expanded.some((term) => hay.includes(term));
  };
  const label = (type: SearchHit['type']) => HIT_TYPE_LABELS[type][locale] ?? HIT_TYPE_LABELS[type].vi;
  const hits: SearchHit[] = [];

  for (const p of data.products) {
    if (matches(`${p.name} ${p.category} ${p.shortSpec} ${p.tags.join(' ')}`)) {
      hits.push({
        id: p.id,
        type: 'product',
        typeLabel: label('product'),
        title: p.name,
        subtitle: `${p.category} · ${p.offers.length}`,
        path: `/product/${p.slug}`,
      });
    }
  }
  for (const b of data.brands) {
    if (matches(`${b.name} ${b.country} ${b.authorizationScope || ''}`)) {
      hits.push({
        id: b.id,
        type: 'brand',
        typeLabel: label('brand'),
        title: b.name,
        subtitle: b.country,
        path: `/mall/${slugify(b.name)}`,
      });
    }
  }
  for (const m of data.manufacturers) {
    if (matches(`${m.name} ${m.province} ${m.certifications.join(' ')}`)) {
      hits.push({
        id: m.id,
        type: 'manufacturer',
        typeLabel: label('manufacturer'),
        title: m.name,
        subtitle: `${m.province} · ${m.capacityMonthly}`,
        path: `/factory/${slugify(m.name)}`,
      });
    }
  }
  for (const s of data.sellers) {
    if (matches(`${s.name} ${s.sellerType} ${s.city}`)) {
      hits.push({
        id: s.id,
        type: 'seller',
        typeLabel: label('seller'),
        title: s.name,
        subtitle: `${s.sellerType} · ${s.city}`,
        path: `/supplier/${slugify(s.name)}`,
      });
    }
  }
  for (const srv of data.services) {
    if (matches(`${srv.name} ${srv.category} ${srv.description} ${srv.providerName}`)) {
      hits.push({
        id: srv.id,
        type: 'service',
        typeLabel: label('service'),
        title: srv.name,
        subtitle: `${srv.category} · ${srv.providerName}`,
        path: `/services/${srv.id}`,
      });
    }
  }
  for (const sp of data.spaces) {
    if (matches(`${sp.title} ${sp.type} ${sp.district} ${sp.address}`)) {
      hits.push({
        id: sp.id,
        type: 'space',
        typeLabel: label('space'),
        title: sp.title,
        subtitle: `${sp.type} · ${sp.district} · ${sp.areaM2}m²`,
        path: `/space/${sp.id}`,
      });
    }
  }
  for (const r of data.rentals) {
    if (matches(`${r.name} ${r.category} ${r.specs}`)) {
      hits.push({
        id: r.id,
        type: 'rental',
        typeLabel: label('rental'),
        title: r.name,
        subtitle: `${r.category} · ${r.providerName}`,
        path: `/rental/${r.id}`,
      });
    }
  }
  for (const rfq of data.rfqs) {
    if (matches(`${rfq.title} ${rfq.itemSummary} ${rfq.id}`)) {
      hits.push({
        id: rfq.id,
        type: 'rfq',
        typeLabel: label('rfq'),
        title: rfq.title,
        subtitle: `${rfq.id} · ${rfq.mode.toUpperCase()}`,
        path: '/demand',
      });
    }
  }
  for (const art of JOURNAL_ARTICLES) {
    if (matches(`${art.title} ${art.category} ${art.summary}`)) {
      hits.push({
        id: art.slug,
        type: 'article',
        typeLabel: label('article'),
        title: art.title,
        subtitle: `${art.category} · ${art.readTime}`,
        path: '/journal',
      });
    }
  }

  return hits;
}
