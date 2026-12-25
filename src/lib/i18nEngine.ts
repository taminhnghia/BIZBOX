/**
 * BIZBOX 360 V13.0 — Centralized Internationalization Engine
 *
 * Five first-class native languages:
 * - vi (vi-VN) — Vietnamese (default)
 * - en (en-US) — English
 * - zh (zh-CN) — Simplified Chinese
 * - ja (ja-JP) — Japanese
 * - ko (ko-KR) — Korean
 *
 * Organized into 23 required typed namespaces with strict 100% key parity across
 * all five languages, safe API error code mapping, and locale-prefix URL helpers.
 */
import type { Locale } from '../data/types';

export const SUPPORTED_LOCALES: readonly Locale[] = ['vi', 'en', 'zh', 'ja', 'ko'] as const;
export const DEFAULT_LOCALE: Locale = 'vi';

export interface LocaleMetadata {
  code: Locale;
  bcp47: string;
  ogLocale: string;
  flag: string;
  nativeLabel: string;
  fullLabel: string;
  defaultCountry: string;
  defaultTimeZone: string;
  dir: 'ltr';
}

export const LOCALE_METADATA: Record<Locale, LocaleMetadata> = {
  vi: {
    code: 'vi',
    bcp47: 'vi-VN',
    ogLocale: 'vi_VN',
    flag: '🇻🇳',
    nativeLabel: 'Tiếng Việt',
    fullLabel: '🇻🇳 Tiếng Việt',
    defaultCountry: 'VN',
    defaultTimeZone: 'Asia/Ho_Chi_Minh',
    dir: 'ltr',
  },
  en: {
    code: 'en',
    bcp47: 'en-US',
    ogLocale: 'en_US',
    flag: '🇬🇧',
    nativeLabel: 'English',
    fullLabel: '🇬🇧 English',
    defaultCountry: 'US',
    defaultTimeZone: 'UTC',
    dir: 'ltr',
  },
  zh: {
    code: 'zh',
    bcp47: 'zh-CN',
    ogLocale: 'zh_CN',
    flag: '🇨🇳',
    nativeLabel: '简体中文',
    fullLabel: '🇨🇳 简体中文',
    defaultCountry: 'CN',
    defaultTimeZone: 'Asia/Shanghai',
    dir: 'ltr',
  },
  ja: {
    code: 'ja',
    bcp47: 'ja-JP',
    ogLocale: 'ja_JP',
    flag: '🇯🇵',
    nativeLabel: '日本語',
    fullLabel: '🇯🇵 日本語',
    defaultCountry: 'JP',
    defaultTimeZone: 'Asia/Tokyo',
    dir: 'ltr',
  },
  ko: {
    code: 'ko',
    bcp47: 'ko-KR',
    ogLocale: 'ko_KR',
    flag: '🇰🇷',
    nativeLabel: '한국어',
    fullLabel: '🇰🇷 한국어',
    defaultCountry: 'KR',
    defaultTimeZone: 'Asia/Seoul',
    dir: 'ltr',
  },
};

export interface I18nNamespaces {
  common: {
    appName: string;
    loading: string;
    empty: string;
    save: string;
    cancel: string;
    confirm: string;
    close: string;
    demoMode: string;
    demoBadge: string;
    viewAll: string;
    backHome: string;
    language: string;
    currency: string;
    country: string;
    timeZone: string;
  };
  navigation: {
    home: string;
    dashboard: string;
    marketplace: string;
    directory: string;
    matching: string;
    vnKorea: string;
    globalDirectory: string;
    commandCenter: string;
    activityTimeline: string;
    workspace: string;
    settings: string;
    officeSpace: string;
    revenueFund: string;
    trust: string;
    communityEvents: string;
    analytics: string;
    mobileMenu: string;
    breadcrumbs: string;
  };
  authentication: {
    signIn: string;
    signOut: string;
    account: string;
    switchRole: string;
    switchOrganization: string;
    sessionRequired: string;
    superId: string;
    exportAccountData: string;
    requestDeletion: string;
  };
  marketplace: {
    title: string;
    officialMall: string;
    factoryDirect: string;
    tradingMarketplace: string;
    clearance: string;
    groupBuy: string;
    recurringSupply: string;
    cart: string;
    checkoutDemo: string;
    addToCart: string;
    compareOffers: string;
  };
  procurement: {
    rfq: string;
    submitRfq: string;
    orders: string;
    purchaseOrder: string;
    quotation: string;
    landedCost: string;
    approvalPending: string;
    moqLabel: string;
    leadTime: string;
    sampleOrder: string;
  };
  suppliers: {
    supplier: string;
    distributor: string;
    tradingCompany: string;
    authorizedDealer: string;
    becomeSupplier: string;
    verifiedEvidence: string;
    pendingVerification: string;
    responseTime: string;
  };
  manufacturers: {
    manufacturer: string;
    factoryAtlas: string;
    oemOdm: string;
    monthlyCapacity: string;
    certifications: string;
    factoryVisit: string;
  };
  directory: {
    businessDirectory: string;
    globalTitle: string;
    companyProfile: string;
    overview: string;
    representatives: string;
    opportunities: string;
    documents: string;
    officeLocations: string;
    contacts: string;
    consentProtected: string;
  };
  networking: {
    businessNetwork: string;
    businessMatching: string;
    clubs: string;
    digitalCards: string;
    referrals: string;
    meetings: string;
    nonMlmRule: string;
  };
  trade: {
    tradeCenter: string;
    vnKoreaTitle: string;
    vnKoreaSubtitle: string;
    vnSeekingKr: string;
    krSeekingVn: string;
    exportInquiry: string;
    bilingualInquiry: string;
    oemOpportunity: string;
    sendInquiryConfirm: string;
  };
  office: {
    officeSpace: string;
    servicedOffice: string;
    coworking: string;
    meetingRoom: string;
    warehouse: string;
    industrialSpace: string;
    bookingRequest: string;
    overlapProtected: string;
  };
  rental: {
    equipmentRental: string;
    dailyRate: string;
    monthlyRate: string;
    deposit: string;
    maintenanceIncluded: string;
    returnInspection: string;
  };
  trust: {
    trustScore: string;
    businessTrust: string;
    representativeTrust: string;
    insufficientEvidence: string;
    evidenceCoverage: string;
    separateFromCommunity: string;
    submitAppeal: string;
  };
  community: {
    communityTitle: string;
    socialImpact: string;
    volunteer: string;
    contributions: string;
    csrVoluntaryNote: string;
    noMedicalDataRule: string;
  };
  events: {
    eventsTitle: string;
    calendar: string;
    register: string;
    checkIn: string;
    tradeFair: string;
    waitlist: string;
  };
  finance: {
    revenueFund: string;
    grossRevenue: string;
    netRevenue: string;
    allocationCheck: string;
    simulationOnly: string;
    currencyNote: string;
    exchangeRateUnavailable: string;
  };
  analytics: {
    businessIntelligence: string;
    insights: string;
    coverageReport: string;
    dataQuality: string;
    targetVsActual: string;
  };
  administration: {
    adminConsole: string;
    dataStudio: string;
    governance: string;
    readiness: string;
    auditTrail: string;
    makerChecker: string;
  };
  notifications: {
    title: string;
    markAllRead: string;
    empty: string;
    newInquiry: string;
    approvalNeeded: string;
    savedPreference: string;
  };
  errors: {
    generic: string;
    notFound: string;
    unauthorized: string;
    forbidden: string;
    rateLimited: string;
    dbUnavailable: string;
    conflict: string;
    invalidInput: string;
    paymentDisabled: string;
  };
  validation: {
    requiredField: string;
    invalidEmail: string;
    invalidPhone: string;
    invalidPostalCode: string;
    confirmRequired: string;
    allocationMustSum100: string;
    consentRequired: string;
  };
  legal: {
    termsAndPrivacy: string;
    demoDisclaimer: string;
    noEscrowNotice: string;
    noRealPayments: string;
    noindexNotice: string;
  };
  seo: {
    siteTitle: string;
    siteDescription: string;
    vnKoreaTitle: string;
    vnKoreaDescription: string;
    globalDirectoryTitle: string;
    globalDirectoryDescription: string;
  };
}

export type I18nNamespaceKey = keyof I18nNamespaces;

export const I18N_MESSAGES: Record<Locale, I18nNamespaces> = {
  vi: {
    common: {
      appName: 'BIZBOX 360',
      loading: 'Đang tải dữ liệu',
      empty: 'Chưa có dữ liệu phù hợp',
      save: 'Lưu thay đổi',
      cancel: 'Hủy',
      confirm: 'Xác nhận',
      close: 'Đóng',
      demoMode: 'Chế độ trải nghiệm',
      demoBadge: 'Dữ liệu mẫu',
      viewAll: 'Xem tất cả',
      backHome: 'Về trang chủ',
      language: 'Ngôn ngữ',
      currency: 'Tiền tệ hiển thị',
      country: 'Quốc gia',
      timeZone: 'Múi giờ',
    },
    navigation: {
      home: 'Trang chủ',
      dashboard: 'Bảng tổng quan',
      marketplace: 'Sàn giao thương',
      directory: 'Danh bạ doanh nghiệp',
      matching: 'Kết nối giao thương',
      vnKorea: 'Kết nối Việt Nam – Hàn Quốc',
      globalDirectory: 'Danh bạ quốc tế',
      commandCenter: 'Trung tâm điều hành',
      activityTimeline: 'Dòng thời gian hoạt động',
      workspace: 'Không gian làm việc',
      settings: 'Cài đặt',
      officeSpace: 'Văn phòng và mặt bằng',
      revenueFund: 'Doanh thu và quản lý quỹ',
      trust: 'Tín nhiệm doanh nghiệp',
      communityEvents: 'Cộng đồng và sự kiện',
      analytics: 'Phân tích kinh doanh',
      mobileMenu: 'Mở menu điều hướng',
      breadcrumbs: 'Đường dẫn trang',
    },
    authentication: {
      signIn: 'Đăng nhập',
      signOut: 'Đăng xuất',
      account: 'Tài khoản',
      switchRole: 'Chuyển vai trò',
      switchOrganization: 'Chuyển tổ chức',
      sessionRequired: 'Vui lòng đăng nhập để thực hiện thao tác này.',
      superId: 'Định danh thống nhất',
      exportAccountData: 'Xuất dữ liệu tài khoản',
      requestDeletion: 'Yêu cầu xóa tài khoản',
    },
    marketplace: {
      title: 'Sàn giao thương doanh nghiệp',
      officialMall: 'Gian hàng chính hãng',
      factoryDirect: 'Trực tiếp nhà máy',
      tradingMarketplace: 'Sàn thương mại tổng hợp',
      clearance: 'Thanh lý tuần hoàn',
      groupBuy: 'Mua chung tòa nhà',
      recurringSupply: 'Cung ứng định kỳ',
      cart: 'Giỏ hàng',
      checkoutDemo: 'Tạo đơn hàng mẫu',
      addToCart: 'Thêm vào giỏ',
      compareOffers: 'So sánh nhà bán',
    },
    procurement: {
      rfq: 'Yêu cầu báo giá',
      submitRfq: 'Gửi yêu cầu báo giá',
      orders: 'Đơn hàng',
      purchaseOrder: 'Đơn đặt hàng',
      quotation: 'Báo giá nhà cung cấp',
      landedCost: 'Tổng chi phí thực tế',
      approvalPending: 'Chờ phê duyệt',
      moqLabel: 'Số lượng đặt tối thiểu',
      leadTime: 'Thời gian giao hàng',
      sampleOrder: 'Đặt mẫu thử',
    },
    suppliers: {
      supplier: 'Nhà cung cấp',
      distributor: 'Nhà phân phối',
      tradingCompany: 'Doanh nghiệp thương mại',
      authorizedDealer: 'Đại lý ủy quyền',
      becomeSupplier: 'Đăng ký làm nhà cung cấp',
      verifiedEvidence: 'Đã có bằng chứng xác minh',
      pendingVerification: 'Đang chờ xác minh',
      responseTime: 'Thời gian phản hồi',
    },
    manufacturers: {
      manufacturer: 'Nhà sản xuất',
      factoryAtlas: 'Bản đồ nhà máy',
      oemOdm: 'Gia công theo yêu cầu',
      monthlyCapacity: 'Công suất hàng tháng',
      certifications: 'Chứng nhận chất lượng',
      factoryVisit: 'Đăng ký tham quan nhà máy',
    },
    directory: {
      businessDirectory: 'Danh bạ doanh nghiệp',
      globalTitle: 'Danh bạ doanh nghiệp quốc tế',
      companyProfile: 'Hồ sơ doanh nghiệp',
      overview: 'Tổng quan doanh nghiệp',
      representatives: 'Người đại diện',
      opportunities: 'Cơ hội hợp tác',
      documents: 'Hồ sơ năng lực',
      officeLocations: 'Địa điểm văn phòng',
      contacts: 'Thông tin liên hệ',
      consentProtected: 'Thông tin liên hệ chỉ hiển thị khi có sự đồng thuận.',
    },
    networking: {
      businessNetwork: 'Mạng lưới doanh nghiệp',
      businessMatching: 'Kết nối giao thương',
      clubs: 'Câu lạc bộ doanh nhân',
      digitalCards: 'Danh thiếp số',
      referrals: 'Giới thiệu đối tác',
      meetings: 'Lịch gặp gỡ',
      nonMlmRule: 'Nghiêm cấm trả thưởng theo mô hình đa cấp.',
    },
    trade: {
      tradeCenter: 'Trung tâm giao thương',
      vnKoreaTitle: 'Kết nối giao thương Việt Nam – Hàn Quốc',
      vnKoreaSubtitle: 'Tìm kiếm nhà cung cấp Hàn Quốc, nhà phân phối Việt Nam, cơ hội gia công, khu công nghiệp và gửi thư hỏi hàng song ngữ.',
      vnSeekingKr: 'Doanh nghiệp Việt tìm nguồn hàng Hàn Quốc',
      krSeekingVn: 'Doanh nghiệp Hàn tìm nhà phân phối Việt Nam',
      exportInquiry: 'Yêu cầu xuất nhập khẩu',
      bilingualInquiry: 'Thư hỏi hàng song ngữ',
      oemOpportunity: 'Hợp tác sản xuất OEM/ODM',
      sendInquiryConfirm: 'Tôi đã kiểm tra nội dung và đồng ý gửi yêu cầu mẫu này.',
    },
    office: {
      officeSpace: 'Văn phòng và mặt bằng',
      servicedOffice: 'Văn phòng dịch vụ',
      coworking: 'Không gian làm việc chung',
      meetingRoom: 'Phòng họp',
      warehouse: 'Kho vận',
      industrialSpace: 'Nhà xưởng và khu công nghiệp',
      bookingRequest: 'Gửi yêu cầu khảo sát',
      overlapProtected: 'Hệ thống tự động kiểm tra chống trùng lịch.',
    },
    rental: {
      equipmentRental: 'Thuê thiết bị',
      dailyRate: 'Giá theo ngày',
      monthlyRate: 'Giá theo tháng',
      deposit: 'Tiền đặt cọc',
      maintenanceIncluded: 'Đã bao gồm bảo trì',
      returnInspection: 'Biên bản bàn giao trả thiết bị',
    },
    trust: {
      trustScore: 'Điểm tín nhiệm',
      businessTrust: 'Tín nhiệm doanh nghiệp',
      representativeTrust: 'Uy tín người đại diện',
      insufficientEvidence: 'Chưa đủ bằng chứng',
      evidenceCoverage: 'Độ phủ bằng chứng',
      separateFromCommunity: 'Điểm thương mại tách biệt hoàn toàn với đóng góp cộng đồng.',
      submitAppeal: 'Gửi yêu cầu rà soát',
    },
    community: {
      communityTitle: 'Cộng đồng và xã hội',
      socialImpact: 'Tác động xã hội',
      volunteer: 'Tình nguyện viên',
      contributions: 'Đóng góp cộng đồng',
      csrVoluntaryNote: 'Báo cáo trách nhiệm xã hội tự nguyện nội bộ.',
      noMedicalDataRule: 'Không thu thập hồ sơ y tế và không trả thưởng tiền mặt.',
    },
    events: {
      eventsTitle: 'Sự kiện giao thương và cộng đồng',
      calendar: 'Lịch sự kiện',
      register: 'Đăng ký tham dự',
      checkIn: 'Điểm danh tham dự',
      tradeFair: 'Hội chợ giao thương',
      waitlist: 'Danh sách chờ',
    },
    finance: {
      revenueFund: 'Doanh thu và quản lý quỹ',
      grossRevenue: 'Doanh thu gộp',
      netRevenue: 'Doanh thu thuần',
      allocationCheck: 'Kiểm tra tỷ lệ phân bổ 100%',
      simulationOnly: 'Số liệu mô phỏng, chưa phải chính sách đã phê duyệt.',
      currencyNote: 'Đổi ngôn ngữ không làm thay đổi tiền tệ giao dịch gốc (VND).',
      exchangeRateUnavailable: 'Chưa kết nối nguồn tỷ giá trực tiếp nên không tự tạo tỷ giá quy đổi.',
    },
    analytics: {
      businessIntelligence: 'Phân tích kinh doanh',
      insights: 'Báo cáo tổng hợp',
      coverageReport: 'Báo cáo độ phủ dữ liệu',
      dataQuality: 'Chất lượng dữ liệu',
      targetVsActual: 'Mục tiêu so với thực tế',
    },
    administration: {
      adminConsole: 'Quản trị hệ thống',
      dataStudio: 'Phòng dữ liệu quản trị',
      governance: 'Quản trị và bảo mật',
      readiness: 'Sẵn sàng vận hành',
      auditTrail: 'Nhật ký kiểm toán',
      makerChecker: 'Phê duyệt hai bước',
    },
    notifications: {
      title: 'Thông báo',
      markAllRead: 'Đánh dấu đã đọc',
      empty: 'Không có thông báo mới.',
      newInquiry: 'Bạn có yêu cầu giao thương mới.',
      approvalNeeded: 'Có hạng mục đang chờ phê duyệt.',
      savedPreference: 'Đã lưu tùy chọn ngôn ngữ và hiển thị.',
    },
    errors: {
      generic: 'Không thể hoàn thành yêu cầu. Vui lòng thử lại sau.',
      notFound: 'Không tìm thấy nội dung bạn yêu cầu.',
      unauthorized: 'Phiên làm việc chưa được xác thực.',
      forbidden: 'Bạn không có quyền thực hiện thao tác này.',
      rateLimited: 'Thao tác quá nhanh. Vui lòng đợi trong giây lát rồi thử lại.',
      dbUnavailable: 'Cơ sở dữ liệu hiện chưa sẵn sàng trong môi trường này.',
      conflict: 'Yêu cầu bị trùng lặp hoặc mâu thuẫn dữ liệu.',
      invalidInput: 'Thông tin đầu vào chưa hợp lệ. Vui lòng kiểm tra lại.',
      paymentDisabled: 'Thanh toán thực tế đang tạm khóa trong chế độ trải nghiệm.',
    },
    validation: {
      requiredField: 'Vui lòng nhập đầy đủ trường bắt buộc.',
      invalidEmail: 'Địa chỉ thư điện tử chưa đúng định dạng.',
      invalidPhone: 'Số điện thoại quốc tế chưa hợp lệ.',
      invalidPostalCode: 'Mã bưu chính chưa đúng định dạng quốc gia đã chọn.',
      confirmRequired: 'Vui lòng xác nhận trước khi gửi yêu cầu.',
      allocationMustSum100: 'Tổng tỷ lệ phân bổ bắt buộc phải đúng bằng 100%.',
      consentRequired: 'Cần có sự đồng thuận trước khi chia sẻ thông tin liên hệ.',
    },
    legal: {
      termsAndPrivacy: 'Điều khoản và quyền riêng tư',
      demoDisclaimer: 'Toàn bộ dữ liệu trình diễn là dữ liệu mẫu, không đại diện giao dịch thực tế.',
      noEscrowNotice: 'Nền tảng không giữ tiền ký quỹ trái phép trong chế độ trải nghiệm.',
      noRealPayments: 'Chưa kích hoạt thanh toán hoặc chi trả tiền thật.',
      noindexNotice: 'Trang quản trị và dữ liệu mẫu được chặn lập chỉ mục tìm kiếm.',
    },
    seo: {
      siteTitle: 'BIZBOX 360 — Hệ sinh thái giao thương doanh nghiệp quốc tế',
      siteDescription: 'Kết nối sàn giao thương, danh bạ doanh nghiệp quốc tế, Việt Nam – Hàn Quốc, mua sắm, văn phòng và tín nhiệm doanh nghiệp.',
      vnKoreaTitle: 'Kết nối Việt Nam – Hàn Quốc | BIZBOX 360',
      vnKoreaDescription: 'Khám phá nhà cung cấp Hàn Quốc, nhà phân phối Việt Nam, cơ hội gia công và gửi thư hỏi hàng song ngữ.',
      globalDirectoryTitle: 'Danh bạ doanh nghiệp quốc tế | BIZBOX 360',
      globalDirectoryDescription: 'Tìm kiếm doanh nghiệp theo quốc gia, khu công nghiệp, ngành nghề, năng lực xuất nhập khẩu và chứng nhận.',
    },
  },
  en: {
    common: {
      appName: 'BIZBOX 360',
      loading: 'Loading content',
      empty: 'No matching records found',
      save: 'Save changes',
      cancel: 'Cancel',
      confirm: 'Confirm',
      close: 'Close',
      demoMode: 'Demo Mode',
      demoBadge: 'Sample Data',
      viewAll: 'View all',
      backHome: 'Back to home',
      language: 'Language',
      currency: 'Display currency',
      country: 'Country',
      timeZone: 'Time zone',
    },
    navigation: {
      home: 'Home',
      dashboard: 'Dashboard',
      marketplace: 'Marketplace',
      directory: 'Business Directory',
      matching: 'Business Matching',
      vnKorea: 'Vietnam–Korea Connect',
      globalDirectory: 'Global Directory',
      commandCenter: 'Command Center',
      activityTimeline: 'Activity Timeline',
      workspace: 'Workspace',
      settings: 'Settings',
      officeSpace: 'Office Space',
      revenueFund: 'Revenue & Funds',
      trust: 'Business Trust',
      communityEvents: 'Community & Events',
      analytics: 'Business Intelligence',
      mobileMenu: 'Open navigation menu',
      breadcrumbs: 'Page breadcrumbs',
    },
    authentication: {
      signIn: 'Sign in',
      signOut: 'Sign out',
      account: 'Account',
      switchRole: 'Switch role',
      switchOrganization: 'Switch organization',
      sessionRequired: 'Please sign in to perform this action.',
      superId: 'Unified Business ID',
      exportAccountData: 'Export account data',
      requestDeletion: 'Request account deletion',
    },
    marketplace: {
      title: 'Business Marketplace',
      officialMall: 'Official Brand Mall',
      factoryDirect: 'Factory Direct',
      tradingMarketplace: 'Trading Marketplace',
      clearance: 'Circular Clearance',
      groupBuy: 'Building Group Buy',
      recurringSupply: 'Recurring Supply',
      cart: 'Cart',
      checkoutDemo: 'Create demo order',
      addToCart: 'Add to cart',
      compareOffers: 'Compare offers',
    },
    procurement: {
      rfq: 'Request for Quotation',
      submitRfq: 'Submit RFQ',
      orders: 'Orders',
      purchaseOrder: 'Purchase order',
      quotation: 'Supplier quotation',
      landedCost: 'Total landed cost',
      approvalPending: 'Pending approval',
      moqLabel: 'Minimum order quantity',
      leadTime: 'Lead time',
      sampleOrder: 'Sample order',
    },
    suppliers: {
      supplier: 'Supplier',
      distributor: 'Distributor',
      tradingCompany: 'Trading company',
      authorizedDealer: 'Authorized dealer',
      becomeSupplier: 'Become a supplier',
      verifiedEvidence: 'Evidence verified',
      pendingVerification: 'Pending verification',
      responseTime: 'Response time',
    },
    manufacturers: {
      manufacturer: 'Manufacturer',
      factoryAtlas: 'Factory Atlas',
      oemOdm: 'OEM / ODM manufacturing',
      monthlyCapacity: 'Monthly capacity',
      certifications: 'Certifications',
      factoryVisit: 'Request factory visit',
    },
    directory: {
      businessDirectory: 'Business Directory',
      globalTitle: 'Global Business Directory',
      companyProfile: 'Company profile',
      overview: 'Company overview',
      representatives: 'Representatives',
      opportunities: 'Business opportunities',
      documents: 'Business documents',
      officeLocations: 'Office locations',
      contacts: 'Business contacts',
      consentProtected: 'Contact details are shared only with explicit consent.',
    },
    networking: {
      businessNetwork: 'Business Network',
      businessMatching: 'Business Matching',
      clubs: 'Business clubs',
      digitalCards: 'Digital business cards',
      referrals: 'Partner referrals',
      meetings: 'Meetings',
      nonMlmRule: 'Multi-level marketing rewards are strictly prohibited.',
    },
    trade: {
      tradeCenter: 'Trade Center',
      vnKoreaTitle: 'Vietnam–Korea Business Connect',
      vnKoreaSubtitle: 'Connect Vietnamese buyers with Korean suppliers, distributors, OEM/ODM partners, industrial zones, and bilingual trade inquiries.',
      vnSeekingKr: 'Vietnamese companies seeking Korean suppliers',
      krSeekingVn: 'Korean companies seeking Vietnamese distributors',
      exportInquiry: 'Import & export inquiry',
      bilingualInquiry: 'Bilingual trade inquiry',
      oemOpportunity: 'OEM / ODM cooperation',
      sendInquiryConfirm: 'I have reviewed the message and confirm sending this sample inquiry.',
    },
    office: {
      officeSpace: 'Office Space',
      servicedOffice: 'Serviced office',
      coworking: 'Coworking space',
      meetingRoom: 'Meeting room',
      warehouse: 'Warehouse',
      industrialSpace: 'Industrial & factory space',
      bookingRequest: 'Request viewing',
      overlapProtected: 'Automatic schedule overlap prevention is enabled.',
    },
    rental: {
      equipmentRental: 'Equipment rental',
      dailyRate: 'Daily rate',
      monthlyRate: 'Monthly rate',
      deposit: 'Security deposit',
      maintenanceIncluded: 'Maintenance included',
      returnInspection: 'Return inspection',
    },
    trust: {
      trustScore: 'Trust Score',
      businessTrust: 'Business Trust',
      representativeTrust: 'Representative Trust',
      insufficientEvidence: 'Insufficient evidence',
      evidenceCoverage: 'Evidence coverage',
      separateFromCommunity: 'Commercial reliability is kept strictly separate from community participation.',
      submitAppeal: 'Submit review appeal',
    },
    community: {
      communityTitle: 'Community',
      socialImpact: 'Social impact',
      volunteer: 'Volunteers',
      contributions: 'Contributions',
      csrVoluntaryNote: 'Voluntary internal social impact reporting.',
      noMedicalDataRule: 'No medical records or cash incentives are permitted.',
    },
    events: {
      eventsTitle: 'Events & Trade Fairs',
      calendar: 'Event calendar',
      register: 'Register',
      checkIn: 'Check in',
      tradeFair: 'Trade fair',
      waitlist: 'Waitlist',
    },
    finance: {
      revenueFund: 'Revenue & Funds',
      grossRevenue: 'Gross revenue',
      netRevenue: 'Net revenue',
      allocationCheck: '100% allocation validation',
      simulationOnly: 'Simulated figures only — not approved financial policy.',
      currencyNote: 'Switching language never alters the underlying transaction currency (VND).',
      exchangeRateUnavailable: 'Live exchange-rate feeds are not connected; converted estimates are disabled.',
    },
    analytics: {
      businessIntelligence: 'Business Intelligence',
      insights: 'Insights',
      coverageReport: 'Coverage report',
      dataQuality: 'Data quality',
      targetVsActual: 'Target vs actual',
    },
    administration: {
      adminConsole: 'Administration',
      dataStudio: 'Admin Data Studio',
      governance: 'Governance & security',
      readiness: 'Production readiness',
      auditTrail: 'Audit trail',
      makerChecker: 'Dual-control approval',
    },
    notifications: {
      title: 'Notifications',
      markAllRead: 'Mark all read',
      empty: 'No new notifications.',
      newInquiry: 'You have a new trade inquiry.',
      approvalNeeded: 'An item is awaiting approval.',
      savedPreference: 'Language and display preferences saved.',
    },
    errors: {
      generic: 'Unable to complete the request. Please try again shortly.',
      notFound: 'The requested page or resource could not be found.',
      unauthorized: 'Your session is not authenticated.',
      forbidden: 'You do not have permission to perform this action.',
      rateLimited: 'Too many requests. Please wait a moment and try again.',
      dbUnavailable: 'The database is currently unavailable in this environment.',
      conflict: 'The request conflicts with an existing record.',
      invalidInput: 'Some input fields are invalid. Please review and retry.',
      paymentDisabled: 'Live payments are disabled in Demo Mode.',
    },
    validation: {
      requiredField: 'Please complete all required fields.',
      invalidEmail: 'Please enter a valid email address.',
      invalidPhone: 'Please enter a valid international phone number.',
      invalidPostalCode: 'Postal code format does not match the selected country.',
      confirmRequired: 'Please confirm before submitting.',
      allocationMustSum100: 'Allocation percentages must equal exactly 100%.',
      consentRequired: 'Explicit consent is required before sharing contact details.',
    },
    legal: {
      termsAndPrivacy: 'Terms & privacy',
      demoDisclaimer: 'All demonstration records are synthetic and do not represent live transactions.',
      noEscrowNotice: 'No escrow or custody accounts operate in Demo Mode.',
      noRealPayments: 'Live payments and payouts are disabled.',
      noindexNotice: 'Private workspaces and demo records are excluded from search indexing.',
    },
    seo: {
      siteTitle: 'BIZBOX 360 — International Business Ecosystem',
      siteDescription: 'Unified B2B marketplace, global business directory, Vietnam–Korea Connect, procurement, office spaces, and evidence-based trust.',
      vnKoreaTitle: 'Vietnam–Korea Business Connect | BIZBOX 360',
      vnKoreaDescription: 'Discover Korean suppliers, Vietnamese distributors, OEM/ODM partnerships, and bilingual trade inquiries.',
      globalDirectoryTitle: 'Global Business Directory | BIZBOX 360',
      globalDirectoryDescription: 'Search businesses by country, industrial zone, sector, import/export capability, and certifications.',
    },
  },
  zh: {
    common: {
      appName: 'BIZBOX 360',
      loading: '正在加载内容',
      empty: '暂无匹配记录',
      save: '保存更改',
      cancel: '取消',
      confirm: '确认',
      close: '关闭',
      demoMode: '演示模式',
      demoBadge: '示例数据',
      viewAll: '查看全部',
      backHome: '返回首页',
      language: '语言',
      currency: '显示币种',
      country: '国家/地区',
      timeZone: '时区',
    },
    navigation: {
      home: '首页',
      dashboard: '总览看板',
      marketplace: '商贸市场',
      directory: '企业名录',
      matching: '商业配对',
      vnKorea: '越韩商业对接',
      globalDirectory: '国际企业名录',
      commandCenter: '指挥中心',
      activityTimeline: '活动时间线',
      workspace: '工作台',
      settings: '设置',
      officeSpace: '办公与场地',
      revenueFund: '营收与基金',
      trust: '企业信用',
      communityEvents: '社区与活动',
      analytics: '商业分析',
      mobileMenu: '打开导航菜单',
      breadcrumbs: '页面路径',
    },
    authentication: {
      signIn: '登录',
      signOut: '退出登录',
      account: '账户',
      switchRole: '切换角色',
      switchOrganization: '切换组织',
      sessionRequired: '请先登录后再执行此操作。',
      superId: '统一商业身份',
      exportAccountData: '导出账户数据',
      requestDeletion: '申请注销账户',
    },
    marketplace: {
      title: '企业商贸市场',
      officialMall: '官方品牌商城',
      factoryDirect: '工厂直供',
      tradingMarketplace: '综合贸易市场',
      clearance: '循环清仓',
      groupBuy: '楼宇团购',
      recurringSupply: '周期配送',
      cart: '采购车',
      checkoutDemo: '创建演示订单',
      addToCart: '加入采购车',
      compareOffers: '对比报价',
    },
    procurement: {
      rfq: '询价请求',
      submitRfq: '提交询价',
      orders: '订单',
      purchaseOrder: '采购订单',
      quotation: '供应商报价',
      landedCost: '综合落地成本',
      approvalPending: '待审批',
      moqLabel: '最小起订量',
      leadTime: '交货周期',
      sampleOrder: '申请样品',
    },
    suppliers: {
      supplier: '供应商',
      distributor: '分销商',
      tradingCompany: '贸易公司',
      authorizedDealer: '授权经销商',
      becomeSupplier: '入驻成为供应商',
      verifiedEvidence: '凭证已核验',
      pendingVerification: '待核验',
      responseTime: '响应时间',
    },
    manufacturers: {
      manufacturer: '制造商',
      factoryAtlas: '工厂地图',
      oemOdm: '代工与定制生产',
      monthlyCapacity: '月度产能',
      certifications: '资质认证',
      factoryVisit: '预约验厂',
    },
    directory: {
      businessDirectory: '企业名录',
      globalTitle: '国际企业名录',
      companyProfile: '企业档案',
      overview: '企业概况',
      representatives: '企业代表',
      opportunities: '合作机会',
      documents: '企业资料',
      officeLocations: '办公地点',
      contacts: '联系方式',
      consentProtected: '联系方式仅在获得明确授权后显示。',
    },
    networking: {
      businessNetwork: '商业网络',
      businessMatching: '商业配对',
      clubs: '商业俱乐部',
      digitalCards: '电子名片',
      referrals: '业务推荐',
      meetings: '商务会面',
      nonMlmRule: '严禁多层次传销式返利。',
    },
    trade: {
      tradeCenter: '贸易中心',
      vnKoreaTitle: '越韩商业对接平台',
      vnKoreaSubtitle: '连接越南采购商与韩国供应商、分销商、代工伙伴、工业园区及双语商贸询盘。',
      vnSeekingKr: '越南企业寻找韩国供应商',
      krSeekingVn: '韩国企业寻找越南分销商',
      exportInquiry: '进出口询盘',
      bilingualInquiry: '双语商务询盘',
      oemOpportunity: 'OEM/ODM 合作机会',
      sendInquiryConfirm: '我已核对内容并确认发送此示例询盘。',
    },
    office: {
      officeSpace: '办公与场地',
      servicedOffice: '服务式办公室',
      coworking: '联合办公',
      meetingRoom: '会议室',
      warehouse: '仓储空间',
      industrialSpace: '厂房与工业园',
      bookingRequest: '预约看场',
      overlapProtected: '系统已启用日程冲突自动拦截。',
    },
    rental: {
      equipmentRental: '设备租赁',
      dailyRate: '日租价',
      monthlyRate: '月租价',
      deposit: '押金',
      maintenanceIncluded: '包含维护服务',
      returnInspection: '归还验收记录',
    },
    trust: {
      trustScore: '信用评分',
      businessTrust: '企业信用',
      representativeTrust: '代表人信用',
      insufficientEvidence: '证据不足',
      evidenceCoverage: '证据覆盖率',
      separateFromCommunity: '商业信用与社区公益参与始终严格分离。',
      submitAppeal: '提交复核申诉',
    },
    community: {
      communityTitle: '社区',
      socialImpact: '社会影响',
      volunteer: '志愿者',
      contributions: '公益贡献',
      csrVoluntaryNote: '内部自愿性社会责任报告。',
      noMedicalDataRule: '禁止收集医疗隐私数据及发放现金奖励。',
    },
    events: {
      eventsTitle: '活动与展会',
      calendar: '活动日历',
      register: '立即报名',
      checkIn: '签到',
      tradeFair: '贸易展会',
      waitlist: '候补名单',
    },
    finance: {
      revenueFund: '营收与基金',
      grossRevenue: '总收入',
      netRevenue: '净收入',
      allocationCheck: '100% 分配比例校验',
      simulationOnly: '仅为模拟数据，不代表已批准的财务政策。',
      currencyNote: '切换语言不会改变实际交易结算币种（越南盾 VND）。',
      exchangeRateUnavailable: '尚未接入实时汇率服务，暂不显示估算换算。',
    },
    analytics: {
      businessIntelligence: '商业分析',
      insights: '洞察报告',
      coverageReport: '覆盖率报告',
      dataQuality: '数据质量',
      targetVsActual: '目标与实际对比',
    },
    administration: {
      adminConsole: '系统管理',
      dataStudio: '数据治理中心',
      governance: '治理与安全',
      readiness: '上线就绪检查',
      auditTrail: '审计日志',
      makerChecker: '双人复核审批',
    },
    notifications: {
      title: '通知',
      markAllRead: '全部标为已读',
      empty: '暂无新通知。',
      newInquiry: '收到新的商贸询盘。',
      approvalNeeded: '有事项等待审批。',
      savedPreference: '已保存语言与显示偏好。',
    },
    errors: {
      generic: '请求暂时无法完成，请稍后重试。',
      notFound: '未找到所请求的页面或资源。',
      unauthorized: '当前会话尚未通过身份验证。',
      forbidden: '您没有权限执行此操作。',
      rateLimited: '操作过于频繁，请稍后再试。',
      dbUnavailable: '当前环境下数据库暂不可用。',
      conflict: '请求与现有记录存在冲突。',
      invalidInput: '输入内容格式有误，请检查后重试。',
      paymentDisabled: '演示模式下已禁用真实支付。',
    },
    validation: {
      requiredField: '请填写所有必填项。',
      invalidEmail: '请输入有效的电子邮箱。',
      invalidPhone: '请输入有效的国际电话号码。',
      invalidPostalCode: '邮政编码与所选国家格式不符。',
      confirmRequired: '提交前请先确认。',
      allocationMustSum100: '分配比例之和必须严格等于 100%。',
      consentRequired: '共享联系方式前必须获得明确同意。',
    },
    legal: {
      termsAndPrivacy: '条款与隐私',
      demoDisclaimer: '所有演示数据均为模拟生成，不代表真实商业交易。',
      noEscrowNotice: '演示模式不设任何资金托管账户。',
      noRealPayments: '真实收款与资金拨付已禁用。',
      noindexNotice: '内部工作台及演示数据不纳入搜索引擎索引。',
    },
    seo: {
      siteTitle: 'BIZBOX 360 — 国际商业生态系统',
      siteDescription: '整合企业商贸市场、国际企业名录、越韩商业对接、采购管理、办公空间与可信评价体系。',
      vnKoreaTitle: '越韩商业对接 | BIZBOX 360',
      vnKoreaDescription: '发现韩国供应商、越南分销商、代工合作机会与双语商贸询盘。',
      globalDirectoryTitle: '国际企业名录 | BIZBOX 360',
      globalDirectoryDescription: '按国家、工业园、行业、进出口能力与认证条件检索企业。',
    },
  },
  ja: {
    common: {
      appName: 'BIZBOX 360',
      loading: '読み込み中',
      empty: '該当するデータがありません',
      save: '変更を保存',
      cancel: 'キャンセル',
      confirm: '確認',
      close: '閉じる',
      demoMode: 'デモモード',
      demoBadge: 'サンプルデータ',
      viewAll: 'すべて表示',
      backHome: 'ホームへ戻る',
      language: '言語',
      currency: '表示通貨',
      country: '国・地域',
      timeZone: 'タイムゾーン',
    },
    navigation: {
      home: 'ホーム',
      dashboard: 'ダッシュボード',
      marketplace: 'マーケットプレイス',
      directory: '企業ディレクトリ',
      matching: 'ビジネスマッチング',
      vnKorea: '越韓ビジネス連携',
      globalDirectory: '国際企業ディレクトリ',
      commandCenter: 'コマンドセンター',
      activityTimeline: '活動タイムライン',
      workspace: 'ワークスペース',
      settings: '設定',
      officeSpace: 'オフィス・商業空間',
      revenueFund: '収益と基金',
      trust: '企業信頼性',
      communityEvents: 'コミュニティ・行事',
      analytics: '経営分析',
      mobileMenu: 'ナビゲーションを開く',
      breadcrumbs: 'パンくずリスト',
    },
    authentication: {
      signIn: 'ログイン',
      signOut: 'ログアウト',
      account: 'アカウント',
      switchRole: '役割を切替',
      switchOrganization: '組織を切替',
      sessionRequired: 'この操作を行うにはログインが必要です。',
      superId: '統合ビジネスID',
      exportAccountData: 'アカウント情報を出力',
      requestDeletion: 'アカウント削除申請',
    },
    marketplace: {
      title: '法人マーケットプレイス',
      officialMall: '公式ブランドモール',
      factoryDirect: '工場直送',
      tradingMarketplace: '総合トレーディング市場',
      clearance: '循環クリアランス',
      groupBuy: '共同購入',
      recurringSupply: '定期供給',
      cart: 'カート',
      checkoutDemo: 'デモ注文を作成',
      addToCart: 'カートに追加',
      compareOffers: '見積を比較',
    },
    procurement: {
      rfq: '見積依頼',
      submitRfq: '見積依頼を送信',
      orders: '注文',
      purchaseOrder: '発注書',
      quotation: 'サプライヤー見積',
      landedCost: '着荷総コスト',
      approvalPending: '承認待ち',
      moqLabel: '最小発注数量',
      leadTime: '納期目安',
      sampleOrder: 'サンプル注文',
    },
    suppliers: {
      supplier: 'サプライヤー',
      distributor: '正規代理店',
      tradingCompany: '商社',
      authorizedDealer: '認定販売店',
      becomeSupplier: 'サプライヤー登録',
      verifiedEvidence: '証跡確認済み',
      pendingVerification: '確認待ち',
      responseTime: '応答時間',
    },
    manufacturers: {
      manufacturer: 'メーカー',
      factoryAtlas: '工場マップ',
      oemOdm: '受託製造・開発',
      monthlyCapacity: '月間生産能力',
      certifications: '認証・規格',
      factoryVisit: '工場見学を依頼',
    },
    directory: {
      businessDirectory: '企業ディレクトリ',
      globalTitle: '国際企業ディレクトリ',
      companyProfile: '企業プロフィール',
      overview: '企業概要',
      representatives: '代表者',
      opportunities: '連携機会',
      documents: '会社資料',
      officeLocations: '拠点一覧',
      contacts: '連絡先',
      consentProtected: '連絡先は本人の同意がある場合にのみ表示されます。',
    },
    networking: {
      businessNetwork: 'ビジネスネットワーク',
      businessMatching: 'ビジネスマッチング',
      clubs: '経営者クラブ',
      digitalCards: 'デジタル名刺',
      referrals: '紹介案件',
      meetings: '商談予定',
      nonMlmRule: '連鎖販売型の報酬は厳禁です。',
    },
    trade: {
      tradeCenter: 'トレードセンター',
      vnKoreaTitle: 'ベトナム・韓国ビジネス連携',
      vnKoreaSubtitle: 'ベトナム企業と韓国サプライヤー、販売代理店、受託製造、工業団地、多言語商談を結ぶ窓口です。',
      vnSeekingKr: '韓国サプライヤーを探すベトナム企業',
      krSeekingVn: 'ベトナム代理店を探す韓国企業',
      exportInquiry: '輸出入の相談',
      bilingualInquiry: '二言語での商談依頼',
      oemOpportunity: 'OEM/ODM 協業機会',
      sendInquiryConfirm: '内容を確認のうえ、このサンプル商談依頼を送信します。',
    },
    office: {
      officeSpace: 'オフィス・商業空間',
      servicedOffice: 'サービスオフィス',
      coworking: 'コワーキングスペース',
      meetingRoom: '会議室',
      warehouse: '倉庫',
      industrialSpace: '工場・工業用地',
      bookingRequest: '内見を申し込む',
      overlapProtected: '予約の重複防止チェックが有効です。',
    },
    rental: {
      equipmentRental: '機器レンタル',
      dailyRate: '日額料金',
      monthlyRate: '月額料金',
      deposit: '保証金',
      maintenanceIncluded: '保守対応込み',
      returnInspection: '返却時検品',
    },
    trust: {
      trustScore: '信頼スコア',
      businessTrust: '企業信頼性',
      representativeTrust: '代表者信頼性',
      insufficientEvidence: '証拠不足',
      evidenceCoverage: '証跡網羅率',
      separateFromCommunity: '商取引の信頼性と社会貢献活動は明確に分離されています。',
      submitAppeal: '再審査を申請',
    },
    community: {
      communityTitle: 'コミュニティ',
      socialImpact: '社会貢献',
      volunteer: 'ボランティア',
      contributions: '地域貢献記録',
      csrVoluntaryNote: '社内の任意社会貢献レポートです。',
      noMedicalDataRule: '医療情報の収集および金銭報酬は禁止されています。',
    },
    events: {
      eventsTitle: 'イベント・展示会',
      calendar: '日程表',
      register: '参加登録',
      checkIn: '受付確認',
      tradeFair: '商談展示会',
      waitlist: 'キャンセル待ち',
    },
    finance: {
      revenueFund: '収益と基金',
      grossRevenue: '総売上',
      netRevenue: '純売上',
      allocationCheck: '配分合計100%チェック',
      simulationOnly: '試算数値であり、承認済みの財務方針ではありません。',
      currencyNote: '言語を切り替えても実際の取引通貨（VND）は変更されません。',
      exchangeRateUnavailable: '為替レート連携が未接続のため、換算見積は表示しません。',
    },
    analytics: {
      businessIntelligence: '経営分析',
      insights: 'インサイト',
      coverageReport: '網羅率レポート',
      dataQuality: 'データ品質',
      targetVsActual: '目標と実績',
    },
    administration: {
      adminConsole: '管理画面',
      dataStudio: 'データ管理スタジオ',
      governance: '統制・セキュリティ',
      readiness: '稼働準備状況',
      auditTrail: '監査ログ',
      makerChecker: '二重承認管理',
    },
    notifications: {
      title: '通知',
      markAllRead: 'すべて既読にする',
      empty: '新しい通知はありません。',
      newInquiry: '新しい商談依頼が届いています。',
      approvalNeeded: '承認待ちの項目があります。',
      savedPreference: '言語と表示設定を保存しました。',
    },
    errors: {
      generic: '処理を完了できませんでした。時間をおいて再度お試しください。',
      notFound: '指定されたページまたはデータが見つかりませんでした。',
      unauthorized: '認証が確認できませんでした。',
      forbidden: 'この操作を行う権限がありません。',
      rateLimited: 'アクセスが集中しています。しばらく待ってから再試行してください。',
      dbUnavailable: 'この環境ではデータベースを利用できません。',
      conflict: '既存のデータと競合しました。',
      invalidInput: '入力内容を確認してください。',
      paymentDisabled: 'デモモードでは実決済は無効化されています。',
    },
    validation: {
      requiredField: '必須項目をすべて入力してください。',
      invalidEmail: '有効なメールアドレスを入力してください。',
      invalidPhone: '有効な国際電話番号を入力してください。',
      invalidPostalCode: '選択した国の郵便番号形式と一致しません。',
      confirmRequired: '送信前に確認チェックを入れてください。',
      allocationMustSum100: '配分比率の合計は必ず100%にしてください。',
      consentRequired: '連絡先の共有には同意が必要です。',
    },
    legal: {
      termsAndPrivacy: '利用規約・プライバシー',
      demoDisclaimer: '表示データはすべて検証用のサンプルであり、実取引ではありません。',
      noEscrowNotice: 'デモモードでは資金預託は行いません。',
      noRealPayments: '実決済・送金機能は無効です。',
      noindexNotice: '管理画面とデモデータは検索エンジンから除外されています。',
    },
    seo: {
      siteTitle: 'BIZBOX 360 — 国際ビジネスエコシステム',
      siteDescription: '法人市場、国際企業ディレクトリ、越韓連携、購買管理、オフィス物件、証跡ベースの信頼評価を統合。',
      vnKoreaTitle: '越韓ビジネス連携 | BIZBOX 360',
      vnKoreaDescription: '韓国サプライヤー、ベトナム代理店、受託製造、二言語商談の窓口。',
      globalDirectoryTitle: '国際企業ディレクトリ | BIZBOX 360',
      globalDirectoryDescription: '国、工業団地、業種、輸出入対応、認証で企業を検索。',
    },
  },
  ko: {
    common: {
      appName: 'BIZBOX 360',
      loading: '불러오는 중',
      empty: '일치하는 데이터가 없습니다',
      save: '변경 사항 저장',
      cancel: '취소',
      confirm: '확인',
      close: '닫기',
      demoMode: '체험 모드',
      demoBadge: '샘플 데이터',
      viewAll: '전체 보기',
      backHome: '홈으로 돌아가기',
      language: '언어',
      currency: '표시 통화',
      country: '국가',
      timeZone: '시간대',
    },
    navigation: {
      home: '홈',
      dashboard: '대시보드',
      marketplace: '기업 거래 플랫폼',
      directory: '기업 디렉터리',
      matching: '비즈니스 매칭',
      vnKorea: '베트남·한국 비즈니스 연결',
      globalDirectory: '글로벌 기업 디렉터리',
      commandCenter: '통합 운영 센터',
      activityTimeline: '활동 타임라인',
      workspace: '워크스페이스',
      settings: '설정',
      officeSpace: '사무실 및 상업 공간',
      revenueFund: '수익 및 기금 관리',
      trust: '기업 신뢰도',
      communityEvents: '커뮤니티 및 행사',
      analytics: '경영 분석',
      mobileMenu: '메뉴 열기',
      breadcrumbs: '페이지 경로',
    },
    authentication: {
      signIn: '로그인',
      signOut: '로그아웃',
      account: '계정',
      switchRole: '역할 전환',
      switchOrganization: '조직 전환',
      sessionRequired: '이 작업을 수행하려면 로그인해 주세요.',
      superId: '통합 비즈니스 ID',
      exportAccountData: '계정 데이터 내보내기',
      requestDeletion: '계정 삭제 요청',
    },
    marketplace: {
      title: '기업 거래 플랫폼',
      officialMall: '공식 브랜드 몰',
      factoryDirect: '공장 직거래',
      tradingMarketplace: '종합 B2B 거래소',
      clearance: '순환 재고 정리',
      groupBuy: '빌딩 공동 구매',
      recurringSupply: '정기 공급',
      cart: '장바구니',
      checkoutDemo: '샘플 주문 생성',
      addToCart: '장바구니 담기',
      compareOffers: '공급업체 비교',
    },
    procurement: {
      rfq: '견적 요청',
      submitRfq: '견적 요청 제출',
      orders: '주문',
      purchaseOrder: '발주서',
      quotation: '공급업체 견적서',
      landedCost: '총 도착 비용',
      approvalPending: '승인 대기',
      moqLabel: '최소 주문 수량',
      leadTime: '납기 기간',
      sampleOrder: '샘플 주문',
    },
    suppliers: {
      supplier: '공급업체',
      distributor: '유통업체',
      tradingCompany: '무역회사',
      authorizedDealer: '공식 대리점',
      becomeSupplier: '공급업체 등록',
      verifiedEvidence: '증빙 검증 완료',
      pendingVerification: '검증 대기',
      responseTime: '응답 시간',
    },
    manufacturers: {
      manufacturer: '제조업체',
      factoryAtlas: '공장 디렉터리',
      oemOdm: '위탁 생산 및 개발',
      monthlyCapacity: '월간 생산 능력',
      certifications: '보유 인증',
      factoryVisit: '공장 방문 요청',
    },
    directory: {
      businessDirectory: '기업 디렉터리',
      globalTitle: '글로벌 기업 디렉터리',
      companyProfile: '기업 프로필',
      overview: '기업 개요',
      representatives: '대표자 및 담당자',
      opportunities: '협력 기회',
      documents: '기업 문서',
      officeLocations: '사업장 위치',
      contacts: '연락처',
      consentProtected: '연락처 정보는 사전 동의가 있는 경우에만 공개됩니다.',
    },
    networking: {
      businessNetwork: '비즈니스 네트워크',
      businessMatching: '비즈니스 매칭',
      clubs: '기업인 클럽',
      digitalCards: '디지털 명함',
      referrals: '비즈니스 추천',
      meetings: '비즈니스 미팅',
      nonMlmRule: '다단계 방식의 보상은 엄격히 금지됩니다.',
    },
    trade: {
      tradeCenter: '무역 센터',
      vnKoreaTitle: '베트남·한국 비즈니스 연결',
      vnKoreaSubtitle: '한국 공급업체, 베트남 유통업체, 위탁 생산, 산업 단지 탐색 및 한·베 이중 언어 문의를 지원합니다.',
      vnSeekingKr: '한국 공급업체를 찾는 베트남 기업',
      krSeekingVn: '베트남 유통업체를 찾는 한국 기업',
      exportInquiry: '수출입 문의',
      bilingualInquiry: '이중 언어 비즈니스 문의',
      oemOpportunity: 'OEM/ODM 제조 협력',
      sendInquiryConfirm: '내용을 확인했으며 샘플 문의를 전송하는 데 동의합니다.',
    },
    office: {
      officeSpace: '사무실 및 상업 공간',
      servicedOffice: '서비스 오피스',
      coworking: '공유 오피스',
      meetingRoom: '회의실',
      warehouse: '물류 창고',
      industrialSpace: '공장 및 산업 공간',
      bookingRequest: '방문 예약 요청',
      overlapProtected: '일정 중복 방지 검사가 자동으로 적용됩니다.',
    },
    rental: {
      equipmentRental: '장비 렌탈',
      dailyRate: '일일 요금',
      monthlyRate: '월간 요금',
      deposit: '보증금',
      maintenanceIncluded: '유지보수 포함',
      returnInspection: '반납 검수',
    },
    trust: {
      trustScore: '신뢰도 점수',
      businessTrust: '기업 신뢰도',
      representativeTrust: '대표자 신뢰도',
      insufficientEvidence: '증빙 부족',
      evidenceCoverage: '증빙 확보율',
      separateFromCommunity: '상업적 신뢰도와 커뮤니티 참여 활동은 항상 분리하여 평가합니다.',
      submitAppeal: '이의 제기 및 재검토',
    },
    community: {
      communityTitle: '커뮤니티',
      socialImpact: '사회적 가치',
      volunteer: '자원봉사',
      contributions: '사회 공헌 기록',
      csrVoluntaryNote: '내부 자율 사회 공헌 보고서입니다.',
      noMedicalDataRule: '의료 정보 수집 및 현금 보상은 허용되지 않습니다.',
    },
    events: {
      eventsTitle: '커뮤니티 및 행사',
      calendar: '행사 일정',
      register: '참가 신청',
      checkIn: '출석 확인',
      tradeFair: '무역 박람회',
      waitlist: '대기 명단',
    },
    finance: {
      revenueFund: '수익 및 기금 관리',
      grossRevenue: '총매출',
      netRevenue: '순매출',
      allocationCheck: '배분 합계 100% 검증',
      simulationOnly: '시뮬레이션 수치이며 승인된 재무 정책이 아닙니다.',
      currencyNote: '언어를 변경해도 실제 거래 통화(VND)는 바뀌지 않습니다.',
      exchangeRateUnavailable: '실시간 환율 서비스가 연결되지 않아 환산 추정치를 표시하지 않습니다.',
    },
    analytics: {
      businessIntelligence: '경영 분석',
      insights: '인사이트',
      coverageReport: '데이터 확보 현황',
      dataQuality: '데이터 품질',
      targetVsActual: '목표 대비 실적',
    },
    administration: {
      adminConsole: '기업 관리',
      dataStudio: '데이터 관리 스튜디오',
      governance: '거버넌스 및 보안',
      readiness: '운영 준비 상태',
      auditTrail: '감사 기록',
      makerChecker: '이중 승인 관리',
    },
    notifications: {
      title: '알림',
      markAllRead: '모두 읽음 표시',
      empty: '새 알림이 없습니다.',
      newInquiry: '새로운 비즈니스 문의가 도착했습니다.',
      approvalNeeded: '승인을 기다리는 항목이 있습니다.',
      savedPreference: '언어 및 표시 설정이 저장되었습니다.',
    },
    errors: {
      generic: '요청을 처리할 수 없습니다. 잠시 후 다시 시도해 주세요.',
      notFound: '요청하신 페이지 또는 항목을 찾을 수 없습니다.',
      unauthorized: '인증이 확인되지 않았습니다.',
      forbidden: '이 작업을 수행할 권한이 없습니다.',
      rateLimited: '요청이 너무 많습니다. 잠시 후 다시 시도해 주세요.',
      dbUnavailable: '현재 환경에서는 데이터베이스를 사용할 수 없습니다.',
      conflict: '기존 기록과 충돌이 발생했습니다.',
      invalidInput: '입력 정보를 다시 확인해 주세요.',
      paymentDisabled: '체험 모드에서는 실제 결제가 비활성화되어 있습니다.',
    },
    validation: {
      requiredField: '필수 입력 항목을 모두 작성해 주세요.',
      invalidEmail: '올바른 이메일 주소를 입력해 주세요.',
      invalidPhone: '유효한 국제 전화번호를 입력해 주세요.',
      invalidPostalCode: '선택한 국가의 우편번호 형식과 일치하지 않습니다.',
      confirmRequired: '전송하기 전에 확인 항목을 선택해 주세요.',
      allocationMustSum100: '배분 비율의 합계는 정확히 100%여야 합니다.',
      consentRequired: '연락처를 공유하려면 사전 동의가 필요합니다.',
    },
    legal: {
      termsAndPrivacy: '이용약관 및 개인정보 보호',
      demoDisclaimer: '표시되는 모든 체험 데이터는 시뮬레이션 자료이며 실제 거래가 아닙니다.',
      noEscrowNotice: '체험 모드에서는 에스크로 및 자금 보관을 운영하지 않습니다.',
      noRealPayments: '실제 결제 및 정산 기능은 비활성화되어 있습니다.',
      noindexNotice: '관리 화면과 샘플 데이터는 검색 색인에서 제외됩니다.',
    },
    seo: {
      siteTitle: 'BIZBOX 360 — 글로벌 비즈니스 생태계',
      siteDescription: '기업 거래 플랫폼, 글로벌 기업 디렉터리, 베트남·한국 비즈니스 연결, 견적 요청, 사무실 및 기업 신뢰도를 통합 제공합니다.',
      vnKoreaTitle: '베트남·한국 비즈니스 연결 | BIZBOX 360',
      vnKoreaDescription: '한국 공급업체, 베트남 유통업체, OEM/ODM 협력 및 이중 언어 무역 문의를 지원합니다.',
      globalDirectoryTitle: '글로벌 기업 디렉터리 | BIZBOX 360',
      globalDirectoryDescription: '국가, 산업 단지, 업종, 수출입 역량 및 인증 기준으로 기업을 검색하세요.',
    },
  },
};

export function tNs<N extends I18nNamespaceKey>(
  locale: Locale,
  ns: N
): I18nNamespaces[N] {
  return (I18N_MESSAGES[locale] ?? I18N_MESSAGES[DEFAULT_LOCALE])[ns];
}

export function tKey<
  N extends I18nNamespaceKey,
  K extends keyof I18nNamespaces[N]
>(locale: Locale, ns: N, key: K): string {
  const dict = tNs(locale, ns);
  const val = dict[key];
  if (typeof val === 'string' && val.trim().length > 0) return val;
  const fallback = I18N_MESSAGES[DEFAULT_LOCALE][ns][key];
  return typeof fallback === 'string' ? fallback : '';
}

export function mapApiError(code: string | undefined, locale: Locale): string {
  const err = I18N_MESSAGES[locale].errors;
  switch ((code || '').toUpperCase()) {
    case 'NOT_FOUND':
    case '404':
      return err.notFound;
    case 'UNAUTHORIZED':
    case '401':
      return err.unauthorized;
    case 'FORBIDDEN':
    case '403':
      return err.forbidden;
    case 'RATE_LIMITED':
    case '429':
      return err.rateLimited;
    case 'DATABASE_UNAVAILABLE':
    case '503':
      return err.dbUnavailable;
    case 'IDEMPOTENCY_CONFLICT':
    case 'CONFLICT':
    case '409':
      return err.conflict;
    case 'PAYMENT_DISABLED':
      return err.paymentDisabled;
    case 'INVALID_INPUT':
    case '400':
      return err.invalidInput;
    default:
      return err.generic;
  }
}

export interface TranslationParityReport {
  valid: boolean;
  locales: Locale[];
  namespacesCount: number;
  keysPerLocale: Record<Locale, number>;
  missingKeys: { locale: Locale; path: string }[];
  emptyKeys: { locale: Locale; path: string }[];
}

export function validateTranslationParity(): TranslationParityReport {
  const base = I18N_MESSAGES[DEFAULT_LOCALE];
  const namespaces = Object.keys(base) as I18nNamespaceKey[];
  const missingKeys: { locale: Locale; path: string }[] = [];
  const emptyKeys: { locale: Locale; path: string }[] = [];
  const keysPerLocale: Record<Locale, number> = { vi: 0, en: 0, zh: 0, ja: 0, ko: 0 };

  for (const loc of SUPPORTED_LOCALES) {
    const dict = I18N_MESSAGES[loc];
    for (const ns of namespaces) {
      const baseNs = base[ns] as Record<string, string>;
      const locNs = (dict?.[ns] || {}) as Record<string, string>;
      for (const k of Object.keys(baseNs)) {
        keysPerLocale[loc] += 1;
        if (!(k in locNs)) {
          missingKeys.push({ locale: loc, path: `${ns}.${k}` });
        } else if (typeof locNs[k] !== 'string' || !locNs[k].trim()) {
          emptyKeys.push({ locale: loc, path: `${ns}.${k}` });
        }
      }
    }
  }

  return {
    valid: missingKeys.length === 0 && emptyKeys.length === 0,
    locales: [...SUPPORTED_LOCALES],
    namespacesCount: namespaces.length,
    keysPerLocale,
    missingKeys,
    emptyKeys,
  };
}

export function isSupportedLocale(val: string | null | undefined): val is Locale {
  return Boolean(val && (SUPPORTED_LOCALES as readonly string[]).includes(val));
}

export function detectLocaleFromPath(pathname: string): Locale | null {
  const clean = (pathname || '/').trim();
  const match = clean.match(/^\/(vi|en|zh|ja|ko)(\/|$)/);
  if (match && isSupportedLocale(match[1])) {
    return match[1];
  }
  return null;
}

export function stripLocalePrefix(pathname: string): string {
  const clean = (pathname || '/').trim() || '/';
  const stripped = clean.replace(/^\/(vi|en|zh|ja|ko)(?=\/|$)/, '');
  return stripped.startsWith('/') ? stripped || '/' : `/${stripped}`;
}

export function buildLocalizedPath(pathname: string, locale: Locale, includePrefix = false): string {
  const base = stripLocalePrefix(pathname);
  if (!includePrefix) return base;
  return base === '/' ? `/${locale}/` : `/${locale}${base}`;
}
