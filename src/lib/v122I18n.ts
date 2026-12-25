/**
 * BIZBOX 360 V12.2 — Pure-Language Localization Dictionary (vi / en / zh / ja)
 *
 * Ensures every label, heading, status, tab, button, and disclosure renders purely
 * in the selected language with zero cross-language leakage.
 */
import type { Locale } from '../data/types';

export interface PureV122Text {
  demoNotice: string;
  eightPillarsTitle: string;
  pillars: {
    marketplace: string;
    atlas: string;
    network: string;
    trade: string;
    space: string;
    trust: string;
    community: string;
    bi: string;
  };
  sixActionsTitle: string;
  sixActions: { label: string; desc: string; path: string }[];
  timelineTitle: string;
  timelineEmpty: string;
  office: {
    title: string;
    subtitle: string;
    allCategories: string;
    tabSpaces: string;
    tabBookings: string;
    tabDashboards: string;
    tabConnectors: string;
    billingHourly: string;
    billingDaily: string;
    billingMonthly: string;
    billingYearly: string;
    bookSample: string;
    approveCommission: string;
    disputeCommission: string;
    depositLabel: string;
    serviceFeeLabel: string;
    totalEstimateLabel: string;
    capacityLabel: string;
    areaLabel: string;
    paymentDisabledNote: string;
    brokerStatus: Record<'none' | 'attributed' | 'approved' | 'disputed', string>;
    dashboardRoles: { landlord: string; operator: string; tenant: string; broker: string };
    connectorNote: string;
  };
  trust: {
    title: string;
    subtitle: string;
    tabBusiness: string;
    tabRepresentative: string;
    tabReviews: string;
    tabAppeals: string;
    insufficientEvidence: string;
    coverageLabel: string;
    confidenceLabel: string;
    versionLabel: string;
    updatedLabel: string;
    separateCommercialNote: string;
    submitReview: string;
    conflictDisclosed: string;
    noPurchaseGuarantee: string;
    commercialGroup: string;
    communityGroup: string;
  };
  community: {
    title: string;
    subtitle: string;
    tabEvents: string;
    tabCalendar: string;
    tabRoles: string;
    tabCompliance: string;
    registerAction: string;
    checkinAction: string;
    bloodGuardNotice: string;
    outdoorDemoNotice: string;
    outdoorOfficialNotice: string;
    noAutoRewardNotice: string;
    roles: Record<'organizer' | 'sponsor' | 'participant' | 'volunteer' | 'partner', string>;
    capacityLabel: string;
  };
  finance: {
    title: string;
    subtitle: string;
    tabRevenue: string;
    tabFunds: string;
    tabLedgers: string;
    tabApprovals: string;
    simulationBanner: string;
    grossRevenue: string;
    refunds: string;
    netRevenue: string;
    operatingCosts: string;
    grossMargin: string;
    contributionMargin: string;
    estProfit: string;
    allocationTotal: string;
    allocationMustBe100: string;
    approveAllocation: string;
    noMlmNotice: string;
    noRealMoneyNotice: string;
    allocationBuckets: Record<
      | 'operatingActivitiesPct'
      | 'platformDevelopmentPct'
      | 'reserveFundPct'
      | 'recognitionRewardsPct'
      | 'communityCsrPct'
      | 'unallocatedSurplusPct',
      string
    >;
    allocationAmountKeys: Record<'operating' | 'platform' | 'reserve' | 'rewards' | 'community' | 'unallocated', string>;
    ledgerStatus: Record<'draft' | 'approved_simulated' | 'rejected', string>;
  };
  common: {
    notConnected: string;
    rentalStages: Record<string, string>;
    confidenceLevels: Record<'high' | 'medium' | 'low' | 'insufficient', string>;
    moderationStatuses: Record<'verified_demo' | 'pending_review' | 'flagged_duplicate' | 'rejected', string>;
    appealStatuses: Record<'open' | 'under_review' | 'accepted_correction' | 'rejected', string>;
    eventStages: Record<string, string>;
    acceptCorrection: string;
    rejectAppeal: string;
    qrCountLabel: string;
    evidenceCountLabel: string;
    routedShowcaseTitle: string;
    routedShowcaseSub: string;
    routedProductsTab: string;
    routedServicesTab: string;
    productChannels: Record<'mall' | 'factory_direct' | 'wholesale' | 'clearance' | 'recurring' | 'group_buy', string>;
    serviceLanes: Record<'booking_slot' | 'rfq_quote' | 'recurring_contract' | 'project_room' | 'marketplace', string>;
    timelineItems: { title: string; detail: string; time: string; path: string }[];
  };
}

export const V122_TEXT: Record<Locale, PureV122Text> = {
  vi: {
    demoNotice: 'Chế độ trình diễn dữ liệu mẫu. Không phát sinh thanh toán hoặc giao dịch thực tế.',
    eightPillarsTitle: 'Tám trụ cột hệ sinh thái thống nhất',
    pillars: {
      marketplace: 'Chợ thương mại',
      atlas: 'Bản đồ doanh nghiệp',
      network: 'Mạng lưới doanh nhân',
      trade: 'Trung tâm giao thương',
      space: 'Văn phòng và Mặt bằng',
      trust: 'Tín nhiệm doanh nghiệp',
      community: 'Cộng đồng và Xã hội',
      bi: 'Phân tích kinh doanh',
    },
    sixActionsTitle: 'Sáu hành động trọng tâm cho doanh nghiệp',
    sixActions: [
      { label: 'Tìm sản phẩm và dịch vụ', desc: 'Mua sắm chính hãng, giá xưởng, sỉ và 18 gói dịch vụ phân luồng.', path: '/shopping' },
      { label: 'Tìm nhà cung cấp', desc: 'Đối chiếu 8 phân loại nhà cung cấp và năng lực đáp ứng.', path: '/commerce' },
      { label: 'Gửi yêu cầu kinh doanh', desc: 'Tách hạng mục tự động và gửi yêu cầu báo giá công khai hoặc kín.', path: '/one-request' },
      { label: 'Tìm đối tác kinh doanh', desc: 'Kết nối theo ngành, địa bàn, năng lực có giải thích rõ ràng.', path: '/network-growth' },
      { label: 'Khám phá cơ hội giao thương', desc: 'Cơ hội phân phối, thuê văn phòng, sự kiện và kết nối chuỗi cung ứng.', path: '/office-space' },
      { label: 'Quản lý doanh nghiệp', desc: 'Định danh thống nhất, tín nhiệm, tài chính mô phỏng và quản trị dữ liệu.', path: '/command-center' },
    ],
    timelineTitle: 'Dòng thời gian hoạt động hợp nhất',
    timelineEmpty: 'Chưa có hoạt động nào trong tổ chức.',
    office: {
      title: 'Văn phòng, Mặt bằng và Thuê thiết bị',
      subtitle: 'Quy trình thuê 12 bước cho 14 loại không gian và thiết bị thương mại, chống trùng lịch và ghi nhận hoa hồng minh bạch.',
      allCategories: 'Tất cả danh mục',
      tabSpaces: 'Danh sách mặt bằng',
      tabBookings: 'Quản lý đặt thuê',
      tabDashboards: 'Bảng điều khiển 4 vai trò',
      tabConnectors: 'Hợp đồng kết nối thử nghiệm',
      billingHourly: 'Theo giờ',
      billingDaily: 'Theo ngày',
      billingMonthly: 'Theo tháng',
      billingYearly: 'Theo năm',
      bookSample: 'Tạo giữ chỗ mẫu',
      approveCommission: 'Duyệt hoa hồng',
      disputeCommission: 'Đánh dấu tranh chấp',
      depositLabel: 'Tiền đặt cọc dự kiến',
      serviceFeeLabel: 'Phí dịch vụ và hạ tầng',
      totalEstimateLabel: 'Tổng chi phí dự kiến',
      capacityLabel: 'Sức chứa',
      areaLabel: 'Diện tích',
      paymentDisabledNote: 'Thanh toán và chi trả hoa hồng môi giới đang tắt trong chế độ trình diễn.',
      brokerStatus: {
        none: 'Không qua môi giới',
        attributed: 'Đã ghi nhận môi giới',
        approved: 'Đã duyệt hoa hồng',
        disputed: 'Đang tranh chấp',
      },
      dashboardRoles: {
        landlord: 'Chủ mặt bằng',
        operator: 'Đơn vị vận hành',
        tenant: 'Bên thuê',
        broker: 'Môi giới',
      },
      connectorNote: 'Hợp đồng thử nghiệm chưa kết nối trực tiếp; trạng thái xác minh kết nối đang tắt.',
    },
    trust: {
      title: 'Hệ thống Tín nhiệm Doanh nghiệp 2.0',
      subtitle: 'Đánh giá dựa trên bằng chứng xác thực qua 10 tiêu chí riêng cho doanh nghiệp và người đại diện có đồng thuận.',
      tabBusiness: 'Hồ sơ doanh nghiệp',
      tabRepresentative: 'Người đại diện',
      tabReviews: 'Đánh giá và Xác minh',
      tabAppeals: 'Khiếu nại và Kiểm duyệt',
      insufficientEvidence: 'Chưa đủ bằng chứng',
      coverageLabel: 'Độ phủ bằng chứng',
      confidenceLabel: 'Mức độ tin cậy',
      versionLabel: 'Phiên bản tính',
      updatedLabel: 'Cập nhật lần cuối',
      separateCommercialNote: 'Độ tin cậy thương mại luôn tách biệt hoàn toàn với mức độ tham gia cộng đồng.',
      submitReview: 'Gửi đánh giá mẫu',
      conflictDisclosed: 'Đã khai báo xung đột lợi ích',
      noPurchaseGuarantee: 'Không cho phép mua điểm tín nhiệm và không công khai dữ liệu nhạy cảm.',
      commercialGroup: 'Nhóm độ tin cậy thương mại',
      communityGroup: 'Nhóm đóng góp cộng đồng',
    },
    community: {
      title: 'Cộng đồng, Sự kiện và Tác động xã hội',
      subtitle: 'Quản lý vòng đời sự kiện 8 bước cho 15 loại chương trình doanh nghiệp và cộng đồng.',
      tabEvents: 'Danh sách chương trình',
      tabCalendar: 'Lịch hoạt động',
      tabRoles: 'Vai trò tham gia',
      tabCompliance: 'Quy tắc an toàn',
      registerAction: 'Đăng ký tham gia',
      checkinAction: 'Điểm danh mã vạch',
      bloodGuardNotice: 'Chương trình hiến máu tuyệt đối không thu thập hồ sơ y tế và không trả tiền khuyến khích.',
      outdoorDemoNotice: 'Lộ trình trình diễn mẫu — chưa phải lộ trình chính thức đã được cấp phép.',
      outdoorOfficialNotice: 'Lộ trình đã được xác nhận chính thức.',
      noAutoRewardNotice: 'Ghi nhận đóng góp cộng đồng không tự động sinh thưởng tài chính.',
      roles: {
        organizer: 'Ban tổ chức',
        sponsor: 'Nhà tài trợ',
        participant: 'Người tham dự',
        volunteer: 'Tình nguyện viên',
        partner: 'Đối tác',
      },
      capacityLabel: 'Số lượng tham gia',
    },
    finance: {
      title: 'Động cơ Doanh thu 2.0 và Quản trị Quỹ',
      subtitle: 'Mô phỏng 10 dòng doanh thu, biên lợi nhuận và 4 sổ quỹ kế toán độc lập theo tổng phân bổ đúng 100%.',
      tabRevenue: 'Mô phỏng 10 dòng doanh thu',
      tabFunds: 'Kịch bản phân bổ 100%',
      tabLedgers: '4 sổ quỹ độc lập',
      tabApprovals: 'Kiểm duyệt hai bước',
      simulationBanner: 'Toàn bộ số liệu dưới đây là mô phỏng tài chính minh họa, không phải chính sách đã duyệt.',
      grossRevenue: 'Doanh thu gộp',
      refunds: 'Hoàn trả',
      netRevenue: 'Doanh thu thuần',
      operatingCosts: 'Chi phí vận hành',
      grossMargin: 'Biên lợi nhuận gộp',
      contributionMargin: 'Biên đóng góp',
      estProfit: 'Lợi nhuận ước tính',
      allocationTotal: 'Tổng tỷ lệ phân bổ',
      allocationMustBe100: 'Tổng tỷ lệ phân bổ bắt buộc phải đúng bằng 100%.',
      approveAllocation: 'Phê duyệt độc lập',
      noMlmNotice: 'Nghiêm cấm mô hình đa cấp và trả thưởng tài chính theo tuyển dụng.',
      noRealMoneyNotice: 'Chưa kích hoạt thu quỹ thật, gọi vốn, quyên góp hay chi trả thưởng thực tế.',
      allocationBuckets: {
        operatingActivitiesPct: 'Hoạt động vận hành',
        platformDevelopmentPct: 'Phát triển nền tảng',
        reserveFundPct: 'Quỹ dự phòng',
        recognitionRewardsPct: 'Ghi nhận và khen thưởng',
        communityCsrPct: 'Cộng đồng và xã hội',
        unallocatedSurplusPct: 'Thặng dư chưa phân bổ',
      },
      allocationAmountKeys: {
        operating: 'Vận hành',
        platform: 'Phát triển nền tảng',
        reserve: 'Dự phòng',
        rewards: 'Khen thưởng',
        community: 'Cộng đồng',
        unallocated: 'Chưa phân bổ',
      },
      ledgerStatus: {
        draft: 'Bản nháp',
        approved_simulated: 'Đã duyệt mô phỏng',
        rejected: 'Đã từ chối',
      },
    },
    common: {
      notConnected: 'Chưa kết nối trực tiếp',
      rentalStages: {
        search: 'Tìm kiếm',
        compare: 'So sánh',
        availability_check: 'Kiểm tra trống',
        viewing_requested: 'Hẹn khảo sát',
        quotation_received: 'Đã nhận báo giá',
        negotiation: 'Đàm phán',
        reserved: 'Đã giữ chỗ',
        contracted: 'Đã ký hợp đồng',
        handover: 'Bàn giao',
        service_management: 'Vận hành dịch vụ',
        renewal: 'Gia hạn',
        review: 'Đánh giá',
      },
      confidenceLevels: {
        high: 'Cao',
        medium: 'Trung bình',
        low: 'Thấp',
        insufficient: 'Chưa đủ bằng chứng',
      },
      moderationStatuses: {
        verified_demo: 'Đã xác minh mẫu',
        pending_review: 'Chờ rà soát',
        flagged_duplicate: 'Cảnh báo trùng lặp',
        rejected: 'Đã từ chối',
      },
      appealStatuses: {
        open: 'Đang mở',
        under_review: 'Đang xem xét',
        accepted_correction: 'Chấp nhận điều chỉnh',
        rejected: 'Đã bác bỏ',
      },
      eventStages: {
        proposal: 'Đề xuất',
        approval: 'Phê duyệt',
        publication: 'Công bố',
        registration: 'Mở đăng ký',
        participation: 'Đang diễn ra',
        evidence_verification: 'Xác minh bằng chứng',
        impact_reporting: 'Báo cáo tác động',
        feedback: 'Phản hồi',
      },
      acceptCorrection: 'Chấp nhận điều chỉnh',
      rejectAppeal: 'Bác bỏ khiếu nại',
      qrCountLabel: 'Đã điểm danh',
      evidenceCountLabel: 'Số bằng chứng',
      routedShowcaseTitle: 'Danh mục sản phẩm và dịch vụ phân luồng mẫu',
      routedShowcaseSub: '24 mặt hàng theo 6 kênh mua sắm và 18 gói dịch vụ theo 5 luồng điều phối trên toàn quốc (dữ liệu mẫu trình diễn).',
      routedProductsTab: '24 sản phẩm phân luồng',
      routedServicesTab: '18 dịch vụ phân luồng',
      productChannels: {
        mall: 'Gian hàng chính hãng',
        factory_direct: 'Trực tiếp nhà máy',
        wholesale: 'Mua sỉ doanh nghiệp',
        clearance: 'Thanh lý tuần hoàn',
        recurring: 'Cung ứng định kỳ',
        group_buy: 'Mua chung tòa nhà',
      },
      serviceLanes: {
        booking_slot: 'Đặt lịch trực tiếp',
        rfq_quote: 'Gửi yêu cầu báo giá',
        recurring_contract: 'Hợp đồng định kỳ',
        project_room: 'Phòng dự án phối hợp',
        marketplace: 'Chợ dịch vụ',
      },
      timelineItems: [
        { title: 'Giữ chỗ phòng họp mẫu Q3', detail: 'Chống trùng lịch đã kích hoạt, chờ duyệt hoa hồng môi giới độc lập.', time: 'Hôm nay', path: '/office-space' },
        { title: 'Cập nhật hồ sơ tín nhiệm mẫu', detail: 'Tách biệt điểm thương mại và cộng đồng; hồ sơ thiếu bằng chứng giữ trống.', time: 'Hôm qua', path: '/trust-v2' },
        { title: 'Mở đăng ký chương trình cộng đồng', detail: 'Chiến dịch hiến máu và chạy thiện nguyện tuân thủ quy tắc an toàn.', time: '2 ngày trước', path: '/community-events' },
        { title: 'Đối soát phân bổ quỹ mô phỏng', detail: 'Kịch bản minh họa đúng 100% trên 4 sổ quỹ kế toán tách biệt.', time: '3 ngày trước', path: '/revenue-fund' },
      ],
    },
  },
  en: {
    demoNotice: 'Demonstration mode using synthetic sample data. No real payments or commercial transactions occur.',
    eightPillarsTitle: 'Eight Unified Ecosystem Pillars',
    pillars: {
      marketplace: 'Marketplace',
      atlas: 'Business Atlas',
      network: 'Business Network',
      trade: 'Trade Center',
      space: 'Office and Space',
      trust: 'Business Trust',
      community: 'Community and Impact',
      bi: 'Business Intelligence',
    },
    sixActionsTitle: 'Six Primary Business Actions',
    sixActions: [
      { label: 'Find products and services', desc: 'Official brands, factory direct, wholesale, and 18 routed service packages.', path: '/shopping' },
      { label: 'Find suppliers', desc: 'Compare 8 supplier classifications and verified capabilities.', path: '/commerce' },
      { label: 'Submit business requirements', desc: 'Auto-split needs and launch public or private quotation requests.', path: '/one-request' },
      { label: 'Find business partners', desc: 'Explainable matching by industry, region, and capability.', path: '/network-growth' },
      { label: 'Explore business opportunities', desc: 'Distribution, commercial spaces, events, and supply chain links.', path: '/office-space' },
      { label: 'Manage my business', desc: 'Unified identity, trust evidence, financial simulations, and data controls.', path: '/command-center' },
    ],
    timelineTitle: 'Unified Business Activity Timeline',
    timelineEmpty: 'No activity recorded for this organization yet.',
    office: {
      title: 'Office, Commercial Space, and Equipment Rental',
      subtitle: 'Unified 12-stage rental workflow across 14 space and equipment categories with overlap prevention and broker attribution.',
      allCategories: 'All categories',
      tabSpaces: 'Space listings',
      tabBookings: 'Booking workflow',
      tabDashboards: 'Four-role dashboards',
      tabConnectors: 'Sandbox connector contracts',
      billingHourly: 'Hourly',
      billingDaily: 'Daily',
      billingMonthly: 'Monthly',
      billingYearly: 'Yearly',
      bookSample: 'Create sample reservation',
      approveCommission: 'Approve commission',
      disputeCommission: 'Flag dispute',
      depositLabel: 'Estimated deposit',
      serviceFeeLabel: 'Service and utility charges',
      totalEstimateLabel: 'Estimated total',
      capacityLabel: 'Capacity',
      areaLabel: 'Floor area',
      paymentDisabledNote: 'Payments and broker payouts are disabled in demonstration mode.',
      brokerStatus: {
        none: 'Direct (no broker)',
        attributed: 'Broker attributed',
        approved: 'Commission approved',
        disputed: 'Disputed',
      },
      dashboardRoles: {
        landlord: 'Landlord',
        operator: 'Operator',
        tenant: 'Tenant',
        broker: 'Broker',
      },
      connectorNote: 'Sandbox contracts are not live-connected; verified connection remains disabled.',
    },
    trust: {
      title: 'Business Trust 2.0',
      subtitle: 'Evidence-based evaluation across 10 separate dimensions for businesses and consenting representatives.',
      tabBusiness: 'Business profiles',
      tabRepresentative: 'Representatives',
      tabReviews: 'Reviews and verification',
      tabAppeals: 'Appeals and moderation',
      insufficientEvidence: 'Insufficient evidence',
      coverageLabel: 'Evidence coverage',
      confidenceLabel: 'Confidence level',
      versionLabel: 'Calculation version',
      updatedLabel: 'Last updated',
      separateCommercialNote: 'Commercial reliability is always kept strictly separate from community participation.',
      submitReview: 'Submit sample review',
      conflictDisclosed: 'Conflict of interest disclosed',
      noPurchaseGuarantee: 'Trust scores cannot be purchased, and sensitive personal or financial data is never exposed.',
      commercialGroup: 'Commercial reliability dimensions',
      communityGroup: 'Community participation dimensions',
    },
    community: {
      title: 'Community, Events, and Social Impact',
      subtitle: 'Eight-stage event lifecycle supporting 15 business and community program types.',
      tabEvents: 'Programs',
      tabCalendar: 'Calendar',
      tabRoles: 'Participant roles',
      tabCompliance: 'Safety rules',
      registerAction: 'Register',
      checkinAction: 'Confirm check-in',
      bloodGuardNotice: 'Blood donation campaigns never collect medical records or offer financial incentives.',
      outdoorDemoNotice: 'Demonstration route only — not an officially permitted route.',
      outdoorOfficialNotice: 'Officially verified route.',
      noAutoRewardNotice: 'Community recognition never automatically generates financial rewards.',
      roles: {
        organizer: 'Organizer',
        sponsor: 'Sponsor',
        participant: 'Participant',
        volunteer: 'Volunteer',
        partner: 'Partner',
      },
      capacityLabel: 'Attendance capacity',
    },
    finance: {
      title: 'Revenue Engine 2.0 and Fund Governance',
      subtitle: 'Simulate 10 revenue streams, profit margins, and 4 segregated accounting ledgers with strict 100% allocation.',
      tabRevenue: 'Ten revenue streams',
      tabFunds: 'Allocation scenario',
      tabLedgers: 'Four segregated ledgers',
      tabApprovals: 'Dual-control approvals',
      simulationBanner: 'All figures shown are illustrative simulations, not approved financial policy.',
      grossRevenue: 'Gross revenue',
      refunds: 'Refunds',
      netRevenue: 'Net revenue',
      operatingCosts: 'Operating costs',
      grossMargin: 'Gross margin',
      contributionMargin: 'Contribution margin',
      estProfit: 'Estimated profit',
      allocationTotal: 'Total allocation',
      allocationMustBe100: 'Allocation percentages must equal exactly 100%.',
      approveAllocation: 'Independent approval',
      noMlmNotice: 'Multi-level marketing and recruitment-based financial rewards are prohibited.',
      noRealMoneyNotice: 'Live fund collection, pooling, donations, and payouts remain disabled.',
      allocationBuckets: {
        operatingActivitiesPct: 'Operating activities',
        platformDevelopmentPct: 'Platform development',
        reserveFundPct: 'Reserve fund',
        recognitionRewardsPct: 'Recognition and rewards',
        communityCsrPct: 'Community and CSR',
        unallocatedSurplusPct: 'Unallocated surplus',
      },
      allocationAmountKeys: {
        operating: 'Operating',
        platform: 'Platform',
        reserve: 'Reserve',
        rewards: 'Rewards',
        community: 'Community',
        unallocated: 'Unallocated',
      },
      ledgerStatus: {
        draft: 'Draft',
        approved_simulated: 'Approved (simulated)',
        rejected: 'Rejected',
      },
    },
    common: {
      notConnected: 'Not live-connected',
      rentalStages: {
        search: 'Search',
        compare: 'Compare',
        availability_check: 'Availability check',
        viewing_requested: 'Viewing requested',
        quotation_received: 'Quotation received',
        negotiation: 'Negotiation',
        reserved: 'Reserved',
        contracted: 'Contracted',
        handover: 'Handover',
        service_management: 'Service management',
        renewal: 'Renewal',
        review: 'Review',
      },
      confidenceLevels: {
        high: 'High',
        medium: 'Medium',
        low: 'Low',
        insufficient: 'Insufficient',
      },
      moderationStatuses: {
        verified_demo: 'Verified sample',
        pending_review: 'Pending review',
        flagged_duplicate: 'Duplicate flagged',
        rejected: 'Rejected',
      },
      appealStatuses: {
        open: 'Open',
        under_review: 'Under review',
        accepted_correction: 'Correction accepted',
        rejected: 'Rejected',
      },
      eventStages: {
        proposal: 'Proposal',
        approval: 'Approval',
        publication: 'Publication',
        registration: 'Registration',
        participation: 'Participation',
        evidence_verification: 'Evidence verification',
        impact_reporting: 'Impact reporting',
        feedback: 'Feedback',
      },
      acceptCorrection: 'Accept correction',
      rejectAppeal: 'Reject appeal',
      qrCountLabel: 'Checked in',
      evidenceCountLabel: 'Evidence count',
      routedShowcaseTitle: 'Routed Sample Products and Services',
      routedShowcaseSub: '24 sample products across 6 buying channels and 18 service packages across 5 routing lanes nationwide.',
      routedProductsTab: '24 routed products',
      routedServicesTab: '18 routed services',
      productChannels: {
        mall: 'Official mall',
        factory_direct: 'Factory direct',
        wholesale: 'Wholesale',
        clearance: 'Circular clearance',
        recurring: 'Recurring supply',
        group_buy: 'Building group buy',
      },
      serviceLanes: {
        booking_slot: 'Direct booking',
        rfq_quote: 'Quotation request',
        recurring_contract: 'Recurring contract',
        project_room: 'Project room',
        marketplace: 'Service marketplace',
      },
      timelineItems: [
        { title: 'Sample meeting room reserved', detail: 'Overlap guard active; broker commission pending dual-control approval.', time: 'Today', path: '/office-space' },
        { title: 'Sample trust profile evaluated', detail: 'Commercial and community scores separated; missing evidence stays blank.', time: 'Yesterday', path: '/trust-v2' },
        { title: 'Community program registration open', detail: 'Blood donation and charity run compliance checks enforced.', time: '2 days ago', path: '/community-events' },
        { title: 'Simulated fund allocation reconciled', detail: 'Illustrative scenario sums to exactly 100% across 4 segregated ledgers.', time: '3 days ago', path: '/revenue-fund' },
      ],
    },
  },
  zh: {
    demoNotice: '演示模式使用模拟示例数据，不产生真实付款或商业交易。',
    eightPillarsTitle: '八大一体化生态支柱',
    pillars: {
      marketplace: '商贸市场',
      atlas: '企业地图',
      network: '商业网络',
      trade: '交易中心',
      space: '办公与场地',
      trust: '企业信用',
      community: '社区与公益',
      bi: '商业智能',
    },
    sixActionsTitle: '企业六大核心操作',
    sixActions: [
      { label: '查找商品与服务', desc: '覆盖官方品牌、工厂直供、批发及18类分流服务。', path: '/shopping' },
      { label: '查找供应商', desc: '对比8类供应商身份及履约能力。', path: '/commerce' },
      { label: '提交采购需求', desc: '自动拆分需求并发起公开或定向询价。', path: '/one-request' },
      { label: '寻找商业伙伴', desc: '基于行业、地区与能力的可解释推荐。', path: '/network-growth' },
      { label: '探索商业机会', desc: '分销合作、商业空间、活动及供应链机会。', path: '/office-space' },
      { label: '管理我的企业', desc: '统一身份、信用证据、财务模拟与数据治理。', path: '/command-center' },
    ],
    timelineTitle: '统一商业活动时间线',
    timelineEmpty: '当前组织暂无活动记录。',
    office: {
      title: '办公空间、商业物业与设备租赁',
      subtitle: '覆盖14类空间与设备的12步租赁流程，防止重复预订并支持佣金归因管理。',
      allCategories: '全部分类',
      tabSpaces: '场地列表',
      tabBookings: '预订流程',
      tabDashboards: '四角色看板',
      tabConnectors: '沙盒接口契约',
      billingHourly: '按小时',
      billingDaily: '按天',
      billingMonthly: '按月',
      billingYearly: '按年',
      bookSample: '创建模拟预订',
      approveCommission: '批准佣金',
      disputeCommission: '标记争议',
      depositLabel: '预计押金',
      serviceFeeLabel: '服务与物业费',
      totalEstimateLabel: '预计总费用',
      capacityLabel: '容纳人数',
      areaLabel: '面积',
      paymentDisabledNote: '演示模式下已禁用付款与佣金结算。',
      brokerStatus: {
        none: '直租（无经纪）',
        attributed: '已归因经纪人',
        approved: '佣金已批准',
        disputed: '争议处理中',
      },
      dashboardRoles: {
        landlord: '业主',
        operator: '运营方',
        tenant: '租户',
        broker: '经纪人',
      },
      connectorNote: '沙盒契约尚未直连生产系统，实时连接状态保持关闭。',
    },
    trust: {
      title: '企业信用体系 2.0',
      subtitle: '基于真实证据对企业与授权代表进行10个独立维度的透明评估。',
      tabBusiness: '企业信用档案',
      tabRepresentative: '代表人档案',
      tabReviews: '评价与核验',
      tabAppeals: '申诉与审核',
      insufficientEvidence: '证据不足',
      coverageLabel: '证据覆盖率',
      confidenceLabel: '置信等级',
      versionLabel: '计算版本',
      updatedLabel: '最近更新',
      separateCommercialNote: '商业履约信用与社区公益参与始终严格分离。',
      submitReview: '提交示例评价',
      conflictDisclosed: '已披露利益冲突',
      noPurchaseGuarantee: '禁止购买信用分，且绝不公开敏感个人或财务信息。',
      commercialGroup: '商业可靠度维度',
      communityGroup: '社区参与维度',
    },
    community: {
      title: '社区、活动与社会影响',
      subtitle: '支持15类商业与公益活动的8步全生命周期管理。',
      tabEvents: '活动列表',
      tabCalendar: '活动日历',
      tabRoles: '参与角色',
      tabCompliance: '安全规范',
      registerAction: '立即报名',
      checkinAction: '确认签到',
      bloodGuardNotice: '献血活动严禁收集医疗记录，亦不提供任何现金激励。',
      outdoorDemoNotice: '仅为演示路线，尚未获得官方许可。',
      outdoorOfficialNotice: '已确认的官方路线。',
      noAutoRewardNotice: '社区贡献表彰不会自动发放现金奖励。',
      roles: {
        organizer: '主办方',
        sponsor: '赞助商',
        participant: '参与者',
        volunteer: '志愿者',
        partner: '合作伙伴',
      },
      capacityLabel: '人数上限',
    },
    finance: {
      title: '营收引擎 2.0 与基金治理',
      subtitle: '模拟10条营收来源、利润率及4个独立账本，严格执行100%分配校验。',
      tabRevenue: '十条营收流模拟',
      tabFunds: '100%分配方案',
      tabLedgers: '四个独立基金账本',
      tabApprovals: '双人审批记录',
      simulationBanner: '所有数值均为演示模拟，不构成已批准的财务政策。',
      grossRevenue: '总收入',
      refunds: '退款金额',
      netRevenue: '净收入',
      operatingCosts: '运营成本',
      grossMargin: '毛利率',
      contributionMargin: '贡献边际',
      estProfit: '预计利润',
      allocationTotal: '分配合计',
      allocationMustBe100: '分配比例合计必须严格等于 100%。',
      approveAllocation: '独立审批',
      noMlmNotice: '严禁多层次营销及基于招募的财务奖励。',
      noRealMoneyNotice: '真实资金归集、捐赠与奖励兑付均保持关闭。',
      allocationBuckets: {
        operatingActivitiesPct: '日常运营支出',
        platformDevelopmentPct: '平台研发建设',
        reserveFundPct: '风险准备金',
        recognitionRewardsPct: '表彰与激励',
        communityCsrPct: '社区与公益',
        unallocatedSurplusPct: '未分配盈余',
      },
      allocationAmountKeys: {
        operating: '运营',
        platform: '研发',
        reserve: '准备金',
        rewards: '激励',
        community: '公益',
        unallocated: '未分配',
      },
      ledgerStatus: {
        draft: '草稿',
        approved_simulated: '已批准（模拟）',
        rejected: '已驳回',
      },
    },
    common: {
      notConnected: '尚未直连',
      rentalStages: {
        search: '搜索',
        compare: '对比',
        availability_check: '空房核验',
        viewing_requested: '预约看场',
        quotation_received: '已收报价',
        negotiation: '商务谈判',
        reserved: '已预订',
        contracted: '已签约',
        handover: '交付使用',
        service_management: '服务运维',
        renewal: '续租管理',
        review: '服务评价',
      },
      confidenceLevels: {
        high: '高',
        medium: '中',
        low: '低',
        insufficient: '证据不足',
      },
      moderationStatuses: {
        verified_demo: '已核验示例',
        pending_review: '待审核',
        flagged_duplicate: '重复预警',
        rejected: '已驳回',
      },
      appealStatuses: {
        open: '待处理',
        under_review: '审核中',
        accepted_correction: '已采纳修正',
        rejected: '已驳回',
      },
      eventStages: {
        proposal: '方案提议',
        approval: '审核批准',
        publication: '对外发布',
        registration: '报名阶段',
        participation: '活动进行',
        evidence_verification: '凭证核验',
        impact_reporting: '影响报告',
        feedback: '反馈总结',
      },
      acceptCorrection: '采纳修正',
      rejectAppeal: '驳回申诉',
      qrCountLabel: '已签到',
      evidenceCountLabel: '证据数量',
      routedShowcaseTitle: '分流商品与服务示例目录',
      routedShowcaseSub: '涵盖全国6大采购渠道的24款示例商品与5类服务分流路径的18项企业服务。',
      routedProductsTab: '24款分流商品',
      routedServicesTab: '18项分流服务',
      productChannels: {
        mall: '官方商城',
        factory_direct: '工厂直供',
        wholesale: '企业批发',
        clearance: '循环清仓',
        recurring: '周期配送',
        group_buy: '楼宇团购',
      },
      serviceLanes: {
        booking_slot: '在线预约',
        rfq_quote: '询价定制',
        recurring_contract: '周期合同',
        project_room: '协同项目室',
        marketplace: '服务市场',
      },
      timelineItems: [
        { title: '已创建会议室示例预订', detail: '已启用防重复预订校验，经纪佣金待双人审批。', time: '今天', path: '/office-space' },
        { title: '已完成企业信用示例评估', detail: '商业信用与公益参与分离计算，缺乏证据项目保持为空。', time: '昨天', path: '/trust-v2' },
        { title: '社区活动已开放报名', detail: '献血与公益跑活动严格执行安全合规规则。', time: '2天前', path: '/community-events' },
        { title: '已完成基金模拟分配对账', detail: '4个独立账本分配比例合计严格等于100%。', time: '3天前', path: '/revenue-fund' },
      ],
    },
  },
  ja: {
    demoNotice: 'デモ環境のため、サンプルデータを使用しています。実際の決済や商取引は発生しません。',
    eightPillarsTitle: '八つの統合エコシステム基盤',
    pillars: {
      marketplace: 'マーケットプレイス',
      atlas: '企業アトラス',
      network: 'ビジネスネットワーク',
      trade: 'トレードセンター',
      space: 'オフィス・空間',
      trust: 'ビジネス信頼性',
      community: 'コミュニティ・社会貢献',
      bi: 'ビジネス分析',
    },
    sixActionsTitle: '企業向けの六つの主要アクション',
    sixActions: [
      { label: '商品・サービスを探す', desc: '公式ブランド、工場直送、卸売および18種類の業務サービス。', path: '/shopping' },
      { label: 'サプライヤーを探す', desc: '8種類の事業者区分と供給能力を比較。', path: '/commerce' },
      { label: '要件を送信する', desc: '要望を自動分解し、公開・非公開の見積依頼を作成。', path: '/one-request' },
      { label: 'パートナーを探す', desc: '業種・地域・強みに基づく理由付きのマッチング。', path: '/network-growth' },
      { label: '商談機会を探す', desc: '販売代理、商業物件、イベント、供給網の連携機会。', path: '/office-space' },
      { label: '自社を管理する', desc: '統合ID、信頼評価、収益シミュレーション、データ管理。', path: '/command-center' },
    ],
    timelineTitle: '統合ビジネス活動タイムライン',
    timelineEmpty: 'この組織の活動履歴はまだありません。',
    office: {
      title: 'オフィス・商業施設・機器レンタル',
      subtitle: '14分類の物件と機器を対象とした12段階の賃貸フロー。重複予約防止と仲介報酬管理に対応。',
      allCategories: 'すべての区分',
      tabSpaces: '物件一覧',
      tabBookings: '予約管理',
      tabDashboards: '4役割ダッシュボード',
      tabConnectors: '検証用連携契約',
      billingHourly: '時間単位',
      billingDaily: '日単位',
      billingMonthly: '月単位',
      billingYearly: '年単位',
      bookSample: '仮予約を作成',
      approveCommission: '手数料を承認',
      disputeCommission: '異議を記録',
      depositLabel: '保証金見込み',
      serviceFeeLabel: '共益費・付帯費用',
      totalEstimateLabel: '見積合計額',
      capacityLabel: '収容人数',
      areaLabel: '面積',
      paymentDisabledNote: 'デモ環境では決済および仲介手数料の支払いは無効です。',
      brokerStatus: {
        none: '直接契約',
        attributed: '仲介帰属済み',
        approved: '承認済み',
        disputed: '係争中',
      },
      dashboardRoles: {
        landlord: '貸主',
        operator: '運営者',
        tenant: '借主',
        broker: '仲介者',
      },
      connectorNote: '検証用契約は本番未接続であり、実接続フラグは無効です。',
    },
    trust: {
      title: 'ビジネス信頼性評価 2.0',
      subtitle: '企業と同意済み代表者について、10項目を証拠ベースで個別に評価します。',
      tabBusiness: '企業プロファイル',
      tabRepresentative: '代表者プロファイル',
      tabReviews: 'レビュー検証',
      tabAppeals: '異議申立・審査',
      insufficientEvidence: '証拠不足',
      coverageLabel: '証拠網羅率',
      confidenceLabel: '信頼度区分',
      versionLabel: '算定バージョン',
      updatedLabel: '最終更新日',
      separateCommercialNote: '商取引の信頼性と社会貢献活動は常に明確に分離して管理されます。',
      submitReview: 'サンプル評価を投稿',
      conflictDisclosed: '利益相反を開示済み',
      noPurchaseGuarantee: '信頼スコアの購入は禁止され、機微な個人・財務情報は公開されません。',
      commercialGroup: '商取引の信頼性項目',
      communityGroup: '地域・社会貢献項目',
    },
    community: {
      title: 'コミュニティ・イベント・社会貢献',
      subtitle: '15種類の法人・地域プログラムを8段階のライフサイクルで管理。',
      tabEvents: '開催一覧',
      tabCalendar: '日程表',
      tabRoles: '参加役割',
      tabCompliance: '安全基準',
      registerAction: '参加登録',
      checkinAction: '受付確認',
      bloodGuardNotice: '献血企画では医療情報を収集せず、金銭的な報酬も一切提供しません。',
      outdoorDemoNotice: 'デモ用コースであり、正式許可済みの経路ではありません。',
      outdoorOfficialNotice: '正式確認済みの経路です。',
      noAutoRewardNotice: '社会貢献の認定により金銭的報酬が自動発生することはありません。',
      roles: {
        organizer: '主催者',
        sponsor: '協賛企業',
        participant: '参加者',
        volunteer: 'ボランティア',
        partner: '協力団体',
      },
      capacityLabel: '定員',
    },
    finance: {
      title: '収益エンジン 2.0 と基金ガバナンス',
      subtitle: '10種類の収益源と4つの独立台帳をシミュレーションし、配分合計100%を厳密に検証。',
      tabRevenue: '10収益源の試算',
      tabFunds: '100%配分シナリオ',
      tabLedgers: '4つの独立基金台帳',
      tabApprovals: '二重承認ワークフロー',
      simulationBanner: '表示される数値は試算例であり、承認済みの財務方針ではありません。',
      grossRevenue: '総売上',
      refunds: '返金額',
      netRevenue: '純売上',
      operatingCosts: '運営費用',
      grossMargin: '粗利益率',
      contributionMargin: '限界利益率',
      estProfit: '見込利益',
      allocationTotal: '配分合計',
      allocationMustBe100: '配分比率の合計は必ず100%である必要があります。',
      approveAllocation: '独立承認',
      noMlmNotice: '連鎖販売取引および勧誘に応じた金銭報酬は禁止されています。',
      noRealMoneyNotice: '実際の資金回収・寄付受付・報酬支払いはすべて無効です。',
      allocationBuckets: {
        operatingActivitiesPct: '運営活動',
        platformDevelopmentPct: '基盤開発',
        reserveFundPct: '準備基金',
        recognitionRewardsPct: '表彰・報酬',
        communityCsrPct: '地域・社会貢献',
        unallocatedSurplusPct: '未配分剰余金',
      },
      allocationAmountKeys: {
        operating: '運営',
        platform: '開発',
        reserve: '準備金',
        rewards: '表彰',
        community: '社会貢献',
        unallocated: '未配分',
      },
      ledgerStatus: {
        draft: '下書き',
        approved_simulated: '承認済み（試算）',
        rejected: '却下',
      },
    },
    common: {
      notConnected: '未接続',
      rentalStages: {
        search: '検索',
        compare: '比較',
        availability_check: '空室確認',
        viewing_requested: '内見依頼',
        quotation_received: '見積受領',
        negotiation: '条件交渉',
        reserved: '仮予約',
        contracted: '契約締結',
        handover: '引き渡し',
        service_management: '運用管理',
        renewal: '契約更新',
        review: '評価',
      },
      confidenceLevels: {
        high: '高',
        medium: '中',
        low: '低',
        insufficient: '証拠不足',
      },
      moderationStatuses: {
        verified_demo: '検証済み例',
        pending_review: '審査待ち',
        flagged_duplicate: '重複警告',
        rejected: '却下',
      },
      appealStatuses: {
        open: '受付中',
        under_review: '審査中',
        accepted_correction: '修正承認',
        rejected: '却下',
      },
      eventStages: {
        proposal: '企画案',
        approval: '承認',
        publication: '公開',
        registration: '受付中',
        participation: '開催中',
        evidence_verification: '証跡確認',
        impact_reporting: '報告作成',
        feedback: '感想回収',
      },
      acceptCorrection: '修正を承認',
      rejectAppeal: '申立を却下',
      qrCountLabel: '受付完了',
      evidenceCountLabel: '証拠件数',
      routedShowcaseTitle: 'チャネル別サンプル商品・サービス一覧',
      routedShowcaseSub: '全国6つの購買チャネルに対応する24商品と、5つの提供方式に分かれた18サービス。',
      routedProductsTab: '24商品（チャネル別）',
      routedServicesTab: '18サービス（方式別）',
      productChannels: {
        mall: '公式モール',
        factory_direct: '工場直送',
        wholesale: '法人卸売',
        clearance: '循環クリアランス',
        recurring: '定期供給',
        group_buy: '共同購入',
      },
      serviceLanes: {
        booking_slot: '日程予約',
        rfq_quote: '見積依頼',
        recurring_contract: '定期契約',
        project_room: '共同案件室',
        marketplace: 'サービス市場',
      },
      timelineItems: [
        { title: '会議室の仮予約を作成', detail: '重複予約防止が有効です。仲介手数料は二重承認待ちです。', time: '本日', path: '/office-space' },
        { title: '信頼プロファイルを更新', detail: '商取引と社会貢献を分離評価し、証拠不足の項目は空欄を維持します。', time: '昨日', path: '/trust-v2' },
        { title: '地域プログラムの受付開始', detail: '献血およびチャリティ企画の安全基準を自動検証しています。', time: '2日前', path: '/community-events' },
        { title: '基金配分試算の照合完了', detail: '4つの独立台帳で合計100%の厳密照合を確認済みです。', time: '3日前', path: '/revenue-fund' },
      ],
    },
  },
  ko: {
    demoNotice: '샘플 데이터를 사용하는 체험 모드입니다. 실제 결제나 상거래는 발생하지 않습니다.',
    eightPillarsTitle: '여덟 가지 통합 생태계 핵심 영역',
    pillars: {
      marketplace: '기업 거래 플랫폼',
      atlas: '글로벌 기업 지도',
      network: '비즈니스 네트워크',
      trade: '무역 센터',
      space: '사무실 및 상업 공간',
      trust: '기업 신뢰도',
      community: '커뮤니티 및 사회 공헌',
      bi: '경영 분석',
    },
    sixActionsTitle: '기업을 위한 여섯 가지 핵심 실행',
    sixActions: [
      { label: '상품 및 서비스 찾기', desc: '공식 브랜드, 공장 직거래, 도매 및 18개 유형의 맞춤형 기업 서비스.', path: '/shopping' },
      { label: '공급업체 찾기', desc: '8개 공급업체 분류와 검증된 공급 역량을 비교합니다.', path: '/commerce' },
      { label: '비즈니스 요구 등록', desc: '항목을 자동 분리하여 공개 또는 비공개 견적 요청을 생성합니다.', path: '/one-request' },
      { label: '비즈니스 파트너 찾기', desc: '업종, 지역, 역량을 기준으로 명확한 매칭 사유를 제공합니다.', path: '/network-growth' },
      { label: '거래 기회 탐색', desc: '유통 협력, 상업 공간, 행사 및 공급망 연계 기회를 확인합니다.', path: '/office-space' },
      { label: '기업 관리', desc: '통합 비즈니스 ID, 신뢰도 증빙, 수익 시뮬레이션 및 데이터 관리.', path: '/command-center' },
    ],
    timelineTitle: '통합 비즈니스 활동 타임라인',
    timelineEmpty: '현재 조직에 기록된 활동이 없습니다.',
    office: {
      title: '사무실, 상업 공간 및 장비 렌탈',
      subtitle: '14개 공간 및 장비 유형을 위한 12단계 임대 절차, 일정 중복 방지 및 중개 수수료 투명 관리.',
      allCategories: '전체 분류',
      tabSpaces: '공간 목록',
      tabBookings: '예약 절차 관리',
      tabDashboards: '4가지 역할 대시보드',
      tabConnectors: '연동 테스트 계약',
      billingHourly: '시간 단위',
      billingDaily: '일 단위',
      billingMonthly: '월 단위',
      billingYearly: '연 단위',
      bookSample: '샘플 예약 생성',
      approveCommission: '수수료 승인',
      disputeCommission: '분쟁 표시',
      depositLabel: '예상 보증금',
      serviceFeeLabel: '관리비 및 부가 비용',
      totalEstimateLabel: '예상 총 비용',
      capacityLabel: '수용 인원',
      areaLabel: '면적',
      paymentDisabledNote: '체험 모드에서는 결제 및 중개 수수료 정산이 비활성화되어 있습니다.',
      brokerStatus: {
        none: '직거래 (중개 없음)',
        attributed: '중개인 귀속됨',
        approved: '수수료 승인됨',
        disputed: '분쟁 진행 중',
      },
      dashboardRoles: {
        landlord: '임대인',
        operator: '운영사',
        tenant: '임차인',
        broker: '중개인',
      },
      connectorNote: '테스트 계약은 실제 시스템과 연결되어 있지 않으며 실연동 상태는 꺼져 있습니다.',
    },
    trust: {
      title: '기업 신뢰도 평가 2.0',
      subtitle: '기업 및 동의한 대표자를 대상으로 10개 독립 항목을 증빙 기반으로 평가합니다.',
      tabBusiness: '기업 프로필',
      tabRepresentative: '대표자 프로필',
      tabReviews: '리뷰 및 검증',
      tabAppeals: '이의 제기 및 심사',
      insufficientEvidence: '증빙 부족',
      coverageLabel: '증빙 확보율',
      confidenceLabel: '신뢰 등급',
      versionLabel: '산정 버전',
      updatedLabel: '최종 업데이트',
      separateCommercialNote: '상업적 신뢰도와 커뮤니티 참여 활동은 항상 철저히 분리하여 관리합니다.',
      submitReview: '샘플 평가 등록',
      conflictDisclosed: '이해 상충 공개됨',
      noPurchaseGuarantee: '신뢰도 점수 구매는 금지되며 민감한 개인 및 재무 정보는 공개되지 않습니다.',
      commercialGroup: '상업적 신뢰도 항목',
      communityGroup: '커뮤니티 참여 항목',
    },
    community: {
      title: '커뮤니티, 행사 및 사회적 가치',
      subtitle: '15가지 기업 및 지역 사회 프로그램을 8단계 수명주기로 관리합니다.',
      tabEvents: '프로그램 목록',
      tabCalendar: '행사 일정',
      tabRoles: '참여 역할',
      tabCompliance: '안전 기준',
      registerAction: '참가 신청',
      checkinAction: '출석 확인',
      bloodGuardNotice: '헌혈 캠페인에서는 의료 기록을 수집하지 않으며 금전적 보상도 제공하지 않습니다.',
      outdoorDemoNotice: '시연용 샘플 경로이며 공식 허가 경로가 아닙니다.',
      outdoorOfficialNotice: '공식 확인된 경로입니다.',
      noAutoRewardNotice: '사회 공헌 활동 기록은 자동으로 금전 보상을 생성하지 않습니다.',
      roles: {
        organizer: '주최자',
        sponsor: '후원사',
        participant: '참가자',
        volunteer: '자원봉사자',
        partner: '협력 파트너',
      },
      capacityLabel: '참가 정원',
    },
    finance: {
      title: '수익 엔진 2.0 및 기금 관리',
      subtitle: '10개 수익원, 수익률 및 4개 독립 기금 원장을 시뮬레이션하며 정확히 100% 배분을 검증합니다.',
      tabRevenue: '10개 수익원 시뮬레이션',
      tabFunds: '100% 배분 시나리오',
      tabLedgers: '4개 독립 기금 원장',
      tabApprovals: '이중 승인 기록',
      simulationBanner: '표시된 모든 수치는 예시 시뮬레이션이며 승인된 재무 정책이 아닙니다.',
      grossRevenue: '총매출',
      refunds: '환불 금액',
      netRevenue: '순매출',
      operatingCosts: '운영 비용',
      grossMargin: '매출 총이익률',
      contributionMargin: '공헌 이익률',
      estProfit: '예상 이익',
      allocationTotal: '배분 합계',
      allocationMustBe100: '배분 비율의 합계는 반드시 정확히 100%여야 합니다.',
      approveAllocation: '독립 승인',
      noMlmNotice: '다단계 마케팅 및 모집 기반 금전 보상은 엄격히 금지됩니다.',
      noRealMoneyNotice: '실제 기금 수금, 모금, 기부 및 보상 지급은 비활성화되어 있습니다.',
      allocationBuckets: {
        operatingActivitiesPct: '운영 활동',
        platformDevelopmentPct: '플랫폼 개발',
        reserveFundPct: '예비 기금',
        recognitionRewardsPct: '인정 및 포상',
        communityCsrPct: '커뮤니티 및 사회 공헌',
        unallocatedSurplusPct: '미배분 잉여금',
      },
      allocationAmountKeys: {
        operating: '운영',
        platform: '개발',
        reserve: '예비금',
        rewards: '포상',
        community: '사회 공헌',
        unallocated: '미배분',
      },
      ledgerStatus: {
        draft: '초안',
        approved_simulated: '승인됨 (시뮬레이션)',
        rejected: '반려됨',
      },
    },
    common: {
      notConnected: '실시간 미연결',
      rentalStages: {
        search: '검색',
        compare: '비교',
        availability_check: '가용 여부 확인',
        viewing_requested: '방문 요청',
        quotation_received: '견적 수령',
        negotiation: '조건 협상',
        reserved: '예약 완료',
        contracted: '계약 체결',
        handover: '인수인계',
        service_management: '운영 관리',
        renewal: '계약 갱신',
        review: '평가',
      },
      confidenceLevels: {
        high: '높음',
        medium: '보통',
        low: '낮음',
        insufficient: '증빙 부족',
      },
      moderationStatuses: {
        verified_demo: '검증됨 (샘플)',
        pending_review: '검토 대기',
        flagged_duplicate: '중복 경고',
        rejected: '반려됨',
      },
      appealStatuses: {
        open: '접수됨',
        under_review: '검토 중',
        accepted_correction: '수정 승인됨',
        rejected: '기각됨',
      },
      eventStages: {
        proposal: '기획 제안',
        approval: '승인',
        publication: '공개',
        registration: '신청 접수',
        participation: '진행 중',
        evidence_verification: '증빙 확인',
        impact_reporting: '성과 보고',
        feedback: '피드백 수집',
      },
      acceptCorrection: '수정 승인',
      rejectAppeal: '이의 기각',
      qrCountLabel: '출석 완료',
      evidenceCountLabel: '증빙 건수',
      routedShowcaseTitle: '채널별 샘플 상품 및 서비스 목록',
      routedShowcaseSub: '6개 구매 채널의 24개 샘플 상품과 5개 배분 경로의 18개 기업 서비스입니다.',
      routedProductsTab: '24개 채널별 상품',
      routedServicesTab: '18개 경로별 서비스',
      productChannels: {
        mall: '공식 브랜드 몰',
        factory_direct: '공장 직거래',
        wholesale: '기업 도매',
        clearance: '순환 재고 정리',
        recurring: '정기 공급',
        group_buy: '빌딩 공동 구매',
      },
      serviceLanes: {
        booking_slot: '일정 예약',
        rfq_quote: '견적 요청',
        recurring_contract: '정기 계약',
        project_room: '협업 프로젝트실',
        marketplace: '서비스 마켓',
      },
      timelineItems: [
        { title: '샘플 회의실 예약 생성', detail: '일정 중복 방지 검사가 활성화되었으며 중개 수수료 승인 대기 중입니다.', time: '오늘', path: '/office-space' },
        { title: '기업 신뢰도 프로필 업데이트', detail: '상업적 신뢰도와 사회 공헌 점수를 분리하며 증빙 부족 항목은 비워 둡니다.', time: '어제', path: '/trust-v2' },
        { title: '커뮤니티 프로그램 접수 시작', detail: '헌혈 및 자선 행사 안전 기준이 자동 적용됩니다.', time: '2일 전', path: '/community-events' },
        { title: '기금 배분 시뮬레이션 대조 완료', detail: '4개 독립 기금 원장의 배분 합계가 정확히 100%임을 확인했습니다.', time: '3일 전', path: '/revenue-fund' },
      ],
    },
  },
};
