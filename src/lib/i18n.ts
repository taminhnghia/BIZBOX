import type { Locale } from '../data/types';

export interface TranslationDict {
  tagline: string;
  demoBanner: string;
  searchPlaceholder: string;
  searchCta: string;
  nav: {
    home: string;
    mall: string;
    factory: string;
    shopping: string;
    services: string;
    space: string;
    rental: string;
    rfq: string;
    clearance: string;
    business: string;
    setup: string;
    partner: string;
    ai: string;
    admin: string;
    superId?: string;
    readiness?: string;
    commerce?: string;
    dataAcquisition?: string;
    networkGrowth?: string;
    officeSpace?: string;
    trustV2?: string;
    communityEvents?: string;
    revenueFund?: string;
  };
  mobileNav: {
    home: string;
    explore: string;
    ai: string;
    activity: string;
    account: string;
  };
  actions: {
    addToCart: string;
    viewDetails: string;
    requestQuote: string;
    compareOffers: string;
    bookNow: string;
    checkout: string;
    submitRfq: string;
    saveDraft: string;
    switchRole: string;
    cart: string;
    orders: string;
    close: string;
    apply: string;
    reset: string;
    approve: string;
    reject: string;
    cancel: string;
    exportCsv: string;
    registerBusiness: string;
    becomeSupplier: string;
  };
  home: {
    heroTitle: string;
    heroSub: string;
    categoriesTitle: string;
    mallTitle: string;
    factoryTitle: string;
    tradingTitle: string;
    frequentlyTitle: string;
    servicesTitle: string;
    spaceTitle: string;
    rentalTitle: string;
    setupTitle: string;
    groupRecurringTitle: string;
    clearanceTitle: string;
    pricingTitle: string;
    trustTitle: string;
    faqTitle: string;
  };
}

export const TRANSLATIONS: Record<Locale, TranslationDict> = {
  vi: {
    tagline: 'Một nền tảng. Mọi nhu cầu doanh nghiệp.',
    demoBanner: 'DEMO_MODE — Dữ liệu mô phỏng tại Việt Nam. Không phát sinh thanh toán hoặc giao dịch thương mại thực tế.',
    searchPlaceholder: 'Tìm sản phẩm, nhà cung cấp, văn phòng, dịch vụ hoặc dán danh sách mua sắm...',
    searchCta: 'Tìm kiếm',
    nav: {
      home: 'Trang chủ',
      mall: 'Gian hàng chính hãng',
      factory: 'Trực tiếp nhà máy',
      shopping: 'Mua sắm',
      services: 'Dịch vụ',
      space: 'Văn phòng',
      rental: 'Thuê thiết bị',
      rfq: 'Báo giá',
      clearance: 'Thanh lý',
      business: 'Trung tâm doanh nghiệp',
      setup: 'Thiết lập văn phòng',
      partner: 'Đối tác',
      ai: 'Trợ lý thông minh',
      admin: 'Quản trị',
      superId: 'Định danh thống nhất',
      readiness: 'Sẵn sàng vận hành',
      commerce: 'Giao thương doanh nghiệp',
      dataAcquisition: 'Thu thập dữ liệu',
      networkGrowth: 'Phát triển mạng lưới',
      officeSpace: 'Văn phòng và Mặt bằng',
      trustV2: 'Tín nhiệm doanh nghiệp',
      communityEvents: 'Cộng đồng và Sự kiện',
      revenueFund: 'Doanh thu và Quỹ',
    },
    mobileNav: {
      home: 'Trang chủ',
      explore: 'Khám phá',
      ai: 'AI',
      activity: 'Hoạt động',
      account: 'Tài khoản',
    },
    actions: {
      addToCart: 'Thêm vào giỏ',
      viewDetails: 'Xem chi tiết',
      requestQuote: 'Yêu cầu báo giá',
      compareOffers: 'So sánh nhà bán',
      bookNow: 'Đặt dịch vụ',
      checkout: 'Tạo đơn mẫu',
      submitRfq: 'Gửi RFQ',
      saveDraft: 'Lưu nháp',
      switchRole: 'Đổi vai trò',
      cart: 'Giỏ hàng',
      orders: 'Đơn hàng',
      close: 'Đóng',
      apply: 'Áp dụng',
      reset: 'Đặt lại',
      approve: 'Phê duyệt',
      reject: 'Từ chối',
      cancel: 'Hủy',
      exportCsv: 'Xuất CSV',
      registerBusiness: 'Đăng ký doanh nghiệp',
      becomeSupplier: 'Trở thành nhà cung cấp',
    },
    home: {
      heroTitle: 'Một nền tảng. Mọi nhu cầu doanh nghiệp.',
      heroSub: 'Kết nối mua sắm chính hãng, đặt trực tiếp từ nhà máy, dịch vụ văn phòng, mặt bằng, thuê thiết bị và quản trị thu mua trên một tài khoản thống nhất.',
      categoriesTitle: 'Danh mục doanh nghiệp trọng tâm',
      mallTitle: 'BIZBOX Mall — Thương hiệu & Nhà phân phối ủy quyền',
      factoryTitle: 'Trực tiếp nhà máy & OEM/ODM',
      tradingTitle: 'Sàn thương mại hợp nhất (Trading Marketplace)',
      frequentlyTitle: 'Sản phẩm doanh nghiệp mua lặp lại',
      servicesTitle: 'Dịch vụ vận hành văn phòng phổ biến',
      spaceTitle: 'Không gian văn phòng & mặt bằng',
      rentalTitle: 'Cho thuê thiết bị văn phòng & sự kiện',
      setupTitle: 'Gói thiết lập văn phòng trọn gói',
      groupRecurringTitle: 'Mua chung theo tòa nhà & Cung ứng định kỳ',
      clearanceTitle: 'Chợ thanh lý & Kinh tế tuần hoàn',
      pricingTitle: 'Bảng giá minh bạch (Cấu hình mô phỏng)',
      trustTitle: 'Tiêu chuẩn xác thực & Minh bạch giao dịch',
      faqTitle: 'Câu hỏi thường gặp',
    },
  },
  en: {
    tagline: 'One Platform. Every Business Need.',
    demoBanner: 'DEMO_MODE — Synthetic Vietnam demonstration data. No actual payments or commercial transactions are processed.',
    searchPlaceholder: 'Search products, suppliers, office space, services, or paste a procurement list...',
    searchCta: 'Search',
    nav: {
      home: 'Home',
      mall: 'Mall',
      factory: 'Factory Direct',
      shopping: 'Shopping',
      services: 'Services',
      space: 'Office Space',
      rental: 'Rental',
      rfq: 'RFQ',
      clearance: 'Clearance',
      business: 'Business Center',
      setup: 'Office Setup',
      partner: 'Partners',
      ai: 'AI Hub',
      admin: 'Admin',
      superId: 'Super ID',
      readiness: 'V12.2 Readiness',
      commerce: 'B2B Commerce',
      dataAcquisition: 'Data Acquisition',
      networkGrowth: 'Network Growth',
      officeSpace: 'Office and Space',
      trustV2: 'Business Trust 2.0',
      communityEvents: 'Community and Events',
      revenueFund: 'Revenue and Funds',
    },
    mobileNav: {
      home: 'Home',
      explore: 'Explore',
      ai: 'AI',
      activity: 'Activity',
      account: 'Account',
    },
    actions: {
      addToCart: 'Add to Cart',
      viewDetails: 'View Details',
      requestQuote: 'Request Quote',
      compareOffers: 'Compare Sellers',
      bookNow: 'Book Service',
      checkout: 'Create Demo Order',
      submitRfq: 'Submit RFQ',
      saveDraft: 'Save Draft',
      switchRole: 'Switch Role',
      cart: 'Cart',
      orders: 'Orders',
      close: 'Close',
      apply: 'Apply',
      reset: 'Reset',
      approve: 'Approve',
      reject: 'Reject',
      cancel: 'Cancel',
      exportCsv: 'Export CSV',
      registerBusiness: 'Register Business',
      becomeSupplier: 'Become a Supplier',
    },
    home: {
      heroTitle: 'One Platform. Every Business Need.',
      heroSub: 'Unify official brand procurement, factory-direct sourcing, workplace services, office space, equipment rental, and spend governance under one shared identity.',
      categoriesTitle: 'Core Business Categories',
      mallTitle: 'BIZBOX Mall — Verified Brands & Authorized Distributors',
      factoryTitle: 'Factory Direct & OEM/ODM',
      tradingTitle: 'Consolidated Trading Marketplace',
      frequentlyTitle: 'Frequently Purchased Supplies',
      servicesTitle: 'Popular Office Services',
      spaceTitle: 'Office Space & Commercial Listings',
      rentalTitle: 'Office & Event Equipment Rental',
      setupTitle: 'Turnkey Office Setup Packages',
      groupRecurringTitle: 'Group Buying & Recurring Supply',
      clearanceTitle: 'Circular & Clearance Marketplace',
      pricingTitle: 'Transparent Pricing Plans (Demo)',
      trustTitle: 'Verification & Governance Standards',
      faqTitle: 'Frequently Asked Questions',
    },
  },
  zh: {
    tagline: '一个平台，满足企业全部需求。',
    demoBanner: 'DEMO_MODE — 越南市场模拟演示数据，不产生真实付款或商业交易。',
    searchPlaceholder: '搜索产品、供应商、办公空间、服务或粘贴采购清单...',
    searchCta: '搜索',
    nav: {
      home: '首页',
      mall: '官方商城',
      factory: '工厂直供',
      shopping: '综合采购',
      services: '企业服务',
      space: '办公空间',
      rental: '设备租赁',
      rfq: '询价单',
      clearance: '闲置清仓',
      business: '企业中心',
      setup: '办公筹建',
      partner: '合作伙伴',
      ai: 'AI 智能',
      admin: '超级管理',
      superId: '统一身份',
      readiness: '版本就绪',
      commerce: '企业商贸',
      dataAcquisition: '数据采集',
      networkGrowth: '网络增长',
      officeSpace: '办公与场地',
      trustV2: '企业信用',
      communityEvents: '社区与活动',
      revenueFund: '营收与基金',
    },
    mobileNav: {
      home: '首页',
      explore: '发现',
      ai: 'AI',
      activity: '动态',
      account: '账户',
    },
    actions: {
      addToCart: '加入采购车',
      viewDetails: '查看详情',
      requestQuote: '申请报价',
      compareOffers: '对比供应商',
      bookNow: '预约服务',
      checkout: '创建演示订单',
      submitRfq: '提交询价',
      saveDraft: '保存草稿',
      switchRole: '切换角色',
      cart: '采购车',
      orders: '订单',
      close: '关闭',
      apply: '应用',
      reset: '重置',
      approve: '批准',
      reject: '拒绝',
      cancel: '取消',
      exportCsv: '导出 CSV',
      registerBusiness: '注册企业账户',
      becomeSupplier: '成为供应商',
    },
    home: {
      heroTitle: '一个平台，满足企业全部需求。',
      heroSub: '在一个统一账户内整合官方商城采购、工厂直供、办公服务、场地租赁、设备租赁及采购治理。',
      categoriesTitle: '核心企业类目',
      mallTitle: 'BIZBOX Mall — 官方品牌与授权分销商',
      factoryTitle: '工厂直供与 OEM/ODM',
      tradingTitle: '综合贸易集采市场',
      frequentlyTitle: '企业高频复购商品',
      servicesTitle: '热门办公运维服务',
      spaceTitle: '办公空间与商业物业',
      rentalTitle: '办公与活动设备租赁',
      setupTitle: '办公室一站式筹建方案',
      groupRecurringTitle: '楼宇团购与周期配送',
      clearanceTitle: '循环经济与资产清仓',
      pricingTitle: '透明订阅方案（演示）',
      trustTitle: '认证与交易透明标准',
      faqTitle: '常见问题',
    },
  },
  ja: {
    tagline: 'ひとつのプラットフォームで、すべてのビジネスニーズを。',
    demoBanner: 'DEMO_MODE — ベトナム市場向けのシミュレーションデータです。実際の決済・商取引は行われません。',
    searchPlaceholder: '商品、サプライヤー、オフィス、サービスを検索、または購買リストを貼り付け...',
    searchCta: '検索',
    nav: {
      home: 'ホーム',
      mall: '公式モール',
      factory: '工場直送',
      shopping: '購買',
      services: 'サービス',
      space: 'オフィス空間',
      rental: '機器レンタル',
      rfq: '見積依頼',
      clearance: 'クリアランス',
      business: 'ビジネス管理',
      setup: 'オフィス構築',
      partner: 'パートナー',
      ai: 'AI ハブ',
      admin: '管理画面',
      superId: 'スーパーID',
      readiness: '稼働準備状況',
      commerce: '法人取引',
      dataAcquisition: 'データ収集',
      networkGrowth: 'ネットワーク成長',
      officeSpace: 'オフィスと空間',
      trustV2: '企業信頼性',
      communityEvents: '地域とイベント',
      revenueFund: '収益と基金',
    },
    mobileNav: {
      home: 'ホーム',
      explore: '探索',
      ai: 'AI',
      activity: '履歴',
      account: 'アカウント',
    },
    actions: {
      addToCart: 'カートに追加',
      viewDetails: '詳細を見る',
      requestQuote: '見積を依頼',
      compareOffers: '販売者を比較',
      bookNow: '予約する',
      checkout: 'デモ注文を作成',
      submitRfq: 'RFQを送信',
      saveDraft: '下書き保存',
      switchRole: '役割切替',
      cart: 'カート',
      orders: '注文',
      close: '閉じる',
      apply: '適用',
      reset: 'リセット',
      approve: '承認',
      reject: '却下',
      cancel: 'キャンセル',
      exportCsv: 'CSV出力',
      registerBusiness: '法人登録',
      becomeSupplier: 'サプライヤー登録',
    },
    home: {
      heroTitle: 'ひとつのプラットフォームで、すべてのビジネスニーズを。',
      heroSub: '公式ブランド購買、工場直送、オフィスサービス、物件、機器レンタル、購買承認を統合アカウントで一元管理。',
      categoriesTitle: '主要ビジネスカテゴリー',
      mallTitle: 'BIZBOX Mall — 認証ブランド・正規代理店',
      factoryTitle: '工場直送・OEM/ODM',
      tradingTitle: '総合トレーディング市場',
      frequentlyTitle: '定期購入の多い商品',
      servicesTitle: '人気のオフィスサービス',
      spaceTitle: 'オフィス・商業物件',
      rentalTitle: 'オフィス・イベント機器レンタル',
      setupTitle: 'オフィス立ち上げパッケージ',
      groupRecurringTitle: '共同購入・定期配送',
      clearanceTitle: 'サーキュラー・クリアランス市場',
      pricingTitle: '料金プラン（デモ設定）',
      trustTitle: '認証と取引の透明性基準',
      faqTitle: 'よくある質問',
    },
  },
};

export const LOCALE_OPTIONS: { code: Locale; label: string }[] = [
  { code: 'vi', label: 'Tiếng Việt' },
  { code: 'en', label: 'English' },
  { code: 'zh', label: '简体中文' },
  { code: 'ja', label: '日本語' },
];
