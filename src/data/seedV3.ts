import type {
  AdCampaign,
  AffiliateRecord,
  BuildingNotice,
  DistributionOpportunity,
  ProcurementRequest,
  ProjectRoom,
  SavedPurchaseList,
  SellerOnboardingDraft,
  StorefrontConfig,
} from './types';

export const DEFAULT_SELLER_ONBOARDING: SellerOnboardingDraft = {
  currentStep: 1,
  companyName: '',
  taxCode: '',
  contactName: '',
  phone: '',
  email: '',
  address: '',
  description: '',
  activities: ['trading_company'],
  categories: ['Office Furniture'],
  serviceAreas: 'TP.HCM, Bình Dương, Đồng Nai',
  verificationDocRef: '',
  brandAuthRef: '',
  storeName: '',
  storeTagline: '',
  deliveryPolicy: 'Giao hàng 24–72 giờ khu vực nội thành',
  warrantyPolicy: 'Bảo hành chính hãng theo tiêu chuẩn SKU (12–36 tháng)',
  status: 'draft',
  savedAt: new Date().toISOString(),
};

export const SEED_STOREFRONTS: StorefrontConfig[] = [
  {
    id: 'sf-ergo',
    sellerId: 'sel-ergo-official',
    slug: 'ergoviet-official',
    storeName: 'ErgoViet Official Store',
    tagline: 'Giải pháp ghế và bàn công thái học chuẩn doanh nghiệp',
    about: 'Gian hàng chính hãng của ErgoViet (dữ liệu DEMO). Cung cấp đầy đủ CO/CQ, hóa đơn GTGT và bảo hành tận nơi 36 tháng.',
    locations: 'Quận 7, TP.HCM · Cầu Giấy, Hà Nội',
    openingHours: '08:00 – 18:00 (Thứ 2 – Thứ 7)',
    contactEmail: 'demo-sales@ergoviet.example',
    contactPhone: '1900 0000 (DEMO)',
    deliveryPolicy: 'Miễn phí giao & lắp đặt đơn từ 10.000.000 VND nội thành',
    warrantyPolicy: '36 tháng khung, lưới và piston chính hãng',
    credentials: ['GPKD đã kiểm duyệt (DEMO)', 'Hồ sơ ủy quyền thương hiệu EV-AUTH-2026'],
    featuredProductIds: ['prod-chair-e9'],
    promotionBanner: 'Chiết khấu bậc thang tới 13% cho đơn dự án từ 30 ghế (DEMO)',
    publicationStatus: 'published',
    updatedAt: '2026-12-20T09:00:00Z',
  },
];

export const SEED_PROCUREMENT_REQUESTS: ProcurementRequest[] = [
  {
    id: 'PR-2026-001',
    orgId: 'org-acme-vn',
    branchId: 'br-q1',
    department: 'Hành chính – Nhân sự',
    costCenter: 'CC-OPS-Q1',
    title: 'Trang bị 15 ghế công thái học cho đội Product',
    totalEstimatedVnd: 66_750_000,
    budgetLimitVnd: 80_000_000,
    itemsSummary: '15x Ghế công thái học ErgoViet E9 Pro',
    status: 'pending_approval',
    emergency: false,
    createdBy: 'Nguyễn Minh Tuấn',
    createdAt: '2026-12-18T08:30:00Z',
    notes: ['Đã kiểm tra ngân sách quý IV — nằm trong hạn mức 80.000.000 VND.'],
    history: [
      { status: 'draft', at: '2026-12-18T08:30:00Z', actor: 'Nguyễn Minh Tuấn' },
      { status: 'budget_checked', at: '2026-12-18T09:10:00Z', actor: 'Hệ thống kiểm tra ngân sách (DEMO)' },
      { status: 'pending_approval', at: '2026-12-18T09:15:00Z', actor: 'Nguyễn Minh Tuấn', note: 'Gửi Giám đốc phê duyệt' },
    ],
  },
  {
    id: 'PR-2026-002',
    orgId: 'org-acme-vn',
    branchId: 'br-q1',
    department: 'IT & Hạ tầng',
    costCenter: 'CC-IT-01',
    title: 'Bổ sung giấy in A4 & mực in cho 2 chi nhánh',
    totalEstimatedVnd: 8_400_000,
    budgetLimitVnd: 15_000_000,
    itemsSummary: '20 thùng giấy A4 Double A, 4 hộp mực laser',
    status: 'approved',
    emergency: false,
    createdBy: 'Lê Hoàng Nam',
    createdAt: '2026-12-19T14:00:00Z',
    notes: ['Dưới ngưỡng 20M VND — phê duyệt cấp phòng ban.'],
    history: [
      { status: 'draft', at: '2026-12-19T14:00:00Z', actor: 'Lê Hoàng Nam' },
      { status: 'approved', at: '2026-12-19T15:00:00Z', actor: 'Trần Thu Hà' },
    ],
  },
  {
    id: 'PR-2026-003',
    orgId: 'org-saigon-tech',
    branchId: 'br-st-q7',
    department: 'Vận hành',
    costCenter: 'CC-ST-OPS',
    title: 'Thay mới cụm bàn họp 12 chỗ chi nhánh Quận 7',
    totalEstimatedVnd: 32_000_000,
    budgetLimitVnd: 35_000_000,
    itemsSummary: '5x Cụm bàn module An Phát OAK-120',
    status: 'rfq_sent',
    emergency: false,
    createdBy: 'Phạm Quốc Bảo',
    createdAt: '2026-12-20T10:00:00Z',
    notes: ['Tách biệt dữ liệu theo công ty SaigonTech (DEMO).'],
    history: [
      { status: 'draft', at: '2026-12-20T10:00:00Z', actor: 'Phạm Quốc Bảo' },
      { status: 'rfq_sent', at: '2026-12-20T11:30:00Z', actor: 'Phạm Quốc Bảo' },
    ],
  },
];

export const SEED_SAVED_PURCHASE_LISTS: SavedPurchaseList[] = [
  {
    id: 'list-q1-monthly',
    orgId: 'org-acme-vn',
    name: 'Vật tư tiêu hao hàng tháng — VP Quận 1',
    items: [
      { productName: 'Giấy in A4 Double A 70gsm', qty: 10, unit: 'Thùng', estimatedUnitVnd: 365_000, matchedOfferId: 'off-paper-1' },
      { productName: 'Ghế công thái học lưới ErgoViet E9 Pro', qty: 2, unit: 'Cái', estimatedUnitVnd: 4_850_000, matchedOfferId: 'off-e9-1' },
    ],
    createdAt: '2026-12-10T10:00:00Z',
  },
];

export const SEED_PROJECT_ROOMS: ProjectRoom[] = [
  {
    id: 'proj-q1-expand',
    orgId: 'org-acme-vn',
    title: 'Mở rộng tầng 12 — Văn phòng Quận 1 (45 nhân sự)',
    type: 'office_setup',
    budgetVnd: 450_000_000,
    actualCommittedVnd: 268_000_000,
    status: 'active',
    milestones: [
      { id: 'ms-1', title: 'Khảo sát mặt bằng & đo đạc 3D', dueDate: '2027-01-05', supplierName: 'VinaDesign Fit-out (DEMO)', costVnd: 18_000_000, status: 'done' },
      { id: 'ms-2', title: 'Thi công vách kính & điện mạng LAN', dueDate: '2027-01-18', supplierName: 'NetOps Services (DEMO)', costVnd: 95_000_000, status: 'in_progress' },
      { id: 'ms-3', title: 'Cung cấp & lắp đặt 45 bộ bàn ghế', dueDate: '2027-01-25', supplierName: 'Nội thất An Phát Direct Factory', costVnd: 155_000_000, status: 'todo' },
    ],
    changeRequests: [
      { id: 'cr-1', title: 'Bổ sung 2 phòng họp call-booth cách âm', deltaVnd: 42_000_000, status: 'pending' },
    ],
  },
];

export const SEED_DISTRIBUTION_OPPS: DistributionOpportunity[] = [
  {
    id: 'dist-1',
    brandOrFactoryName: 'ErgoViet Official',
    type: 'distributor',
    region: 'Miền Trung (Đà Nẵng, Huế)',
    minCommitmentVnd: 150_000_000,
    marginNote: 'Chiết khấu đại lý ủy quyền 18%–24% theo doanh số quý (DEMO)',
    requirements: 'Showroom tối thiểu 60m², có đội kỹ thuật lắp đặt và xuất VAT.',
    status: 'open',
  },
  {
    id: 'dist-2',
    brandOrFactoryName: 'Nội thất An Phát Direct Factory',
    type: 'oem_partner',
    region: 'Toàn quốc & Xuất khẩu',
    minCommitmentVnd: 200_000_000,
    marginNote: 'Giá xưởng OEM/ODM theo MOQ container hoặc lô 40 bộ',
    requirements: 'Hồ sơ năng lực phân phối B2B hoặc chuỗi văn phòng.',
    status: 'open',
  },
  {
    id: 'dist-3',
    brandOrFactoryName: 'SaigonPrint Pro',
    type: 'regional_dealer',
    region: 'Đông Nam Bộ (Bình Dương, Đồng Nai)',
    minCommitmentVnd: 80_000_000,
    marginNote: 'Hoa hồng định kỳ trên hợp đồng thuê máy photocopy & mực in',
    requirements: 'Kỹ thuật viên bảo trì tại khu vực.',
    status: 'open',
  },
];

export const SEED_AFFILIATE_RECORDS: AffiliateRecord[] = [
  {
    id: 'aff-1',
    orgId: 'org-acme-vn',
    referralCode: 'BBX-ACME-2027',
    type: 'supplier',
    targetName: 'Xưởng Gỗ Minh Khôi (DEMO)',
    attributedGmvVnd: 120_000_000,
    commissionRatePercent: 0.8,
    commissionVnd: 960_000,
    status: 'eligible',
    createdAt: '2026-12-12T08:00:00Z',
  },
  {
    id: 'aff-2',
    orgId: 'org-acme-vn',
    referralCode: 'BBX-ACME-2027',
    type: 'office_brokerage',
    targetName: 'Mặt bằng Saigon Centre Floor 9 (DEMO)',
    attributedGmvVnd: 185_000_000,
    commissionRatePercent: 1.5,
    commissionVnd: 2_775_000,
    status: 'pending',
    createdAt: '2026-12-16T11:20:00Z',
  },
];

export const SEED_AD_CAMPAIGNS: AdCampaign[] = [
  {
    id: 'ad-1',
    sellerId: 'sel-ergo-official',
    title: 'Sponsored Listing — Ghế ErgoViet E9 Pro Quý I/2027',
    placement: 'sponsored_product',
    budgetVnd: 15_000_000,
    spendVnd: 4_850_000,
    impressions: 24_800,
    clicks: 692,
    leads: 28,
    status: 'active',
  },
  {
    id: 'ad-2',
    sellerId: 'sel-anphat-factory',
    title: 'Category Banner — Nội thất xưởng OEM/ODM',
    placement: 'category_banner',
    budgetVnd: 12_000_000,
    spendVnd: 3_100_000,
    impressions: 19_200,
    clicks: 410,
    leads: 14,
    status: 'paused',
  },
];

export const SEED_BUILDING_NOTICES: BuildingNotice[] = [
  {
    id: 'bn-1',
    buildingName: 'BIZBOX Tower — Quận 1 (DEMO)',
    title: 'Bảo trì hệ thống lạnh trung tâm Chủ Nhật 04/01/2027 (08:00–12:00)',
    date: '2027-01-04',
    category: 'maintenance',
  },
  {
    id: 'bn-2',
    buildingName: 'BIZBOX Tower — Quận 1 (DEMO)',
    title: 'Đợt mua chung Giấy A4 & Nước suối tháng 1 đạt 74% ngưỡng chiết khấu',
    date: '2027-01-08',
    category: 'group_buy',
  },
  {
    id: 'bn-3',
    buildingName: 'BIZBOX Tower — Quận 1 (DEMO)',
    title: 'Cập nhật quy định đăng ký nhà thầu thi công ngoài giờ',
    date: '2026-12-28',
    category: 'policy',
  },
];

export const CUSTOMER_SEGMENTS = [
  { slug: 'startups', name: 'Startups', headline: 'Mở văn phòng nhanh với chi phí linh hoạt', pain: 'Cần bàn ghế, wifi, máy in và văn phòng trọn gói trong 7 ngày mà không tốn vốn ban đầu.', tools: ['Office Setup Studio', 'Thuê thiết bị', 'Máy tính chi phí thuê VP'] },
  { slug: 'smes', name: 'SMEs (Doanh nghiệp vừa & nhỏ)', headline: 'Chuẩn hóa thu mua & kiểm soát chi phí hàng tháng', pain: 'Mua sắm rời rạc, khó so sánh nhà cung cấp, thất lạc hóa đơn GTGT và bảo hành.', tools: ['Smart Basket V2', 'Cung ứng định kỳ', 'Máy tính VAT 8%/10%'] },
  { slug: 'enterprises', name: 'Large Enterprises', headline: 'Quản trị đa chi nhánh, phê duyệt PO và hợp đồng khung', pain: 'Cần phân quyền theo phòng ban, cost center, hạn mức duyệt và đấu thầu RFQ kín.', tools: ['Procurement Studio', 'Blanket PO', 'Audit Logs'] },
  { slug: 'retail-chains', name: 'Retail Chains', headline: 'Cung ứng đồng bộ cho chuỗi cửa hàng & điểm bán', pain: 'Hàng chục điểm bán cần bảo trì lạnh, vệ sinh, quầy kệ và vật tư định kỳ.', tools: ['Project Room', 'Recurring Supply', 'Đặt dịch vụ theo SLA'] },
  { slug: 'schools', name: 'Schools & Training Centers', headline: 'Trang bị phòng học, hội trường và thiết bị đào tạo', pain: 'Cần báo giá minh bạch, bảo hành dài hạn và xuất hóa đơn đúng quy định.', tools: ['RFQ công khai', 'Thuê máy chiếu sự kiện', 'So sánh TCO'] },
  { slug: 'clinics', name: 'Clinics & Healthcare', headline: 'Vận hành phòng khám sạch chuẩn và thiết bị ổn định', pain: 'Ưu tiên SLA bảo trì khẩn cấp, vệ sinh chuyên sâu và nguồn vật tư kiểm duyệt.', tools: ['Dịch vụ khẩn cấp', 'Quản lý tài sản QR', 'Smart Reorder'] },
  { slug: 'coworking', name: 'Coworking Operators', headline: 'Quản lý cư dân tòa nhà và gói tiện ích trọn gói', pain: 'Cần mua chung vật tư, lịch phòng họp tức thì và mạng lưới kỹ thuật viên.', tools: ['Building Marketplace', 'Group Purchasing', 'Space Owner Studio'] },
  { slug: 'building-management', name: 'Building Management', headline: 'Kết nối ban quản lý, nhà thầu duyệt và khách thuê', pain: 'Kiểm soát nhà thầu ra vào, thông báo tòa nhà và chuẩn hóa chi phí bảo trì.', tools: ['Building Marketplace', 'Approved Providers', 'Digital Twin'] },
  { slug: 'multi-branch', name: 'Multi-branch Companies', headline: 'Một tài khoản điều phối mọi văn phòng trên toàn quốc', pain: 'Khó tổng hợp chi tiêu, tách biệt ngân sách từng chi nhánh và điều phối tài sản.', tools: ['Organization Isolation', 'Asset QR Tracker', 'Budget Policies'] },
];

export interface DemoScenario {
  id: string;
  code: string;
  title: string;
  role: string;
  steps: string[];
  targetPath: string;
  ctaLabel: string;
}

export const DEMO_SCENARIOS: DemoScenario[] = [
  {
    id: 'scen-a',
    code: 'Scenario A',
    title: 'Nhà sản xuất đăng ký, tạo sản phẩm và xuất bản gian hàng',
    role: 'manufacturer',
    steps: ['Mở Seller Studio (/seller)', 'Hoàn tất Onboarding 9 bước', 'Tạo sản phẩm hoặc import CSV/XLSX', 'Xem trước & gửi duyệt gian hàng'],
    targetPath: '/seller',
    ctaLabel: 'Chạy Scenario A tại Seller Studio',
  },
  {
    id: 'scen-b',
    code: 'Scenario B',
    title: 'Nhà cung cấp thương mại gắn chào bán cho nhiều thương hiệu',
    role: 'trading_company',
    steps: ['Vào tab Sản phẩm trong Seller Studio', 'Chọn sản phẩm chuẩn (Canonical Product) có sẵn', 'Thêm Seller Offer mới kèm giá sỉ/MOQ/kho'],
    targetPath: '/seller',
    ctaLabel: 'Chạy Scenario B tại Seller Studio',
  },
  {
    id: 'scen-c',
    code: 'Scenario C',
    title: 'Doanh nghiệp so sánh giá xưởng vs đại lý và đặt đơn mô phỏng',
    role: 'procurement_officer',
    steps: ['Mở trang chi tiết sản phẩm ErgoViet E9 Pro', 'So sánh Mall, Trading, Clearance theo tổng chi phí', 'Chạy Smart Basket & gửi đơn xác thực server-side'],
    targetPath: '/product/ghe-cong-thai-hoc-ergoviet-e9-pro',
    ctaLabel: 'Mở trang so sánh ErgoViet E9',
  },
  {
    id: 'scen-d',
    code: 'Scenario D',
    title: 'Tải lên danh sách thu mua CSV/XLSX, tạo RFQ và chuyển thành PO',
    role: 'procurement_officer',
    steps: ['Mở Buyer Studio (/buyer)', 'Tải tệp mẫu hoặc import danh sách mua', 'Khớp sản phẩm & gắn cờ mục chưa khớp', 'Theo dõi State Machine từ PR -> PO'],
    targetPath: '/buyer',
    ctaLabel: 'Chạy Scenario D tại Buyer Studio',
  },
  {
    id: 'scen-e',
    code: 'Scenario E',
    title: 'Tìm văn phòng, đặt lịch xem và lập Project Room setup',
    role: 'business_owner',
    steps: ['Khám phá mặt bằng tại /space', 'Tính chi phí thực tế tách riêng tiền cọc', 'Mở Project Room (/project-room) quản lý mốc thi công & ngân sách'],
    targetPath: '/space',
    ctaLabel: 'Bắt đầu tìm văn phòng',
  },
  {
    id: 'scen-f',
    code: 'Scenario F',
    title: 'Nhà cung cấp dịch vụ đăng gói bảo trì và nhận lịch đặt',
    role: 'service_provider',
    steps: ['Vào /services xem 21 nhóm dịch vụ & 9 cơ chế định giá', 'Gộp nhiều hạng mục cùng nhà cung cấp', 'Tạo phiếu đặt lịch mô phỏng'],
    targetPath: '/services',
    ctaLabel: 'Mở BIZBOX Services',
  },
  {
    id: 'scen-g',
    code: 'Scenario G',
    title: 'Admin duyệt nhà cung cấp, kiểm duyệt tin đăng và xem doanh thu',
    role: 'super_admin',
    steps: ['Mở Admin Control Tower (/admin)', 'Duyệt hồ sơ & danh mục chờ duyệt', 'Kiểm tra biểu phí 8 dòng doanh thu & Audit logs'],
    targetPath: '/admin',
    ctaLabel: 'Mở Admin Control Tower',
  },
  {
    id: 'scen-h',
    code: 'Scenario H',
    title: 'Thiết lập cung ứng định kỳ và lịch bảo trì tòa nhà',
    role: 'accountant',
    steps: ['Mở /supply quản lý hợp đồng lặp lại & Smart Reorder', 'Xem chiến dịch mua chung theo tòa nhà tại /building'],
    targetPath: '/supply',
    ctaLabel: 'Mở Cung ứng định kỳ',
  },
];
