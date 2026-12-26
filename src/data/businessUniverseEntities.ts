/**
 * BIZBOX 360 V10.1 — Real-World Reference & Honest DEMO Entities
 * (Phases 124–130, 136, 140).
 * Strict honesty: No fabricated ratings, live partnerships, production capacities,
 * medical data, or fake street-level precision.
 */
import { SEED_BRANDS } from './seed.js';
import { MEDIA_ASSET_REGISTRY, LOCAL_ASSET_PATHS } from './mediaRegistry.js';
import { ROAR_COFFEE_PREPARED_SLOT } from './catalogV4.js';
import { slugify } from '../lib/router.js';
import type {
  BrandEncyclopediaRecord,
  DistributionRelationRecord,
  EntrepreneurProfile,
  FactoryAtlasRecord,
  KnowledgeArticleRecord,
  MediaProvenanceRecord,
  VietnamGeoNode,
} from './businessUniverseTypes';

// Phase 124 — Voluntary Consent-Gated Entrepreneur Directory (DEMO)
export const ENTREPRENEUR_DIRECTORY: EntrepreneurProfile[] = [
  {
    id: 'ent-minhtuan',
    fullName: 'Nguyễn Minh Tuấn',
    title: 'Giám đốc Kinh doanh B2B (DEMO)',
    publicAffiliations: ['ErgoViet Pro', 'CLB Doanh nhân Văn phòng TP.HCM'],
    expertise: ['Nội thất công thái học', 'Setup văn phòng', 'Phát triển kênh đại lý'],
    productsRepresented: ['Ghế công thái học', 'Bàn nâng hạ'],
    idealCustomer: 'Doanh nghiệp mở rộng văn phòng 20–200 nhân sự',
    idealReferral: 'Môi giới BĐS văn phòng, kiến trúc sư nội thất, quản trị hành chính',
    contactSphereCodes: ['CS001', 'CS004', 'CS009'],
    availability: 'Thứ 3 & Thứ 5 · 09:00–11:30 (lịch mẫu)',
    bio: 'Hồ sơ minh họa tham gia mạng lưới giao thương BIZBOX theo nguyên tắc tự nguyện.',
    publicAchievements: ['Thành viên khởi xướng workshop Văn phòng Xanh (DEMO)'],
    consentConfirmed: true,
    classification: 'DEMO',
  },
  {
    id: 'ent-thuhang',
    fullName: 'Trần Thu Hằng',
    title: 'Trưởng phòng Thu mua (DEMO)',
    publicAffiliations: ['An Phát Office Solutions'],
    expertise: ['Quản trị RFQ', 'Tối ưu TCO', 'Hợp đồng cung ứng định kỳ'],
    productsRepresented: ['Văn phòng phẩm', 'Thiết bị IT văn phòng', 'Dịch vụ vệ sinh'],
    idealCustomer: 'Nhà cung cấp xuất hóa đơn VAT, giao hàng đúng SLA',
    idealReferral: 'Nhà sản xuất trực tiếp và đại lý cấp 1',
    contactSphereCodes: ['CS001', 'CS020'],
    availability: 'Thứ 4 · 14:00–16:30 (lịch mẫu)',
    bio: 'Chia sẻ kinh nghiệm chuẩn hóa quy trình PR → RFQ → PO trong doanh nghiệp vừa và nhỏ.',
    publicAchievements: [],
    consentConfirmed: true,
    classification: 'DEMO',
  },
  {
    id: 'ent-quochuy',
    fullName: 'Phạm Quốc Huy',
    title: 'Giám đốc Dự án Nội thất (DEMO)',
    publicAffiliations: ['Saigon Hub Spaces'],
    expertise: ['Thi công fit-out', 'Quản lý mặt bằng', 'MEP cơ bản'],
    productsRepresented: ['Văn phòng dịch vụ', 'Phòng họp linh hoạt'],
    idealCustomer: 'Startup & công ty công nghệ tìm văn phòng sẵn dùng',
    idealReferral: 'Chủ đầu tư tòa nhà & công ty tư vấn thành lập DN',
    contactSphereCodes: ['CS003', 'CS004'],
    availability: 'Thứ 2 & Thứ 6 · 10:00–12:00 (lịch mẫu)',
    bio: 'Hồ sơ kết nối đối tác thiết kế, thi công và vận hành tòa nhà.',
    publicAchievements: [],
    consentConfirmed: true,
    classification: 'DEMO',
  },
  {
    id: 'ent-minhtuan-2',
    fullName: 'Nguyễn Minh Tuấn',
    title: 'Điều phối viên Tình nguyện (DEMO)',
    publicAffiliations: ['An Phát Office Solutions'],
    expertise: ['Điều phối sự kiện cộng đồng', 'Quản lý tình nguyện viên'],
    productsRepresented: ['Hoạt động CSR nội bộ'],
    idealCustomer: 'Doanh nghiệp cần phối hợp chương trình trồng cây & tiếp sức giáo dục',
    idealReferral: 'Ban chấp hành CLB & trường học',
    contactSphereCodes: ['CS050', 'CS017'],
    availability: 'Thứ 7 · 08:30–11:00 (lịch mẫu)',
    bio: 'Hồ sơ mẫu thứ hai trùng tên để minh chứng định danh bằng personId độc lập.',
    publicAchievements: [],
    consentConfirmed: true,
    classification: 'DEMO',
  },
];

// Phase 125 — Brand Encyclopedia (reusing SEED_BRANDS + honest ROAR Coffee slot)
export const BRAND_ENCYCLOPEDIA: BrandEncyclopediaRecord[] = [
  ...SEED_BRANDS.filter((b) => b.id !== 'br-roar').map((b) => {
    const brandSlug = slugify(b.name);
    return {
      id: b.id,
      slug: brandSlug,
      name: b.name,
      originCountry: b.country,
      ownerName: b.name,
      industrySlugs: brandSlug.includes('ergo') ? ['furniture'] : ['office-equipment', 'stationery'],
      productCategories: [b.authorizationScope || 'Office & Workplace'],
      roles: ['brand_owner'] as ('brand_owner' | 'manufacturer' | 'importer' | 'distributor')[],
      officialWebsite: undefined,
      authorizedDistributorNote: b.docRef
        ? `Hồ sơ tham chiếu DEMO: ${b.docRef}`
        : 'Chưa có hồ sơ ủy quyền sản xuất thực tế.',
      mallVerified: false, // Honest DEMO: never claim live Mall verification
      assetStatus: 'ready_demo' as const,
      classification: 'DEMO' as const,
      sourceNote: 'Kế thừa từ kho thương hiệu SEED_BRANDS (DEMO).',
    };
  }),
  {
    id: 'brand-roar-coffee',
    slug: ROAR_COFFEE_PREPARED_SLOT.slug,
    name: ROAR_COFFEE_PREPARED_SLOT.brandName,
    originCountry: 'Việt Nam',
    ownerName: 'ROAR Coffee Roastery',
    industrySlugs: ['coffee-tea', 'beverage'],
    productCategories: ['Coffee & Beverages', 'Pantry B2B'],
    roles: ['brand_owner', 'manufacturer'],
    authorizedDistributorNote: ROAR_COFFEE_PREPARED_SLOT.assetReadinessNote,
    mallVerified: false,
    assetStatus: 'awaiting_approved_assets',
    classification: 'PENDING_VERIFICATION',
    sourceNote: 'Gian hàng chờ bộ ảnh, thông số và bảng giá được thương hiệu phê duyệt.',
  },
];

// Phase 128 — Factory & Manufacturing Atlas (no invented capacities or certifications)
export const FACTORY_ATLAS: FactoryAtlasRecord[] = [
  {
    id: 'fac-demo-furniture-01',
    name: 'Xưởng Nội thất Văn phòng Bình Dương (DEMO)',
    industrySlug: 'furniture',
    province: 'Bình Dương',
    industrialPark: 'Khu vực VSIP I (tọa độ xấp xỉ DEMO)',
    capabilities: ['Bàn làm việc module', 'Tủ hồ sơ gỗ công nghiệp', 'Gia công OEM theo bản vẽ'],
    oemOdmSupported: true,
    moqNote: 'MOQ tham khảo theo từng dòng sản phẩm (cần xác nhận báo giá).',
    certifications: [],
    exportMarkets: [],
    capacityNote: 'Chưa xác minh công suất thực tế — chỉ dùng cho quy trình demo đặt mẫu.',
    visitAvailable: true,
    classification: 'DEMO',
    sourceNote: 'Hồ sơ mô phỏng phục vụ Factory Direct & đặt lịch khảo sát.',
  },
  {
    id: 'fac-demo-packaging-01',
    name: 'Nhà máy Bao bì Carton Long An (DEMO)',
    industrySlug: 'packaging',
    province: 'Long An',
    industrialPark: 'Khu vực Đức Hòa (tọa độ xấp xỉ DEMO)',
    capabilities: ['Thùng carton 3–5–7 lớp', 'In flexo logo DN', 'Thiết kế hộp TMĐT'],
    oemOdmSupported: true,
    moqNote: 'MOQ tham khảo từ 500 thùng/mã.',
    certifications: [],
    exportMarkets: [],
    capacityNote: 'Chưa công bố sản lượng thực tế cho tới khi kiểm toán nhà máy.',
    visitAvailable: true,
    classification: 'DEMO',
    sourceNote: 'Hồ sơ mô phỏng phục vụ chuỗi cung ứng Bao bì.',
  },
  {
    id: 'fac-demo-uniform-01',
    name: 'Xưởng May Đồng phục TP.HCM (DEMO)',
    industrySlug: 'textiles',
    province: 'TP. Hồ Chí Minh',
    capabilities: ['Áo polo sự kiện', 'Sơ mi công sở', 'Thêu/in logo'],
    oemOdmSupported: true,
    moqNote: 'MOQ tham khảo từ 50 áo/mẫu.',
    certifications: [],
    exportMarkets: [],
    capacityNote: 'Chờ xác nhận năng lực chuyền may và mẫu vải chính thức.',
    visitAvailable: false,
    classification: 'PENDING_VERIFICATION',
    sourceNote: 'Hồ sơ chờ xác minh pháp nhân và hình ảnh thực tế.',
  },
];

// Phase 129 — Distribution & Trade Atlas Relations
export const DISTRIBUTION_RELATIONS: DistributionRelationRecord[] = [
  {
    id: 'dist-01',
    brandId: 'brand-ergoviet',
    brandName: 'ErgoViet Pro',
    partnerName: 'An Phát Office Solutions (DEMO)',
    partnerRole: 'authorized_distributor',
    territory: 'TP. Hồ Chí Minh & Đông Nam Bộ',
    scope: 'Kênh doanh nghiệp B2B',
    effectiveFrom: '2026-01-01',
    verificationStatus: 'demo_only',
    classification: 'DEMO',
    sourceNote: 'Quan hệ phân phối minh họa trong DEMO_MODE — không phải hợp đồng thương mại thật.',
  },
  {
    id: 'dist-02',
    brandId: 'brand-roar-coffee',
    brandName: 'ROAR Coffee Roastery',
    partnerName: 'Chờ đối tác phân phối đăng ký',
    partnerRole: 'regional_distributor',
    territory: 'Toàn quốc',
    scope: 'Cung ứng pantry văn phòng & Horeca',
    verificationStatus: 'pending_verification',
    classification: 'PENDING_VERIFICATION',
    sourceNote: 'Cơ hội mở chờ thương hiệu phê duyệt tư liệu và chính sách đại lý.',
  },
];

// Phase 130 — Vietnam Business Geography (well-known public areas with area-level coordinates)
export const VIETNAM_GEO_NODES: VietnamGeoNode[] = [
  { id: 'geo-hcmc', name: 'TP. Hồ Chí Minh', kind: 'municipality', region: 'Nam', province: 'TP. Hồ Chí Minh', historicalAliases: ['Sài Gòn', 'TP. Thủ Đức', 'Quận 2', 'Quận 9', 'Q. Thủ Đức'], coord: { lat: 10.7769, lng: 106.7009 }, coordPrecision: 'area_level_approximate', classification: 'PUBLIC_REFERENCE', note: 'Trung tâm tài chính, thương mại và dịch vụ lớn nhất phía Nam.' },
  { id: 'geo-hn', name: 'Hà Nội', kind: 'municipality', region: 'Bắc', province: 'Hà Nội', historicalAliases: ['Thủ đô Hà Nội', 'Cầu Giấy', 'Nam Từ Liêm'], coord: { lat: 21.0285, lng: 105.8542 }, coordPrecision: 'area_level_approximate', classification: 'PUBLIC_REFERENCE', note: 'Trung tâm hành chính, công nghệ và dịch vụ doanh nghiệp phía Bắc.' },
  { id: 'geo-dn', name: 'Đà Nẵng', kind: 'municipality', region: 'Trung', province: 'Đà Nẵng', historicalAliases: ['Hải Châu', 'Sơn Trà'], coord: { lat: 16.0544, lng: 108.2022 }, coordPrecision: 'area_level_approximate', classification: 'PUBLIC_REFERENCE', note: 'Cửa ngõ logistics, du lịch và công nghệ miền Trung.' },
  { id: 'geo-hp', name: 'Hải Phòng', kind: 'municipality', region: 'Bắc', province: 'Hải Phòng', historicalAliases: ['Cảng Hải Phòng', 'Đình Vũ'], coord: { lat: 20.8449, lng: 106.6881 }, coordPrecision: 'area_level_approximate', classification: 'PUBLIC_REFERENCE', note: 'Cụm cảng biển và công nghiệp chế tạo trọng điểm phía Bắc.' },
  { id: 'geo-ct', name: 'Cần Thơ', kind: 'municipality', region: 'Nam', province: 'Cần Thơ', historicalAliases: ['Ninh Kiều', 'Tây Đô'], coord: { lat: 10.0452, lng: 105.7469 }, coordPrecision: 'area_level_approximate', classification: 'PUBLIC_REFERENCE', note: 'Trung tâm chế biến nông sản và phân phối Đồng bằng sông Cửu Long.' },
  { id: 'geo-ip-vsip1', name: 'KCN VSIP I (Bình Dương)', kind: 'industrial_park', region: 'Nam', province: 'Bình Dương', historicalAliases: ['Thuận An', 'VSIP 1'], coord: { lat: 10.9289, lng: 106.7166 }, coordPrecision: 'area_level_approximate', classification: 'PUBLIC_REFERENCE', note: 'Khu công nghiệp tham khảo (tọa độ tâm khu vực, không đại diện lô xưởng cụ thể).' },
  { id: 'geo-ip-shtp', name: 'Khu Công nghệ cao TP.HCM (SHTP)', kind: 'economic_zone', region: 'Nam', province: 'TP. Hồ Chí Minh', historicalAliases: ['Quận 9 cũ', 'TP. Thủ Đức'], coord: { lat: 10.8551, lng: 106.7852 }, coordPrecision: 'area_level_approximate', classification: 'PUBLIC_REFERENCE', note: 'Cụm công nghệ cao và nghiên cứu phát triển.' },
  { id: 'geo-ip-thanglong', name: 'KCN Thăng Long (Hà Nội)', kind: 'industrial_park', region: 'Bắc', province: 'Hà Nội', historicalAliases: ['Đông Anh', 'TLIP'], coord: { lat: 21.1246, lng: 105.7745 }, coordPrecision: 'area_level_approximate', classification: 'PUBLIC_REFERENCE', note: 'Cụm sản xuất điện tử và cơ khí tham khảo phía Bắc.' },
  { id: 'geo-log-catlai', name: 'Cụm cảng & Logistics Cát Lái', kind: 'logistics_hub', region: 'Nam', province: 'TP. Hồ Chí Minh', historicalAliases: ['Quận 2 cũ', 'TP. Thủ Đức'], coord: { lat: 10.7618, lng: 106.7885 }, coordPrecision: 'area_level_approximate', classification: 'PUBLIC_REFERENCE', note: 'Điểm trung chuyển container và kho bãi tham khảo.' },
  { id: 'geo-ip-hoakhanh', name: 'KCN Hòa Khánh (Đà Nẵng)', kind: 'industrial_park', region: 'Trung', province: 'Đà Nẵng', historicalAliases: ['Liên Chiểu'], coord: { lat: 16.0774, lng: 108.1337 }, coordPrecision: 'area_level_approximate', classification: 'PUBLIC_REFERENCE', note: 'Cụm sản xuất và logistics khu vực miền Trung.' },
];

// Phase 136 — Unified Media & Data Provenance Registry
export const MEDIA_PROVENANCE_REGISTRY: MediaProvenanceRecord[] = [
  ...MEDIA_ASSET_REGISTRY.map((a) => ({
    id: a.id,
    assetPath: a.path,
    title: a.title,
    sourceKind: 'ai_generated_demo' as const,
    owner: 'BIZBOX Demo Asset Pool',
    license: 'Nội bộ DEMO_MODE — không gắn bản quyền bên thứ ba',
    attribution: a.illustrativeNotice,
    retrievedDate: '2026-12-22',
    restrictions: 'Không dùng làm bằng chứng cho nhà máy, văn phòng hoặc sự kiện thương mại thật.',
    classification: 'DEMO' as const,
  })),
  {
    id: 'img-roar-pending',
    assetPath: LOCAL_ASSET_PATHS.coworkingSpace,
    title: 'ROAR Coffee Roastery — Brand Media Slot (Pending)',
    sourceKind: 'pending_asset',
    owner: 'ROAR Coffee Roastery',
    license: 'Chờ thương hiệu cấp phép tư liệu chính thức',
    attribution: 'Chưa được phép sử dụng hình ảnh sản phẩm chính thức.',
    retrievedDate: '2026-12-22',
    restrictions: 'Thay thế bằng packshot được thương hiệu xác nhận trước khi GO-LIVE.',
    classification: 'PENDING_VERIFICATION',
  },
];

// Phase 140 — Curated Original Knowledge Articles (no fabricated external citations)
export const KNOWLEDGE_ARTICLES: KnowledgeArticleRecord[] = [
  { id: 'kb-01', slug: 'phan-biet-du-lieu-verified-va-demo', title: 'Phân biệt dữ liệu VERIFIED, PUBLIC_REFERENCE và DEMO trong danh bạ B2B', industrySlug: 'technology', category: 'governance', summary: 'Hướng dẫn đọc nhãn nguồn gốc dữ liệu, tránh nhầm lẫn hồ sơ minh họa với đối tác thương mại đã xác minh.', sourceAttribution: 'Tài liệu nội bộ BIZBOX 360', publishedDate: '2026-12-22', classification: 'OWNER_MANAGED' },
  { id: 'kb-02', slug: 'quy-trinh-rfq-chong-tinh-trung-chi-phi', title: 'Quy trình PR → RFQ → PO chuẩn cho doanh nghiệp SME Việt Nam', industrySlug: 'office-equipment', category: 'procurement', summary: 'So sánh theo tổng chi phí thực tế (TCO), MOQ, VAT và bảo hành thay vì chỉ nhìn đơn giá.', sourceAttribution: 'Tài liệu nội bộ BIZBOX 360', publishedDate: '2026-12-22', classification: 'OWNER_MANAGED' },
  { id: 'kb-03', slug: 'contact-sphere-khac-product-sphere', title: 'Khác biệt giữa Contact Sphere (bổ trợ) và Product Sphere (cạnh tranh mở)', industrySlug: 'marketing', category: 'networking', summary: 'Cách xây dựng mạng lưới giới thiệu khách hàng không xung đột ngành hàng và tuyệt đối không MLM.', sourceAttribution: 'Tài liệu nội bộ BIZBOX 360', publishedDate: '2026-12-22', classification: 'OWNER_MANAGED' },
  { id: 'kb-04', slug: 'kiem-soat-chat-luong-import-csv-xlsx', title: 'Kiểm soát chất lượng khi nhập dữ liệu hàng loạt CSV/XLSX', industrySlug: 'software', category: 'governance', summary: 'Phát hiện trùng SKU, chặn công thức spreadsheet nguy hiểm và rà soát thủ công trước khi xuất bản.', sourceAttribution: 'Tài liệu nội bộ BIZBOX 360', publishedDate: '2026-12-22', classification: 'OWNER_MANAGED' },
  { id: 'kb-05', slug: 'setup-van-phong-30-nhan-su', title: 'Danh mục hạng mục thiết lập văn phòng 30 nhân sự', industrySlug: 'furniture', category: 'marketplace', summary: 'Cân đối mặt bằng, bàn ghế công thái học, IT, vệ sinh và pantry định kỳ.', sourceAttribution: 'Tài liệu nội bộ BIZBOX 360', publishedDate: '2026-12-22', classification: 'OWNER_MANAGED' },
  { id: 'kb-06', slug: 'oem-odm-checklist-nha-may', title: 'Danh sách kiểm tra trước khi đặt gia công OEM/ODM tại nhà máy', industrySlug: 'machinery', category: 'manufacturing', summary: 'Cách xác minh MOQ, mẫu thử, tiến độ, hồ sơ chất lượng và điều khoản kiểm tra trước giao hàng.', sourceAttribution: 'Tài liệu nội bộ BIZBOX 360', publishedDate: '2026-12-22', classification: 'OWNER_MANAGED' },
  { id: 'kb-07', slug: 'bao-ve-du-lieu-ca-nhan-khi-chia-se-danh-thiep', title: 'Bảo vệ thông tin cá nhân và nguyên tắc consent khi chia sẻ danh thiếp số', industrySlug: 'legal', category: 'governance', summary: 'Chỉ thu thập và hiển thị thông tin liên hệ khi có sự đồng thuận rõ ràng từ chủ hồ sơ.', sourceAttribution: 'Tài liệu nội bộ BIZBOX 360', publishedDate: '2026-12-22', classification: 'OWNER_MANAGED' },
  { id: 'kb-08', slug: 'minh-bach-bao-cao-cong-dong-va-csr', title: 'Nguyên tắc minh bạch báo cáo cộng đồng và tách biệt dữ liệu y tế', industrySlug: 'events-sports', category: 'community', summary: 'Báo cáo CSR nội bộ tự nguyện không phải ESG kiểm toán; không thưởng/phạt Trust Score từ hoạt động hiến máu.', sourceAttribution: 'Tài liệu nội bộ BIZBOX 360', publishedDate: '2026-12-22', classification: 'OWNER_MANAGED' },
];
