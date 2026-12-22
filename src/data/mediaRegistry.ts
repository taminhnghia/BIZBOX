export type MediaLicenseType = 'ai_generated_demo' | 'brand_approved' | 'manufacturer_official' | 'pending_asset';

export interface MediaAssetRecord {
  id: string;
  path: string;
  category: string;
  title: string;
  altText: string;
  aspectRatio: '16:9' | '4:3' | '1:1';
  sourceType: MediaLicenseType;
  usageRights: string;
  illustrativeNotice: string;
  verifiedBrandOwner: boolean;
  toneFallback: string;
}

export const LOCAL_ASSET_PATHS = {
  heroOffice: '/src/assets/images/hero_bizbox_office_1797952819893.jpg',
  ergoChair: '/src/assets/images/mall_ergonomic_chair_1797952821624.jpg',
  officeDesks: '/src/assets/images/factory_office_desks_1797952821866.jpg',
  coworkingSpace: '/src/assets/images/space_hcmc_coworking_1797952823146.jpg',
  rentalPrinter: '/src/assets/images/rental_it_printer_1797952818824.jpg',
  officeCleaning: '/src/assets/images/service_office_cleaning_1797952820209.jpg',
} as const;

export const MEDIA_ASSET_REGISTRY: MediaAssetRecord[] = [
  {
    id: 'img-hero-office',
    path: LOCAL_ASSET_PATHS.heroOffice,
    category: 'Office Workspace',
    title: 'Modern sunlit enterprise office workspace',
    altText: 'Không gian văn phòng doanh nghiệp hiện đại nhiều ánh sáng tự nhiên tại Việt Nam (ảnh minh họa)',
    aspectRatio: '16:9',
    sourceType: 'ai_generated_demo',
    usageRights: 'Nội bộ DEMO_MODE BIZBOX — không gắn bản quyền bên thứ ba',
    illustrativeNotice: 'Ảnh minh họa không đại diện cho văn phòng thương mại cụ thể nào.',
    verifiedBrandOwner: false,
    toneFallback: '#E8EEF7',
  },
  {
    id: 'img-ergo-chair',
    path: LOCAL_ASSET_PATHS.ergoChair,
    category: 'Office Furniture',
    title: 'Ergonomic mesh office chair studio photo',
    altText: 'Ghế công thái học lưng lưới tay 4D trên nền sáng trung tính (ảnh minh họa)',
    aspectRatio: '4:3',
    sourceType: 'ai_generated_demo',
    usageRights: 'Nội bộ DEMO_MODE BIZBOX — thay thế bằng ảnh SKU thật khi vận hành',
    illustrativeNotice: 'Ảnh minh họa danh mục ghế văn phòng, không phải ảnh SKU đã chứng thực từ hãng.',
    verifiedBrandOwner: false,
    toneFallback: '#F1F3F5',
  },
  {
    id: 'img-office-desks',
    path: LOCAL_ASSET_PATHS.officeDesks,
    category: 'Factory Direct Furniture',
    title: 'Modular office desks workstation row',
    altText: 'Hệ bàn làm việc văn phòng module sản xuất trực tiếp từ nhà máy (ảnh minh họa)',
    aspectRatio: '4:3',
    sourceType: 'ai_generated_demo',
    usageRights: 'Nội bộ DEMO_MODE BIZBOX — thay thế bằng ảnh xưởng thực tế khi onboard',
    illustrativeNotice: 'Ảnh minh họa giải pháp nội thất văn phòng Factory Direct.',
    verifiedBrandOwner: false,
    toneFallback: '#EEF1F4',
  },
  {
    id: 'img-coworking-space',
    path: LOCAL_ASSET_PATHS.coworkingSpace,
    category: 'Office Space',
    title: 'Ho Chi Minh City executive serviced office & meeting space',
    altText: 'Không gian văn phòng dịch vụ và phòng họp kính tại trung tâm thành phố (ảnh minh họa)',
    aspectRatio: '16:9',
    sourceType: 'ai_generated_demo',
    usageRights: 'Nội bộ DEMO_MODE BIZBOX — không đại diện cho tòa nhà thực tế nào',
    illustrativeNotice: 'Ảnh minh họa phân hệ BIZBOX Space, tọa độ bản đồ là tọa độ xấp xỉ khu vực.',
    verifiedBrandOwner: false,
    toneFallback: '#E9EEF4',
  },
  {
    id: 'img-rental-printer',
    path: LOCAL_ASSET_PATHS.rentalPrinter,
    category: 'Equipment Rental',
    title: 'Commercial multifunction office printer and laptop rental',
    altText: 'Máy photocopy đa năng và thiết bị IT văn phòng cho thuê (ảnh minh họa)',
    aspectRatio: '4:3',
    sourceType: 'ai_generated_demo',
    usageRights: 'Nội bộ DEMO_MODE BIZBOX — cần ảnh bàn giao thực tế trước khi thương mại',
    illustrativeNotice: 'Ảnh minh họa phân hệ thuê thiết bị BIZBOX Rental.',
    verifiedBrandOwner: false,
    toneFallback: '#EDF0F3',
  },
  {
    id: 'img-office-cleaning',
    path: LOCAL_ASSET_PATHS.officeCleaning,
    category: 'Office Services',
    title: 'Professional office cleaning and maintenance team',
    altText: 'Dịch vụ vệ sinh và bảo trì văn phòng doanh nghiệp chuyên nghiệp (ảnh minh họa)',
    aspectRatio: '4:3',
    sourceType: 'ai_generated_demo',
    usageRights: 'Nội bộ DEMO_MODE BIZBOX — cần ảnh nhà thầu đã duyệt khi GO-LIVE',
    illustrativeNotice: 'Ảnh minh họa phân hệ dịch vụ BIZBOX Services.',
    verifiedBrandOwner: false,
    toneFallback: '#EAF1F5',
  },
];

export function getMediaAssetById(id?: string): MediaAssetRecord | undefined {
  if (!id) return undefined;
  return MEDIA_ASSET_REGISTRY.find((a) => a.id === id);
}

export function getMediaFallbackForCategory(category: string): MediaAssetRecord {
  const c = category.toLowerCase();
  if (c.includes('chair') || c.includes('ghế') || c.includes('ergo')) {
    return MEDIA_ASSET_REGISTRY[1];
  }
  if (c.includes('desk') || c.includes('furniture') || c.includes('nội thất') || c.includes('factory')) {
    return MEDIA_ASSET_REGISTRY[2];
  }
  if (c.includes('space') || c.includes('office') || c.includes('meeting') || c.includes('văn phòng')) {
    return MEDIA_ASSET_REGISTRY[3];
  }
  if (c.includes('print') || c.includes('it') || c.includes('computer') || c.includes('network') || c.includes('rent')) {
    return MEDIA_ASSET_REGISTRY[4];
  }
  if (c.includes('clean') || c.includes('service') || c.includes('maint') || c.includes('dịch vụ')) {
    return MEDIA_ASSET_REGISTRY[5];
  }
  return MEDIA_ASSET_REGISTRY[0];
}
