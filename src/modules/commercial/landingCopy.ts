import type { Locale } from '../../data/types';

export interface CategoryTileCopy {
  id: string;
  route: string;
  label: string;
  desc: string;
}

export interface LandingLocaleCopy {
  metaTitle: string;
  metaDesc: string;
  hero: {
    eyebrow: string;
    title: string;
    subtitle: string;
    primaryCta: string;
    secondaryCta: string;
    tertiaryCta: string;
    reassurance: string;
    caption: string;
    previewLabel: string;
    previewTitle: string;
    previewMeta: string;
  };
  problems: {
    eyebrow: string;
    title: string;
    subtitle: string;
    items: { title: string; desc: string }[];
  };
  solutions: {
    eyebrow: string;
    title: string;
    buyerTitle: string;
    buyerSubtitle: string;
    buyerPoints: string[];
    buyerCta: string;
    supplierTitle: string;
    supplierSubtitle: string;
    supplierPoints: string[];
    supplierCta: string;
  };
  categories: {
    eyebrow: string;
    title: string;
    subtitle: string;
    cta: string;
    items: CategoryTileCopy[];
  };
  directory: {
    eyebrow: string;
    title: string;
    subtitle: string;
    points: { title: string; desc: string }[];
    ctaPrimary: string;
    ctaSecondary: string;
    imageCaption: string;
  };
  network: {
    eyebrow: string;
    title: string;
    subtitle: string;
    sphereTitle: string;
    sphereDesc: string;
    teamTitle: string;
    teamDesc: string;
    disclosure: string;
    cta: string;
  };
  journey: {
    eyebrow: string;
    title: string;
    subtitle: string;
    steps: { title: string; desc: string }[];
  };
  ecosystem: {
    eyebrow: string;
    title: string;
    subtitle: string;
    diagramLayers: { label: string; desc: string }[];
    priorityHeading: string;
    expansionHeading: string;
    honestyNote: string;
    centerCta: string;
    registerAppCta: string;
  };
  pricing: {
    eyebrow: string;
    title: string;
    subtitle: string;
    perMonth: string;
    recommended: string;
    policyNote: string;
    fullPricingCta: string;
    compareTitle: string;
    compareCols: { feature: string; free: string; starter: string; growth: string; pro: string };
    compareRows: { feature: string; free: string; starter: string; growth: string; pro: string }[];
    billingNotice: string;
  };
  faq: {
    eyebrow: string;
    title: string;
    subtitle: string;
  };
  form: {
    eyebrow: string;
    title: string;
    subtitle: string;
    contactName: string;
    companyName: string;
    workEmail: string;
    phone: string;
    primaryRole: string;
    interestedPlan: string;
    cityRegion: string;
    note: string;
    marketingOptIn: string;
    marketingHint: string;
    roles: { value: string; label: string }[];
    plans: { value: string; label: string }[];
    submit: string;
    submitting: string;
    retry: string;
    successTitle: string;
    successDemo: string;
    successLive: string;
    resetBtn: string;
    errRequired: string;
    errEmail: string;
    errSubmit: string;
    privacyNote: string;
  };
  finalCta: {
    title: string;
    subtitle: string;
    primary: string;
    secondary: string;
    tertiary: string;
  };
}

export const COMMERCIAL_LANDING_COPY: Record<Locale, LandingLocaleCopy> = {
  vi: {
    metaTitle: 'Giới thiệu BIZBOX 360 — Danh bạ, Gian hàng & Kết nối B2B toàn quốc',
    metaDesc: 'Nền tảng kết nối doanh nghiệp, mua sắm B2B, dịch vụ văn phòng, Contact Sphere & Power Team. Bắt đầu miễn phí 0đ — không cần thẻ thanh toán.',
    hero: {
      eyebrow: 'BIZBOX 360 · Hệ sinh thái doanh nghiệp B2B',
      title: 'Tìm đúng nhà cung cấp. Mở rộng khách hàng doanh nghiệp. Kết nối trên một nền tảng.',
      subtitle:
        'Danh bạ doanh nghiệp toàn quốc, gian hàng giới thiệu năng lực, yêu cầu báo giá (RFQ), mạng lưới Contact Sphere & Power Team và dịch vụ vận hành văn phòng dành cho SME Việt Nam.',
      primaryCta: 'Tạo tài khoản miễn phí',
      secondaryCta: 'Đăng ký doanh nghiệp',
      tertiaryCta: 'Khám phá danh bạ',
      reassurance: 'Bắt đầu với gói Free 0đ — không cần thẻ thanh toán · Không bật thu phí tự động ở giai đoạn hiện tại',
      caption: 'Ảnh minh họa không gian làm việc doanh nghiệp',
      previewLabel: 'Trạng thái công khai',
      previewTitle: 'Gói khởi điểm 0đ / 99k / 199k / 499k',
      previewMeta: 'Hỗ trợ 5 ngôn ngữ · Quan hệ nhiều-nhiều toàn quốc · Xác thực độc lập',
    },
    problems: {
      eyebrow: 'Vấn đề thực tế của SME',
      title: 'Vì sao hoạt động thu mua và tìm khách B2B vẫn tốn quá nhiều thời gian?',
      subtitle: 'Hầu hết doanh nghiệp vừa và nhỏ phải tự ghép nối dữ liệu rời rạc từ mạng xã hội, bảng tính và danh thiếp.',
      items: [
        {
          title: 'Nguồn cung phân tán, khó so sánh',
          desc: 'Thông tin nhà cung cấp nằm rải rác trên nhiều kênh, thiếu hồ sơ năng lực thống nhất, khó đối chiếu điều kiện giao hàng và hóa đơn VAT.',
        },
        {
          title: 'Phụ thuộc giới thiệu truyền miệng',
          desc: 'Đội ngũ bán hàng B2B mất nhiều chi phí để tiếp cận đúng người phụ trách thu mua ngoài phạm vi quen biết hẹp.',
        },
        {
          title: 'Thiếu nhóm ngành bổ trợ cùng phục vụ',
          desc: 'Mỗi doanh nghiệp chỉ bán một phần giải pháp; chưa có không gian phối hợp theo cụm ngành để giới thiệu chéo đúng khách hàng mục tiêu.',
        },
        {
          title: 'Công cụ và dịch vụ vận hành bị tách rời',
          desc: 'Tìm văn phòng, thuê thiết bị, vệ sinh bảo trì, mua sắm định kỳ và theo dõi báo giá bị phân mảnh trên quá nhiều đầu mối.',
        },
      ],
    },
    solutions: {
      eyebrow: 'Hai chiều giá trị rõ ràng',
      title: 'Một không gian chung cho cả bên mua và bên cung cấp',
      buyerTitle: 'Dành cho Doanh nghiệp Mua hàng & Vận hành',
      buyerSubtitle: 'Chuẩn hóa từ khâu tìm kiếm đến so sánh báo giá.',
      buyerPoints: [
        'Tra cứu doanh nghiệp theo ngành nghề, tỉnh/thành và khu vực phục vụ',
        'Gửi một yêu cầu báo giá (One Request / RFQ) cho nhiều đầu mối phù hợp',
        'Tìm văn phòng, dịch vụ bảo trì, thiết bị thuê và vật tư tiêu hao tập trung',
        'Sử dụng bộ công cụ tính toán và mẫu biểu vận hành doanh nghiệp miễn phí',
      ],
      buyerCta: 'Gửi yêu cầu báo giá',
      supplierTitle: 'Dành cho Nhà cung cấp, Nhà máy & Đơn vị Dịch vụ',
      supplierSubtitle: 'Xây dựng hồ sơ năng lực số và mở rộng hiện diện toàn quốc.',
      supplierPoints: [
        'Khởi tạo gian hàng giới thiệu doanh nghiệp, sản phẩm và dịch vụ rõ ràng',
        'Gắn doanh nghiệp vào nhiều ngành nghề, khu vực phục vụ và Power Team',
        'Tiếp nhận nhu cầu mua hàng B2B trực tiếp theo đúng năng lực cung ứng',
        'Xác thực pháp lý được thẩm định độc lập, tách biệt hoàn toàn với gói phí',
      ],
      supplierCta: 'Đăng ký hồ sơ doanh nghiệp',
    },
    categories: {
      eyebrow: '12 nhóm danh mục cốt lõi',
      title: 'Tìm kiếm nhanh theo nhu cầu thực tế của doanh nghiệp',
      subtitle: 'Mỗi ô dẫn trực tiếp tới phân hệ đang hoạt động trong BIZBOX 360.',
      cta: 'Xem phân hệ',
      items: [
        { id: 'cat-mall', route: '/mall', label: 'Gian hàng chính hãng', desc: 'Thiết bị và sản phẩm thương hiệu B2B.' },
        { id: 'cat-factory', route: '/factory', label: 'Nhà máy trực tiếp', desc: 'Nguồn cung sỉ và sản xuất theo đơn.' },
        { id: 'cat-shopping', route: '/shopping', label: 'Vật tư & Mua sắm', desc: 'Trang thiết bị và đồ dùng văn phòng.' },
        { id: 'cat-services', route: '/services', label: 'Dịch vụ doanh nghiệp', desc: 'Vệ sinh, IT, kỹ thuật và bảo trì định kỳ.' },
        { id: 'cat-space', route: '/office-space', label: 'Văn phòng & Kho vận', desc: 'Văn phòng dịch vụ, phòng họp và kho.' },
        { id: 'cat-rental', route: '/rental', label: 'Thuê thiết bị', desc: 'Máy in, máy tính, thiết bị sự kiện.' },
        { id: 'cat-setup', route: '/setup', label: 'Setup văn phòng', desc: 'Dự toán trọn gói khi mở mới hoặc chuyển đổi.' },
        { id: 'cat-rfq', route: '/rfq', label: 'Yêu cầu báo giá (RFQ)', desc: 'Tổng hợp và so sánh nhiều báo giá.' },
        { id: 'cat-clearance', route: '/clearance', label: 'Thanh lý tuần hoàn', desc: 'Thiết bị và nội thất văn phòng đã qua sử dụng.' },
        { id: 'cat-directory', route: '/directory', label: 'Danh bạ toàn quốc', desc: 'Tra cứu doanh nghiệp theo ngành và vùng.' },
        { id: 'cat-spheres', route: '/contact-spheres', label: 'Contact Sphere & Power Team', desc: 'Nhóm ngành bổ trợ kết nối nhiều-nhiều.' },
        { id: 'cat-tools', route: '/tools', label: 'Công cụ miễn phí', desc: 'Tính chi phí, mẫu biểu và hỗ trợ nghiệp vụ.' },
      ],
    },
    directory: {
      eyebrow: 'Danh bạ & Gian hàng năng lực',
      title: 'Hồ sơ doanh nghiệp chuẩn hóa, dễ tìm theo khu vực phục vụ',
      subtitle: 'Không chia cắt theo Chapter. Một doanh nghiệp có thể xuất hiện ở nhiều ngành nghề, tỉnh/thành và nhóm cung ứng phù hợp.',
      points: [
        {
          title: 'Cấu trúc quan hệ nhiều-nhiều',
          desc: 'Liên kết linh hoạt giữa Doanh nghiệp, Ngành nghề, Contact Sphere, Power Team và tỉnh/thành phục vụ toàn quốc.',
        },
        {
          title: 'Minh bạch nguồn dữ liệu',
          desc: 'Phân tách rõ dữ liệu mẫu trình diễn, hồ sơ nội bộ chờ rà soát và hồ sơ doanh nghiệp đã được chủ sở hữu xác nhận.',
        },
        {
          title: 'Gian hàng sẵn sàng cho báo giá',
          desc: 'Hiển thị danh mục sản phẩm/dịch vụ, khu vực giao hàng, chứng chỉ (nếu có xác minh) và nút liên hệ trực tiếp.',
        },
      ],
      ctaPrimary: 'Khám phá danh bạ',
      ctaSecondary: 'Mở hồ sơ doanh nghiệp',
      imageCaption: 'Ảnh minh họa gian hàng & nội thất văn phòng B2B',
    },
    network: {
      eyebrow: 'Kết nối ngành nghề bổ trợ',
      title: 'Contact Sphere & Power Team — hợp tác thực chất, không giới hạn địa phương',
      subtitle: 'Tập hợp những doanh nghiệp có chung tệp khách hàng mục tiêu nhưng không cạnh tranh trực tiếp để trao đổi nhu cầu thật.',
      sphereTitle: 'Contact Sphere (Cụm khách hàng chung)',
      sphereDesc: 'Ví dụ: cụm Mở văn phòng mới gồm nội thất, mạng IT, bảo trì điều hòa, vệ sinh công nghiệp và pháp lý doanh nghiệp.',
      teamTitle: 'Power Team (Đội phối hợp giải pháp)',
      teamDesc: 'Các đơn vị chủ động kết nối chéo, đề xuất giải pháp trọn gói và chia sẻ yêu cầu báo giá phù hợp theo tỉnh/thành.',
      disclosure: 'Lưu ý minh bạch: BIZBOX không phải mô hình BNI, không khóa theo Chapter và không có cơ chế hoa hồng đa cấp.',
      cta: 'Xem Contact Sphere & Power Team',
    },
    journey: {
      eyebrow: '6 bước bắt đầu đơn giản',
      title: 'Hành trình từ tạo tài khoản đến kết nối kinh doanh',
      subtitle: 'Mọi bước đều rõ ràng, không ép nâng cấp và không yêu cầu thẻ thanh toán ở bước khởi đầu.',
      steps: [
        { title: '1. Tạo tài khoản', desc: 'Đăng ký miễn phí bằng email công việc.' },
        { title: '2. Khởi tạo hồ sơ', desc: 'Điền thông tin cơ bản về doanh nghiệp và khu vực phục vụ.' },
        { title: '3. Chọn ngành & nhóm', desc: 'Gắn doanh nghiệp vào ngành nghề và Contact Sphere phù hợp.' },
        { title: '4. Đăng năng lực / nhu cầu', desc: 'Đưa sản phẩm, dịch vụ mẫu hoặc gửi yêu cầu báo giá đầu tiên.' },
        { title: '5. Kết nối đối tác', desc: 'Tìm kiếm nhà cung cấp, so sánh điều kiện và trao đổi trực tiếp.' },
        { title: '6. Mở rộng khi sẵn sàng', desc: 'Cân nhắc Starter / Growth / Pro hoặc liên thông TIM khi hệ thống mở chính thức.' },
      ],
    },
    ecosystem: {
      eyebrow: 'Tầm nhìn Hệ sinh thái TIM',
      title: 'Một Membership dùng chung — kiến trúc tách lớp an toàn',
      subtitle: 'Khi hoàn tất kết nối API, xác thực danh tính và nghiệm thu từng ứng dụng, doanh nghiệp dùng chung quyền lợi mà không chia sẻ thô cơ sở dữ liệu.',
      diagramLayers: [
        { label: 'Lớp 1 · Định danh (Identity)', desc: 'Xác thực người dùng và ánh xạ mã tổ chức ecosystemOrgId an toàn.' },
        { label: 'Lớp 2 · Thành viên (Membership)', desc: 'Một nguồn gói chuẩn, kiểm tra chống tính phí trùng và thứ tự phiên bản.' },
        { label: 'Lớp 3 · Đăng ký tích hợp', desc: 'Theo dõi trạng thái sẵn sàng thực tế của từng ứng dụng trong hệ sinh thái.' },
        { label: 'Lớp 4 · Ứng dụng độc lập', desc: 'Mỗi app giữ riêng cơ sở dữ liệu, quyền truy cập (tenant isolation) và hạn mức.' },
      ],
      priorityHeading: 'Ứng dụng ưu tiên trong lộ trình TIM Membership',
      expansionHeading: 'Ứng dụng & đầu nối mở rộng (trạng thái thực tế)',
      honestyNote: 'Chỉ ứng dụng đã hoàn tất kết nối và nghiệm thu mới hiển thị “Đã bao gồm”. Các ứng dụng chưa kết nối giữ rõ nhãn trạng thái phát triển.',
      centerCta: 'Mở Trung tâm Thành viên',
      registerAppCta: 'Đăng ký quan tâm tích hợp',
    },
    pricing: {
      eyebrow: 'Bảng giá thương mại chính thức',
      title: 'Bốn gói rõ ràng: 0đ · 99.000đ · 199.000đ · 499.000đ/tháng',
      subtitle: 'Nguồn dữ liệu duy nhất đồng bộ giữa trang giới thiệu, bảng giá, trung tâm thành viên và API.',
      perMonth: '/tháng',
      recommended: 'Khuyến nghị khởi đầu',
      policyNote: 'Các hạn mức số lượng đang ở trạng thái đề xuất chính sách (chưa kích hoạt thu phí tự động). Gói trả phí không tự động cấp huy hiệu xác thực.',
      fullPricingCta: 'Xem bảng giá đầy đủ',
      compareTitle: 'So sánh nhanh quyền lợi chính',
      compareCols: { feature: 'Hạng mục', free: 'Free', starter: 'Starter', growth: 'Growth', pro: 'Pro' },
      compareRows: [
        { feature: 'Chi phí / tháng (đề xuất)', free: '0đ', starter: '99.000đ', growth: '199.000đ', pro: '499.000đ' },
        { feature: 'Thẻ thanh toán', free: 'Không cần', starter: 'Chưa thu phí', growth: 'Chưa thu phí', pro: 'Chưa thu phí' },
        { feature: 'Hạn mức sản phẩm/dịch vụ (đề xuất)', free: '20', starter: '100', growth: '500', pro: 'Theo chính sách' },
        { feature: 'Thành viên vận hành (đề xuất)', free: '1', starter: '3', growth: '10', pro: '30' },
        { feature: 'Contact Sphere & Power Team', free: 'Xem', starter: 'Tham gia', growth: 'Tham gia + Ưu tiên', pro: 'Điều phối nhóm' },
        { feature: 'Tiện ích chung TIM Ecosystem', free: 'Không gồm', starter: 'Cơ bản (khi kết nối)', growth: 'Mở rộng (khi kết nối)', pro: 'Đầy đủ (khi kết nối)' },
        { feature: 'Xác thực pháp lý / chính hãng', free: 'Độc lập', starter: 'Độc lập', growth: 'Độc lập', pro: 'Độc lập' },
      ],
      billingNotice: 'Thanh toán định kỳ tự động (PayOS / autopay) đang tạm khóa để bảo vệ người dùng trong giai đoạn nghiệm thu.',
    },
    faq: {
      eyebrow: 'Câu hỏi thường gặp',
      title: '12 điều doanh nghiệp thường hỏi trước khi tham gia',
      subtitle: 'Thông tin thẳng thắn về chi phí, trạng thái kết nối TIM Ecosystem, bảo mật dữ liệu và nguyên tắc xác thực.',
    },
    form: {
      eyebrow: 'Đăng ký quan tâm',
      title: 'Nhận thông tin khi kích hoạt gói thành viên & kết nối doanh nghiệp',
      subtitle: 'Chỉ nhập thông tin tối thiểu để đội ngũ liên hệ tư vấn. Tùy chọn nhận bản tin tiếp thị được tách riêng và không chọn sẵn.',
      contactName: 'Họ và tên người liên hệ *',
      companyName: 'Tên doanh nghiệp *',
      workEmail: 'Email công việc *',
      phone: 'Số điện thoại (tùy chọn)',
      primaryRole: 'Vai trò chính *',
      interestedPlan: 'Gói hoặc nhu cầu quan tâm *',
      cityRegion: 'Tỉnh / Thành phố (tùy chọn)',
      note: 'Ghi chú ngắn về nhu cầu (tùy chọn)',
      marketingOptIn: 'Tôi đồng ý nhận bản tin cập nhật tính năng và sự kiện BIZBOX (tùy chọn, có thể hủy bất kỳ lúc nào).',
      marketingHint: 'Không chọn sẵn theo nguyên tắc bảo vệ quyền riêng tư.',
      roles: [
        { value: 'buyer', label: 'Doanh nghiệp mua hàng / vận hành' },
        { value: 'supplier', label: 'Nhà cung cấp / nhà máy / dịch vụ' },
        { value: 'both', label: 'Vừa mua vừa bán B2B' },
        { value: 'partner', label: 'Đối tác hệ sinh thái' },
        { value: 'enterprise', label: 'Doanh nghiệp lớn cần báo giá riêng' },
      ],
      plans: [
        { value: 'free', label: 'Free — 0đ (không cần thẻ)' },
        { value: 'starter', label: 'Starter — 99.000đ/tháng (khuyến nghị)' },
        { value: 'growth', label: 'Growth — 199.000đ/tháng' },
        { value: 'pro', label: 'Pro — 499.000đ/tháng' },
        { value: 'enterprise_inquiry', label: 'Báo giá tùy chỉnh (Enterprise)' },
      ],
      submit: 'Gửi đăng ký quan tâm',
      submitting: 'Đang gửi...',
      retry: 'Thử gửi lại',
      successTitle: 'Đã ghi nhận đăng ký quan tâm',
      successDemo: 'Bản gửi đang được lưu mô phỏng trong phiên trải nghiệm (chưa ghi vào cơ sở dữ liệu thương mại).',
      successLive: 'Thông tin của bạn đã được tiếp nhận an toàn vào hệ thống.',
      resetBtn: 'Gửi yêu cầu khác',
      errRequired: 'Vui lòng điền đầy đủ thông tin bắt buộc.',
      errEmail: 'Địa chỉ email chưa đúng định dạng.',
      errSubmit: 'Chưa gửi được yêu cầu. Vui lòng kiểm tra lại và thử lại.',
      privacyNote: 'Thông tin cá nhân không được ghi vào log kỹ thuật thô và không bán cho bên thứ ba.',
    },
    finalCta: {
      title: 'Sẵn sàng đưa doanh nghiệp lên danh bạ B2B toàn quốc?',
      subtitle: 'Khởi tạo hồ sơ miễn phí ngay hôm nay — không cần thẻ thanh toán, không phát sinh chi phí tự động.',
      primary: 'Tạo tài khoản miễn phí',
      secondary: 'Đăng ký doanh nghiệp',
      tertiary: 'Khám phá sàn BIZBOX',
    },
  },
  en: {
    metaTitle: 'About BIZBOX 360 — Nationwide B2B Directory, Storefronts & Networking',
    metaDesc: 'Connect with verified suppliers, build your B2B storefront, join Contact Spheres & Power Teams. Start free at 0 VND — no credit card required.',
    hero: {
      eyebrow: 'BIZBOX 360 · B2B Business Ecosystem',
      title: 'Find the right suppliers. Grow B2B customers. Connect on one platform.',
      subtitle:
        'Nationwide business directory, capability storefronts, RFQ procurement, Contact Sphere & Power Team networking, and office operations built for SMEs.',
      primaryCta: 'Create free account',
      secondaryCta: 'Register your business',
      tertiaryCta: 'Explore directory',
      reassurance: 'Start on Free 0 VND — no payment card required · Automated billing is currently locked',
      caption: 'Illustrative modern enterprise workspace',
      previewLabel: 'Public lineup',
      previewTitle: '0 / 99k / 199k / 499k VND per month',
      previewMeta: '5 languages · Nationwide many-to-many taxonomy · Independent verification',
    },
    problems: {
      eyebrow: 'Real SME Challenges',
      title: 'Why do B2B sourcing and customer discovery still take so long?',
      subtitle: 'Most SMEs stitch together fragmented data across social feeds, spreadsheets, and business cards.',
      items: [
        { title: 'Scattered supply sources', desc: 'Vendor details live across disconnected channels, making capability, delivery, and VAT invoice comparison slow.' },
        { title: 'Over-reliance on word of mouth', desc: 'B2B sales teams struggle to reach real procurement decision-makers beyond a narrow personal network.' },
        { title: 'Missing complementary partners', desc: 'Each company solves one slice of a client need; without structured peer clusters, warm referrals stall.' },
        { title: 'Fragmented office operations', desc: 'Workspace rentals, equipment leasing, cleaning, maintenance, and recurring supplies are split across too many vendors.' },
      ],
    },
    solutions: {
      eyebrow: 'Two-Sided Value',
      title: 'One shared workspace for both buyers and suppliers',
      buyerTitle: 'For Buyers & Operations Teams',
      buyerSubtitle: 'Standardize discovery through quote comparison.',
      buyerPoints: [
        'Search businesses by industry, province, and nationwide service area',
        'Send a unified RFQ (One Request) to multiple relevant suppliers',
        'Source offices, maintenance services, equipment rental, and consumables in one place',
        'Use free operational calculators and planning templates',
      ],
      buyerCta: 'Submit a quote request',
      supplierTitle: 'For Suppliers, Factories & Service Providers',
      supplierSubtitle: 'Build a structured storefront and reach buyers nationwide.',
      supplierPoints: [
        'Publish a clear company profile, product lineup, and service capabilities',
        'Attach your business to multiple industries, service regions, and Power Teams',
        'Receive direct B2B inquiries matched to your stated capabilities',
        'Legal verification is always reviewed independently of paid plans',
      ],
      supplierCta: 'Register business profile',
    },
    categories: {
      eyebrow: '12 Core Categories',
      title: 'Navigate directly to what your business needs today',
      subtitle: 'Every tile routes straight to an active BIZBOX 360 module.',
      cta: 'Open module',
      items: [
        { id: 'cat-mall', route: '/mall', label: 'Official Mall', desc: 'Branded B2B products and office equipment.' },
        { id: 'cat-factory', route: '/factory', label: 'Factory Direct', desc: 'Wholesale sourcing and made-to-order manufacturing.' },
        { id: 'cat-shopping', route: '/shopping', label: 'Supplies & Catalog', desc: 'Everyday workplace goods and consumables.' },
        { id: 'cat-services', route: '/services', label: 'Business Services', desc: 'Cleaning, IT support, HVAC, and maintenance.' },
        { id: 'cat-space', route: '/office-space', label: 'Office & Warehouse', desc: 'Serviced offices, meeting rooms, and storage.' },
        { id: 'cat-rental', route: '/rental', label: 'Equipment Rental', desc: 'Printers, laptops, and event gear.' },
        { id: 'cat-setup', route: '/setup', label: 'Office Setup', desc: 'Turnkey budgeting for new or expanding offices.' },
        { id: 'cat-rfq', route: '/rfq', label: 'RFQ & Quotes', desc: 'Collect and compare structured supplier offers.' },
        { id: 'cat-clearance', route: '/clearance', label: 'Circular Clearance', desc: 'Surplus and pre-owned office assets.' },
        { id: 'cat-directory', route: '/directory', label: 'Business Directory', desc: 'Nationwide discovery by industry and region.' },
        { id: 'cat-spheres', route: '/contact-spheres', label: 'Contact Sphere & Power Team', desc: 'Many-to-many complementary industry clusters.' },
        { id: 'cat-tools', route: '/tools', label: 'Free Business Tools', desc: 'Calculators, checklists, and planning aids.' },
      ],
    },
    directory: {
      eyebrow: 'Directory & Storefronts',
      title: 'Structured company profiles discoverable across service regions',
      subtitle: 'No Chapter silos. One business can appear across multiple industries, provinces, and complementary clusters.',
      points: [
        { title: 'Many-to-many taxonomy', desc: 'Connect businesses flexibly across industries, Contact Spheres, Power Teams, and nationwide regions.' },
        { title: 'Honest data provenance', desc: 'Clearly separates sample demo items, private review records, and owner-verified company profiles.' },
        { title: 'Quote-ready storefronts', desc: 'Present product/service catalogs, delivery regions, verified credentials, and direct inquiry actions.' },
      ],
      ctaPrimary: 'Browse directory',
      ctaSecondary: 'Onboard your company',
      imageCaption: 'Illustrative B2B furniture & office showcase',
    },
    network: {
      eyebrow: 'Complementary Industry Networking',
      title: 'Contact Sphere & Power Team — practical B2B collaboration',
      subtitle: 'Group non-competing businesses serving the same customer audience to exchange real opportunities.',
      sphereTitle: 'Contact Sphere (Shared Audience)',
      sphereDesc: 'Example: Office Launch cluster combining furniture, IT cabling, HVAC maintenance, commercial cleaning, and legal setup.',
      teamTitle: 'Power Team (Solution Squads)',
      teamDesc: 'Cross-referring teams coordinating bundled proposals and regional quote requests.',
      disclosure: 'Transparency note: BIZBOX is not BNI, is not locked by Chapter, and strictly prohibits MLM commissions.',
      cta: 'Explore Contact Spheres & Power Teams',
    },
    journey: {
      eyebrow: '6 Clear Steps',
      title: 'From free signup to meaningful B2B connections',
      subtitle: 'Straightforward onboarding with zero forced upgrades or upfront card details.',
      steps: [
        { title: '1. Create account', desc: 'Register free using your work email.' },
        { title: '2. Build profile', desc: 'Add core business details and service regions.' },
        { title: '3. Map industries', desc: 'Link your business to relevant spheres and teams.' },
        { title: '4. Publish offers or RFQs', desc: 'List sample capabilities or submit your first quote request.' },
        { title: '5. Connect & compare', desc: 'Discover partners, review terms, and discuss directly.' },
        { title: '6. Scale when ready', desc: 'Explore Starter / Growth / Pro or TIM Ecosystem links once live.' },
      ],
    },
    ecosystem: {
      eyebrow: 'TIM Ecosystem Vision',
      title: 'One shared Membership — safely separated by architecture',
      subtitle: 'As each app completes API integration, identity verification, and acceptance, shared benefits unlock without raw cross-database sharing.',
      diagramLayers: [
        { label: 'Layer 1 · Identity', desc: 'Secure authentication mapped cleanly via ecosystemOrgId.' },
        { label: 'Layer 2 · Membership', desc: 'Single canonical plan record, deduplication, and version ordering.' },
        { label: 'Layer 3 · Integration Registry', desc: 'Explicit readiness states for every ecosystem application.' },
        { label: 'Layer 4 · Independent Apps', desc: 'Each app maintains its own database, tenant isolation, and quota checks.' },
      ],
      priorityHeading: 'Priority apps for TIM Ecosystem Membership',
      expansionHeading: 'Expansion apps & connectors (actual readiness)',
      honestyNote: 'Only apps that pass live connection and acceptance display “Included”. Developing apps clearly state their pending status.',
      centerCta: 'Open Membership Center',
      registerAppCta: 'Register integration interest',
    },
    pricing: {
      eyebrow: 'Official Commercial Pricing',
      title: 'Four clear plans: 0 · 99,000 · 199,000 · 499,000 VND/month',
      subtitle: 'One single source of truth shared across landing, pricing page, membership center, and API.',
      perMonth: '/month',
      recommended: 'Recommended start',
      policyNote: 'Quantity quotas are policy proposals pending final sign-off; live billing is not active yet. Paid plans never grant verification badges automatically.',
      fullPricingCta: 'View full pricing page',
      compareTitle: 'Quick plan comparison',
      compareCols: { feature: 'Capability', free: 'Free', starter: 'Starter', growth: 'Growth', pro: 'Pro' },
      compareRows: [
        { feature: 'Monthly price (proposal)', free: '0 VND', starter: '99,000 VND', growth: '199,000 VND', pro: '499,000 VND' },
        { feature: 'Payment card', free: 'Not required', starter: 'Not billed yet', growth: 'Not billed yet', pro: 'Not billed yet' },
        { feature: 'Proposed listing limit', free: '20', starter: '100', growth: '500', pro: 'Policy-based' },
        { feature: 'Proposed team seats', free: '1', starter: '3', growth: '10', pro: '30' },
        { feature: 'Contact Sphere & Power Team', free: 'Browse', starter: 'Participate', growth: 'Participate + Priority', pro: 'Coordinate groups' },
        { feature: 'TIM Ecosystem utilities', free: 'Not included', starter: 'Basic (when live)', growth: 'Expanded (when live)', pro: 'Full (when live)' },
        { feature: 'Legal / authenticity verification', free: 'Independent', starter: 'Independent', growth: 'Independent', pro: 'Independent' },
      ],
      billingNotice: 'Automated recurring billing (PayOS / autopay) remains locked during acceptance.',
    },
    faq: {
      eyebrow: 'Frequently Asked Questions',
      title: '12 honest answers before your company joins',
      subtitle: 'Clear details on pricing, TIM Ecosystem readiness, privacy, and independent verification.',
    },
    form: {
      eyebrow: 'Interest Registration',
      title: 'Get notified for commercial activation and onboarding',
      subtitle: 'Minimal fields only. Marketing email consent is separate and unchecked by default.',
      contactName: 'Contact name *',
      companyName: 'Company name *',
      workEmail: 'Work email *',
      phone: 'Phone (optional)',
      primaryRole: 'Primary role *',
      interestedPlan: 'Plan or inquiry type *',
      cityRegion: 'City / Province (optional)',
      note: 'Short note on your needs (optional)',
      marketingOptIn: 'Send me optional BIZBOX feature updates and event announcements (unsubscribe anytime).',
      marketingHint: 'Unchecked by default for privacy.',
      roles: [
        { value: 'buyer', label: 'Buyer / Operations team' },
        { value: 'supplier', label: 'Supplier / Factory / Service provider' },
        { value: 'both', label: 'Both buyer and supplier' },
        { value: 'partner', label: 'Ecosystem partner' },
        { value: 'enterprise', label: 'Enterprise custom inquiry' },
      ],
      plans: [
        { value: 'free', label: 'Free — 0 VND (no card required)' },
        { value: 'starter', label: 'Starter — 99,000 VND/mo (recommended)' },
        { value: 'growth', label: 'Growth — 199,000 VND/mo' },
        { value: 'pro', label: 'Pro — 499,000 VND/mo' },
        { value: 'enterprise_inquiry', label: 'Custom quote (Enterprise)' },
      ],
      submit: 'Submit interest',
      submitting: 'Submitting...',
      retry: 'Retry submission',
      successTitle: 'Interest recorded',
      successDemo: 'Saved as a simulated submission in this demo session (not written to live commercial storage).',
      successLive: 'Your inquiry has been received safely.',
      resetBtn: 'Submit another inquiry',
      errRequired: 'Please complete all required fields.',
      errEmail: 'Please enter a valid work email address.',
      errSubmit: 'Unable to submit right now. Please review your details and retry.',
      privacyNote: 'Personal contact details are never written to raw server logs or sold to third parties.',
    },
    finalCta: {
      title: 'Ready to bring your company onto a nationwide B2B directory?',
      subtitle: 'Start free today — no payment card required and zero automated charges.',
      primary: 'Create free account',
      secondary: 'Register business',
      tertiary: 'Explore marketplace',
    },
  },
  zh: {
    metaTitle: '关于 BIZBOX 360 — 全国 B2B 企业名录、展示馆与商业对接',
    metaDesc: '连接供应商、创建企业展示馆、加入 Contact Sphere 与 Power Team。免费版 0 越盾起步，无需银行卡。',
    hero: {
      eyebrow: 'BIZBOX 360 · B2B 商业生态系统',
      title: '精准找到供应商，拓展企业客户，在一站式平台高效对接。',
      subtitle: '涵盖全国企业名录、能力展示馆、询价采购（RFQ）、Contact Sphere 与 Power Team 协作网络及办公运营服务。',
      primaryCta: '免费创建账户',
      secondaryCta: '注册企业资料',
      tertiaryCta: '浏览企业名录',
      reassurance: '免费版 0 越盾起步 — 无需银行卡 · 当前阶段未开启自动扣费',
      caption: '现代化办公空间示意图',
      previewLabel: '官方定价方案',
      previewTitle: '0 / 99k / 199k / 499k 越盾/月',
      previewMeta: '支持 5 种语言 · 全国多对多分类 · 独立合规审核',
    },
    problems: {
      eyebrow: '中小企业核心痛点',
      title: '为什么 B2B 采购与获客依然耗时费力？',
      subtitle: '许多企业仍依赖分散在社交平台、表格与名片中的信息。',
      items: [
        { title: '货源分散难对比', desc: '供应商信息分散在不同渠道，难以统一核对交付条件与发票能力。' },
        { title: '过度依赖熟人转介绍', desc: '销售团队很难在既有圈层外触达真正的采购决策人。' },
        { title: '缺少互补行业伙伴', desc: '单一企业难以覆盖客户全流程需求，缺乏结构化协作圈。' },
        { title: '办公服务头绪过多', desc: '选址、租赁设备、保洁维保与周期采购被拆散在大量供应商手中。' },
      ],
    },
    solutions: {
      eyebrow: '双边核心价值',
      title: '买方与供应商共享同一套专业工作空间',
      buyerTitle: '面向采购与行政团队',
      buyerSubtitle: '从寻源到比价全程标准化。',
      buyerPoints: [
        '按行业、省市与服务区域检索企业',
        '一键发布 RFQ 询价并收集结构化报价',
        '集中对接办公空间、维保服务与租赁设备',
        '免费使用商业测算工具与流程模板',
      ],
      buyerCta: '发起询价',
      supplierTitle: '面向供应商、工厂与服务商',
      supplierSubtitle: '打造数字化能力展示馆，辐射全国客户。',
      supplierPoints: [
        '清晰展示企业简介、产品与服务清单',
        '支持关联多个行业、服务区域与 Power Team',
        '按实际供应能力接收精准 B2B 询盘',
        '官方认证独立审核，与付费套餐严格分离',
      ],
      supplierCta: '登记企业资料',
    },
    categories: {
      eyebrow: '12 大核心板块',
      title: '按企业实际需求快速直达对应模块',
      subtitle: '每一项均直连 BIZBOX 360 现有功能页面。',
      cta: '进入模块',
      items: [
        { id: 'cat-mall', route: '/mall', label: '官方商城', desc: '品牌办公设备与标准品。' },
        { id: 'cat-factory', route: '/factory', label: '工厂直供', desc: '批发寻源与按单定制。' },
        { id: 'cat-shopping', route: '/shopping', label: '办公耗材商城', desc: '日常物资与办公用品。' },
        { id: 'cat-services', route: '/services', label: '企业服务', desc: '保洁、IT、机电与维保。' },
        { id: 'cat-space', route: '/office-space', label: '办公与仓储', desc: '服务式办公室、会议室与仓库。' },
        { id: 'cat-rental', route: '/rental', label: '设备租赁', desc: '复印机、电脑与活动器材。' },
        { id: 'cat-setup', route: '/setup', label: '办公室筹建', desc: '新设或搬迁预算估算。' },
        { id: 'cat-rfq', route: '/rfq', label: '询价中心 (RFQ)', desc: '汇总与横向比价。' },
        { id: 'cat-clearance', route: '/clearance', label: '循环清仓', desc: '闲置与二手办公资产。' },
        { id: 'cat-directory', route: '/directory', label: '全国企业名录', desc: '按行业与区域快速查询。' },
        { id: 'cat-spheres', route: '/contact-spheres', label: 'Contact Sphere & Power Team', desc: '多对多互补行业协作圈。' },
        { id: 'cat-tools', route: '/tools', label: '免费商业工具', desc: '实用计算器与管理模板。' },
      ],
    },
    directory: {
      eyebrow: '名录与能力展示馆',
      title: '标准化企业档案，按服务区域精准发现',
      subtitle: '不受分会限制，一家企业可同时关联多个行业与服务省市。',
      points: [
        { title: '多对多分类体系', desc: '灵活连接企业、行业、Contact Sphere、Power Team 与全国服务地区。' },
        { title: '数据来源透明', desc: '明确区分演示样本、待审核私有数据与企业主确认档案。' },
        { title: '面向询价的展示馆', desc: '集中呈现目录、配送区域、已核验资质与直接联系入口。' },
      ],
      ctaPrimary: '浏览企业名录',
      ctaSecondary: '创建企业主页',
      imageCaption: 'B2B 办公家具与展示馆示意图',
    },
    network: {
      eyebrow: '互补行业协作',
      title: 'Contact Sphere 与 Power Team — 务实的 B2B 联合拓展',
      subtitle: '汇聚服务相同客户群体但非直接竞争的企业，互通真实商机。',
      sphereTitle: 'Contact Sphere（共享客群圈）',
      sphereDesc: '例如“新办公室筹建”涵盖装修、弱电、空调维保、保洁与法务服务。',
      teamTitle: 'Power Team（方案协作组）',
      teamDesc: '跨企业协同打包解决方案并共享区域询价需求。',
      disclosure: '透明说明：BIZBOX 不属于 BNI，不按分会隔离，严禁多层级返佣。',
      cta: '查看协作圈与 Power Team',
    },
    journey: {
      eyebrow: '6 步轻松启程',
      title: '从免费注册到真实商业连接',
      subtitle: '流程清晰，不强制升级，起步无需提供银行卡。',
      steps: [
        { title: '1. 创建账户', desc: '使用工作邮箱免费注册。' },
        { title: '2. 完善档案', desc: '填写企业基本信息与服务省市。' },
        { title: '3. 关联行业', desc: '加入适配的协作圈与行业分组。' },
        { title: '4. 发布供给或询价', desc: '展示能力目录或发起首个询价单。' },
        { title: '5. 对接与比价', desc: '筛选伙伴、对比条件并直接沟通。' },
        { title: '6. 按需扩展', desc: '在正式上线后按需选择进阶方案或生态联动。' },
      ],
    },
    ecosystem: {
      eyebrow: 'TIM 生态愿景',
      title: '统一会员体系 — 四层架构安全隔离',
      subtitle: '随各应用完成 API 集成与验收逐步开放共享权益，严禁跨库直接共享原始数据。',
      diagramLayers: [
        { label: '第 1 层 · 身份层', desc: '安全认证并通过 ecosystemOrgId 映射组织。' },
        { label: '第 2 层 · 会员层', desc: '统一主方案、防重复计费与版本顺序控制。' },
        { label: '第 3 层 · 集成注册表', desc: '如实展示每个生态应用的准备状态。' },
        { label: '第 4 层 · 独立应用层', desc: '各应用保持独立数据库、租户隔离与配额检查。' },
      ],
      priorityHeading: 'TIM 会员优先联动应用',
      expansionHeading: '扩展应用与连接器（实际状态）',
      honestyNote: '仅已完成接入与验收的应用标注“已包含”；其余应用明确显示当前开发或配置状态。',
      centerCta: '打开会员中心',
      registerAppCta: '登记集成意向',
    },
    pricing: {
      eyebrow: '官方商业定价',
      title: '四大清晰档位：0 · 99,000 · 199,000 · 499,000 越盾/月',
      subtitle: '与定价页、会员中心及 API 共享同一数据源。',
      perMonth: '/月',
      recommended: '推荐起步',
      policyNote: '数量配额为待审批建议值，尚未开启自动扣费。付费套餐不会自动授予官方认证。',
      fullPricingCta: '查看完整定价页',
      compareTitle: '核心权益快速对比',
      compareCols: { feature: '项目', free: 'Free', starter: 'Starter', growth: 'Growth', pro: 'Pro' },
      compareRows: [
        { feature: '建议月费', free: '0 VND', starter: '99,000 VND', growth: '199,000 VND', pro: '499,000 VND' },
        { feature: '银行卡', free: '无需绑定', starter: '暂未扣费', growth: '暂未扣费', pro: '暂未扣费' },
        { feature: '建议商品上限', free: '20', starter: '100', growth: '500', pro: '按政策执行' },
        { feature: '建议团队席位', free: '1', starter: '3', growth: '10', pro: '30' },
        { feature: '协作圈与 Power Team', free: '浏览', starter: '参与', growth: '参与 + 优先', pro: '协调分组' },
        { feature: 'TIM 生态权益', free: '不含', starter: '基础（接入后）', growth: '扩展（接入后）', pro: '完整（接入后）' },
        { feature: '合规认证', free: '独立审核', starter: '独立审核', growth: '独立审核', pro: '独立审核' },
      ],
      billingNotice: '验收期间自动续费与实时支付通道（PayOS）保持锁定。',
    },
    faq: {
      eyebrow: '常见问题',
      title: '加入前企业最关心的 12 个问题',
      subtitle: '透明说明价格、TIM 生态连接状态、隐私保护与独立认证原则。',
    },
    form: {
      eyebrow: '意向登记',
      title: '订阅商业上线与入驻通知',
      subtitle: '仅填写最小必要字段；营销订阅选项独立且默认未勾选。',
      contactName: '联系人姓名 *',
      companyName: '企业名称 *',
      workEmail: '工作邮箱 *',
      phone: '联系电话（选填）',
      primaryRole: '主要角色 *',
      interestedPlan: '意向方案 *',
      cityRegion: '所在省市（选填）',
      note: '简短需求说明（选填）',
      marketingOptIn: '同意接收 BIZBOX 功能更新与活动资讯（可选，随时退订）。',
      marketingHint: '遵循隐私原则默认不勾选。',
      roles: [
        { value: 'buyer', label: '采购 / 行政运营方' },
        { value: 'supplier', label: '供应商 / 工厂 / 服务商' },
        { value: 'both', label: '同时参与采购与销售' },
        { value: 'partner', label: '生态合作伙伴' },
        { value: 'enterprise', label: '大型企业定制咨询' },
      ],
      plans: [
        { value: 'free', label: 'Free — 0 VND（无需绑卡）' },
        { value: 'starter', label: 'Starter — 99,000 VND/月（推荐）' },
        { value: 'growth', label: 'Growth — 199,000 VND/月' },
        { value: 'pro', label: 'Pro — 499,000 VND/月' },
        { value: 'enterprise_inquiry', label: '定制报价（Enterprise）' },
      ],
      submit: '提交意向登记',
      submitting: '提交中...',
      retry: '重试提交',
      successTitle: '已记录您的意向',
      successDemo: '当前处于演示模式，记录仅做会话内模拟（未写入商业数据库）。',
      successLive: '您的咨询信息已安全接收。',
      resetBtn: '再提交一条',
      errRequired: '请完整填写所有必填项。',
      errEmail: '请输入有效的邮箱地址。',
      errSubmit: '提交失败，请检查内容后重试。',
      privacyNote: '原始个人联系信息不会写入技术日志，也不会出售给第三方。',
    },
    finalCta: {
      title: '准备好将企业加入全国 B2B 名录了吗？',
      subtitle: '立即免费开始，无需银行卡，无自动扣费。',
      primary: '免费创建账户',
      secondary: '注册企业资料',
      tertiary: '浏览交易平台',
    },
  },
  ja: {
    metaTitle: 'BIZBOX 360 のご紹介 — 全国 B2B 企業ディレクトリ・展示・連携',
    metaDesc: '取引先検索、企業ショーケース、Contact Sphere・Power Team を一つに。フリー 0 VND からカード不要で開始できます。',
    hero: {
      eyebrow: 'BIZBOX 360 · B2B ビジネスエコシステム',
      title: '最適な取引先を見つけ、法人顧客を広げ、一つの基盤でつながる。',
      subtitle: '全国の企業ディレクトリ、能力ストアフロント、見積依頼（RFQ）、Contact Sphere・Power Team、オフィス運営支援を統合。',
      primaryCta: '無料アカウント作成',
      secondaryCta: '企業プロフィール登録',
      tertiaryCta: 'ディレクトリを見る',
      reassurance: 'フリー 0 VND から開始 — クレジットカード不要 · 現在自動課金はロック中です',
      caption: 'モダンな法人ワークスペースのイメージ',
      previewLabel: '公式料金プラン',
      previewTitle: '0 / 99k / 199k / 499k VND（月額）',
      previewMeta: '5言語対応 · 全国多対多分類 · 独立した認証審査',
    },
    problems: {
      eyebrow: '中小企業の現場課題',
      title: 'なぜB2Bの調達と新規開拓はいまだに時間がかかるのか？',
      subtitle: '多くの企業がSNS・表計算・名刺に分散した情報を手作業でつないでいます。',
      items: [
        { title: '供給元の情報が分散', desc: '取引先情報が各所に散らばり、納期・条件・請求書対応の比較に手間がかかります。' },
        { title: '紹介頼みの営業', desc: '既存の知人ネットワーク外で決裁者へ到達しにくい構造です。' },
        { title: '補完パートナーの不足', desc: '1社だけで顧客の全要件に応えるのは難しく、業種横断の紹介網が整っていません。' },
        { title: 'オフィス運営の分断', desc: '物件・機器レンタル・清掃保守・消耗品調達の窓口がバラバラになっています。' },
      ],
    },
    solutions: {
      eyebrow: '買い手と売り手の両方に価値',
      title: '購買チームとサプライヤーのための共通ワークスペース',
      buyerTitle: '購買・総務・運営チーム向け',
      buyerSubtitle: '検索から見積比較までを標準化。',
      buyerPoints: [
        '業種・省市・対応エリアで企業を横断検索',
        '1回の見積依頼（RFQ）で複数社へまとめて相談',
        'オフィス・保守・レンタル・備品を一元的に調達',
        '無料の業務計算ツールとテンプレートを活用',
      ],
      buyerCta: '見積依頼を送る',
      supplierTitle: 'サプライヤー・工場・サービス企業向け',
      supplierSubtitle: '強みを整理した企業ページを全国へ公開。',
      supplierPoints: [
        '会社情報・製品・サービス実績をわかりやすく掲載',
        '複数業種・対応地域・Power Team への紐づけに対応',
        '自社の提供能力に合った B2B 案件を直接受領',
        '法的認証は有料プランと切り離し独立して審査',
      ],
      supplierCta: '企業登録を進める',
    },
    categories: {
      eyebrow: '12の主要カテゴリ',
      title: '必要なビジネス機能へすぐアクセス',
      subtitle: '各カードは稼働中の BIZBOX 360 モジュールへ直結します。',
      cta: '開く',
      items: [
        { id: 'cat-mall', route: '/mall', label: '公式モール', desc: 'ブランド製品とオフィス機器。' },
        { id: 'cat-factory', route: '/factory', label: '工場直送', desc: '卸調達と受注生産。' },
        { id: 'cat-shopping', route: '/shopping', label: '購買・消耗品', desc: '日常のオフィス資材。' },
        { id: 'cat-services', route: '/services', label: '法人サービス', desc: '清掃・IT・設備保守。' },
        { id: 'cat-space', route: '/office-space', label: 'オフィス＆倉庫', desc: 'サービスオフィス・会議室・倉庫。' },
        { id: 'cat-rental', route: '/rental', label: '機器レンタル', desc: '複合機・PC・イベント機材。' },
        { id: 'cat-setup', route: '/setup', label: 'オフィス構築', desc: '開設・移転の一括試算。' },
        { id: 'cat-rfq', route: '/rfq', label: '見積依頼 (RFQ)', desc: '複数見積の収集・比較。' },
        { id: 'cat-clearance', route: '/clearance', label: '循環クリアランス', desc: '余剰・リユースオフィス資産。' },
        { id: 'cat-directory', route: '/directory', label: '全国ディレクトリ', desc: '業種・地域別の企業検索。' },
        { id: 'cat-spheres', route: '/contact-spheres', label: 'Contact Sphere & Power Team', desc: '多対多の補完業種クラスター。' },
        { id: 'cat-tools', route: '/tools', label: '無料ビジネスツール', desc: '試算ツールと業務テンプレート。' },
      ],
    },
    directory: {
      eyebrow: 'ディレクトリ＆ショーケース',
      title: '対応エリアから見つけやすい標準化企業プロフィール',
      subtitle: 'Chapter で分断せず、1社が複数の業種・地域・グループに所属できます。',
      points: [
        { title: '多対多のデータ構造', desc: '企業・業種・Contact Sphere・Power Team・全国対応地域を柔軟に接続。' },
        { title: '明確なデータ区分', desc: 'デモ用サンプル、確認中データ、本人承認済みプロフィールを厳密に分離。' },
        { title: '見積につながる展示', desc: 'カタログ、対応エリア、検証済み実績、直接連絡ボタンを整備。' },
      ],
      ctaPrimary: 'ディレクトリを見る',
      ctaSecondary: '企業ページを作成',
      imageCaption: 'B2Bオフィス家具・ショーケースのイメージ',
    },
    network: {
      eyebrow: '補完業種ネットワーキング',
      title: 'Contact Sphere と Power Team で実践的な B2B 連携',
      subtitle: '同じ顧客層を持つ非競合企業が集まり、実需の相談を交わします。',
      sphereTitle: 'Contact Sphere（共通顧客層）',
      sphereDesc: '例：オフィス開設クラスター（内装・LAN・空調保守・清掃・法務）。',
      teamTitle: 'Power Team（共同提案チーム）',
      teamDesc: '地域横断で一括提案や見積案件を連携するチーム編成。',
      disclosure: '明示事項：BIZBOX は BNI ではなく、Chapter 制限・MLM 報酬はありません。',
      cta: 'Contact Sphere・Power Team を見る',
    },
    journey: {
      eyebrow: '6ステップで開始',
      title: '無料登録から取引先との接続まで',
      subtitle: '無理なアップグレードや事前カード登録は不要です。',
      steps: [
        { title: '1. アカウント作成', desc: '業務メールで無料登録。' },
        { title: '2. 基本プロフィール', desc: '企業概要と対応エリアを入力。' },
        { title: '3. 業種・グループ設定', desc: '関連する業種・クラスターを選択。' },
        { title: '4. 掲載またはRFQ', desc: '提供内容の公開、または最初の見積依頼。' },
        { title: '5. 接続・比較', desc: '候補企業と条件を確認し直接やり取り。' },
        { title: '6. 必要時に拡張', desc: '正式有効化後に Starter / Growth / Pro を検討。' },
      ],
    },
    ecosystem: {
      eyebrow: 'TIM エコシステム構想',
      title: '共通メンバーシップを、安全な4層分離で実現',
      subtitle: '各アプリのAPI接続・検収完了後に順次特典を開放します。生DBの直接共有は行いません。',
      diagramLayers: [
        { label: '第1層 · ID基盤', desc: '安全な認証と ecosystemOrgId による組織マッピング。' },
        { label: '第2層 · メンバーシップ', desc: '単一の契約情報、二重課金防止、バージョン順序制御。' },
        { label: '第3層 · 連携レジストリ', desc: '各アプリの実際の稼働・開発状況を明示。' },
        { label: '第4層 · 独立アプリ層', desc: 'アプリごとにDB・テナント分離・利用上限を保持。' },
      ],
      priorityHeading: '優先連携対象アプリ',
      expansionHeading: '拡張アプリ・コネクタ（実状態）',
      honestyNote: '接続・検収完了アプリのみ「対象に含む」と表示し、未連携アプリは開発状況を明記します。',
      centerCta: 'メンバーシップセンターへ',
      registerAppCta: '連携情報を相談する',
    },
    pricing: {
      eyebrow: '公式商用料金',
      title: '明確な4プラン：0 · 99,000 · 199,000 · 499,000 VND/月',
      subtitle: '紹介ページ・料金表・メンバーシップセンター・APIで同一データソースを共有。',
      perMonth: '/月',
      recommended: 'おすすめの開始枠',
      policyNote: '掲載上限等は提案値であり自動課金は未有効です。有料プランでも認証バッジは自動付与されません。',
      fullPricingCta: '料金ページを見る',
      compareTitle: '主な機能比較',
      compareCols: { feature: '項目', free: 'Free', starter: 'Starter', growth: 'Growth', pro: 'Pro' },
      compareRows: [
        { feature: '月額（提案価格）', free: '0 VND', starter: '99,000 VND', growth: '199,000 VND', pro: '499,000 VND' },
        { feature: 'カード登録', free: '不要', starter: '未課金', growth: '未課金', pro: '未課金' },
        { feature: '掲載上限目安', free: '20', starter: '100', growth: '500', pro: '方針準拠' },
        { feature: '運用メンバー目安', free: '1', starter: '3', growth: '10', pro: '30' },
        { feature: 'Contact Sphere / Power Team', free: '閲覧', starter: '参加', growth: '参加＋優先', pro: '調整権限' },
        { feature: 'TIM エコシステム特典', free: '対象外', starter: '基本（連携後）', growth: '拡張（連携後）', pro: 'フル（連携後）' },
        { feature: '法的・正規認証', free: '独立審査', starter: '独立審査', growth: '独立審査', pro: '独立審査' },
      ],
      billingNotice: '検収中のため自動継続課金（PayOS 等）はロックされています。',
    },
    faq: {
      eyebrow: 'よくある質問',
      title: '参加前に確認したい 12 の質問',
      subtitle: '料金、TIM 連携状況、プライバシー保護、独立認証について率直にご案内します。',
    },
    form: {
      eyebrow: '事前相談・関心登録',
      title: '商用有効化と導入案内を受け取る',
      subtitle: '最小限の項目のみ入力ください。配信許諾は別チェックで初期値はオフです。',
      contactName: 'ご担当者名 *',
      companyName: '会社名 *',
      workEmail: '業務メールアドレス *',
      phone: '電話番号（任意）',
      primaryRole: '主な立場 *',
      interestedPlan: 'ご検討プラン *',
      cityRegion: '地域・省市（任意）',
      note: 'ご要望メモ（任意）',
      marketingOptIn: 'BIZBOX の機能更新・イベント案内を受け取る（任意・いつでも解除可）。',
      marketingHint: 'プライバシー配慮のため初期値は未チェックです。',
      roles: [
        { value: 'buyer', label: '購買・総務・運営' },
        { value: 'supplier', label: 'サプライヤー・工場・サービス' },
        { value: 'both', label: '購買・販売の両方' },
        { value: 'partner', label: 'エコシステムパートナー' },
        { value: 'enterprise', label: '個別見積・大企業向け' },
      ],
      plans: [
        { value: 'free', label: 'Free — 0 VND（カード不要）' },
        { value: 'starter', label: 'Starter — 99,000 VND/月（推奨）' },
        { value: 'growth', label: 'Growth — 199,000 VND/月' },
        { value: 'pro', label: 'Pro — 499,000 VND/月' },
        { value: 'enterprise_inquiry', label: '個別見積（Enterprise）' },
      ],
      submit: '登録を送信',
      submitting: '送信中...',
      retry: '再送信',
      successTitle: 'ご登録を受け付けました',
      successDemo: '現在はデモ環境のためセッション内で模擬保存されました（商用DBには未保存）。',
      successLive: 'お問い合わせ内容を安全に受領しました。',
      resetBtn: '別の相談を送る',
      errRequired: '必須項目をすべてご入力ください。',
      errEmail: '有効なメールアドレスをご入力ください。',
      errSubmit: '送信できませんでした。内容をご確認の上お試しください。',
      privacyNote: '生の個人情報は技術ログへ記録せず、第三者へ販売しません。',
    },
    finalCta: {
      title: '全国 B2B ディレクトリへの掲載を始めませんか？',
      subtitle: 'カード登録不要・自動課金なしで今すぐ無料でスタート。',
      primary: '無料アカウント作成',
      secondary: '企業登録',
      tertiary: 'マーケットを見る',
    },
  },
  ko: {
    metaTitle: 'BIZBOX 360 소개 — 전국 B2B 기업 디렉터리·쇼룸·네트워킹',
    metaDesc: '공급사 검색, 기업 쇼룸, Contact Sphere·Power Team을 한곳에서. 무료 0동으로 카드 없이 시작하세요.',
    hero: {
      eyebrow: 'BIZBOX 360 · B2B 비즈니스 생태계',
      title: '적합한 공급사를 찾고, B2B 고객을 넓히고, 하나의 플랫폼에서 연결하세요.',
      subtitle: '전국 기업 디렉터리, 역량 쇼룸, 견적 요청(RFQ), Contact Sphere·Power Team 네트워크, 오피스 운영 서비스를 통합 제공합니다.',
      primaryCta: '무료 계정 만들기',
      secondaryCta: '기업 프로필 등록',
      tertiaryCta: '디렉터리 탐색',
      reassurance: '무료 0동 시작 — 결제 카드 불필요 · 현재 자동 결제는 잠겨 있습니다',
      caption: '현대적인 기업 업무 공간 예시 이미지',
      previewLabel: '공식 요금 체계',
      previewTitle: '0 / 99k / 199k / 499k 동 (월간)',
      previewMeta: '5개 언어 지원 · 전국 다대다 분류 · 독립 인증 심사',
    },
    problems: {
      eyebrow: '중소기업의 실제 과제',
      title: '왜 B2B 구매와 신규 고객 발굴은 여전히 시간이 많이 걸릴까요?',
      subtitle: '많은 기업이 SNS, 엑셀, 명함에 흩어진 정보를 수작업으로 연결하고 있습니다.',
      items: [
        { title: '분산된 공급망 정보', desc: '공급사 정보가 여러 채널에 흩어져 있어 납기, 조건, 세금계산서 발행을 비교하기 어렵습니다.' },
        { title: '지인 소개에 편중된 영업', desc: '좁은 인맥 밖의 실제 구매 담당자에게 접근하기 어렵습니다.' },
        { title: '상호 보완 파트너 부족', desc: '한 기업이 모든 수요를 해결하기 어려우며 체계적인 업종 간 협업망이 부족합니다.' },
        { title: '파편화된 오피스 운영', desc: '사무실, 장비 렌탈, 청소·유지보수, 정기 소모품 관리 창구가 지나치게 많습니다.' },
      ],
    },
    solutions: {
      eyebrow: '양면 가치 제안',
      title: '구매자와 공급사 모두를 위한 통합 워크스페이스',
      buyerTitle: '구매 및 운영팀용',
      buyerSubtitle: '탐색부터 견적 비교까지 표준화합니다.',
      buyerPoints: [
        '업종·지역·서비스 권역별 기업 검색',
        '단일 견적 요청(RFQ)으로 다수 공급사 비교',
        '오피스, 유지보수, 장비 렌탈, 소모품 통합 조달',
        '무료 비즈니스 계산기 및 템플릿 이용',
      ],
      buyerCta: '견적 요청하기',
      supplierTitle: '공급사·제조사·서비스 기업용',
      supplierSubtitle: '디지털 쇼룸으로 전국 바이어에게 도달하세요.',
      supplierPoints: [
        '기업 소개, 제품 및 서비스 역량을 명확히 게시',
        '다중 업종, 서비스 지역, Power Team 연결 지원',
        '공급 역량에 맞는 B2B 문의 직접 수신',
        '법적 인증은 유료 플랜과 분리되어 독립 심사',
      ],
      supplierCta: '기업 등록하기',
    },
    categories: {
      eyebrow: '12대 핵심 카테고리',
      title: '필요한 비즈니스 기능으로 바로 이동하세요',
      subtitle: '각 타일은 현재 운영 중인 BIZBOX 360 모듈로 직접 연결됩니다.',
      cta: '이동하기',
      items: [
        { id: 'cat-mall', route: '/mall', label: '공식 몰', desc: '브랜드 제품 및 사무 장비.' },
        { id: 'cat-factory', route: '/factory', label: '공장 직거래', desc: '도매 소싱 및 주문 제작.' },
        { id: 'cat-shopping', route: '/shopping', label: '구매·소모품', desc: '일상 오피스 물품.' },
        { id: 'cat-services', route: '/services', label: '기업 서비스', desc: '청소, IT, 설비 유지보수.' },
        { id: 'cat-space', route: '/office-space', label: '오피스·창고', desc: '공유오피스, 회의실, 물류창고.' },
        { id: 'cat-rental', route: '/rental', label: '장비 렌탈', desc: '복합기, 노트북, 행사 장비.' },
        { id: 'cat-setup', route: '/setup', label: '오피스 셋업', desc: '신규·이전 예산 통합 산출.' },
        { id: 'cat-rfq', route: '/rfq', label: '견적 요청 (RFQ)', desc: '복수 견적 수집 및 비교.' },
        { id: 'cat-clearance', route: '/clearance', label: '순환 재고 정리', desc: '유휴·중고 사무 자산.' },
        { id: 'cat-directory', route: '/directory', label: '전국 디렉터리', desc: '업종·지역별 기업 탐색.' },
        { id: 'cat-spheres', route: '/contact-spheres', label: 'Contact Sphere & Power Team', desc: '다대다 보완 업종 클러스터.' },
        { id: 'cat-tools', route: '/tools', label: '무료 도구 센터', desc: '계산기 및 업무 템플릿.' },
      ],
    },
    directory: {
      eyebrow: '디렉터리 및 쇼룸',
      title: '서비스 지역별로 쉽게 찾는 표준화된 기업 프로필',
      subtitle: 'Chapter 구분 없이 한 기업이 여러 업종·지역·그룹에 참여할 수 있습니다.',
      points: [
        { title: '다대다 분류 구조', desc: '기업, 업종, Contact Sphere, Power Team, 전국 서비스 지역을 유연하게 연결.' },
        { title: '투명한 데이터 출처', desc: '데모 샘플, 검토 대기 데이터, 소유자 인증 프로필을 명확히 구분.' },
        { title: '견적 연결형 쇼룸', desc: '카탈로그, 배송 권역, 검증된 자격 및 직접 문의 버튼 제공.' },
      ],
      ctaPrimary: '디렉터리 보기',
      ctaSecondary: '기업 프로필 만들기',
      imageCaption: 'B2B 사무가구 및 쇼룸 예시 이미지',
    },
    network: {
      eyebrow: '보완 업종 네트워킹',
      title: 'Contact Sphere & Power Team — 실질적 B2B 협업',
      subtitle: '동일 고객군을 대상으로 하는 비경쟁 기업들이 모여 실제 수요를 연결합니다.',
      sphereTitle: 'Contact Sphere (공통 고객군)',
      sphereDesc: '예: 신규 오피스 구축 그룹(인테리어, IT 배선, 공조 유지보수, 청소, 법무).',
      teamTitle: 'Power Team (공동 제안 팀)',
      teamDesc: '지역 기반으로 통합 제안 및 견적 기회를 공유하는 협업 조직.',
      disclosure: '투명성 안내: BIZBOX는 BNI가 아니며 Chapter 제한 및 다단계 보상이 없습니다.',
      cta: 'Contact Sphere·Power Team 보기',
    },
    journey: {
      eyebrow: '6단계 시작 여정',
      title: '무료 가입에서 비즈니스 연결까지',
      subtitle: '강제 업그레이드나 사전 카드 등록이 전혀 없습니다.',
      steps: [
        { title: '1. 계정 생성', desc: '업무 이메일로 무료 가입.' },
        { title: '2. 프로필 작성', desc: '기본 기업 정보와 서비스 지역 입력.' },
        { title: '3. 업종·그룹 연결', desc: '관련 업종 및 클러스터 선택.' },
        { title: '4. 역량/수요 등록', desc: '제품·서비스 게시 또는 첫 견적 요청.' },
        { title: '5. 연결 및 비교', desc: '파트너 조건을 비교하고 직접 소통.' },
        { title: '6. 준비 시 확장', desc: '정식 오픈 후 Starter / Growth / Pro 검토.' },
      ],
    },
    ecosystem: {
      eyebrow: 'TIM 생태계 비전',
      title: '하나의 공통 멤버십 — 안전한 4계층 분리 아키텍처',
      subtitle: '각 앱의 API 연동과 검수가 완료되면 원본 DB 직접 공유 없이 혜택을 연결합니다.',
      diagramLayers: [
        { label: '1계층 · 신원 (Identity)', desc: '보안 인증 및 ecosystemOrgId 기반 조직 매핑.' },
        { label: '2계층 · 멤버십 (Membership)', desc: '단일 요금제, 중복 과금 방지, 버전 순서 제어.' },
        { label: '3계층 · 연동 레지스트리', desc: '앱별 실제 준비·개발 상태를 투명하게 표시.' },
        { label: '4계층 · 독립 애플리케이션', desc: '앱별 DB, 테넌트 격리, 할당량 독립 유지.' },
      ],
      priorityHeading: 'TIM 멤버십 우선 연동 앱',
      expansionHeading: '확장 앱 및 커넥터 (실제 준비 상태)',
      honestyNote: '실연동 및 검수를 마친 앱만 "포함됨"으로 표시하며 미연동 앱은 개발 상태를 명시합니다.',
      centerCta: '멤버십 센터 열기',
      registerAppCta: '연동 관심 등록',
    },
    pricing: {
      eyebrow: '공식 상업 요금제',
      title: '명확한 4개 등급: 0 · 99,000 · 199,000 · 499,000 동/월',
      subtitle: '소개 페이지, 요금표, 멤버십 센터, API가 단일 데이터 소스를 공유합니다.',
      perMonth: '/월',
      recommended: '권장 시작 등급',
      policyNote: '등록 한도는 최종 승인 대기 제안치이며 자동 결제는 아직 미활성입니다. 유료 플랜으로 인증 배지가 자동 부여되지 않습니다.',
      fullPricingCta: '전체 요금표 보기',
      compareTitle: '핵심 항목 빠른 비교',
      compareCols: { feature: '항목', free: 'Free', starter: 'Starter', growth: 'Growth', pro: 'Pro' },
      compareRows: [
        { feature: '월 요금 (제안)', free: '0 VND', starter: '99,000 VND', growth: '199,000 VND', pro: '499,000 VND' },
        { feature: '결제 카드', free: '불필요', starter: '미과금', growth: '미과금', pro: '미과금' },
        { feature: '등록 한도 (제안)', free: '20', starter: '100', growth: '500', pro: '정책 기준' },
        { feature: '팀 좌석 (제안)', free: '1', starter: '3', growth: '10', pro: '30' },
        { feature: 'Contact Sphere / Power Team', free: '열람', starter: '참여', growth: '참여 + 우선', pro: '그룹 조정' },
        { feature: 'TIM 생태계 혜택', free: '미포함', starter: '기본 (연동 후)', growth: '확장 (연동 후)', pro: '전체 (연동 후)' },
        { feature: '법적·정품 인증', free: '독립 심사', starter: '독립 심사', growth: '독립 심사', pro: '독립 심사' },
      ],
      billingNotice: '검수 단계이므로 자동 정기 결제(PayOS 등)는 잠겨 있습니다.',
    },
    faq: {
      eyebrow: '자주 묻는 질문',
      title: '참여 전 가장 많이 묻는 12가지 질문',
      subtitle: '요금, TIM 연동 상태, 개인정보 보호, 독립 인증 원칙을 솔직하게 안내합니다.',
    },
    form: {
      eyebrow: '관심 등록',
      title: '상업 활성화 및 온보딩 알림 받기',
      subtitle: '최소 정보만 입력하며 마케팅 수신 동의는 분리되어 기본 미체크 상태입니다.',
      contactName: '담당자 성함 *',
      companyName: '기업명 *',
      workEmail: '업무용 이메일 *',
      phone: '연락처 (선택)',
      primaryRole: '주요 역할 *',
      interestedPlan: '관심 요금제 *',
      cityRegion: '도시 / 지역 (선택)',
      note: '간단한 요청 사항 (선택)',
      marketingOptIn: 'BIZBOX 기능 업데이트 및 행사 소식을 수신합니다 (선택, 언제든 해지 가능).',
      marketingHint: '개인정보 보호를 위해 기본 미체크 상태입니다.',
      roles: [
        { value: 'buyer', label: '구매 / 운영팀' },
        { value: 'supplier', label: '공급사 / 제조사 / 서비스' },
        { value: 'both', label: '구매 및 판매 모두' },
        { value: 'partner', label: '생태계 파트너' },
        { value: 'enterprise', label: '대기업 맞춤 견적' },
      ],
      plans: [
        { value: 'free', label: 'Free — 0 VND (카드 불필요)' },
        { value: 'starter', label: 'Starter — 99,000 VND/월 (권장)' },
        { value: 'growth', label: 'Growth — 199,000 VND/월' },
        { value: 'pro', label: 'Pro — 499,000 VND/월' },
        { value: 'enterprise_inquiry', label: '맞춤 견적 (Enterprise)' },
      ],
      submit: '관심 등록 제출',
      submitting: '전송 중...',
      retry: '다시 시도',
      successTitle: '관심 등록이 접수되었습니다',
      successDemo: '데모 세션에서 모의 저장되었습니다 (상업 DB에 기록되지 않음).',
      successLive: '문의 내용이 안전하게 접수되었습니다.',
      resetBtn: '추가 문의 작성',
      errRequired: '필수 항목을 모두 입력해 주세요.',
      errEmail: '올바른 이메일 주소를 입력해 주세요.',
      errSubmit: '전송하지 못했습니다. 내용을 확인하고 다시 시도해 주세요.',
      privacyNote: '원본 개인정보는 기술 로그에 기록되지 않으며 제3자에게 판매하지 않습니다.',
    },
    finalCta: {
      title: '전국 B2B 디렉터리에 기업을 등록할 준비가 되셨나요?',
      subtitle: '카드 등록 없이 무료로 시작하고 자동 결제 걱정을 덜어보세요.',
      primary: '무료 계정 만들기',
      secondary: '기업 등록',
      tertiary: '마켓플레이스 보기',
    },
  },
};
