/**
 * BIZBOX 360 V26.1 — Business Website Factory & NEXO Ecosystem Dictionary (5 Locales)
 * Strict key parity across: vi, en, zh, ja, ko.
 */
import type { Locale } from '../data/types';

export interface V26TranslationSet {
  badge: string;
  pageTitle: string;
  pageSubtitle: string;
  freePlanTitle: string;
  freePlanDesc: string;
  freePlanBadge: string;
  noCardRequired: string;
  demoBanner: string;
  selectTenant: string;
  customerZeroLabel: string;
  testFixtureNotice: string;
  provisionBtn: string;
  provisioning: string;
  provisionedDraftNotice: string;
  duplicateBlockedNotice: string;
  unapprovedBlockedNotice: string;
  tabs: {
    overview: string;
    templates: string;
    editor: string;
    branding: string;
    domains: string;
    seo: string;
    revisions: string;
    leads: string;
    nexo: string;
  };
  preview: {
    title: string;
    desktop: string;
    mobile: string;
    openPublic: string;
    openStorefront: string;
    openBusiness360: string;
    qrTitle: string;
    qrHint: string;
  };
  status: {
    draft: string;
    published: string;
    unpublished: string;
    suspended: string;
    approved: string;
    pending_review: string;
    not_configured: string;
    disabled: string;
    mock_only: string;
    pending_verification: string;
    connected: string;
    verified: string;
  };
  actions: {
    saveDraft: string;
    publish: string;
    unpublish: string;
    rollback: string;
    copyUrl: string;
    copied: string;
    verifyDomain: string;
    addDomain: string;
    saveNexo: string;
    submitLead: string;
    backToFactory: string;
  };
  sections: {
    home: string;
    about: string;
    products: string;
    catalogue: string;
    gallery: string;
    projects: string;
    news: string;
    recruitment: string;
    contact: string;
  };
  fields: {
    siteTitle: string;
    tagline: string;
    slug: string;
    aboutSummary: string;
    heroHeadline: string;
    heroSubheadline: string;
    phone: string;
    zalo: string;
    facebook: string;
    email: string;
    address: string;
    primaryColor: string;
    accentColor: string;
    fontFamily: string;
    logoUrl: string;
    bannerUrl: string;
    seoTitle: string;
    seoDescription: string;
    customDomain: string;
    dnsTxtHint: string;
    leadName: string;
    leadEmail: string;
    leadPhone: string;
    leadCompany: string;
    leadMessage: string;
    leadConsent: string;
    externalId: string;
    consentScope: string;
  };
  messages: {
    savedOk: string;
    publishedOk: string;
    unpublishedOk: string;
    rollbackOk: string;
    leadSentOk: string;
    leadConsentRequired: string;
    draftNoindexWarning: string;
    safeContentNote: string;
    privateKycExcluded: string;
    nexoHonestNotice: string;
    domainTokenNote: string;
    noLeadsYet: string;
    noRevisionsYet: string;
    siteNotFoundTitle: string;
    siteNotFoundDesc: string;
    siteDraftLockedTitle: string;
    siteDraftLockedDesc: string;
    emptyProductsNote: string;
  };
  adminTab: {
    title: string;
    subtitle: string;
    totalWebsites: string;
    draftCount: string;
    publishedCount: string;
    suspendedCount: string;
    templatesCount: string;
    domainsVerified: string;
    leadsCaptured: string;
    quotasTitle: string;
    moderationTitle: string;
    nexoTitle: string;
    openFactoryBtn: string;
    suspendAction: string;
    restoreAction: string;
  };
  cta: {
    callNow: string;
    chatZalo: string;
    visitFacebook: string;
    sendRfq: string;
    viewStorefront: string;
  };
  v261: {
    previewDraft: string;
    serverApprovedBadge: string;
    serverUnapprovedBadge: string;
    supabasePersistenceBanner: string;
    priorityNexoTitle: string;
    priorityNexoSubtitle: string;
    otherNexoTitle: string;
    sharedPublicTitle: string;
    sharedPublicItems: string[];
    excludedPrivateTitle: string;
    excludedPrivateItems: string[];
    consentOn: string;
    consentOff: string;
    previewBannerNote: string;
    authRequiredForPreview: string;
  };
}

const VI: V26TranslationSet = {
  badge: 'V26.1 • NHÀ MÁY WEBSITE & HỆ SINH THÁI NEXO',
  pageTitle: 'Business Website Factory',
  pageSubtitle: 'Một Doanh Nghiệp – Một Website – Một Gian Hàng – Một Hệ Sinh Thái.',
  freePlanTitle: 'Gói Website Cơ Bản Miễn Phí',
  freePlanDesc: 'Mỗi doanh nghiệp đã duyệt nhận 1 website cơ bản miễn phí trên cùng hạ tầng BIZBOX, không yêu cầu thẻ thanh toán.',
  freePlanBadge: '0đ • MIỄN PHÍ TRỌN ĐỜI CƠ BẢN',
  noCardRequired: 'Không thu phí • Không yêu cầu thẻ',
  demoBanner: 'Chế độ DEMO / Mô phỏng nội bộ — chưa xuất bản thật, chưa thu phí và chưa đồng bộ trực tiếp NEXO.',
  selectTenant: 'Chọn doanh nghiệp kiểm thử (Customer Zero)',
  customerZeroLabel: 'Doanh nghiệp kiểm thử',
  testFixtureNotice: 'Dữ liệu mẫu kiểm thử cô lập theo từng doanh nghiệp; không tạo doanh thu, sản phẩm hay pháp lý giả mạo.',
  provisionBtn: 'Cấp website bản nháp miễn phí',
  provisioning: 'Đang cấp website...',
  provisionedDraftNotice: 'Đã cấp website ở trạng thái bản nháp (chống tạo trùng theo doanh nghiệp).',
  duplicateBlockedNotice: 'Doanh nghiệp này đã có website miễn phí — không tạo trùng.',
  unapprovedBlockedNotice: 'Doanh nghiệp chưa được duyệt hồ sơ nên chưa thể tự động xuất bản.',
  tabs: {
    overview: 'Tổng quan',
    templates: '12 Giao diện',
    editor: 'Nội dung CMS',
    branding: 'Thương hiệu',
    domains: 'Tên miền',
    seo: 'SEO & Sitemap',
    revisions: 'Lịch sử & Khôi phục',
    leads: 'Yêu cầu / RFQ',
    nexo: 'Kết nối NEXO',
  },
  preview: {
    title: 'Xem trước trực tiếp',
    desktop: 'Máy tính',
    mobile: 'Di động',
    openPublic: 'Mở trang /site',
    openStorefront: 'Gian hàng BIZBOX',
    openBusiness360: 'Hồ sơ 360° & QR',
    qrTitle: 'Mã QR Website',
    qrHint: 'Quét để mở trang web doanh nghiệp hoặc chia sẻ danh thiếp số.',
  },
  status: {
    draft: 'Bản nháp',
    published: 'Đã xuất bản',
    unpublished: 'Đã gỡ xuất bản',
    suspended: 'Tạm khóa',
    approved: 'Đã duyệt',
    pending_review: 'Chờ duyệt',
    not_configured: 'Chưa cấu hình',
    disabled: 'Đang tắt',
    mock_only: 'Mô phỏng hợp đồng',
    pending_verification: 'Chờ xác minh DNS',
    connected: 'Đã kết nối',
    verified: 'Đã xác minh',
  },
  actions: {
    saveDraft: 'Lưu bản nháp',
    publish: 'Xuất bản website',
    unpublish: 'Gỡ xuất bản',
    rollback: 'Khôi phục phiên bản này',
    copyUrl: 'Sao chép URL',
    copied: 'Đã sao chép',
    verifyDomain: 'Kiểm tra TXT xác minh',
    addDomain: 'Đăng ký tên miền riêng',
    saveNexo: 'Lưu trạng thái đồng ý kết nối',
    submitLead: 'Gửi yêu cầu liên hệ / RFQ',
    backToFactory: 'Quay lại Website Factory',
  },
  sections: {
    home: 'Trang chủ',
    about: 'Giới thiệu',
    products: 'Sản phẩm & Dịch vụ',
    catalogue: 'Catalogue / Hồ sơ',
    gallery: 'Thư viện hình ảnh',
    projects: 'Dự án & Năng lực',
    news: 'Tin tức',
    recruitment: 'Tuyển dụng',
    contact: 'Liên hệ & RFQ',
  },
  fields: {
    siteTitle: 'Tên website',
    tagline: 'Khẩu hiệu ngắn',
    slug: 'Đường dẫn (/site/:slug)',
    aboutSummary: 'Giới thiệu doanh nghiệp',
    heroHeadline: 'Tiêu đề chính',
    heroSubheadline: 'Mô tả phụ',
    phone: 'Điện thoại',
    zalo: 'Zalo (URL hoặc SĐT)',
    facebook: 'Facebook Fanpage (HTTPS)',
    email: 'Email liên hệ công khai',
    address: 'Địa chỉ giao dịch công khai',
    primaryColor: 'Màu chủ đạo',
    accentColor: 'Màu nhấn',
    fontFamily: 'Phông chữ an toàn',
    logoUrl: 'Đường dẫn Logo (HTTPS)',
    bannerUrl: 'Đường dẫn Banner (HTTPS)',
    seoTitle: 'Tiêu đề SEO',
    seoDescription: 'Mô tả SEO',
    customDomain: 'Tên miền doanh nghiệp (ví dụ: www.congty.vn)',
    dnsTxtHint: 'Thêm bản ghi DNS TXT sau để xác minh quyền sở hữu trước khi kích hoạt:',
    leadName: 'Họ và tên',
    leadEmail: 'Email',
    leadPhone: 'Số điện thoại',
    leadCompany: 'Tên doanh nghiệp',
    leadMessage: 'Nội dung yêu cầu / RFQ',
    leadConsent: 'Tôi đồng ý gửi thông tin liên hệ cho doanh nghiệp này để xử lý yêu cầu tư vấn/báo giá.',
    externalId: 'Mã định danh ngoài (External ID)',
    consentScope: 'Phạm vi dữ liệu cho phép kết nối',
  },
  messages: {
    savedOk: 'Đã lưu bản nháp an toàn (tự động lọc mã độc HTML/JS).',
    publishedOk: 'Đã xuất bản website công khai.',
    unpublishedOk: 'Đã chuyển website về trạng thái gỡ xuất bản (chặn lập chỉ mục).',
    rollbackOk: 'Đã khôi phục nội dung về phiên bản đã chọn.',
    leadSentOk: 'Đã ghi nhận yêu cầu liên hệ / RFQ cho doanh nghiệp.',
    leadConsentRequired: 'Vui lòng tích chọn đồng ý chia sẻ thông tin trước khi gửi.',
    draftNoindexWarning: 'Bản nháp / chưa xuất bản luôn gắn noindex và không xuất hiện trong sitemap công khai.',
    safeContentNote: 'Trình tạo chỉ lưu dữ liệu văn bản có cấu trúc an toàn — chặn tuyệt đối JavaScript tùy ý và raw HTML.',
    privateKycExcluded: 'Hồ sơ pháp lý nội bộ, tài liệu KYC và ghi chú thẩm định tuyệt đối không hiển thị lên website công khai.',
    nexoHonestNotice: 'Trạng thái trung thực: mọi kết nối NEXO hiện ở chế độ hợp đồng chờ cấu hình (live sync = false), không chia sẻ token chéo domain.',
    domainTokenNote: 'Tính năng tên miền riêng đang chuẩn bị sẵn cấu trúc xác minh quyền sở hữu chống chiếm đoạt (chưa bật tự động).',
    noLeadsYet: 'Chưa có yêu cầu liên hệ / RFQ nào cho website này.',
    noRevisionsYet: 'Chưa có bản lưu lịch sử nào.',
    siteNotFoundTitle: 'Không tìm thấy website doanh nghiệp',
    siteNotFoundDesc: 'Đường dẫn này chưa tồn tại hoặc đã bị tạm ngưng.',
    siteDraftLockedTitle: 'Website đang ở chế độ bản nháp',
    siteDraftLockedDesc: 'Chủ doanh nghiệp chưa xuất bản website này ra công khai.',
    emptyProductsNote: 'Chưa có sản phẩm/dịch vụ được xác nhận. Chủ doanh nghiệp có thể cập nhật trực tiếp từ Gian hàng BIZBOX.',
  },
  adminTab: {
    title: 'Quản trị Website Factory & NEXO',
    subtitle: 'Giám sát website doanh nghiệp, 12 mẫu ngành, tên miền, hạn mức gói miễn phí và trạng thái NEXO.',
    totalWebsites: 'Tổng website',
    draftCount: 'Bản nháp',
    publishedCount: 'Đã xuất bản',
    suspendedCount: 'Tạm khóa',
    templatesCount: 'Mẫu giao diện',
    domainsVerified: 'Tên miền xác minh',
    leadsCaptured: 'Leads / RFQ',
    quotasTitle: 'Hạn mức Gói Miễn Phí',
    moderationTitle: 'Danh sách & Kiểm duyệt Website',
    nexoTitle: 'Trạng thái hợp đồng Hệ sinh thái NEXO',
    openFactoryBtn: 'Mở Website Factory',
    suspendAction: 'Tạm khóa',
    restoreAction: 'Mở lại',
  },
  cta: {
    callNow: 'Gọi ngay',
    chatZalo: 'Nhắn Zalo',
    visitFacebook: 'Facebook',
    sendRfq: 'Gửi RFQ',
    viewStorefront: 'Xem gian hàng BIZBOX',
  },
  v261: {
    previewDraft: 'Xem trước bản nháp',
    serverApprovedBadge: 'Đã xác minh duyệt trên máy chủ',
    serverUnapprovedBadge: 'Chưa được duyệt trên máy chủ',
    supabasePersistenceBanner: 'Đang dùng lưu trữ Supabase thật (API server-side xác minh quyền & trạng thái duyệt). Chưa bật thu phí hay đồng bộ NEXO trực tiếp.',
    priorityNexoTitle: '4 Kết nối NEXO Ưu tiên',
    priorityNexoSubtitle: 'Khung hợp đồng kết nối chính — mặc định ở trạng thái chưa cấu hình / tắt đồng bộ trực tiếp.',
    otherNexoTitle: '4 Hợp đồng Hệ sinh thái Khác',
    sharedPublicTitle: 'Trường hồ sơ công khai được chia sẻ giữa Website & Gian hàng',
    sharedPublicItems: ['Tên hiển thị doanh nghiệp', 'Tỉnh/thành & địa chỉ liên hệ công khai', 'Số điện thoại / Zalo / Email kinh doanh', 'Logo, ảnh bìa & danh mục sản phẩm đã duyệt', 'Liên kết gian hàng BIZBOX & huy hiệu xác minh'],
    excludedPrivateTitle: 'Trường nội bộ & KYC tuyệt đối KHÔNG xuất bản',
    excludedPrivateItems: ['Giấy phép ĐKKD & tài liệu KYC nội bộ', 'CCCD / thông tin người đại diện nhạy cảm', 'Lịch sử xét duyệt & ghi chú quản trị viên', 'Token phiên đăng nhập & khóa API/Webhook', 'Dữ liệu tài chính, thanh toán & nội bộ ERP'],
    consentOn: 'Đồng ý chia sẻ: BẬT',
    consentOff: 'Đồng ý chia sẻ: TẮT',
    previewBannerNote: 'Chế độ xem trước bản nháp dành cho chủ doanh nghiệp / quản trị viên (noindex,nofollow).',
    authRequiredForPreview: 'Vui lòng đăng nhập bằng tài khoản chủ doanh nghiệp để xem trước bản nháp.',
  },
};

const EN: V26TranslationSet = {
  badge: 'V26.1 • WEBSITE FACTORY & NEXO ECOSYSTEM',
  pageTitle: 'Business Website Factory',
  pageSubtitle: 'One Business – One Website – One Storefront – One Ecosystem.',
  freePlanTitle: 'Free Basic Website Plan',
  freePlanDesc: 'Every approved business receives one free basic website on the shared BIZBOX infrastructure with no credit card required.',
  freePlanBadge: '$0 • FREE BASIC PLAN',
  noCardRequired: 'No payment • No card required',
  demoBanner: 'DEMO / Simulated sandbox — not publicly published, no billing, and no live NEXO sync enabled.',
  selectTenant: 'Select test business (Customer Zero)',
  customerZeroLabel: 'Test Business',
  testFixtureNotice: 'Isolated test fixture per tenant; no fabricated revenue, products, or legal claims.',
  provisionBtn: 'Provision free draft website',
  provisioning: 'Provisioning...',
  provisionedDraftNotice: 'Draft website provisioned (idempotent per organization).',
  duplicateBlockedNotice: 'This business already has a free website — duplicates blocked.',
  unapprovedBlockedNotice: 'Unapproved businesses cannot be published automatically.',
  tabs: {
    overview: 'Overview',
    templates: '12 Templates',
    editor: 'CMS Content',
    branding: 'Branding',
    domains: 'Domains',
    seo: 'SEO & Sitemap',
    revisions: 'History & Rollback',
    leads: 'Leads / RFQ',
    nexo: 'NEXO Connect',
  },
  preview: {
    title: 'Live Preview',
    desktop: 'Desktop',
    mobile: 'Mobile',
    openPublic: 'Open /site',
    openStorefront: 'BIZBOX Storefront',
    openBusiness360: '360° Profile & QR',
    qrTitle: 'Website QR Code',
    qrHint: 'Scan to open the business website or share as a digital card.',
  },
  status: {
    draft: 'Draft',
    published: 'Published',
    unpublished: 'Unpublished',
    suspended: 'Suspended',
    approved: 'Approved',
    pending_review: 'Pending Review',
    not_configured: 'Not Configured',
    disabled: 'Disabled',
    mock_only: 'Contract Mock',
    pending_verification: 'DNS Verification Pending',
    connected: 'Connected',
    verified: 'Verified',
  },
  actions: {
    saveDraft: 'Save Draft',
    publish: 'Publish Website',
    unpublish: 'Unpublish',
    rollback: 'Rollback to this version',
    copyUrl: 'Copy URL',
    copied: 'Copied',
    verifyDomain: 'Check TXT verification',
    addDomain: 'Register custom domain',
    saveNexo: 'Save connection consent',
    submitLead: 'Submit Inquiry / RFQ',
    backToFactory: 'Back to Website Factory',
  },
  sections: {
    home: 'Home',
    about: 'About',
    products: 'Products & Services',
    catalogue: 'Catalogue / Profile',
    gallery: 'Gallery',
    projects: 'Projects & Capabilities',
    news: 'News',
    recruitment: 'Recruitment',
    contact: 'Contact & RFQ',
  },
  fields: {
    siteTitle: 'Website Title',
    tagline: 'Short Tagline',
    slug: 'Path (/site/:slug)',
    aboutSummary: 'About the Business',
    heroHeadline: 'Hero Headline',
    heroSubheadline: 'Hero Subheadline',
    phone: 'Phone',
    zalo: 'Zalo (URL or Phone)',
    facebook: 'Facebook Page (HTTPS)',
    email: 'Public Contact Email',
    address: 'Public Business Address',
    primaryColor: 'Primary Color',
    accentColor: 'Accent Color',
    fontFamily: 'Safe Font Family',
    logoUrl: 'Logo URL (HTTPS)',
    bannerUrl: 'Banner URL (HTTPS)',
    seoTitle: 'SEO Title',
    seoDescription: 'SEO Description',
    customDomain: 'Custom Domain (e.g. www.company.com)',
    dnsTxtHint: 'Add this DNS TXT record to verify ownership before activation:',
    leadName: 'Full Name',
    leadEmail: 'Email',
    leadPhone: 'Phone Number',
    leadCompany: 'Company Name',
    leadMessage: 'Inquiry / RFQ Details',
    leadConsent: 'I consent to share my contact details with this business to respond to my inquiry.',
    externalId: 'External System ID',
    consentScope: 'Authorized Data Scope',
  },
  messages: {
    savedOk: 'Draft saved safely (HTML/JS stripped automatically).',
    publishedOk: 'Website published publicly.',
    unpublishedOk: 'Website unpublished (search indexing blocked).',
    rollbackOk: 'Content rolled back to selected revision.',
    leadSentOk: 'Your inquiry / RFQ has been recorded for this business.',
    leadConsentRequired: 'Please confirm privacy consent before submitting.',
    draftNoindexWarning: 'Draft and unpublished sites always emit noindex and are excluded from public sitemaps.',
    safeContentNote: 'Builder stores structured plain text only — arbitrary JavaScript and raw HTML are strictly blocked.',
    privateKycExcluded: 'Internal legal files, KYC documents, and review notes are never exposed on public websites.',
    nexoHonestNotice: 'Honest status: all NEXO integrations are contract-ready and unconfigured (live sync = false), with zero cross-domain token sharing.',
    domainTokenNote: 'Custom domain ownership verification schema is prepared to prevent domain takeover (auto-activation disabled).',
    noLeadsYet: 'No inquiries / RFQs recorded for this website yet.',
    noRevisionsYet: 'No saved revisions yet.',
    siteNotFoundTitle: 'Business website not found',
    siteNotFoundDesc: 'This URL does not exist or has been suspended.',
    siteDraftLockedTitle: 'Website is currently in draft mode',
    siteDraftLockedDesc: 'The business owner has not published this site publicly yet.',
    emptyProductsNote: 'No confirmed products or services yet. Owners can link items from their BIZBOX Storefront.',
  },
  adminTab: {
    title: 'Website Factory & NEXO Admin',
    subtitle: 'Monitor business websites, 12 industry templates, domains, free-plan quotas, and NEXO connector states.',
    totalWebsites: 'Total Websites',
    draftCount: 'Draft',
    publishedCount: 'Published',
    suspendedCount: 'Suspended',
    templatesCount: 'Templates',
    domainsVerified: 'Verified Domains',
    leadsCaptured: 'Leads / RFQ',
    quotasTitle: 'Free Plan Quotas',
    moderationTitle: 'Websites & Content Moderation',
    nexoTitle: 'NEXO Ecosystem Contract Status',
    openFactoryBtn: 'Open Website Factory',
    suspendAction: 'Suspend',
    restoreAction: 'Restore',
  },
  cta: {
    callNow: 'Call Now',
    chatZalo: 'Chat Zalo',
    visitFacebook: 'Facebook',
    sendRfq: 'Send RFQ',
    viewStorefront: 'View BIZBOX Storefront',
  },
  v261: {
    previewDraft: 'Preview Draft',
    serverApprovedBadge: 'Server-Verified Approval',
    serverUnapprovedBadge: 'Unapproved on Server',
    supabasePersistenceBanner: 'Connected to live Supabase persistence (server-side approval & ownership checks). Billing and live NEXO sync remain OFF.',
    priorityNexoTitle: '4 Priority NEXO Integrations',
    priorityNexoSubtitle: 'Primary ecosystem contract slots — defaulting to not configured with live sync disabled.',
    otherNexoTitle: '4 Additional Ecosystem Contracts',
    sharedPublicTitle: 'Public Profile Fields Shared Between Website & Storefront',
    sharedPublicItems: ['Public business display name', 'Province & public contact address', 'Business phone, Zalo & email', 'Approved logo, banner & product catalog', 'BIZBOX storefront link & verified badge'],
    excludedPrivateTitle: 'Internal & KYC Fields Strictly EXCLUDED from Public Output',
    excludedPrivateItems: ['Business license & internal KYC documents', 'National ID & sensitive representative data', 'Admin review history & internal moderation notes', 'Session tokens & API/Webhook secrets', 'Financial, billing & internal ERP records'],
    consentOn: 'Consent: ON',
    consentOff: 'Consent: OFF',
    previewBannerNote: 'Authenticated draft preview for business owner / admin only (noindex,nofollow).',
    authRequiredForPreview: 'Sign in as the business owner to preview this draft website.',
  },
};

const ZH: V26TranslationSet = {
  badge: 'V26.1 • 企业建站工厂与 NEXO 生态',
  pageTitle: 'Business Website Factory',
  pageSubtitle: '一企一站 – 一企一店 – 一体生态。',
  freePlanTitle: '基础免费网站计划',
  freePlanDesc: '每家审核通过的企业均可在 BIZBOX 共享基础设施上免费获得 1 个基础网站，无需绑定银行卡。',
  freePlanBadge: '0元 • 基础版免费',
  noCardRequired: '零费用 • 无需信用卡',
  demoBanner: '演示沙盒模式 — 未公开上线、未开启收费、未启用 NEXO 实时同步。',
  selectTenant: '选择测试企业 (Customer Zero)',
  customerZeroLabel: '测试企业',
  testFixtureNotice: '按企业隔离的测试数据；不虚构营收、产品或法律声明。',
  provisionBtn: '创建免费草稿网站',
  provisioning: '创建中...',
  provisionedDraftNotice: '已创建草稿网站（按企业幂等防重复）。',
  duplicateBlockedNotice: '该企业已拥有免费网站 — 已阻止重复创建。',
  unapprovedBlockedNotice: '未审核通过的企业无法自动发布。',
  tabs: {
    overview: '总览',
    templates: '12 套模板',
    editor: 'CMS 内容',
    branding: '品牌样式',
    domains: '域名管理',
    seo: 'SEO 与站点地图',
    revisions: '历史与回滚',
    leads: '线索 / RFQ',
    nexo: 'NEXO 连接',
  },
  preview: {
    title: '实时预览',
    desktop: '桌面端',
    mobile: '移动端',
    openPublic: '打开 /site',
    openStorefront: 'BIZBOX 店铺',
    openBusiness360: '360° 档案与二维码',
    qrTitle: '网站二维码',
    qrHint: '扫码访问企业网站或作为电子名片分享。',
  },
  status: {
    draft: '草稿',
    published: '已发布',
    unpublished: '已下线',
    suspended: '已暂停',
    approved: '已审核',
    pending_review: '待审核',
    not_configured: '未配置',
    disabled: '已禁用',
    mock_only: '模拟契约',
    pending_verification: '待 DNS 验证',
    connected: '已连接',
    verified: '已验证',
  },
  actions: {
    saveDraft: '保存草稿',
    publish: '发布网站',
    unpublish: '撤回发布',
    rollback: '回滚到此版本',
    copyUrl: '复制链接',
    copied: '已复制',
    verifyDomain: '验证 TXT 记录',
    addDomain: '绑定自定义域名',
    saveNexo: '保存连接授权',
    submitLead: '提交咨询 / RFQ',
    backToFactory: '返回建站工厂',
  },
  sections: {
    home: '首页',
    about: '关于我们',
    products: '产品与服务',
    catalogue: '产品手册',
    gallery: '图库',
    projects: '项目与能力',
    news: '新闻动态',
    recruitment: '人才招聘',
    contact: '联系与询价',
  },
  fields: {
    siteTitle: '网站标题',
    tagline: '简短口号',
    slug: '路径 (/site/:slug)',
    aboutSummary: '企业简介',
    heroHeadline: '主标题',
    heroSubheadline: '副标题',
    phone: '联系电话',
    zalo: 'Zalo 联系方式',
    facebook: 'Facebook 主页 (HTTPS)',
    email: '公开联系邮箱',
    address: '公开办公地址',
    primaryColor: '主色调',
    accentColor: '强调色',
    fontFamily: '安全字体',
    logoUrl: 'Logo 链接 (HTTPS)',
    bannerUrl: '横幅链接 (HTTPS)',
    seoTitle: 'SEO 标题',
    seoDescription: 'SEO 描述',
    customDomain: '自定义域名（例：www.company.com）',
    dnsTxtHint: '启用前请添加以下 DNS TXT 记录验证域名所有权：',
    leadName: '姓名',
    leadEmail: '邮箱',
    leadPhone: '电话',
    leadCompany: '公司名称',
    leadMessage: '咨询 / RFQ 详情',
    leadConsent: '我同意将联系信息发送给该企业以处理咨询或报价请求。',
    externalId: '外部系统 ID',
    consentScope: '授权数据范围',
  },
  messages: {
    savedOk: '草稿已安全保存（已自动过滤 HTML/JS）。',
    publishedOk: '网站已公开发布。',
    unpublishedOk: '网站已下线（已禁止搜索引擎收录）。',
    rollbackOk: '内容已回滚至所选版本。',
    leadSentOk: '咨询 / RFQ 已提交给该企业。',
    leadConsentRequired: '提交前请勾选隐私同意选项。',
    draftNoindexWarning: '草稿与未发布站点始终标记 noindex 且不包含在公开站点地图中。',
    safeContentNote: '建站器仅保存结构化纯文本 — 严禁任意 JavaScript 与原始 HTML。',
    privateKycExcluded: '内部法务文件、KYC 资料与审核备注绝不会在公开网站显示。',
    nexoHonestNotice: '诚实状态：所有 NEXO 连接当前为未配置契约状态（live sync = false），不跨域共享令牌。',
    domainTokenNote: '已预留域名所有权验证结构防止域名劫持（自动激活默认关闭）。',
    noLeadsYet: '该网站暂无咨询 / RFQ 记录。',
    noRevisionsYet: '暂无历史版本记录。',
    siteNotFoundTitle: '未找到企业网站',
    siteNotFoundDesc: '该路径不存在或已被暂停。',
    siteDraftLockedTitle: '网站处于草稿模式',
    siteDraftLockedDesc: '企业主尚未将此网站公开发布。',
    emptyProductsNote: '暂无已确认的产品或服务，企业主可从 BIZBOX 店铺关联内容。',
  },
  adminTab: {
    title: '建站工厂与 NEXO 管理',
    subtitle: '管理企业网站、12 套行业模板、域名、免费版配额与 NEXO 连接状态。',
    totalWebsites: '网站总数',
    draftCount: '草稿数',
    publishedCount: '已发布',
    suspendedCount: '已暂停',
    templatesCount: '行业模板',
    domainsVerified: '已验证域名',
    leadsCaptured: '线索 / RFQ',
    quotasTitle: '免费版配额',
    moderationTitle: '网站列表与内容审核',
    nexoTitle: 'NEXO 生态契约状态',
    openFactoryBtn: '打开建站工厂',
    suspendAction: '暂停',
    restoreAction: '恢复',
  },
  cta: {
    callNow: '立即致电',
    chatZalo: '联系 Zalo',
    visitFacebook: 'Facebook',
    sendRfq: '发送询价',
    viewStorefront: '查看 BIZBOX 店铺',
  },
  v261: {
    previewDraft: '预览草稿',
    serverApprovedBadge: '服务端已核验通过',
    serverUnapprovedBadge: '服务端尚未审核通过',
    supabasePersistenceBanner: '已启用 Supabase 真实持久化存储（服务端核验审核与归属权限）。真实计费与 NEXO 实时同步保持关闭。',
    priorityNexoTitle: '4 个优先 NEXO 生态连接',
    priorityNexoSubtitle: '核心生态接口契约 — 默认未配置且关闭实时同步。',
    otherNexoTitle: '其他 4 个生态契约',
    sharedPublicTitle: '网站与店铺共享的公开企业字段',
    sharedPublicItems: ['企业公开显示名称', '所在省市与公开联系地址', '商务电话、Zalo 与邮箱', '已审核的 Logo、横幅与产品目录', 'BIZBOX 店铺链接与认证徽章'],
    excludedPrivateTitle: '严禁公开的内部与 KYC 字段',
    excludedPrivateItems: ['营业执照与内部 KYC 档案', '证件号码及敏感法人信息', '后台审核记录与管理备注', '登录令牌及 API/Webhook 密钥', '财务、支付与 ERP 内部数据'],
    consentOn: '授权共享：开启',
    consentOff: '授权共享：关闭',
    previewBannerNote: '仅限企业主或管理员使用的草稿预览模式（noindex,nofollow）。',
    authRequiredForPreview: '请使用企业主账号登录以预览草稿网站。',
  },
};

const JA: V26TranslationSet = {
  badge: 'V26.1 • ウェブサイトファクトリー & NEXO エコシステム',
  pageTitle: 'Business Website Factory',
  pageSubtitle: '1企業・1サイト・1ストア・1エコシステム。',
  freePlanTitle: '無料ベーシックサイトプラン',
  freePlanDesc: '承認済み企業ごとに BIZBOX 共通基盤上で基本サイトを1件無料提供します。クレジットカード不要。',
  freePlanBadge: '0円 • 無料ベーシック',
  noCardRequired: '無料 • カード不要',
  demoBanner: 'DEMO サンドボックス — 未公開・課金なし・NEXO リアルタイム同期オフ。',
  selectTenant: 'テスト企業を選択 (Customer Zero)',
  customerZeroLabel: 'テスト企業',
  testFixtureNotice: 'テナントごとに分離されたテストデータです。架空の売上・商品・法的表示はありません。',
  provisionBtn: '無料下書きサイトを作成',
  provisioning: '作成中...',
  provisionedDraftNotice: '下書きサイトを作成しました（重複作成防止済み）。',
  duplicateBlockedNotice: 'この企業には既に無料サイトがあります — 重複はブロックされます。',
  unapprovedBlockedNotice: '未承認企業は自動公開できません。',
  tabs: {
    overview: '概要',
    templates: '12 テンプレート',
    editor: 'CMS コンテンツ',
    branding: 'ブランド設定',
    domains: 'ドメイン',
    seo: 'SEO・サイトマップ',
    revisions: '履歴・ロールバック',
    leads: 'リード / RFQ',
    nexo: 'NEXO 連携',
  },
  preview: {
    title: 'ライブプレビュー',
    desktop: 'PC',
    mobile: 'モバイル',
    openPublic: '/site を開く',
    openStorefront: 'BIZBOX ストア',
    openBusiness360: '360° プロフィール & QR',
    qrTitle: 'サイト QR コード',
    qrHint: 'スキャンして企業サイトを表示・共有できます。',
  },
  status: {
    draft: '下書き',
    published: '公開中',
    unpublished: '非公開',
    suspended: '停止中',
    approved: '承認済み',
    pending_review: '審査待ち',
    not_configured: '未設定',
    disabled: '無効',
    mock_only: '契約モック',
    pending_verification: 'DNS 認証待ち',
    connected: '接続済み',
    verified: '認証済み',
  },
  actions: {
    saveDraft: '下書き保存',
    publish: 'サイトを公開',
    unpublish: '非公開にする',
    rollback: 'この版へ戻す',
    copyUrl: 'URL をコピー',
    copied: 'コピー完了',
    verifyDomain: 'TXT 認証を確認',
    addDomain: '独自ドメイン登録',
    saveNexo: '連携同意を保存',
    submitLead: 'お問い合わせ / RFQ 送信',
    backToFactory: 'Website Factory へ戻る',
  },
  sections: {
    home: 'ホーム',
    about: '会社概要',
    products: '製品・サービス',
    catalogue: 'カタログ',
    gallery: 'ギャラリー',
    projects: '実績・能力',
    news: 'ニュース',
    recruitment: '採用情報',
    contact: 'お問い合わせ・RFQ',
  },
  fields: {
    siteTitle: 'サイトタイトル',
    tagline: 'タグライン',
    slug: 'パス (/site/:slug)',
    aboutSummary: '企業紹介',
    heroHeadline: 'メイン見出し',
    heroSubheadline: 'サブ見出し',
    phone: '電話番号',
    zalo: 'Zalo 連絡先',
    facebook: 'Facebook ページ (HTTPS)',
    email: '公開メール',
    address: '公開所在地',
    primaryColor: 'メインカラー',
    accentColor: 'アクセントカラー',
    fontFamily: '安全フォント',
    logoUrl: 'ロゴ URL (HTTPS)',
    bannerUrl: 'バナー URL (HTTPS)',
    seoTitle: 'SEO タイトル',
    seoDescription: 'SEO 説明文',
    customDomain: '独自ドメイン (例: www.company.jp)',
    dnsTxtHint: '有効化前に以下の DNS TXT レコードを追加して所有権を確認してください:',
    leadName: 'お名前',
    leadEmail: 'メールアドレス',
    leadPhone: '電話番号',
    leadCompany: '会社名',
    leadMessage: 'お問い合わせ / RFQ 内容',
    leadConsent: 'お問い合わせ対応のため、本企業へ連絡先を送信することに同意します。',
    externalId: '外部システム ID',
    consentScope: '許可データ範囲',
  },
  messages: {
    savedOk: '下書きを安全に保存しました（HTML/JS を自動除去）。',
    publishedOk: 'サイトを公開しました。',
    unpublishedOk: 'サイトを非公開にしました（検索インデックス除外）。',
    rollbackOk: '選択した版へ内容を復元しました。',
    leadSentOk: 'お問い合わせ / RFQ を記録しました。',
    leadConsentRequired: '送信前に同意チェックボックスを選択してください。',
    draftNoindexWarning: '下書き・非公開サイトは常に noindex となり公開サイトマップに含まれません。',
    safeContentNote: '安全な構造化テキストのみ保存します。任意の JavaScript / 生 HTML は禁止です。',
    privateKycExcluded: '内部法務資料・KYC 書類・審査メモは公開サイトに表示されません。',
    nexoHonestNotice: 'NEXO 連携はすべて未設定の契約準備状態（live sync = false）です。ドメイン間のトークン共有はありません。',
    domainTokenNote: 'ドメイン乗っ取り防止のための所有権確認スキーマを準備済みです（自動有効化はオフ）。',
    noLeadsYet: 'このサイトへのお問い合わせ / RFQ はまだありません。',
    noRevisionsYet: '保存済み履歴はまだありません。',
    siteNotFoundTitle: '企業サイトが見つかりません',
    siteNotFoundDesc: 'この URL は存在しないか停止されています。',
    siteDraftLockedTitle: 'サイトは下書きモードです',
    siteDraftLockedDesc: '企業オーナーはまだこのサイトを公開していません。',
    emptyProductsNote: '確定済みの製品・サービスはまだありません。BIZBOX ストアから連携できます。',
  },
  adminTab: {
    title: 'Website Factory & NEXO 管理',
    subtitle: '企業サイト、12テンプレート、ドメイン、無料枠、NEXO 接続状態を監視します。',
    totalWebsites: '総サイト数',
    draftCount: '下書き',
    publishedCount: '公開中',
    suspendedCount: '停止中',
    templatesCount: 'テンプレート',
    domainsVerified: '認証ドメイン',
    leadsCaptured: 'リード / RFQ',
    quotasTitle: '無料プラン上限',
    moderationTitle: 'サイト一覧・モデレーション',
    nexoTitle: 'NEXO エコシステム契約状態',
    openFactoryBtn: 'Website Factory を開く',
    suspendAction: '停止',
    restoreAction: '再開',
  },
  cta: {
    callNow: '電話する',
    chatZalo: 'Zalo で連絡',
    visitFacebook: 'Facebook',
    sendRfq: 'RFQ 送信',
    viewStorefront: 'BIZBOX ストアを見る',
  },
  v261: {
    previewDraft: '下書きをプレビュー',
    serverApprovedBadge: 'サーバー承認確認済み',
    serverUnapprovedBadge: 'サーバー未承認',
    supabasePersistenceBanner: 'Supabase 本番永続化に接続済み（サーバー側で承認・所有権を確認）。実課金および NEXO ライブ同期は OFF です。',
    priorityNexoTitle: '優先 NEXO 連携（4件）',
    priorityNexoSubtitle: '主要エコシステム連携契約 — 既定では未設定かつライブ同期無効。',
    otherNexoTitle: 'その他のエコシステム契約（4件）',
    sharedPublicTitle: 'ウェブサイトとストア間で共有される公開項目',
    sharedPublicItems: ['公開企業表示名', '都道府県および公開連絡先住所', '法人電話・Zalo・メール', '承認済みロゴ・バナー・商品カタログ', 'BIZBOX ストアリンクおよび認証バッジ'],
    excludedPrivateTitle: '公開を厳禁する内部・KYC 項目',
    excludedPrivateItems: ['営業許可証・内部 KYC 書類', '身分証明書番号・代表者の機密情報', '審査履歴・管理者メモ', 'セッショントークン・API/Webhook 鍵', '財務・決済・ERP 内部データ'],
    consentOn: '共有同意：オン',
    consentOff: '共有同意：オフ',
    previewBannerNote: '企業オーナー・管理者専用の下書きプレビューモード（noindex,nofollow）。',
    authRequiredForPreview: 'この下書きをプレビューするには企業オーナーでログインしてください。',
  },
};

const KO: V26TranslationSet = {
  badge: 'V26.1 • 웹사이트 팩토리 & NEXO 생태계',
  pageTitle: 'Business Website Factory',
  pageSubtitle: '하나의 기업 – 하나의 웹사이트 – 하나의 스토어 – 하나의 생태계.',
  freePlanTitle: '무료 기본 웹사이트 플랜',
  freePlanDesc: '승인된 모든 기업은 카드 등록 없이 BIZBOX 공통 인프라에서 무료 기본 웹사이트 1개를 제공받습니다.',
  freePlanBadge: '0원 • 기본 무료',
  noCardRequired: '결제 없음 • 카드 불필요',
  demoBanner: 'DEMO 샌드박스 — 미공개, 결제 비활성, NEXO 실시간 동기화 오프.',
  selectTenant: '테스트 기업 선택 (Customer Zero)',
  customerZeroLabel: '테스트 기업',
  testFixtureNotice: '기업별로 분리된 테스트 데이터이며 허위 매출·제품·법적 주장을 포함하지 않습니다.',
  provisionBtn: '무료 초안 웹사이트 생성',
  provisioning: '생성 중...',
  provisionedDraftNotice: '초안 웹사이트가 생성되었습니다(중복 방지 적용).',
  duplicateBlockedNotice: '이미 무료 웹사이트가 존재하여 중복 생성이 차단되었습니다.',
  unapprovedBlockedNotice: '미승인 기업은 자동으로 공개할 수 없습니다.',
  tabs: {
    overview: '개요',
    templates: '12개 템플릿',
    editor: 'CMS 콘텐츠',
    branding: '브랜딩',
    domains: '도메인',
    seo: 'SEO & 사이트맵',
    revisions: '이력 & 복구',
    leads: '리드 / RFQ',
    nexo: 'NEXO 연결',
  },
  preview: {
    title: '실시간 미리보기',
    desktop: '데스크톱',
    mobile: '모바일',
    openPublic: '/site 열기',
    openStorefront: 'BIZBOX 스토어',
    openBusiness360: '360° 프로필 & QR',
    qrTitle: '웹사이트 QR 코드',
    qrHint: '스캔하여 기업 웹사이트를 열거나 명함처럼 공유하세요.',
  },
  status: {
    draft: '초안',
    published: '공개됨',
    unpublished: '비공개',
    suspended: '일시 중지',
    approved: '승인됨',
    pending_review: '검토 대기',
    not_configured: '미설정',
    disabled: '비활성',
    mock_only: '계약 모의',
    pending_verification: 'DNS 확인 대기',
    connected: '연결됨',
    verified: '확인됨',
  },
  actions: {
    saveDraft: '초안 저장',
    publish: '웹사이트 공개',
    unpublish: '공개 취소',
    rollback: '이 버전으로 복구',
    copyUrl: 'URL 복사',
    copied: '복사됨',
    verifyDomain: 'TXT 인증 확인',
    addDomain: '사용자 도메인 등록',
    saveNexo: '연결 동의 저장',
    submitLead: '문의 / RFQ 제출',
    backToFactory: 'Website Factory로 돌아가기',
  },
  sections: {
    home: '홈',
    about: '회사 소개',
    products: '제품 및 서비스',
    catalogue: '카탈로그',
    gallery: '갤러리',
    projects: '프로젝트 및 역량',
    news: '뉴스',
    recruitment: '채용',
    contact: '문의 및 RFQ',
  },
  fields: {
    siteTitle: '웹사이트 제목',
    tagline: '한 줄 슬로건',
    slug: '경로 (/site/:slug)',
    aboutSummary: '기업 소개',
    heroHeadline: '메인 헤드라인',
    heroSubheadline: '서브 헤드라인',
    phone: '전화번호',
    zalo: 'Zalo 연락처',
    facebook: 'Facebook 페이지 (HTTPS)',
    email: '공개 이메일',
    address: '공개 주소',
    primaryColor: '대표 색상',
    accentColor: '강조 색상',
    fontFamily: '안전 글꼴',
    logoUrl: '로고 URL (HTTPS)',
    bannerUrl: '배너 URL (HTTPS)',
    seoTitle: 'SEO 제목',
    seoDescription: 'SEO 설명',
    customDomain: '사용자 도메인 (예: www.company.kr)',
    dnsTxtHint: '활성화 전 소유권 확인을 위해 아래 DNS TXT 레코드를 추가하세요:',
    leadName: '이름',
    leadEmail: '이메일',
    leadPhone: '연락처',
    leadCompany: '회사명',
    leadMessage: '문의 / RFQ 내용',
    leadConsent: '상담 및 견적 응답을 위해 연락처를 본 기업에 제공하는 것에 동의합니다.',
    externalId: '외부 시스템 ID',
    consentScope: '허용 데이터 범위',
  },
  messages: {
    savedOk: '초안이 안전하게 저장되었습니다(HTML/JS 자동 제거).',
    publishedOk: '웹사이트가 공개되었습니다.',
    unpublishedOk: '웹사이트가 비공개로 전환되었습니다(검색 색인 차단).',
    rollbackOk: '선택한 버전으로 콘텐츠가 복구되었습니다.',
    leadSentOk: '문의 / RFQ가 성공적으로 기록되었습니다.',
    leadConsentRequired: '제출하기 전에 개인정보 동의 체크박스를 선택하세요.',
    draftNoindexWarning: '초안 및 비공개 사이트는 항상 noindex로 표시되며 공개 사이트맵에서 제외됩니다.',
    safeContentNote: '구조화된 일반 텍스트만 저장하며 임의 JavaScript와 원본 HTML은 차단됩니다.',
    privateKycExcluded: '내부 법무 문서, KYC 파일, 심사 메모는 공개 웹사이트에 노출되지 않습니다.',
    nexoHonestNotice: '모든 NEXO 연동은 미설정 계약 준비 상태(live sync = false)이며 도메인 간 토큰을 공유하지 않습니다.',
    domainTokenNote: '도메인 탈취 방지를 위한 소유권 검증 스키마가 준비되었습니다(자동 활성화 비활성).',
    noLeadsYet: '아직 접수된 문의 / RFQ가 없습니다.',
    noRevisionsYet: '저장된 버전 이력이 없습니다.',
    siteNotFoundTitle: '기업 웹사이트를 찾을 수 없습니다',
    siteNotFoundDesc: '존재하지 않거나 일시 중지된 주소입니다.',
    siteDraftLockedTitle: '웹사이트가 초안 상태입니다',
    siteDraftLockedDesc: '기업 소유자가 아직 이 사이트를 공개하지 않았습니다.',
    emptyProductsNote: '확인된 제품이나 서비스가 아직 없습니다. BIZBOX 스토어에서 연동할 수 있습니다.',
  },
  adminTab: {
    title: 'Website Factory & NEXO 관리',
    subtitle: '기업 웹사이트, 12개 템플릿, 도메인, 무료 한도, NEXO 연동 상태를 관리합니다.',
    totalWebsites: '전체 웹사이트',
    draftCount: '초안',
    publishedCount: '공개됨',
    suspendedCount: '일시 중지',
    templatesCount: '템플릿',
    domainsVerified: '인증 도메인',
    leadsCaptured: '리드 / RFQ',
    quotasTitle: '무료 플랜 한도',
    moderationTitle: '웹사이트 목록 및 검수',
    nexoTitle: 'NEXO 생태계 계약 상태',
    openFactoryBtn: 'Website Factory 열기',
    suspendAction: '일시 중지',
    restoreAction: '복구',
  },
  cta: {
    callNow: '전화하기',
    chatZalo: 'Zalo 채팅',
    visitFacebook: 'Facebook',
    sendRfq: 'RFQ 보내기',
    viewStorefront: 'BIZBOX 스토어 보기',
  },
  v261: {
    previewDraft: '초안 미리보기',
    serverApprovedBadge: '서버 승인 확인됨',
    serverUnapprovedBadge: '서버 미승인',
    supabasePersistenceBanner: '실제 Supabase 저장소에 연결됨(서버 측 승인 및 소유권 검증). 실결제 및 NEXO 실시간 동기화는 OFF입니다.',
    priorityNexoTitle: '우선 NEXO 연동 4종',
    priorityNexoSubtitle: '핵심 생태계 계약 슬롯 — 기본 미설정 및 실시간 동기화 비활성.',
    otherNexoTitle: '기타 생태계 계약 4종',
    sharedPublicTitle: '웹사이트와 스토어 간 공유되는 공개 프로필 항목',
    sharedPublicItems: ['공개 기업 표시명', '지역 및 공개 연락처 주소', '비즈니스 전화, Zalo, 이메일', '승인된 로고, 배너 및 상품 카탈로그', 'BIZBOX 스토어 링크 및 인증 배지'],
    excludedPrivateTitle: '외부 공개가 엄격히 금지되는 내부·KYC 항목',
    excludedPrivateItems: ['사업자등록증 및 내부 KYC 문서', '신분증 번호 및 민감 대표자 정보', '심사 이력 및 관리자 메모', '세션 토큰 및 API/Webhook 키', '재무, 결제 및 ERP 내부 데이터'],
    consentOn: '공유 동의: 켜짐',
    consentOff: '공유 동의: 꺼짐',
    previewBannerNote: '기업 소유자 및 관리자 전용 초안 미리보기 모드 (noindex,nofollow).',
    authRequiredForPreview: '초안 웹사이트를 미리보려면 기업 소유자 계정으로 로그인하세요.',
  },
};

export const V26_I18N: Record<Locale, V26TranslationSet> = {
  vi: VI,
  en: EN,
  zh: ZH,
  ja: JA,
  ko: KO,
};

export function getV26Text(locale: Locale): V26TranslationSet {
  return V26_I18N[locale] ?? V26_I18N.vi;
}
