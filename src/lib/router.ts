export type RouteName =
  | 'home'
  | 'mall'
  | 'mall_brand'
  | 'factory'
  | 'factory_supplier'
  | 'shopping'
  | 'category'
  | 'product'
  | 'supplier'
  | 'services'
  | 'service_detail'
  | 'space'
  | 'space_detail'
  | 'rental'
  | 'rental_detail'
  | 'setup'
  | 'supply'
  | 'clearance'
  | 'rfq'
  | 'demand'
  | 'partner'
  | 'business'
  | 'tools'
  | 'ai'
  | 'pricing'
  | 'account'
  | 'orders'
  | 'bookings'
  | 'favorites'
  | 'messages'
  | 'admin'
  | 'help'
  | 'journal'
  | 'legal'
  | 'not_found';

export interface ParsedRoute {
  name: RouteName;
  pathname: string;
  param?: string;
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function parseRoute(pathname: string): ParsedRoute {
  const clean = (pathname || '/').replace(/\/+$/, '') || '/';
  const parts = clean.split('/').filter(Boolean);

  if (parts.length === 0) return { name: 'home', pathname: '/' };

  const [first, second] = parts;
  if (parts.length === 1) {
    const simple: Record<string, RouteName> = {
      mall: 'mall',
      factory: 'factory',
      shopping: 'shopping',
      services: 'services',
      space: 'space',
      rental: 'rental',
      setup: 'setup',
      supply: 'supply',
      clearance: 'clearance',
      rfq: 'rfq',
      demand: 'demand',
      partner: 'partner',
      business: 'business',
      tools: 'tools',
      ai: 'ai',
      pricing: 'pricing',
      account: 'account',
      orders: 'orders',
      bookings: 'bookings',
      favorites: 'favorites',
      messages: 'messages',
      admin: 'admin',
      help: 'help',
      journal: 'journal',
      legal: 'legal',
    };
    if (simple[first]) return { name: simple[first], pathname: clean };
    return { name: 'not_found', pathname: clean };
  }

  if (parts.length === 2 && second) {
    const slug = decodeURIComponent(second);
    if (first === 'mall') return { name: 'mall_brand', pathname: clean, param: slug };
    if (first === 'factory') return { name: 'factory_supplier', pathname: clean, param: slug };
    if (first === 'category') return { name: 'category', pathname: clean, param: slug };
    if (first === 'product') return { name: 'product', pathname: clean, param: slug };
    if (first === 'supplier') return { name: 'supplier', pathname: clean, param: slug };
    if (first === 'services') return { name: 'service_detail', pathname: clean, param: slug };
    if (first === 'space') return { name: 'space_detail', pathname: clean, param: slug };
    if (first === 'rental') return { name: 'rental_detail', pathname: clean, param: slug };
  }

  return { name: 'not_found', pathname: clean };
}

export interface RouteMeta {
  title: string;
  description: string;
  breadcrumbs: { label: string; path: string }[];
}

export function getRouteMeta(route: ParsedRoute): RouteMeta {
  const base = 'BIZBOX';
  const map: Partial<Record<RouteName, RouteMeta>> = {
    home: {
      title: `${base} — Một nền tảng. Mọi nhu cầu doanh nghiệp.`,
      description: 'Nền tảng thương mại B2B, dịch vụ văn phòng, mặt bằng, thuê thiết bị và quản trị thu mua hợp nhất (DEMO).',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }],
    },
    mall: {
      title: `BIZBOX Mall — Thương hiệu chính hãng | ${base}`,
      description: 'Gian hàng thương hiệu và nhà phân phối ủy quyền có kiểm duyệt hồ sơ.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Mall chính hãng', path: '/mall' }],
    },
    mall_brand: {
      title: `Gian hàng thương hiệu: ${route.param} | BIZBOX Mall`,
      description: 'Thông tin thương hiệu, sản phẩm chính hãng, hồ sơ ủy quyền và bảo hành.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Mall', path: '/mall' }, { label: route.param || '', path: route.pathname }],
    },
    factory: {
      title: `Factory Direct — Trực tiếp nhà máy & OEM/ODM | ${base}`,
      description: 'Kết nối nhà sản xuất, giá xưởng theo MOQ, đặt mẫu thử và hẹn thăm nhà máy.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Factory Direct', path: '/factory' }],
    },
    factory_supplier: {
      title: `Nhà máy: ${route.param} | BIZBOX Factory Direct`,
      description: 'Năng lực sản xuất, MOQ, OEM/ODM và đặt lịch tham quan nhà máy.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Factory Direct', path: '/factory' }, { label: route.param || '', path: route.pathname }],
    },
    shopping: {
      title: `Mua sắm hợp nhất & Trading Marketplace | ${base}`,
      description: 'So sánh nhiều nhà bán trên cùng sản phẩm chuẩn, tối ưu Smart Basket.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Mua sắm', path: '/shopping' }],
    },
    category: {
      title: `Danh mục: ${route.param} | ${base}`,
      description: 'Khám phá sản phẩm doanh nghiệp theo ngành hàng.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Mua sắm', path: '/shopping' }, { label: route.param || '', path: route.pathname }],
    },
    product: {
      title: `Chi tiết sản phẩm: ${route.param} | ${base}`,
      description: 'So sánh đề xuất nhiều nhà bán theo Tổng chi phí thực tế (Landed Cost), VAT, MOQ và bảo hành.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Mua sắm', path: '/shopping' }, { label: route.param || '', path: route.pathname }],
    },
    supplier: {
      title: `Nhà cung cấp: ${route.param} | ${base}`,
      description: 'Gian hàng đối tác thương mại và danh mục tổng hợp B2B.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Nhà cung cấp', path: '/shopping' }, { label: route.param || '', path: route.pathname }],
    },
    services: {
      title: `BIZBOX Services — Dịch vụ doanh nghiệp | ${base}`,
      description: '21 danh mục dịch vụ vận hành văn phòng với 9 cơ chế định giá.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Dịch vụ', path: '/services' }],
    },
    service_detail: {
      title: `Dịch vụ: ${route.param} | BIZBOX Services`,
      description: 'Thông tin SLA, bảo hành và biểu mẫu đặt dịch vụ.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Dịch vụ', path: '/services' }, { label: route.param || '', path: route.pathname }],
    },
    space: {
      title: `BIZBOX Space — Văn phòng & Kho vận | ${base}`,
      description: 'Văn phòng dịch vụ, truyền thống, phòng họp, kho vận và bảng tính chi phí thuê thực tế.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Văn phòng', path: '/space' }],
    },
    space_detail: {
      title: `Mặt bằng: ${route.param} | BIZBOX Space`,
      description: 'Chi tiết diện tích, phí quản lý, đặt cọc và máy tính tổng chi phí.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Văn phòng', path: '/space' }, { label: route.param || '', path: route.pathname }],
    },
    rental: {
      title: `BIZBOX Rental — Thuê thiết bị văn phòng | ${base}`,
      description: 'Thuê máy photocopy, laptop doanh nghiệp, máy chiếu và điều hòa sự kiện.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Thuê thiết bị', path: '/rental' }],
    },
    rental_detail: {
      title: `Thuê thiết bị: ${route.param} | BIZBOX Rental`,
      description: 'Chi tiết giá thuê, đặt cọc, bảo trì và kiểm tra hoàn trả.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Thuê thiết bị', path: '/rental' }, { label: route.param || '', path: route.pathname }],
    },
    setup: {
      title: `Office Setup Studio | ${base}`,
      description: 'Lập kế hoạch thiết lập văn phòng trọn gói theo diện tích, nhân sự và ngân sách.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Office Setup Studio', path: '/setup' }],
    },
    supply: {
      title: `Cung ứng định kỳ, Mua chung & Smart Reorder | ${base}`,
      description: 'Quản lý hợp đồng cung ứng lặp lại, mua chung theo tòa nhà và đề xuất đặt lại.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Cung ứng & Mua chung', path: '/supply' }],
    },
    clearance: {
      title: `Chợ thanh lý & Kinh tế tuần hoàn | ${base}`,
      description: 'Nội thất và thiết bị IT đã phân loại Grade A/B/C.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Thanh lý', path: '/clearance' }],
    },
    rfq: {
      title: `Báo giá (RFQ) & Quản trị thu mua | ${base}`,
      description: 'Gửi RFQ đa mặt hàng, báo giá kín, so sánh TCO và phê duyệt PO.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'RFQ', path: '/rfq' }],
    },
    demand: {
      title: `Sàn nhu cầu doanh nghiệp (Demand Marketplace) | ${base}`,
      description: 'Đăng tải nhu cầu mua sỉ, dịch vụ, mặt bằng và tìm kiếm nhà cung cấp.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Sàn nhu cầu', path: '/demand' }],
    },
    partner: {
      title: `Partner Center & Tuyển dụng đối tác | ${base}`,
      description: 'Đăng ký nhà cung cấp, chương trình Founding Partner và Import Catalog.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Đối tác', path: '/partner' }],
    },
    business: {
      title: `Trung tâm doanh nghiệp & Digital Twin | ${base}`,
      description: 'Quản trị đa chi nhánh, tài sản QR, chi phí và hồ sơ số văn phòng.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Trung tâm DN', path: '/business' }],
    },
    tools: {
      title: `Trung tâm Công cụ Doanh nghiệp miễn phí | ${base}`,
      description: '12 công cụ tính chi phí văn phòng, VAT, thuê vs mua, so sánh báo giá và kiểm kê.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Công cụ miễn phí', path: '/tools' }],
    },
    ai: {
      title: `BIZBOX AI Intelligence Hub | ${base}`,
      description: 'Bóc tách danh sách mua sắm, soạn RFQ, Smart Reorder và kiểm tra chi phí.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Trợ lý AI', path: '/ai' }],
    },
    pricing: {
      title: `Bảng giá & Mô hình doanh thu | ${base}`,
      description: 'Các gói thuê bao doanh nghiệp, nhà cung cấp và AI (cấu hình DEMO).',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Bảng giá', path: '/pricing' }],
    },
    account: {
      title: `Tài khoản & Chuyển đổi vai trò DEMO | ${base}`,
      description: 'Cài đặt doanh nghiệp, quản lý bản sao lưu dữ liệu DEMO và chuyển đổi vai trò.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Tài khoản', path: '/account' }],
    },
    orders: {
      title: `Đơn hàng (Parent & Sub-orders) | ${base}`,
      description: 'Theo dõi đơn hàng mẫu, phê duyệt, giao hàng và đổi trả.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Đơn hàng', path: '/orders' }],
    },
    bookings: {
      title: `Lịch dịch vụ, Thuê thiết bị & Xem mặt bằng | ${base}`,
      description: 'Quản lý các yêu cầu dịch vụ, hợp đồng thuê và lịch hẹn khảo sát.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Lịch đặt', path: '/bookings' }],
    },
    favorites: {
      title: `Sản phẩm đã lưu & Xem gần đây | ${base}`,
      description: 'Danh sách theo dõi và lịch sử xem gần đây của doanh nghiệp.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Đã lưu', path: '/favorites' }],
    },
    messages: {
      title: `Tin nhắn & Thông báo | ${base}`,
      description: 'Kênh trao đổi RFQ và cập nhật hệ thống (DEMO).',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Tin nhắn', path: '/messages' }],
    },
    admin: {
      title: `Super Admin & Hoạch định Tài chính | ${base}`,
      description: 'Trung tâm kiểm soát nền tảng, tài chính 2027–2031, biểu phí và audit logs.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Quản trị', path: '/admin' }],
    },
    help: {
      title: `Trung tâm hỗ trợ & FAQ | ${base}`,
      description: 'Hướng dẫn sử dụng DEMO_MODE, quy trình đặt hàng và chính sách xác thực.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Hỗ trợ', path: '/help' }],
    },
    journal: {
      title: `BIZBOX Journal — Tri thức thu mua & vận hành | ${base}`,
      description: 'Bài viết chuyên sâu, mẫu quy trình thu mua và cẩm nang vận hành văn phòng.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Journal', path: '/journal' }],
    },
    legal: {
      title: `Điều khoản, Bảo mật & Tuyên bố DEMO | ${base}`,
      description: 'Quy định quyền riêng tư, không ký quỹ trái phép và chính sách không lập chỉ mục dữ liệu demo.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Pháp lý', path: '/legal' }],
    },
    not_found: {
      title: `404 — Không tìm thấy trang | ${base}`,
      description: 'Đường dẫn bạn truy cập không tồn tại.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: '404', path: route.pathname }],
    },
  };

  return map[route.name] ?? map.not_found!;
}

export function applyDocumentMetadata(route: ParsedRoute) {
  const meta = getRouteMeta(route);
  document.title = meta.title;

  const setMeta = (selector: string, attr: 'content' | 'href', val: string) => {
    const el = document.querySelector(selector);
    if (el) el.setAttribute(attr, val);
  };

  setMeta('meta[name="description"]', 'content', meta.description);
  setMeta('meta[property="og:title"]', 'content', meta.title);
  setMeta('meta[property="og:description"]', 'content', meta.description);

  // Prevent fictional demo listings from being indexed as genuine commercial offers unless explicitly enabled
  const allowIndexing = import.meta.env.VITE_PUBLIC_INDEXING_ENABLED === 'true';
  let robots = document.querySelector('meta[name="robots"]');
  if (!robots) {
    robots = document.createElement('meta');
    robots.setAttribute('name', 'robots');
    document.head.appendChild(robots);
  }
  robots.setAttribute('content', allowIndexing ? 'index, follow' : 'noindex, nofollow');

  let canonical = document.querySelector('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.setAttribute('rel', 'canonical');
    document.head.appendChild(canonical);
  }
  canonical.setAttribute('href', `${window.location.origin}${route.pathname}`);
}
