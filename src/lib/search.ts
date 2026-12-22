import type {
  Brand,
  CanonicalProduct,
  Manufacturer,
  OfficeSpaceListing,
  RentalEquipment,
  RfqRequest,
  Seller,
  ServiceOffering,
} from '../data/types';
import { slugify } from './router';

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
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/\s+/g, ' ')
    .trim();
}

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
  }
): SearchHit[] {
  const q = normalizeVietnamese(query);
  if (!q) return [];
  const hits: SearchHit[] = [];

  for (const p of data.products) {
    if (normalizeVietnamese(`${p.name} ${p.category} ${p.shortSpec} ${p.tags.join(' ')}`).includes(q)) {
      hits.push({
        id: p.id,
        type: 'product',
        typeLabel: 'Sản phẩm',
        title: p.name,
        subtitle: `${p.category} · ${p.offers.length} nhà bán`,
        path: `/product/${p.slug}`,
      });
    }
  }
  for (const b of data.brands) {
    if (normalizeVietnamese(`${b.name} ${b.country} ${b.authorizationScope || ''}`).includes(q)) {
      hits.push({
        id: b.id,
        type: 'brand',
        typeLabel: 'Thương hiệu Mall',
        title: b.name,
        subtitle: b.isOfficialVerified ? 'Đã ủy quyền chính hãng' : 'Đang thẩm định',
        path: `/mall/${slugify(b.name)}`,
      });
    }
  }
  for (const m of data.manufacturers) {
    if (normalizeVietnamese(`${m.name} ${m.province} ${m.certifications.join(' ')}`).includes(q)) {
      hits.push({
        id: m.id,
        type: 'manufacturer',
        typeLabel: 'Nhà máy',
        title: m.name,
        subtitle: `${m.province} · ${m.capacityMonthly}`,
        path: `/factory/${slugify(m.name)}`,
      });
    }
  }
  for (const s of data.sellers) {
    if (normalizeVietnamese(`${s.name} ${s.sellerType} ${s.city}`).includes(q)) {
      hits.push({
        id: s.id,
        type: 'seller',
        typeLabel: 'Nhà cung cấp',
        title: s.name,
        subtitle: `${s.sellerType} · ${s.city}`,
        path: `/supplier/${slugify(s.name)}`,
      });
    }
  }
  for (const srv of data.services) {
    if (normalizeVietnamese(`${srv.name} ${srv.category} ${srv.description} ${srv.providerName}`).includes(q)) {
      hits.push({
        id: srv.id,
        type: 'service',
        typeLabel: 'Dịch vụ',
        title: srv.name,
        subtitle: `${srv.category} · ${srv.providerName}`,
        path: `/services/${srv.id}`,
      });
    }
  }
  for (const sp of data.spaces) {
    if (normalizeVietnamese(`${sp.title} ${sp.type} ${sp.district} ${sp.address}`).includes(q)) {
      hits.push({
        id: sp.id,
        type: 'space',
        typeLabel: 'Văn phòng',
        title: sp.title,
        subtitle: `${sp.type} · ${sp.district} · ${sp.areaM2}m²`,
        path: `/space/${sp.id}`,
      });
    }
  }
  for (const r of data.rentals) {
    if (normalizeVietnamese(`${r.name} ${r.category} ${r.specs}`).includes(q)) {
      hits.push({
        id: r.id,
        type: 'rental',
        typeLabel: 'Thuê thiết bị',
        title: r.name,
        subtitle: `${r.category} · ${r.providerName}`,
        path: `/rental/${r.id}`,
      });
    }
  }
  for (const rfq of data.rfqs) {
    if (normalizeVietnamese(`${rfq.title} ${rfq.itemSummary} ${rfq.id}`).includes(q)) {
      hits.push({
        id: rfq.id,
        type: 'rfq',
        typeLabel: 'Nhu cầu / RFQ',
        title: rfq.title,
        subtitle: `${rfq.id} · ${rfq.mode.toUpperCase()}`,
        path: '/demand',
      });
    }
  }
  for (const art of JOURNAL_ARTICLES) {
    if (normalizeVietnamese(`${art.title} ${art.category} ${art.summary}`).includes(q)) {
      hits.push({
        id: art.slug,
        type: 'article',
        typeLabel: 'Bài viết',
        title: art.title,
        subtitle: `${art.category} · ${art.readTime}`,
        path: '/journal',
      });
    }
  }

  return hits;
}
