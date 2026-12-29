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
  heroOfficeV23: '/images/heroes/bizbox-hero-01-office-b2b.webp',
  heroWorkspaceV23: '/images/heroes/bizbox-hero-02-workspace-network.webp',
  heroFactoryV23: '/images/heroes/bizbox-hero-03-manufacturer-sourcing.webp',
  heroCommercialDesktopV23: '/images/heroes/bizbox-commercial-hero-desktop.webp',
  heroCommercialMobileV23: '/images/heroes/bizbox-commercial-hero-mobile.webp',
} as const;

export interface V23HeroAssetMeta {
  id: string;
  path: string;
  rollbackPath: string;
  width: number;
  height: number;
  focalPoint: string;
  alt: Record<'vi' | 'en' | 'zh' | 'ja' | 'ko', string>;
}

export const V23_HERO_ASSETS: Record<
  'marketplaceOffice' | 'marketplaceWorkspace' | 'marketplaceFactory' | 'commercialDesktop' | 'commercialMobile',
  V23HeroAssetMeta
> = {
  marketplaceOffice: {
    id: 'v23-hero-01-office-b2b',
    path: LOCAL_ASSET_PATHS.heroOfficeV23,
    rollbackPath: LOCAL_ASSET_PATHS.heroOffice,
    width: 1600,
    height: 900,
    focalPoint: 'center 25%',
    alt: {
      vi: 'Hai đại diện doanh nghiệp trao đổi kế hoạch mua sắm trong văn phòng kính hiện đại sáng sủa (ảnh minh họa)',
      en: 'Two business representatives reviewing procurement plans inside a sunlit modern glass office (illustrative photo)',
      zh: '两位企业代表在明亮的现代玻璃办公室内讨论采购计划（示意图片）',
      ja: '明るいモダンなガラス張りオフィスで調達計画を打ち合わせるビジネス担当者2名（イメージ）',
      ko: '밝고 현대적인 유리 오피스에서 조달 계획을 논의하는 두 비즈니스 담당자(예시 이미지)',
    },
  },
  marketplaceWorkspace: {
    id: 'v23-hero-02-workspace-network',
    path: LOCAL_ASSET_PATHS.heroWorkspaceV23,
    rollbackPath: LOCAL_ASSET_PATHS.coworkingSpace,
    width: 1600,
    height: 900,
    focalPoint: 'center 25%',
    alt: {
      vi: 'Không gian làm việc chung và phòng họp kết nối đối tác doanh nghiệp hiện đại (ảnh minh họa)',
      en: 'Modern coworking and glass meeting space supporting business networking (illustrative photo)',
      zh: '支持企业协同合作的现代共享办公与玻璃会议空间（示意图片）',
      ja: '企業ネットワーキングを支えるモダンなコワーキング＆ガラス会議室（イメージ）',
      ko: '비즈니스 네트워킹을 지원하는 현대적 공유 오피스 및 유리 회의 공간(예시 이미지)',
    },
  },
  marketplaceFactory: {
    id: 'v23-hero-03-manufacturer-sourcing',
    path: LOCAL_ASSET_PATHS.heroFactoryV23,
    rollbackPath: LOCAL_ASSET_PATHS.officeDesks,
    width: 1600,
    height: 900,
    focalPoint: 'center 25%',
    alt: {
      vi: 'Kỹ sư và nhà mua hàng doanh nghiệp kiểm tra mẫu nội thất trực tiếp tại xưởng sản xuất (ảnh minh họa)',
      en: 'Business buyer and factory engineer inspecting modular office furniture samples at a clean workshop (illustrative photo)',
      zh: '企业采购方与工厂工程师在整洁车间检验办公家具样品（示意图片）',
      ja: '清潔な工場でオフィス家具サンプルを確認する企業バイヤーと技術者（イメージ）',
      ko: '깨끗한 생산 현장에서 사무용 가구 샘플을 검수하는 기업 바이어와 엔지니어(예시 이미지)',
    },
  },
  commercialDesktop: {
    id: 'v23-commercial-hero-desktop',
    path: LOCAL_ASSET_PATHS.heroCommercialDesktopV23,
    rollbackPath: LOCAL_ASSET_PATHS.heroOffice,
    width: 1920,
    height: 720,
    focalPoint: '75% 25%',
    alt: {
      vi: 'Đội ngũ lãnh đạo doanh nghiệp Việt Nam hợp tác trong không gian văn phòng mở hiện đại (ảnh minh họa)',
      en: 'Vietnamese business leaders collaborating in a bright modern open office (illustrative photo)',
      zh: '越南企业团队在明亮现代的开放式办公空间协同合作（示意图片）',
      ja: '明るいモダンなオフィスで連携するベトナム企業チーム（イメージ）',
      ko: '밝고 현대적인 오픈 오피스에서 협업하는 베트남 비즈니스 팀(예시 이미지)',
    },
  },
  commercialMobile: {
    id: 'v23-commercial-hero-mobile',
    path: LOCAL_ASSET_PATHS.heroCommercialMobileV23,
    rollbackPath: LOCAL_ASSET_PATHS.heroOffice,
    width: 1080,
    height: 1350,
    focalPoint: 'center 70%',
    alt: {
      vi: 'Cuộc họp đối tác doanh nghiệp trong văn phòng sáng hiện đại trên bố cục di động (ảnh minh họa)',
      en: 'Business partners collaborating in a bright modern office framed for mobile (illustrative photo)',
      zh: '适配移动端的现代办公室商务协作场景（示意图片）',
      ja: 'モバイル向けに最適化されたモダンオフィスでの協業シーン（イメージ）',
      ko: '모바일에 최적화된 현대적 오피스 비즈니스 협업 장면(예시 이미지)',
    },
  },
};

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
