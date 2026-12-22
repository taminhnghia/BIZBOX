export type RouteName =
  | 'home'
  | 'mall'
  | 'mall_brand'
  | 'brands'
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
  | 'founding_partner'
  | 'distribution'
  | 'business'
  | 'seller'
  | 'buyer'
  | 'building'
  | 'project_room'
  | 'affiliate'
  | 'ads'
  | 'tools'
  | 'ai'
  | 'pricing'
  | 'solutions'
  | 'demo_tour'
  | 'account'
  | 'orders'
  | 'bookings'
  | 'favorites'
  | 'messages'
  | 'admin'
  | 'help'
  | 'journal'
  | 'legal'
  | 'near_me'
  | 'one_request'
  | 'directory'
  | 'atlas'
  | 'company'
  | 'company_onboarding'
  | 'company_studio'
  | 'trade'
  | 'events'
  | 'exhibitions'
  | 'network'
  | 'clubs'
  | 'cards'
  | 'referrals'
  | 'meetings'
  | 'crm'
  | 'contact_spheres'
  | 'product_spheres'
  | 'power_teams'
  | 'solutions_marketplace'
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
      brands: 'brands',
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
      'founding-partner': 'founding_partner',
      distribution: 'distribution',
      business: 'business',
      seller: 'seller',
      buyer: 'buyer',
      building: 'building',
      'project-room': 'project_room',
      affiliate: 'affiliate',
      ads: 'ads',
      tools: 'tools',
      ai: 'ai',
      pricing: 'pricing',
      'demo-tour': 'demo_tour',
      account: 'account',
      orders: 'orders',
      bookings: 'bookings',
      favorites: 'favorites',
      messages: 'messages',
      admin: 'admin',
      help: 'help',
      journal: 'journal',
      legal: 'legal',
      'near-me': 'near_me',
      'one-request': 'one_request',
      directory: 'directory',
      atlas: 'atlas',
      'company-onboarding': 'company_onboarding',
      'company-studio': 'company_studio',
      trade: 'trade',
      events: 'events',
      exhibitions: 'exhibitions',
      network: 'network',
      clubs: 'clubs',
      cards: 'cards',
      referrals: 'referrals',
      meetings: 'meetings',
      crm: 'crm',
      spheres: 'contact_spheres',
      'contact-spheres': 'contact_spheres',
      'product-spheres': 'product_spheres',
      'power-teams': 'power_teams',
      'solutions-marketplace': 'solutions_marketplace',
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
    if (first === 'company') return { name: 'company', pathname: clean, param: slug };
    if (first === 'services') return { name: 'service_detail', pathname: clean, param: slug };
    if (first === 'space') return { name: 'space_detail', pathname: clean, param: slug };
    if (first === 'rental') return { name: 'rental_detail', pathname: clean, param: slug };
    if (first === 'solutions') return { name: 'solutions', pathname: clean, param: slug };
  }

  return { name: 'not_found', pathname: clean };
}

export interface RouteMeta {
  title: string;
  description: string;
  breadcrumbs: { label: string; path: string }[];
}

export function getRouteMeta(route: ParsedRoute): RouteMeta {
  const base = 'BIZBOX V7.0';
  const map: Partial<Record<RouteName, RouteMeta>> = {
    home: {
      title: `BIZBOX — Một nền tảng. Mọi nhu cầu doanh nghiệp.`,
      description: 'Hệ sinh thái Danh bạ doanh nghiệp, Mạng lưới kết nối, Referral một cấp, Giao thương B2B, Thương mại và Vận hành văn phòng hợp nhất (DEMO).',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }],
    },
    directory: {
      title: `Danh bạ Doanh nghiệp Số | ${base}`,
      description: 'Khám phá hồ sơ doanh nghiệp theo Business DNA, bản đồ OpenStreetMap, Contact Spheres và Power Teams.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Danh bạ Doanh nghiệp', path: '/directory' }],
    },
    atlas: {
      title: `Business Atlas & Knowledge Graph | ${base}`,
      description: 'Sơ đồ tri thức liên kết doanh nghiệp, chuỗi cung ứng, Contact Spheres và Power Teams (không dùng graph DB trả phí).',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Business Atlas', path: '/atlas' }],
    },
    company: {
      title: `Showroom Doanh nghiệp: ${route.param} | ${base}`,
      description: 'Hồ sơ số doanh nghiệp, Business DNA, địa điểm, chứng chỉ và liên kết giao thương.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Danh bạ', path: '/directory' }, { label: route.param || '', path: route.pathname }],
    },
    company_onboarding: {
      title: `Đăng ký / Nhận quyền hồ sơ DN (8 bước) | ${base}`,
      description: 'Quy trình 8 bước tự động lưu nháp và kiểm duyệt độc lập.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Onboarding DN', path: '/company-onboarding' }],
    },
    company_studio: {
      title: `Company Studio | ${base}`,
      description: 'Quản trị Showroom, Business DNA, cơ hội giao thương và giới thiệu.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Company Studio', path: '/company-studio' }],
    },
    trade: {
      title: `Trade Center — 17 loại cơ hội giao thương | ${base}`,
      description: 'Kết nối Buying Lead, Selling Lead, OEM/ODM, xuất nhập khẩu và vòng đời 7 bước.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Trade Center', path: '/trade' }],
    },
    events: {
      title: `Sự kiện & Kết nối Giao thương | ${base}`,
      description: 'Lịch hội thảo, supplier day và bản đồ sự kiện doanh nghiệp DEMO.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Sự kiện', path: '/events' }],
    },
    exhibitions: {
      title: `Triển lãm số (Digital Exhibitions) | ${base}`,
      description: 'Tham quan gian hàng triển lãm số liên kết trực tiếp hồ sơ doanh nghiệp gốc.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Triển lãm số', path: '/exhibitions' }],
    },
    network: {
      title: `Business Network & Danh thiếp số | ${base}`,
      description: 'Mạng lưới doanh nhân, danh thiếp số vCard và mã QR kết nối.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Business Network', path: '/network' }],
    },
    clubs: {
      title: `Business Clubs & Chapters | ${base}`,
      description: 'Cộng đồng doanh nghiệp theo khu vực, ngành nghề và định hướng xuất khẩu.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'CLB Doanh nhân', path: '/clubs' }],
    },
    cards: {
      title: `Danh thiếp số & vCard | ${base}`,
      description: 'Chia sẻ danh thiếp số chuẩn QR và tải tệp .vcf.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Danh thiếp số', path: '/cards' }],
    },
    referrals: {
      title: `Referral Engine (Quan hệ & Thương mại 1 cấp) | ${base}`,
      description: 'Quản lý lời giới thiệu có xác nhận consent, kiểm tra trùng và đối soát không MLM.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Referral Engine', path: '/referrals' }],
    },
    meetings: {
      title: `Business Meetings & QR Check-in | ${base}`,
      description: 'Lịch họp 1-1, bài giới thiệu 60 giây và check-in bằng mã QR.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Cuộc họp', path: '/meetings' }],
    },
    crm: {
      title: `CRM Riêng tư Doanh nghiệp | ${base}`,
      description: 'Quản lý khách hàng tiềm năng, đối tác và nhiệm vụ tiếp theo riêng tư.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'CRM riêng tư', path: '/crm' }],
    },
    contact_spheres: {
      title: `20 Contact Spheres (CS001–CS020) | ${base}`,
      description: 'Nhóm ngành nghề bổ trợ cùng phục vụ một tệp khách hàng.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Contact Spheres', path: '/contact-spheres' }],
    },
    product_spheres: {
      title: `16 Product Spheres | ${base}`,
      description: 'Nhóm sản phẩm mở cho phép nhiều nhà cung cấp cạnh tranh minh bạch.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Product Spheres', path: '/product-spheres' }],
    },
    power_teams: {
      title: `10 Power Teams & Báo giá Phối hợp | ${base}`,
      description: 'Đội ngũ giải pháp phối hợp giữ nguyên pháp nhân xuất hóa đơn riêng.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Power Teams', path: '/power-teams' }],
    },
    solutions_marketplace: {
      title: `Chợ Giải pháp Doanh nghiệp | ${base}`,
      description: 'Các gói giải pháp phối hợp liên ngành cho mở văn phòng, nhà xưởng và bán lẻ.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Chợ Giải pháp', path: '/solutions-marketplace' }],
    },
    near_me: {
      title: `BIZBOX Near Me — Bản đồ khám phá doanh nghiệp | ${base}`,
      description: 'Tìm văn phòng, phòng họp, dịch vụ và nhà cung cấp theo bán kính trên bản đồ đường phố miễn phí OpenStreetMap.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Near Me', path: '/near-me' }],
    },
    one_request: {
      title: `BIZBOX One Request — Tách yêu cầu tự động | ${base}`,
      description: 'Nhập một mô tả nhu cầu bằng ngôn ngữ tự nhiên để tự động tách hạng mục mặt bằng, nội thất, dịch vụ và thuê thiết bị.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'One Request', path: '/one-request' }],
    },
    seller: {
      title: `Seller Studio — Không gian Nhà cung cấp | ${base}`,
      description: 'Onboarding 9 bước, quản lý sản phẩm chuẩn, import CSV/XLSX, thiết kế gian hàng và KPI.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Seller Studio', path: '/seller' }],
    },
    buyer: {
      title: `Buyer & Procurement Studio | ${base}`,
      description: 'Quy trình PR → Duyệt → RFQ → PO → Nghiệm thu, import danh sách mua CSV/XLSX và chính sách ngân sách.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Buyer Studio', path: '/buyer' }],
    },
    brands: {
      title: `Brand Center — Quản trị Thương hiệu & Ủy quyền | ${base}`,
      description: 'Mạng lưới nhà phân phối, hồ sơ ủy quyền độc lập, bảo hành và báo cáo hàng giả.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Brand Center', path: '/brands' }],
    },
    distribution: {
      title: `Distribution Marketplace — Tuyển đại lý & OEM | ${base}`,
      description: 'Cơ hội làm đại lý, nhà phân phối vùng, đối tác OEM và nhượng quyền doanh nghiệp.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Distribution Marketplace', path: '/distribution' }],
    },
    founding_partner: {
      title: `Founding Partner Program | ${base}`,
      description: 'Chương trình đối tác sáng lập với cấu hình ưu đãi minh bạch (không bịa số lượng đối tác).',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Founding Partner', path: '/founding-partner' }],
    },
    building: {
      title: `Building Marketplace — Không gian Tòa nhà | ${base}`,
      description: 'Kết nối ban quản lý, nhà thầu được duyệt, thông báo tòa nhà và mua chung theo tầng.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Building Marketplace', path: '/building' }],
    },
    project_room: {
      title: `Multi-service Project Room | ${base}`,
      description: 'Điều phối nhiều nhà thầu trong dự án mở văn phòng, cải tạo, lắp đặt IT và bảo trì.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Project Room', path: '/project-room' }],
    },
    affiliate: {
      title: `Affiliate & Referral Center | ${base}`,
      description: 'Quản lý mã giới thiệu, ghi nhận hoa hồng mô phỏng và chính sách đối soát.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Affiliate Center', path: '/affiliate' }],
    },
    ads: {
      title: `Advertising Center — Quảng cáo & Sponsored | ${base}`,
      description: 'Quản lý chiến dịch tài trợ hiển thị tách biệt hoàn toàn với tích xác thực.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Advertising Center', path: '/ads' }],
    },
    demand: {
      title: `Demand Exchange — Sàn Nhu cầu Doanh nghiệp | ${base}`,
      description: 'Khám phá nhu cầu mua sỉ, dịch vụ, mặt bằng, OEM/ODM và gửi báo giá kín.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Demand Exchange', path: '/demand' }],
    },
    solutions: {
      title: `Giải pháp theo phân khúc: ${route.param} | ${base}`,
      description: 'Gói công cụ và quy trình thu mua tối ưu cho từng mô hình doanh nghiệp.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Giải pháp', path: route.pathname }],
    },
    demo_tour: {
      title: `Demo Tour — 8 Kịch bản Trình diễn (A–H) | ${base}`,
      description: 'Hướng dẫn trải nghiệm tương tác toàn bộ luồng nghiệp vụ BIZBOX V3.0.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Demo Tour', path: '/demo-tour' }],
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
      description: 'So sánh nhiều nhà bán trên cùng sản phẩm chuẩn, tối ưu Smart Basket V2.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Mua sắm', path: '/shopping' }],
    },
    category: {
      title: `Danh mục: ${route.param} | ${base}`,
      description: 'Khám phá sản phẩm doanh nghiệp theo ngành hàng.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Mua sắm', path: '/shopping' }, { label: route.param || '', path: route.pathname }],
    },
    product: {
      title: `Chi tiết sản phẩm: ${route.param} | ${base}`,
      description: 'So sánh đề xuất nhiều nhà bán theo tổng chi phí thực tế, VAT, MOQ và bảo hành.',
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
      description: 'Công cụ tính chi phí văn phòng, VAT, thuê vs mua, so sánh báo giá và kiểm kê.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Công cụ miễn phí', path: '/tools' }],
    },
    ai: {
      title: `BIZBOX AI Intelligence Hub | ${base}`,
      description: 'Bóc tách danh sách mua sắm, soạn RFQ, Smart Reorder và kiểm tra chi phí.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Trợ lý AI', path: '/ai' }],
    },
    pricing: {
      title: `Bảng giá & Mô hình doanh thu (8 dòng) | ${base}`,
      description: 'Các gói thuê bao doanh nghiệp, nhà cung cấp và AI (cấu hình DEMO).',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Bảng giá', path: '/pricing' }],
    },
    account: {
      title: `Tài khoản, Cô lập dữ liệu & Sao lưu DEMO | ${base}`,
      description: 'Chuyển đổi công ty/vai trò, kiểm tra chẩn đoán storage v3, xuất/nhập snapshot.',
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
      title: `Admin Control Tower & Tài chính | ${base}`,
      description: 'Trung tâm kiểm soát nền tảng, kiểm duyệt, tài chính 2027–2031, biểu phí và audit logs.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Admin Control Tower', path: '/admin' }],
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
