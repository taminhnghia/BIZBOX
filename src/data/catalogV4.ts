export type DataSourceClassification =
  | 'real_product_reference'
  | 'verified_manufacturer_data'
  | 'demo_seller_offer'
  | 'reference_price'
  | 'pending_verification';

export interface ProductCategoryV4 {
  slug: string;
  name: string;
  nameEn: string;
  group: 'office_core' | 'it_infra' | 'facility_ops' | 'pantry_life' | 'factory_industrial' | 'services_setup';
  suggestedAssetId: string;
  subcategories: string[];
}

export const PRODUCT_CATEGORIES_V4: ProductCategoryV4[] = [
  { slug: 'stationery', name: 'Văn phòng phẩm', nameEn: 'Stationery', group: 'office_core', suggestedAssetId: 'img-office-desks', subcategories: ['Bút viết', 'Sổ tay', 'Kẹp hồ sơ', 'Bìa trình ký'] },
  { slug: 'paper-printing', name: 'Giấy in & Mực in', nameEn: 'Paper & Printing Supplies', group: 'office_core', suggestedAssetId: 'img-rental-printer', subcategories: ['Giấy A4/A3', 'Mực laser', 'Giấy in nhiệt', 'Decal nhãn'] },
  { slug: 'office-furniture', name: 'Nội thất văn phòng', nameEn: 'Office Furniture', group: 'office_core', suggestedAssetId: 'img-office-desks', subcategories: ['Bàn làm việc module', 'Tủ hồ sơ', 'Quầy lễ tân', 'Vách ngăn'] },
  { slug: 'ergonomic-seating', name: 'Ghế công thái học', nameEn: 'Ergonomic Seating', group: 'office_core', suggestedAssetId: 'img-ergo-chair', subcategories: ['Ghế lưới', 'Ghế giám đốc', 'Ghế phòng họp', 'Đôn thư giãn'] },
  { slug: 'computers-laptops', name: 'Máy tính & Laptop', nameEn: 'Computers', group: 'it_infra', suggestedAssetId: 'img-rental-printer', subcategories: ['Laptop doanh nghiệp', 'Desktop', 'Màn hình', 'Workstation'] },
  { slug: 'it-accessories', name: 'Phụ kiện IT', nameEn: 'IT Accessories', group: 'it_infra', suggestedAssetId: 'img-rental-printer', subcategories: ['Bàn phím & chuột', 'Hub USB-C', 'Giá đỡ màn hình', 'SSD ngoài'] },
  { slug: 'networking', name: 'Thiết bị mạng & Wi-Fi', nameEn: 'Networking', group: 'it_infra', suggestedAssetId: 'img-rental-printer', subcategories: ['Router DN', 'Switch PoE', 'Access Point', 'Tủ rack'] },
  { slug: 'printers-copiers', name: 'Máy in & Photocopy', nameEn: 'Printers & Photocopiers', group: 'it_infra', suggestedAssetId: 'img-rental-printer', subcategories: ['Máy in laser', 'Máy photocopy A3', 'Máy scan tốc độ cao', 'Máy in nhãn'] },
  { slug: 'meeting-equipment', name: 'Thiết bị phòng họp', nameEn: 'Meeting Equipment', group: 'it_infra', suggestedAssetId: 'img-coworking-space', subcategories: ['TV hội nghị', 'Webcam 4K', 'Mic đa hướng', 'Bảng kính'] },
  { slug: 'security-cctv', name: 'An ninh & Camera', nameEn: 'Security Equipment', group: 'facility_ops', suggestedAssetId: 'img-hero-office', subcategories: ['Camera IP', 'Đầu ghi NVR', 'Báo động', 'Kiểm soát ra vào'] },
  { slug: 'smart-locks', name: 'Khóa thông minh', nameEn: 'Smart Locks', group: 'facility_ops', suggestedAssetId: 'img-coworking-space', subcategories: ['Khóa vân tay', 'Khóa thẻ từ', 'Khóa cửa kính'] },
  { slug: 'attendance-devices', name: 'Máy chấm công', nameEn: 'Attendance Devices', group: 'facility_ops', suggestedAssetId: 'img-rental-printer', subcategories: ['Chấm công khuôn mặt', 'Vân tay', 'Tích hợp HR'] },
  { slug: 'office-appliances', name: 'Thiết bị điện văn phòng', nameEn: 'Office Appliances', group: 'facility_ops', suggestedAssetId: 'img-hero-office', subcategories: ['Máy lọc nước', 'Lọc không khí', 'Lò vi sóng', 'Tủ lạnh mini'] },
  { slug: 'air-conditioning', name: 'Điều hòa & Thông gió', nameEn: 'Air Conditioning', group: 'facility_ops', suggestedAssetId: 'img-office-cleaning', subcategories: ['Máy lạnh treo tường', 'Âm trần cassette', 'Quạt công nghiệp'] },
  { slug: 'lighting', name: 'Đèn chiếu sáng VP', nameEn: 'Office Lighting', group: 'facility_ops', suggestedAssetId: 'img-hero-office', subcategories: ['Đèn panel LED', 'Đèn bàn làm việc', 'Đèn trang trí'] },
  { slug: 'cleaning-equipment', name: 'Thiết bị vệ sinh', nameEn: 'Cleaning Equipment', group: 'facility_ops', suggestedAssetId: 'img-office-cleaning', subcategories: ['Máy hút bụi', 'Robot lau sàn', 'Xe đẩy vệ sinh'] },
  { slug: 'cleaning-consumables', name: 'Vật tư vệ sinh tiêu hao', nameEn: 'Cleaning Consumables', group: 'facility_ops', suggestedAssetId: 'img-office-cleaning', subcategories: ['Khăn giấy', 'Nước rửa tay', 'Túi rác', 'Dung dịch khử khuẩn'] },
  { slug: 'coffee-beverages', name: 'Cà phê & Đồ uống VP', nameEn: 'Coffee & Beverages', group: 'pantry_life', suggestedAssetId: 'img-coworking-space', subcategories: ['Cà phê hạt rang xay', 'Cà phê phin', 'Trà túi lọc', 'Nước đóng chai'] },
  { slug: 'pantry-supplies', name: 'Pantry & Tiện ích bếp', nameEn: 'Pantry Supplies', group: 'pantry_life', suggestedAssetId: 'img-coworking-space', subcategories: ['Ly giấy', 'Ống hút', 'Đường & sữa', 'Đồ ăn nhẹ'] },
  { slug: 'plants-flowers', name: 'Cây xanh & Hoa tươi VP', nameEn: 'Plants & Flowers', group: 'pantry_life', suggestedAssetId: 'img-hero-office', subcategories: ['Cây để bàn', 'Cây phong thủy', 'Hoa lễ tân định kỳ'] },
  { slug: 'office-decor', name: 'Trang trí & Biển hiệu', nameEn: 'Office Decoration', group: 'pantry_life', suggestedAssetId: 'img-hero-office', subcategories: ['Tranh canvas', 'Bảng tên phòng ban', 'Backdrop logo'] },
  { slug: 'uniforms', name: 'Đồng phục doanh nghiệp', nameEn: 'Uniforms', group: 'factory_industrial', suggestedAssetId: 'img-office-desks', subcategories: ['Áo polo', 'Sơ mi công sở', 'Áo khoác gió', 'Bảo hộ lao động'] },
  { slug: 'corporate-gifts', name: 'Quà tặng doanh nghiệp', nameEn: 'Corporate Gifts', group: 'factory_industrial', suggestedAssetId: 'img-office-desks', subcategories: ['Bình giữ nhiệt', 'Bộ giftset', 'Túi tote in logo', 'Quà Tết DN'] },
  { slug: 'packaging', name: 'Bao bì & Đóng gói', nameEn: 'Packaging', group: 'factory_industrial', suggestedAssetId: 'img-office-desks', subcategories: ['Thùng carton', 'Băng keo', 'Màng PE', 'Túi zip'] },
  { slug: 'safety-ppe', name: 'Bảo hộ & PCCC', nameEn: 'Safety & Fire Equipment', group: 'factory_industrial', suggestedAssetId: 'img-office-cleaning', subcategories: ['Bình chữa cháy', 'Mặt nạ khói', 'Găng tay', 'Hộp sơ cứu'] },
  { slug: 'warehouse-equipment', name: 'Thiết bị kho vận', nameEn: 'Warehouse Equipment', group: 'factory_industrial', suggestedAssetId: 'img-office-desks', subcategories: ['Kệ sắt V lỗ', 'Pallet nhựa', 'Xe nâng tay', 'Tủ sắt'] },
  { slug: 'business-software', name: 'Phần mềm & Bản quyền', nameEn: 'Business Software', group: 'services_setup', suggestedAssetId: 'img-rental-printer', subcategories: ['Hóa đơn điện tử', 'Chữ ký số', 'ERP/HRM', 'Bảo mật endpoint'] },
  { slug: 'event-supplies', name: 'Vật tư sự kiện', nameEn: 'Event Supplies', group: 'services_setup', suggestedAssetId: 'img-coworking-space', subcategories: ['Standee', 'Backdrop', 'Thẻ đeo', 'Âm thanh di động'] },
  { slug: 'modular-fitout', name: 'Thi công & Fit-out VP', nameEn: 'Modular Fit-out', group: 'services_setup', suggestedAssetId: 'img-hero-office', subcategories: ['Sàn nâng', 'Vách kính', 'Trần tiêu âm', 'Hệ thống cáp'] },
  { slug: 'circular-assets', name: 'Thanh lý & Kinh tế tuần hoàn', nameEn: 'Circular & Clearance', group: 'services_setup', suggestedAssetId: 'img-ergo-chair', subcategories: ['Nội thất Grade A/B', 'Thiết bị IT tân trang', 'Thu mua lô thanh lý'] },
];

export interface SourceBackedBrandSlot {
  slug: string;
  brandName: string;
  category: string;
  sourceClassification: DataSourceClassification;
  verificationStatus: 'awaiting_approved_assets' | 'demo_verified' | 'pending_review';
  description: string;
  assetReadinessNote: string;
  contactActionLabel: string;
  targetRoute: string;
}

export const ROAR_COFFEE_PREPARED_SLOT: SourceBackedBrandSlot = {
  slug: 'roar-coffee-roastery',
  brandName: 'ROAR Coffee Roastery',
  category: 'Coffee & Beverages · Pantry B2B',
  sourceClassification: 'pending_verification',
  verificationStatus: 'awaiting_approved_assets',
  description:
    'Gian hàng mẫu được chuẩn bị sẵn cho đối tác cà phê văn phòng B2B. Sẵn sàng cập nhật logo chính thức, bộ ảnh sản phẩm được cấp phép, quy cách đóng gói và bảng giá sỉ khi thương hiệu bàn giao tư liệu.',
  assetReadinessNote: 'Đang chờ ảnh sản phẩm chính thức & bảng giá xác nhận từ thương hiệu — không sử dụng ảnh không bản quyền hoặc giá bịa.',
  contactActionLabel: 'Gửi yêu cầu báo giá Pantry B2B',
  targetRoute: '/mall/roar-coffee-roastery',
};

export interface SourceRecordMetadata {
  productId: string;
  sourceType: DataSourceClassification;
  modelReference: string;
  verificationStatus: 'demo_reference' | 'pending_brand_doc' | 'illustrative_only';
  sourceDate: string;
  imageAssetId: string;
  priceDisclaimer: string;
}

export const SOURCE_RECORD_METADATA: Record<string, SourceRecordMetadata> = {
  'prod-ergo-chair': {
    productId: 'prod-ergo-chair',
    sourceType: 'demo_seller_offer',
    modelReference: 'REF-ERGO-MESH-4D',
    verificationStatus: 'demo_reference',
    sourceDate: '2026-12-22',
    imageAssetId: 'img-ergo-chair',
    priceDisclaimer: 'Giá tham khảo trong DEMO_MODE, không phải báo giá thương mại ràng buộc.',
  },
  'prod-a4-paper': {
    productId: 'prod-a4-paper',
    sourceType: 'reference_price',
    modelReference: 'REF-PAPER-A4-80GSM',
    verificationStatus: 'illustrative_only',
    sourceDate: '2026-12-22',
    imageAssetId: 'img-rental-printer',
    priceDisclaimer: 'Giá tham khảo theo ram/thùng (DEMO_MODE).',
  },
  'prod-modular-desk': {
    productId: 'prod-modular-desk',
    sourceType: 'demo_seller_offer',
    modelReference: 'REF-DESK-MOD-4P',
    verificationStatus: 'demo_reference',
    sourceDate: '2026-12-22',
    imageAssetId: 'img-office-desks',
    priceDisclaimer: 'Giá xuất xưởng tham khảo theo MOQ (DEMO_MODE).',
  },
};

export function getSourceMeta(productId: string): SourceRecordMetadata {
  return (
    SOURCE_RECORD_METADATA[productId] ?? {
      productId,
      sourceType: 'demo_seller_offer',
      modelReference: `REF-${productId.toUpperCase()}`,
      verificationStatus: 'illustrative_only',
      sourceDate: '2026-12-22',
      imageAssetId: 'img-hero-office',
      priceDisclaimer: 'Dữ liệu minh họa DEMO_MODE — xác nhận giá thật trước khi đặt mua.',
    }
  );
}
