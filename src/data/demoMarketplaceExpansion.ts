/**
 * BIZBOX 360 V12.2 — Rich Synthetic DEMO Marketplace, Services, Spaces & Events Expansion
 *
 * All records in this module are strictly SYNTHETIC DEMONSTRATION DATA (`isDemo: true`).
 * Zero real-world companies, verified suppliers, commercial prices, or live contracts are fabricated.
 * Designed to showcase diverse routed buying, selling, booking, and rental workflows across Vietnam.
 */

export type ProductRoutingChannel =
  | 'mall'
  | 'factory_direct'
  | 'wholesale'
  | 'clearance'
  | 'recurring'
  | 'group_buy';

export type ServiceRoutingLane =
  | 'booking_slot'
  | 'rfq_quote'
  | 'recurring_contract'
  | 'project_room'
  | 'marketplace';

export interface DemoRoutedProduct {
  id: string;
  sku: string;
  name: string;
  category: string;
  routingChannel: ProductRoutingChannel;
  supplierRole: 'original_manufacturer' | 'brand_owner' | 'authorized_distributor' | 'wholesale_supplier' | 'trading_company' | 'independent_business';
  region: string;
  unit: string;
  moq: number;
  unitPriceVnd: number;
  leadTimeDays: number;
  warrantyMonths: number;
  isDemo: true;
  classification: 'DEMO';
}

export interface DemoRoutedService {
  id: string;
  code: string;
  name: string;
  category: string;
  routingLane: ServiceRoutingLane;
  pricingModel: 'fixed_package' | 'per_m2' | 'per_hour' | 'monthly_retainer' | 'custom_quote';
  referencePriceVnd: number;
  unitLabel: string;
  slaHours: number;
  regions: string[];
  isDemo: true;
  classification: 'DEMO';
}

export const DEMO_ROUTED_PRODUCTS: DemoRoutedProduct[] = [
  { id: 'dprod-01', sku: 'DEMO-FUR-001', name: '[DEMO] Bàn làm việc cụm 4 chỗ chân thép', category: 'Nội thất văn phòng', routingChannel: 'factory_direct', supplierRole: 'original_manufacturer', region: 'Bình Dương', unit: 'cụm', moq: 2, unitPriceVnd: 8_900_000, leadTimeDays: 7, warrantyMonths: 24, isDemo: true, classification: 'DEMO' },
  { id: 'dprod-02', sku: 'DEMO-FUR-002', name: '[DEMO] Ghế lưới công thái học khung nhôm', category: 'Nội thất văn phòng', routingChannel: 'mall', supplierRole: 'brand_owner', region: 'TP.HCM', unit: 'chiếc', moq: 5, unitPriceVnd: 4_250_000, leadTimeDays: 3, warrantyMonths: 36, isDemo: true, classification: 'DEMO' },
  { id: 'dprod-03', sku: 'DEMO-FUR-003', name: '[DEMO] Tủ hồ sơ di động 3 ngăn khóa số', category: 'Nội thất văn phòng', routingChannel: 'clearance', supplierRole: 'independent_business', region: 'Hà Nội', unit: 'chiếc', moq: 1, unitPriceVnd: 1_150_000, leadTimeDays: 2, warrantyMonths: 6, isDemo: true, classification: 'DEMO' },
  { id: 'dprod-04', sku: 'DEMO-FUR-004', name: '[DEMO] Vách ngăn tiêu âm module nỉ PET', category: 'Nội thất văn phòng', routingChannel: 'factory_direct', supplierRole: 'original_manufacturer', region: 'TP.HCM', unit: 'tấm', moq: 10, unitPriceVnd: 780_000, leadTimeDays: 5, warrantyMonths: 12, isDemo: true, classification: 'DEMO' },
  { id: 'dprod-05', sku: 'DEMO-IT-001', name: '[DEMO] Laptop doanh nghiệp 14" i5/16GB/512GB', category: 'Máy tính & thiết bị IT', routingChannel: 'mall', supplierRole: 'authorized_distributor', region: 'TP.HCM', unit: 'máy', moq: 3, unitPriceVnd: 16_800_000, leadTimeDays: 4, warrantyMonths: 24, isDemo: true, classification: 'DEMO' },
  { id: 'dprod-06', sku: 'DEMO-IT-002', name: '[DEMO] Màn hình 27" 2K IPS chân xoay', category: 'Máy tính & thiết bị IT', routingChannel: 'wholesale', supplierRole: 'authorized_distributor', region: 'Hà Nội', unit: 'chiếc', moq: 5, unitPriceVnd: 5_400_000, leadTimeDays: 3, warrantyMonths: 24, isDemo: true, classification: 'DEMO' },
  { id: 'dprod-07', sku: 'DEMO-IT-003', name: '[DEMO] Bộ webcam hội nghị 4K kèm micro', category: 'Máy tính & thiết bị IT', routingChannel: 'mall', supplierRole: 'authorized_distributor', region: 'Đà Nẵng', unit: 'bộ', moq: 2, unitPriceVnd: 3_650_000, leadTimeDays: 3, warrantyMonths: 12, isDemo: true, classification: 'DEMO' },
  { id: 'dprod-08', sku: 'DEMO-NET-001', name: '[DEMO] Access Point Wi-Fi 6 gắn trần PoE', category: 'Mạng & Viễn thông', routingChannel: 'wholesale', supplierRole: 'authorized_distributor', region: 'TP.HCM', unit: 'thiết bị', moq: 4, unitPriceVnd: 2_890_000, leadTimeDays: 2, warrantyMonths: 24, isDemo: true, classification: 'DEMO' },
  { id: 'dprod-09', sku: 'DEMO-NET-002', name: '[DEMO] Switch 24 cổng Gigabit PoE+ quản trị', category: 'Mạng & Viễn thông', routingChannel: 'mall', supplierRole: 'brand_owner', region: 'Hà Nội', unit: 'chiếc', moq: 1, unitPriceVnd: 7_950_000, leadTimeDays: 4, warrantyMonths: 36, isDemo: true, classification: 'DEMO' },
  { id: 'dprod-10', sku: 'DEMO-STA-001', name: '[DEMO] Thùng giấy in A4 80gsm (5 ram)', category: 'Văn phòng phẩm', routingChannel: 'recurring', supplierRole: 'wholesale_supplier', region: 'TP.HCM', unit: 'thùng', moq: 10, unitPriceVnd: 395_000, leadTimeDays: 1, warrantyMonths: 0, isDemo: true, classification: 'DEMO' },
  { id: 'dprod-11', sku: 'DEMO-STA-002', name: '[DEMO] Bộ bút bi, kẹp giấy & sổ họp văn phòng', category: 'Văn phòng phẩm', routingChannel: 'group_buy', supplierRole: 'wholesale_supplier', region: 'Hà Nội', unit: 'set', moq: 20, unitPriceVnd: 145_000, leadTimeDays: 2, warrantyMonths: 0, isDemo: true, classification: 'DEMO' },
  { id: 'dprod-12', sku: 'DEMO-PRT-001', name: '[DEMO] Hộp mực laser tương thích dòng DN', category: 'Văn phòng phẩm', routingChannel: 'recurring', supplierRole: 'trading_company', region: 'Đà Nẵng', unit: 'hộp', moq: 6, unitPriceVnd: 460_000, leadTimeDays: 2, warrantyMonths: 6, isDemo: true, classification: 'DEMO' },
  { id: 'dprod-13', sku: 'DEMO-PKG-001', name: '[DEMO] Thùng carton 5 lớp đóng hàng E-commerce', category: 'Bao bì & in ấn', routingChannel: 'factory_direct', supplierRole: 'original_manufacturer', region: 'Bình Dương', unit: '100 thùng', moq: 5, unitPriceVnd: 1_280_000, leadTimeDays: 6, warrantyMonths: 0, isDemo: true, classification: 'DEMO' },
  { id: 'dprod-14', sku: 'DEMO-PKG-002', name: '[DEMO] Cuộn màng PE quấn pallet 2.5kg', category: 'Bao bì & in ấn', routingChannel: 'wholesale', supplierRole: 'original_manufacturer', region: 'Hải Phòng', unit: 'cuộn', moq: 12, unitPriceVnd: 185_000, leadTimeDays: 3, warrantyMonths: 0, isDemo: true, classification: 'DEMO' },
  { id: 'dprod-15', sku: 'DEMO-PPE-001', name: '[DEMO] Bộ bảo hộ lao động (mũ, áo phản quang, giày)', category: 'An toàn & BHLĐ', routingChannel: 'factory_direct', supplierRole: 'original_manufacturer', region: 'Hải Phòng', unit: 'bộ', moq: 20, unitPriceVnd: 520_000, leadTimeDays: 5, warrantyMonths: 6, isDemo: true, classification: 'DEMO' },
  { id: 'dprod-16', sku: 'DEMO-WH-001', name: '[DEMO] Kệ thép trung tải 4 tầng tải 300kg/tầng', category: 'Thiết bị kho vận', routingChannel: 'factory_direct', supplierRole: 'original_manufacturer', region: 'Bình Dương', unit: 'bộ', moq: 4, unitPriceVnd: 3_400_000, leadTimeDays: 7, warrantyMonths: 36, isDemo: true, classification: 'DEMO' },
  { id: 'dprod-17', sku: 'DEMO-WH-002', name: '[DEMO] Xe nâng tay thấp 2.5 tấn bánh PU', category: 'Thiết bị kho vận', routingChannel: 'wholesale', supplierRole: 'trading_company', region: 'Cần Thơ', unit: 'chiếc', moq: 1, unitPriceVnd: 5_200_000, leadTimeDays: 4, warrantyMonths: 12, isDemo: true, classification: 'DEMO' },
  { id: 'dprod-18', sku: 'DEMO-PAN-001', name: '[DEMO] Gói nước suối & trà túi lọc pantry tháng', category: 'Pantry & F&B', routingChannel: 'group_buy', supplierRole: 'wholesale_supplier', region: 'TP.HCM', unit: 'combo', moq: 5, unitPriceVnd: 680_000, leadTimeDays: 1, warrantyMonths: 0, isDemo: true, classification: 'DEMO' },
  { id: 'dprod-19', sku: 'DEMO-GFT-001', name: '[DEMO] Bộ quà tặng doanh nghiệp sổ da + bình giữ nhiệt', category: 'Quà tặng doanh nghiệp', routingChannel: 'factory_direct', supplierRole: 'original_manufacturer', region: 'Hà Nội', unit: 'bộ', moq: 30, unitPriceVnd: 265_000, leadTimeDays: 10, warrantyMonths: 6, isDemo: true, classification: 'DEMO' },
  { id: 'dprod-20', sku: 'DEMO-SEC-001', name: '[DEMO] Khóa cửa vân tay kính văn phòng', category: 'An ninh & Kiểm soát', routingChannel: 'mall', supplierRole: 'authorized_distributor', region: 'TP.HCM', unit: 'bộ', moq: 2, unitPriceVnd: 3_850_000, leadTimeDays: 3, warrantyMonths: 24, isDemo: true, classification: 'DEMO' },
  { id: 'dprod-21', sku: 'DEMO-SEC-002', name: '[DEMO] Máy chấm công khuôn mặt + thẻ từ LAN', category: 'An ninh & Kiểm soát', routingChannel: 'mall', supplierRole: 'authorized_distributor', region: 'Đà Nẵng', unit: 'chiếc', moq: 1, unitPriceVnd: 2_950_000, leadTimeDays: 3, warrantyMonths: 18, isDemo: true, classification: 'DEMO' },
  { id: 'dprod-22', sku: 'DEMO-CLN-001', name: '[DEMO] Can dung dịch lau sàn sinh học 20L', category: 'Vật tư vệ sinh', routingChannel: 'recurring', supplierRole: 'original_manufacturer', region: 'Bình Dương', unit: 'can', moq: 4, unitPriceVnd: 420_000, leadTimeDays: 2, warrantyMonths: 0, isDemo: true, classification: 'DEMO' },
  { id: 'dprod-23', sku: 'DEMO-EVT-001', name: '[DEMO] Standee cuốn nhôm 80x200cm kèm túi vải', category: 'Vật tư sự kiện', routingChannel: 'wholesale', supplierRole: 'trading_company', region: 'TP.HCM', unit: 'bộ', moq: 5, unitPriceVnd: 245_000, leadTimeDays: 2, warrantyMonths: 3, isDemo: true, classification: 'DEMO' },
  { id: 'dprod-24', sku: 'DEMO-CLR-001', name: '[DEMO] Lô bàn họp cũ tân trang 240x120cm', category: 'Nội thất văn phòng', routingChannel: 'clearance', supplierRole: 'independent_business', region: 'TP.HCM', unit: 'chiếc', moq: 1, unitPriceVnd: 2_700_000, leadTimeDays: 2, warrantyMonths: 3, isDemo: true, classification: 'DEMO' },
];

export const DEMO_ROUTED_SERVICES: DemoRoutedService[] = [
  { id: 'dsvc-01', code: 'DEMO-SVC-CLN', name: '[DEMO] Vệ sinh văn phòng định kỳ (tạp vụ theo buổi)', category: 'Office Cleaning', routingLane: 'recurring_contract', pricingModel: 'monthly_retainer', referencePriceVnd: 6_500_000, unitLabel: 'gói/tháng', slaHours: 24, regions: ['TP.HCM', 'Hà Nội', 'Đà Nẵng'], isDemo: true, classification: 'DEMO' },
  { id: 'dsvc-02', code: 'DEMO-SVC-CLN2', name: '[DEMO] Tổng vệ sinh sau cải tạo nội thất', category: 'Office Cleaning', routingLane: 'booking_slot', pricingModel: 'per_m2', referencePriceVnd: 22_000, unitLabel: 'm²', slaHours: 12, regions: ['TP.HCM', 'Hà Nội', 'Bình Dương'], isDemo: true, classification: 'DEMO' },
  { id: 'dsvc-03', code: 'DEMO-SVC-HVAC', name: '[DEMO] Bảo trì & vệ sinh hệ thống điều hòa âm trần', category: 'HVAC Maintenance', routingLane: 'booking_slot', pricingModel: 'fixed_package', referencePriceVnd: 450_000, unitLabel: 'máy/lần', slaHours: 8, regions: ['TP.HCM', 'Hà Nội', 'Đà Nẵng', 'Cần Thơ'], isDemo: true, classification: 'DEMO' },
  { id: 'dsvc-04', code: 'DEMO-SVC-IT1', name: '[DEMO] IT Helpdesk thuê ngoài cho SME (20–50 máy)', category: 'IT Support', routingLane: 'recurring_contract', pricingModel: 'monthly_retainer', referencePriceVnd: 7_900_000, unitLabel: 'gói/tháng', slaHours: 2, regions: ['TP.HCM', 'Hà Nội'], isDemo: true, classification: 'DEMO' },
  { id: 'dsvc-05', code: 'DEMO-SVC-IT2', name: '[DEMO] Triển khai mạng LAN, Wi-Fi & tủ rack văn phòng', category: 'IT Support', routingLane: 'project_room', pricingModel: 'custom_quote', referencePriceVnd: 18_500_000, unitLabel: 'dự án', slaHours: 48, regions: ['TP.HCM', 'Hà Nội', 'Bình Dương', 'Hải Phòng'], isDemo: true, classification: 'DEMO' },
  { id: 'dsvc-06', code: 'DEMO-SVC-INT', name: '[DEMO] Thiết kế & thi công cải tạo văn phòng trọn gói', category: 'Interior Design', routingLane: 'project_room', pricingModel: 'per_m2', referencePriceVnd: 4_800_000, unitLabel: 'm²', slaHours: 72, regions: ['TP.HCM', 'Hà Nội', 'Đà Nẵng'], isDemo: true, classification: 'DEMO' },
  { id: 'dsvc-07', code: 'DEMO-SVC-ACC', name: '[DEMO] Kế toán thuế & báo cáo tài chính định kỳ SME', category: 'Accounting & Tax', routingLane: 'recurring_contract', pricingModel: 'monthly_retainer', referencePriceVnd: 3_500_000, unitLabel: 'gói/tháng', slaHours: 24, regions: ['Toàn quốc'], isDemo: true, classification: 'DEMO' },
  { id: 'dsvc-08', code: 'DEMO-SVC-LEG', name: '[DEMO] Rà soát hợp đồng thương mại & tư vấn pháp lý DN', category: 'Legal Services', routingLane: 'rfq_quote', pricingModel: 'per_hour', referencePriceVnd: 1_200_000, unitLabel: 'giờ', slaHours: 16, regions: ['TP.HCM', 'Hà Nội'], isDemo: true, classification: 'DEMO' },
  { id: 'dsvc-09', code: 'DEMO-SVC-REC', name: '[DEMO] Tuyển dụng nhân sự chuyên môn & quản lý cấp trung', category: 'Recruitment', routingLane: 'rfq_quote', pricingModel: 'custom_quote', referencePriceVnd: 15_000_000, unitLabel: 'vị trí (tham khảo)', slaHours: 48, regions: ['TP.HCM', 'Hà Nội', 'Đà Nẵng'], isDemo: true, classification: 'DEMO' },
  { id: 'dsvc-10', code: 'DEMO-SVC-MKT', name: '[DEMO] Quản trị nội dung B2B & thiết kế ấn phẩm thương hiệu', category: 'Marketing', routingLane: 'recurring_contract', pricingModel: 'monthly_retainer', referencePriceVnd: 9_800_000, unitLabel: 'gói/tháng', slaHours: 24, regions: ['Toàn quốc'], isDemo: true, classification: 'DEMO' },
  { id: 'dsvc-11', code: 'DEMO-SVC-LOG', name: '[DEMO] Vận chuyển văn phòng & kho vận nội đô', category: 'Moving & Logistics', routingLane: 'booking_slot', pricingModel: 'fixed_package', referencePriceVnd: 4_200_000, unitLabel: 'chuyến', slaHours: 12, regions: ['TP.HCM', 'Hà Nội', 'Bình Dương', 'Hải Phòng'], isDemo: true, classification: 'DEMO' },
  { id: 'dsvc-12', code: 'DEMO-SVC-SEC', name: '[DEMO] Lắp đặt camera an ninh & kiểm soát ra vào', category: 'Security', routingLane: 'project_room', pricingModel: 'fixed_package', referencePriceVnd: 12_400_000, unitLabel: 'gói 8 mắt', slaHours: 24, regions: ['TP.HCM', 'Hà Nội', 'Đà Nẵng'], isDemo: true, classification: 'DEMO' },
  { id: 'dsvc-13', code: 'DEMO-SVC-PRT', name: '[DEMO] In ấn catalogue, hồ sơ năng lực & bao bì OEM', category: 'Printing & Packaging', routingLane: 'rfq_quote', pricingModel: 'custom_quote', referencePriceVnd: 2_800_000, unitLabel: 'lô 200 bộ', slaHours: 48, regions: ['TP.HCM', 'Hà Nội', 'Bình Dương'], isDemo: true, classification: 'DEMO' },
  { id: 'dsvc-14', code: 'DEMO-SVC-EVT', name: '[DEMO] Tổ chức hội thảo, âm thanh ánh sáng & livestream', category: 'Events', routingLane: 'project_room', pricingModel: 'fixed_package', referencePriceVnd: 24_000_000, unitLabel: 'sự kiện', slaHours: 48, regions: ['TP.HCM', 'Hà Nội', 'Đà Nẵng'], isDemo: true, classification: 'DEMO' },
  { id: 'dsvc-15', code: 'DEMO-SVC-ENV', name: '[DEMO] Quan trắc môi trường & thu gom rác thải văn phòng', category: 'Environmental Services', routingLane: 'recurring_contract', pricingModel: 'monthly_retainer', referencePriceVnd: 2_200_000, unitLabel: 'gói/tháng', slaHours: 48, regions: ['TP.HCM', 'Bình Dương', 'Hải Phòng'], isDemo: true, classification: 'DEMO' },
  { id: 'dsvc-16', code: 'DEMO-SVC-PST', name: '[DEMO] Kiểm soát côn trùng định kỳ văn phòng & nhà xưởng', category: 'Pest Control', routingLane: 'booking_slot', pricingModel: 'fixed_package', referencePriceVnd: 1_850_000, unitLabel: 'lần', slaHours: 12, regions: ['TP.HCM', 'Hà Nội', 'Cần Thơ'], isDemo: true, classification: 'DEMO' },
  { id: 'dsvc-17', code: 'DEMO-SVC-DOC', name: '[DEMO] Số hóa & lưu trữ hồ sơ chứng từ bảo mật', category: 'Document Storage', routingLane: 'marketplace', pricingModel: 'monthly_retainer', referencePriceVnd: 2_900_000, unitLabel: 'gói/tháng', slaHours: 24, regions: ['TP.HCM', 'Hà Nội'], isDemo: true, classification: 'DEMO' },
  { id: 'dsvc-18', code: 'DEMO-SVC-PNT', name: '[DEMO] Quản lý quầy pantry, trà cà phê & cây xanh văn phòng', category: 'Pantry & Plants', routingLane: 'recurring_contract', pricingModel: 'monthly_retainer', referencePriceVnd: 4_100_000, unitLabel: 'gói/tháng', slaHours: 24, regions: ['TP.HCM', 'Hà Nội', 'Đà Nẵng'], isDemo: true, classification: 'DEMO' },
];
