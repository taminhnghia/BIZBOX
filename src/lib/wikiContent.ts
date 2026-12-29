/**
 * BIZBOX 360 V23.0 — Wiki Published Article Guides & Contextual Help Registry
 *
 * Every route linked in `relatedRoutes` and `CONTEXTUAL_HELP_REGISTRY` points to
 * a verified route in `src/lib/router.ts`.
 * No fake screenshots are embedded — diagrams are labeled explicitly as diagrams.
 */

import type {
  ContextualHelpMapping,
  WikiArticleContent,
  WikiFeatureStatus,
  WikiLocale,
  WikiLocalized,
  WikiPublicationStatus,
} from './wikiTypes.js';
import { WIKI_TOPICS_100 } from './wikiTopics.js';

const L = (vi: string, en: string, zh?: string, ja?: string, ko?: string): WikiLocalized => ({
  vi,
  en,
  zh: zh ?? en,
  ja: ja ?? en,
  ko: ko ?? en,
});

export const WIKI_FEATURE_STATUS_LABELS: Record<WikiFeatureStatus, WikiLocalized> = {
  live_verified: L('Đang hoạt động (đã xác minh)', 'LIVE (verified)', '已上线（已核验）', '稼働中（確認済）', '운영 중 (검증됨)'),
  demo: L('Chế độ trình diễn (DEMO)', 'DEMO', '演示模式', 'デモ', '데모'),
  pending_integration: L('Chờ tích hợp API', 'Pending integration', '等待接口集成', 'API連携待ち', 'API 연동 대기'),
  under_development: L('Đang phát triển', 'Under development', '开发中', '開発中', '개발 중'),
  paused: L('Tạm ngừng', 'Paused', '已暂停', '一時停止', '일시 중지'),
};

export const WIKI_PUB_STATUS_LABELS: Record<WikiPublicationStatus, WikiLocalized> = {
  draft: L('Bản nháp', 'Draft', '草稿', '下書き', '초안'),
  in_review: L('Đang rà soát', 'In review', '审核中', '確認中', '검토 중'),
  published: L('Đã xuất bản', 'Published', '已发布', '公開済み', '게시됨'),
  needs_update: L('Cần cập nhật', 'Needs update', '待更新', '更新必要', '업데이트 필요'),
  archived: L('Lưu trữ', 'Archived', '已归档', 'アーカイブ', '보관됨'),
};

/**
 * Central Contextual Help Registry — avoids hardcoding Wiki links across views.
 */
export const CONTEXTUAL_HELP_REGISTRY: readonly ContextualHelpMapping[] = [
  {
    screenKey: 'company_onboarding',
    routePath: '/company-onboarding',
    articleId: 'WK026',
    categoryId: 'suppliers',
    slug: 'dang-ky-ho-so-doanh-nghiep',
    label: L('Hướng dẫn đăng ký doanh nghiệp', 'Company onboarding guide', '企业入驻指南', '企業登録ガイド', '기업 등록 가이드'),
  },
  {
    screenKey: 'company_studio',
    routePath: '/company-studio',
    articleId: 'WK029',
    categoryId: 'suppliers',
    slug: 'thiet-lap-gian-hang',
    label: L('Hướng dẫn quản lý gian hàng', 'Storefront management guide', '展示馆管理指南', 'ストア管理ガイド', '쇼룸 관리 가이드'),
  },
  {
    screenKey: 'rfq',
    routePath: '/rfq',
    articleId: 'WK014',
    categoryId: 'buyers',
    slug: 'tao-va-quan-ly-rfq',
    label: L('Hướng dẫn tạo và xử lý RFQ', 'RFQ workflow guide', 'RFQ 询价指南', 'RFQ 作成ガイド', 'RFQ 작성 가이드'),
  },
  {
    screenKey: 'directory',
    routePath: '/directory',
    articleId: 'WK003',
    categoryId: 'getting-started',
    slug: 'tim-kiem-doanh-nghiep',
    label: L('Hướng dẫn tìm doanh nghiệp', 'Directory search guide', '名录搜索指南', 'ディレクトリ検索ガイド', '디렉터리 검색 가이드'),
  },
  {
    screenKey: 'power_teams',
    routePath: '/power-teams',
    articleId: 'WK046',
    categoryId: 'networking',
    slug: 'contact-sphere-la-gi',
    label: L('Hiểu về Contact Sphere & Power Team', 'About Contact Spheres & Power Teams', '协作圈指南', 'Power Team ガイド', 'Power Team 가이드'),
  },
  {
    screenKey: 'buyer',
    routePath: '/buyer',
    articleId: 'WK012',
    categoryId: 'buyers',
    slug: 'tim-nha-cung-cap-uy-tin',
    label: L('Hướng dẫn thu mua B2B', 'Buyer sourcing guide', '采购指南', '購買ガイド', '구매 가이드'),
  },
  {
    screenKey: 'seller',
    routePath: '/seller',
    articleId: 'WK045',
    categoryId: 'suppliers',
    slug: 'nang-cap-goi-nha-cung-cap',
    label: L('Hướng dẫn gian hàng & gói', 'Supplier & plans guide', '供应商与套餐指南', 'サプライヤー＆料金ガイド', '공급사 및 요금 가이드'),
  },
  {
    screenKey: 'membership',
    routePath: '/entitlements',
    articleId: 'WK066',
    categoryId: 'membership',
    slug: 'tim-ecosystem-membership-la-gi',
    label: L('Hướng dẫn quyền hội viên TIM', 'TIM Membership guide', 'TIM 会员指南', 'メンバーシップガイド', '멤버십 가이드'),
  },
  {
    screenKey: 'account',
    routePath: '/account',
    articleId: 'WK056',
    categoryId: 'org-admin',
    slug: 'quan-ly-ho-so-phap-nhan',
    label: L('Hướng dẫn quản trị tài khoản & MFA', 'Account & MFA guide', '账户与 MFA 指南', 'アカウント・MFAガイド', '계정 및 MFA 가이드'),
  },
  {
    screenKey: 'admin_import',
    routePath: '/admin/data/import',
    articleId: 'WK087',
    categoryId: 'platform-admin',
    slug: 'admin-import-du-lieu-that',
    label: L('Quy trình import dữ liệu (Admin)', 'Data import runbook (Admin)', '数据导入手册（管理员）', 'データ取込手順（管理者）', '데이터 임포트 절차 (관리자)'),
  },
  {
    screenKey: 'admin_claims',
    routePath: '/admin-center',
    articleId: 'WK090',
    categoryId: 'platform-admin',
    slug: 'admin-xu-ly-ownership-claim',
    label: L('Quy trình duyệt nhận quyền (Admin)', 'Ownership claim runbook (Admin)', '认领审批手册（管理员）', '権限申請審査手順（管理者）', '소유권 신청 심사 절차 (관리자)'),
  },
];

export function getContextualHelp(screenKey: string): ContextualHelpMapping | undefined {
  return CONTEXTUAL_HELP_REGISTRY.find((c) => c.screenKey === screenKey);
}

/**
 * Curated full 16-section guides for core verified workflows.
 */
const CURATED_ARTICLES: Record<string, WikiArticleContent> = {
  WK001: {
    articleId: 'WK001',
    slug: 'bizbox-la-gi',
    categoryId: 'getting-started',
    audienceRoles: ['visitor', 'buyer', 'supplier'],
    title: L('BIZBOX 360 là gì?', 'What is BIZBOX 360?', '什么是 BIZBOX 360？', 'BIZBOX 360 とは？', 'BIZBOX 360이란?'),
    objective: L(
      'Giúp khách mới hiểu nhanh cấu trúc danh bạ, gian hàng B2B, yêu cầu báo giá (RFQ), Contact Sphere & Power Team và dịch vụ văn phòng trên BIZBOX.',
      'Help newcomers understand the B2B directory, storefronts, RFQs, Contact Spheres & Power Teams, and workplace services on BIZBOX.',
      '帮助新用户快速了解 BIZBOX 的企业名录、展示馆、询价采购、行业协作圈与办公服务。',
      'BIZBOX の企業ディレクトリ・展示・RFQ・Contact Sphere・オフィスサービスを簡潔に案内します。',
      '신규 사용자가 BIZBOX 디렉터리, 쇼룸, 견적 요청, Contact Sphere 및 오피스 서비스를 이해하도록 돕습니다.'
    ),
    prerequisites: L('Không cần đăng nhập để khám phá.', 'No sign-in required to explore.', '无需登录即可浏览。', 'ログイン不要で閲覧可能。', '로그인 없이 탐색 가능.'),
    requiredPlanLabel: L('Free — 0đ (không cần thẻ)', 'Free — 0 VND (no card)', '免费版 0 越盾', 'フリー 0 VND', '무료 0동'),
    featureStatus: 'live_verified',
    publicationStatus: 'published',
    requiredPermissions: [],
    steps: [
      {
        stepNumber: 1,
        heading: L('Mở trang chủ Marketplace hoặc trang Giới thiệu', 'Open Marketplace Home or Commercial Overview', '打开商城首页或产品介绍页', 'マーケットホームまたは紹介ページを開く', '마켓 홈 또는 서비스 소개 열기'),
        instruction: L(
          'Trang chủ (/) hiển thị ngay danh mục mua sắm, nhà máy, dịch vụ và văn phòng. Trang Giới thiệu (/gioi-thieu) tóm tắt lợi ích, bảng giá 0đ/99k/199k/499k và biểu mẫu đăng ký quan tâm.',
          'The home page (/) opens directly to the marketplace. Visit /gioi-thieu (/about) for platform overview, official pricing (0/99k/199k/499k), and interest registration.',
          '首页（/）直接呈现交易市场；介绍页（/gioi-thieu）汇总核心价值、官方价格及意向登记表。',
          'ホーム（/）でマーケットを表示し、/gioi-thieu で概要・料金・事前相談フォームを確認できます。',
          '홈(/)은 마켓플레이스를 바로 표시하며, /gioi-thieu에서 소개·공식 요금·관심 등록을 확인할 수 있습니다.'
        ),
        whereToClick: L('Header → Giới thiệu / Trang chủ', 'Header → About / Home', '顶部导航 → 介绍 / 首页', 'ヘッダー → 紹介 / ホーム', '헤더 → 소개 / 홈'),
      },
      {
        stepNumber: 2,
        heading: L('Tìm doanh nghiệp hoặc gửi nhu cầu đầu tiên', 'Browse businesses or submit your first inquiry', '查找企业或发起首次需求', '企業検索または最初の依頼送信', '기업 탐색 또는 첫 요청 등록'),
        instruction: L(
          'Vào Danh bạ (/directory) để lọc theo ngành nghề và tỉnh/thành. Nếu cần báo giá nhiều hạng mục, chọn One Request (/one-request).',
          'Go to Directory (/directory) to filter by sector and province. Use One Request (/one-request) to submit multi-item quote needs.',
          '进入企业名录（/directory）按行业和省市筛选；多品类询价可使用 /one-request。',
          '/directory で業種・地域検索、複数項目の相談は /one-request を利用します。',
          '/directory에서 업종·지역 필터 검색, 복수 품목 문의는 /one-request를 이용합니다.'
        ),
        whereToClick: L('Khám phá → Danh bạ doanh nghiệp', 'Explore → Directory', '探索 → 企业名录', '探索 → ディレクトリ', '탐색 → 디렉터리'),
      },
      {
        stepNumber: 3,
        heading: L('Tạo tài khoản miễn phí khi sẵn sàng', 'Create a free account when ready', '准备好后免费创建账户', '準備ができたら無料登録', '준비되면 무료 계정 생성'),
        instruction: L(
          'Bấm “Đăng ký” ở góc trên phải để tạo tài khoản bằng email công việc (không yêu cầu thẻ thanh toán).',
          'Click “Register” at the top right to sign up with your work email — no card details required.',
          '点击右上角“注册”使用工作邮箱免费开通（无需绑卡）。',
          '右上の「新規登録」から業務メールで登録できます（カード不要）。',
          '우측 상단 “회원가입”에서 업무 이메일로 무료 가입할 수 있습니다.'
        ),
        whereToClick: L('Góc trên phải → Đăng ký', 'Top right → Register', '右上角 → 注册', '右上 → 新規登録', '우측 상단 → 회원가입'),
      },
    ],
    diagramNote: L(
      'Sơ đồ minh họa luồng: Khách truy cập → Danh bạ / RFQ / Công cụ → Tạo tài khoản Free → Hoàn thiện hồ sơ doanh nghiệp.',
      'Diagram flow: Visitor → Directory / RFQ / Tools → Free Account → Business Profile Onboarding.',
      '流程示意图：访客 → 名录 / 询价 / 工具 → 免费账号 → 企业档案入驻。',
      '概念図：訪問者 → ディレクトリ / RFQ / ツール → 無料登録 → 企業プロフィール作成。',
      '흐름도: 방문자 → 디렉터리 / RFQ / 도구 → 무료 계정 → 기업 프로필 등록.'
    ),
    expectedOutcome: L(
      'Bạn xác định được đúng phân hệ cần dùng cho vai trò mua hàng, nhà cung cấp hoặc quản trị doanh nghiệp.',
      'You know which BIZBOX module fits your buyer, supplier, or admin role.',
      '明确采购、供应商或管理角色对应的功能入口。',
      '買い手・売り手・管理者それぞれに適した機能を把握できます。',
      '구매자·공급사·관리자 역할에 맞는 모듈을 바로 파악할 수 있습니다.'
    ),
    relatedRoutes: [
      { path: '/gioi-thieu', label: L('Mở trang Giới thiệu', 'Open Commercial Page', '打开产品介绍', '紹介ページを開く', '소개 페이지 열기') },
      { path: '/directory', label: L('Mở Danh bạ doanh nghiệp', 'Open Business Directory', '打开企业名录', 'ディレクトリを開く', '디렉터리 열기') },
      { path: '/register', label: L('Tạo tài khoản miễn phí', 'Create free account', '免费注册', '無料登録へ', '무료 가입') },
    ],
    faq: [
      {
        question: L('BIZBOX có thu phí tự động khi đăng ký mới không?', 'Does signing up trigger automatic charges?', '注册会自动扣费吗？', '登録すると自動課金されますか？', '가입 시 자동 결제되나요?'),
        answer: L('Không. Gói Free là 0đ và toàn bộ thanh toán thương mại hiện đang khóa chờ nghiệm thu.', 'No. Free is 0 VND and automated live billing remains locked.', '不会。免费版为 0 越盾，自动扣费保持锁定。', 'いいえ。フリーは 0 VND で自動課金はロック中です。', '아니요. 무료 플랜은 0동이며 자동 결제는 잠겨 있습니다.'),
      },
    ],
    troubleshooting: [
      {
        symptom: L('Không thấy nút quản trị trên thanh menu', 'Admin workspace link is hidden', '导航栏看不到管理入口', '管理メニューが表示されない', '관리 메뉴가 보이지 않음'),
        cause: L('Liên kết quản trị chỉ hiển thị khi đã đăng nhập tài khoản có quyền.', 'Admin links require a verified session with appropriate permissions.', '管理入口仅对拥有对应权限的登录会话显示。', '管理リンクは権限のあるログイン時のみ表示されます。', '관리 링크는 권한이 있는 로그인 세션에서만 표시됩니다.'),
        resolution: L('Đăng nhập bằng tài khoản được cấp quyền hoặc kiểm tra vai trò tại /account.', 'Sign in with an authorized account and check roles at /account.', '使用已授权账户登录并在 /account 查看角色。', '権限のあるアカウントでログインし /account を確認してください。', '권한 계정으로 로그인 후 /account에서 역할을 확인하세요.'),
      },
    ],
    relatedArticleIds: ['WK002', 'WK003', 'WK067'],
    appVersion: '23.0.0',
    lastVerifiedAt: '2026-12-29',
  },
  WK002: {
    articleId: 'WK002',
    slug: 'dang-ky-tai-khoan-mien-phi',
    categoryId: 'getting-started',
    audienceRoles: ['visitor', 'buyer', 'supplier'],
    title: L('Đăng ký tài khoản miễn phí', 'Create a free account', '免费注册账户', '無料アカウント作成', '무료 계정 만들기'),
    objective: L('Tạo tài khoản cá nhân hoặc doanh nghiệp an toàn trên BIZBOX.', 'Register a secure user account without payment card requirements.', '无需绑卡即可安全创建 BIZBOX 账户。', 'カード不要で安全にアカウントを作成します。', '카드 등록 없이 안전하게 BIZBOX 계정을 생성합니다.'),
    prerequisites: L('Một địa chỉ email công việc hoạt động để xác nhận.', 'An active work email address for confirmation.', '有效的工作邮箱用于接收确认邮件。', '確認可能な業務メールアドレス。', '인증 가능한 업무 이메일 주소.'),
    requiredPlanLabel: L('Free — 0đ (không cần thẻ)', 'Free — 0 VND (no card)', '免费版 0 越盾', 'フリー 0 VND', '무료 0동'),
    featureStatus: 'live_verified',
    publicationStatus: 'published',
    requiredPermissions: [],
    steps: [
      {
        stepNumber: 1,
        heading: L('Mở trang Đăng ký', 'Open the Register page', '打开注册页面', '登録画面を開く', '회원가입 화면 열기'),
        instruction: L('Bấm nút “Đăng ký” ở thanh tiêu đề hoặc truy cập trực tiếp /register.', 'Click “Register” in the header or navigate to /register.', '点击顶部“注册”或访问 /register。', 'ヘッダーの「新規登録」または /register を開きます。', '헤더 “회원가입” 클릭 또는 /register 접속.'),
      },
      {
        stepNumber: 2,
        heading: L('Nhập email và mật khẩu mạnh', 'Enter email and strong password', '填写邮箱与强密码', 'メールとパスワードを入力', '이메일 및 비밀번호 입력'),
        instruction: L('Điền họ tên, email công việc và mật khẩu đạt yêu cầu bảo mật.', 'Enter your name, work email, and a strong password.', '输入姓名、工作邮箱及符合安全要求的密码。', '氏名・業務メール・パスワードを入力します。', '이름, 업무 이메일, 안전한 비밀번호를 입력합니다.'),
      },
      {
        stepNumber: 3,
        heading: L('Xác nhận email và hoàn thiện hồ sơ', 'Verify email and continue onboarding', '验证邮箱并完善资料', 'メール確認後にプロフィール作成', '이메일 인증 후 프로필 작성'),
        instruction: L('Trong chế độ kết nối Supabase thật, kiểm tra hộp thư để xác nhận tài khoản rồi đăng nhập tại /login.', 'In connected environments, confirm your inbox link and sign in at /login.', '在真实环境请查收验证邮件后前往 /login 登录。', '実環境では確認メール承認後 /login からログインします。', '실제 환경에서는 인증 메일 확인 후 /login으로 로그인합니다.'),
      },
    ],
    expectedOutcome: L('Bạn có phiên đăng nhập hợp lệ để truy cập trang tài khoản (/account) và tạo hồ sơ doanh nghiệp.', 'You can access /account and onboard your company profile.', '获得有效会话以访问 /account 并创建企业档案。', '/account へアクセスし企業登録を進められます。', '/account에 접속해 기업 프로필을 등록할 수 있습니다.'),
    relatedRoutes: [
      { path: '/register', label: L('Mở trang Đăng ký', 'Open Register', '打开注册页', '登録ページを開く', '회원가입 열기') },
      { path: '/login', label: L('Mở trang Đăng nhập', 'Open Sign in', '打开登录页', 'ログインを開く', '로그인 열기') },
      { path: '/company-onboarding', label: L('Đăng ký doanh nghiệp', 'Company onboarding', '企业入驻', '企業登録', '기업 등록') },
    ],
    faq: [
      {
        question: L('Có cần nhập thẻ tín dụng khi đăng ký không?', 'Is a credit card required?', '需要输入信用卡吗？', 'クレジットカードは必要ですか？', '신용카드가 필요한가요?'),
        answer: L('Không bao giờ yêu cầu thẻ ở gói Free.', 'Never required for the Free tier.', '免费版绝不要求绑卡。', 'フリープランでは一切不要です。', '무료 플랜은 카드를 요구하지 않습니다.'),
      },
    ],
    troubleshooting: [
      {
        symptom: L('Không nhận được email xác nhận', 'Confirmation email not received', '未收到验证邮件', '確認メールが届かない', '인증 메일이 오지 않음'),
        cause: L('Email rơi vào mục thư rác hoặc dịch vụ email chưa cấu hình.', 'Mail filtered to spam or email provider pending setup.', '邮件进入垃圾箱或邮件服务待配置。', '迷惑メール分類またはメール設定待ち。', '스팸함 분류 또는 메일 설정 대기 중.'),
        resolution: L('Kiểm tra thư mục Spam/Quảng cáo; nếu vẫn thiếu, liên hệ quản trị viên hệ thống.', 'Check Spam/Junk folder or contact your administrator.', '检查垃圾箱，若仍未收到请联系管理员。', '迷惑メールを確認し、未着の場合は管理者に連絡してください。', '스팸함을 확인하고 미수신 시 관리자에게 문의하세요.'),
      },
    ],
    relatedArticleIds: ['WK001', 'WK026', 'WK096'],
    appVersion: '23.0.0',
    lastVerifiedAt: '2026-12-29',
  },
  WK066: {
    articleId: 'WK066',
    slug: 'tim-ecosystem-membership-la-gi',
    categoryId: 'membership',
    audienceRoles: ['buyer', 'supplier', 'org_admin'],
    title: L('Hội viên TIM Ecosystem là gì?', 'What is TIM Ecosystem Membership?', '什么是 TIM 生态统一会员？', 'TIM 共通メンバーシップとは？', 'TIM 생태계 멤버십이란?'),
    objective: L('Giải thích rõ kiến trúc 4 lớp, gói 0đ/99k/199k/499k và trạng thái kết nối thực tế của từng ứng dụng TIM.', 'Explain the 4-layer architecture, official 0/99k/199k/499k lineup, and honest readiness of every TIM app.', '说明四层架构、官方套餐价格与各应用真实接入状态。', '4層構成・公式料金・各アプリの実稼働状況を説明します。', '4계층 구조, 공식 요금 및 앱별 실제 연동 상태를 안내합니다.'),
    prerequisites: L('Áp dụng cho mọi doanh nghiệp đang dùng hoặc quan tâm BIZBOX.', 'Applies to all organizations using or evaluating BIZBOX.', '适用于所有使用或关注 BIZBOX 的企业。', 'BIZBOX を利用・検討中の全企業向け。', 'BIZBOX 이용·검토 중인 모든 기업 대상.'),
    requiredPlanLabel: L('Starter 99.000đ/tháng (mốc khởi điểm khi kết nối)', 'Starter 99,000 VND/mo (entry once integrated)', 'Starter 99,000 越盾/月（接入后起点）', 'Starter 99,000 VND/月（連携後起点）', 'Starter 99,000동/월 (연동 후 시작)'),
    featureStatus: 'pending_integration',
    publicationStatus: 'published',
    requiredPermissions: [],
    steps: [
      {
        stepNumber: 1,
        heading: L('Kiểm tra trạng thái từng ứng dụng tại Trung tâm Thành viên', 'Check live app readiness in Membership Center', '在会员中心查看各应用状态', 'メンバーシップセンターで稼働状況を確認', '멤버십 센터에서 앱 상태 확인'),
        instruction: L('Truy cập /entitlements để xem rõ ứng dụng nào đang sẵn sàng nghiệm thu và ứng dụng nào đang phát triển.', 'Visit /entitlements to distinguish acceptance-ready apps from developing ones.', '访问 /entitlements 查看待验收与开发中应用。', '/entitlements で検収待ち・開発中のアプリを確認します。', '/entitlements에서 검수 준비 및 개발 중 앱을 구분합니다.'),
        whereToClick: L('Quản trị → Quyền lợi & Thành viên (/entitlements)', 'Workspace → Membership (/entitlements)', '工作台 → 会员权益 (/entitlements)', '管理 → メンバーシップ (/entitlements)', '관리 → 멤버십 (/entitlements)'),
      },
      {
        stepNumber: 2,
        heading: L('Chạy kiểm thử chống tính phí trùng', 'Run the deduplication check', '运行防重复计费检测', '二重課金防止チェックを試す', '중복 과금 방지 테스트 실행'),
        instruction: L('Thay đổi ứng dụng nguồn (BIZBOX / TTH-V1 / VinaOffice) để quan sát cơ chế chặn tính phí 2 lần trên cùng ecosystemOrgId.', 'Toggle the source app to see how overlapping subscriptions on the same ecosystemOrgId are flagged.', '切换来源应用，查看同一组织 ID 如何拦截重复扣费。', '契約元アプリを切替え、二重課金ブロック動作を確認します。', '원본 앱을 변경해 중복 과금 차단 로직을 확인합니다.'),
      },
    ],
    diagramNote: L(
      'Sơ đồ 4 lớp: Identity Layer → Membership Layer → Integration Registry → Independent Applications (tách biệt DB, không god-mode).',
      '4-Layer Diagram: Identity Layer → Membership Layer → Integration Registry → Independent Applications (isolated DBs, no god mode).',
      '四层示意图：身份层 → 会员层 → 集成注册表 → 独立应用（数据库严格隔离）。',
      '4層図：ID層 → メンバーシップ層 → 連携レジストリ → 独立アプリ（DB分離）。',
      '4계층 구조도: 신원 → 멤버십 → 연동 레지스트리 → 독립 앱 (DB 분리).'
    ),
    expectedOutcome: L('Hiểu đúng quyền lợi nào đang dùng được và quyền lợi nào chờ kết nối API/SSO nghiệm thu.', 'Clear distinction between currently available capabilities and pending integrations.', '准确区分当前可用功能与待验收集成功能。', '利用可能機能と連携待ち機能を明確に区別できます。', '현재 이용 가능 기능과 연동 대기 기능을 명확히 구분할 수 있습니다.'),
    relatedRoutes: [
      { path: '/entitlements', label: L('Mở Trung tâm Thành viên', 'Open Membership Center', '打开会员中心', 'メンバーシップセンターへ', '멤버십 센터 열기') },
      { path: '/pricing', label: L('Xem bảng giá chính thức', 'View official pricing', '查看官方价格', '公式料金を見る', '공식 요금 보기') },
    ],
    faq: [
      {
        question: L('ROAR Coffee có phải ưu đãi cà phê miễn phí không?', 'Is ROAR Coffee a free coffee perk?', 'ROAR Coffee 是免费咖啡福利吗？', 'ROAR Coffee は無料特典ですか？', 'ROAR Coffee는 무료 커피 혜택인가요?'),
        answer: L('Không. Đó chỉ là ví dụ ngành cung ứng mẫu trong hệ sinh thái.', 'No. It is strictly an illustrative supply-side example.', '不是，它仅是生态供应链示例。', 'いいえ。供給事例のサンプルです。', '아니요. 공급 사례 예시일 뿐입니다.'),
      },
    ],
    troubleshooting: [
      {
        symptom: L('Ứng dụng VinaOffice hiển thị “Đang khóa”', 'VinaOffice shows locked/pending', 'VinaOffice 显示锁定/待接入', 'VinaOffice がロック表示', 'VinaOffice가 잠금으로 표시됨'),
        cause: L('Cơ chế fail-closed từ chối cấp quyền liên ứng dụng khi API chưa hoàn tất nghiệm thu.', 'Fail-closed policy blocks cross-app access until integration is accepted.', '未完成验收前安全关闭跨应用访问。', '検収完了前のフェイルクローズ保護です。', '검수 완료 전 안전 차단 정책 때문입니다.'),
        resolution: L('Đăng ký quan tâm tại /gioi-thieu để nhận thông báo khi ứng dụng mở kết nối thật.', 'Register interest at /gioi-thieu for launch updates.', '在 /gioi-thieu 登记意向以获取上线通知。', '/gioi-thieu で事前相談登録してください。', '/gioi-thieu에서 관심 등록을 진행하세요.'),
      },
    ],
    relatedArticleIds: ['WK067', 'WK068', 'WK074'],
    appVersion: '23.0.0',
    lastVerifiedAt: '2026-12-29',
  },
  WK087: {
    articleId: 'WK087',
    slug: 'admin-import-du-lieu-that',
    categoryId: 'platform-admin',
    audienceRoles: ['platform_admin'],
    title: L('Import dữ liệu doanh nghiệp thật (CSV/XLSX)', 'Import verified business data (CSV/XLSX)', '导入真实企业数据（CSV/XLSX）', '実企業データインポート（管理者）', '실기업 데이터 임포트 (관리자)'),
    objective: L('Quy trình nội bộ nhập danh sách doanh nghiệp chuẩn hóa 23 trường với chế độ dry-run và phân loại bảo mật.', 'Internal admin procedure for 23-field dry-run imports and private record isolation.', '管理员执行 23 字段预检导入与私有数据隔离流程。', '23項目ドライラン取込と非公開データ分離の管理者手順。', '23개 필드 드라이런 임포트 및 비공개 데이터 격리 절차.'),
    prerequisites: L('Tài khoản super_admin đã hoàn thành xác thực MFA AAL2.', 'super_admin account with verified MFA AAL2 session.', '已完成 MFA AAL2 验证的超级管理员账号。', 'MFA AAL2 認証済みの super_admin アカウント。', 'MFA AAL2 인증된 super_admin 계정.'),
    requiredPlanLabel: L('Nội bộ quản trị nền tảng', 'Internal Platform Admin', '平台内部管理', '基盤管理内部用', '플랫폼 내부 관리'),
    featureStatus: 'live_verified',
    publicationStatus: 'published',
    requiredPermissions: ['admin:manage'],
    steps: [
      {
        stepNumber: 1,
        heading: L('Kiểm tra quyền MFA AAL2 trước khi mở Import', 'Verify MFA AAL2 before opening Import', '确认 AAL2 验证状态', 'AAL2 認証状態を確認', 'AAL2 인증 상태 확인'),
        instruction: L('Xác nhận trạng thái AAL2 tại /account trước khi truy cập /admin/data/import.', 'Confirm AAL2 status at /account before navigating to /admin/data/import.', '先在 /account 确认 AAL2，再访问 /admin/data/import。', '/account で AAL2 を確認してから /admin/data/import を開きます。', '/account에서 AAL2 확인 후 /admin/data/import 접속.'),
      },
      {
        stepNumber: 2,
        heading: L('Chạy Dry-run kiểm tra trùng MST & cột dữ liệu', 'Run dry-run duplicate & schema check', '执行预检与税号去重', 'ドライランで重複・形式検証', '드라이런 중복 및 형식 검사'),
        instruction: L('Gắn nhãn phân loại SOURCE_CHECKED_PRIVATE cho dữ liệu pilot chưa được công bố rộng rãi.', 'Tag private pilot imports as SOURCE_CHECKED_PRIVATE so public APIs never expose them.', '将未公开试点数据标记为 SOURCE_CHECKED_PRIVATE。', '非公開パイロットデータは SOURCE_CHECKED_PRIVATE と分類します。', '비공개 파일럿 데이터는 SOURCE_CHECKED_PRIVATE로 분류합니다.'),
      },
    ],
    expectedOutcome: L('Dữ liệu được nhập an toàn, không ghi đè hồ sơ thật và không rò rỉ ra danh bạ công khai.', 'Cleanly staged import batch with zero accidental public leaks.', '安全暂存导入批次，避免泄露私有信息。', '公開漏れなく安全に取り込みバッチを作成できます。', '비공개 유출 없이 안전하게 임포트됩니다.'),
    relatedRoutes: [
      { path: '/admin/data/import', label: L('Mở Công cụ Import', 'Open Import Studio', '打开导入工具', 'インポートを開く', '임포트 열기') },
      { path: '/admin-center', label: L('Mở Trung tâm Quản trị', 'Open Admin Center', '打开管理中心', '管理センターを開く', '관리 센터 열기') },
    ],
    faq: [
      {
        question: L('Có được tự động xuất bản dữ liệu vừa import không?', 'Can imported rows be auto-published?', '导入后能否自动公开？', '取込データを自動公開できますか？', '임포트 데이터를 자동 공개할 수 있나요?'),
        answer: L('Không. Phải kiểm duyệt người đại diện và phân loại rõ trước khi phê duyệt xuất bản.', 'No. Explicit review and classification approval are required first.', '不可以，必须先完成审核与分类审批。', 'いいえ。明示的な審査・承認が必要です。', '아니요. 사전 검수와 분류 승인이 필수입니다.'),
      },
    ],
    troubleshooting: [
      {
        symptom: L('API trả về 403 yêu cầu MFA', 'API returns 403 MFA required', 'API 返回 403 需要 MFA', '403 MFA必須エラー', '403 MFA 필수 오류'),
        cause: L('Phiên hiện tại chỉ ở mức AAL1.', 'Current session is only AAL1.', '当前会话仅为 AAL1。', '現在セッションが AAL1 のみです。', '현재 세션이 AAL1 수준입니다.'),
        resolution: L('Hoàn tất xác thực TOTP tại /account để nâng phiên lên AAL2.', 'Complete TOTP verification at /account to elevate to AAL2.', '在 /account 完成 TOTP 验证升级至 AAL2。', '/account で TOTP 認証を完了し AAL2 にしてください。', '/account에서 TOTP 인증을 완료해 AAL2로 승격하세요.'),
      },
    ],
    relatedArticleIds: ['WK088', 'WK089', 'WK090'],
    appVersion: '23.0.0',
    lastVerifiedAt: '2026-12-29',
  },
};

/**
 * Retrieve full article content (curated 16-section guide if available,
 * otherwise cleanly structured summary template from the 100-topic blueprint).
 */
export function resolveWikiArticle(categoryId: string, slug: string): WikiArticleContent | undefined {
  const topic = WIKI_TOPICS_100.find((t) => t.categoryId === categoryId && t.slug === slug);
  if (!topic) return undefined;
  const curated = CURATED_ARTICLES[topic.articleId];
  if (curated) return curated;

  const isPending = topic.featureStatus === 'pending_integration' || topic.featureStatus === 'under_development';
  return {
    articleId: topic.articleId,
    slug: topic.slug,
    categoryId: topic.categoryId,
    audienceRoles: topic.audienceRoles,
    title: topic.title,
    objective: topic.summary,
    prerequisites: L(
      isPending
        ? 'Chức năng đang hoàn thiện tích hợp hoặc chờ nghiệm thu.'
        : 'Tài khoản phù hợp với vai trò sử dụng (xem mục Trạng thái tính năng).',
      isPending
        ? 'Feature is currently pending integration or acceptance.'
        : 'Account matching the target role (see Feature Status).',
      isPending ? '该功能正在集成或待验收。' : '需要对应角色账户。',
      isPending ? 'この機能は連携・検収準備中です。' : '対象ロールに応じたアカウント。',
      isPending ? '해당 기능은 연동 또는 검수 준비 중입니다.' : '대상 역할에 맞는 계정.'
    ),
    requiredPlanLabel:
      topic.categoryId === 'platform-admin'
        ? L('Quản trị nền tảng (RBAC / MFA AAL2)', 'Platform Admin (RBAC / AAL2)', '平台管理（AAL2）', '基盤管理（AAL2）', '플랫폼 관리 (AAL2)')
        : L('Free — 0đ hoặc theo chính sách gói khi kích hoạt', 'Free — 0 VND or plan policy once live', '免费版 0 越盾或按政策执行', 'フリー 0 VND / 方針基準', '무료 0동 / 정책 기준'),
    featureStatus: topic.featureStatus,
    publicationStatus: topic.publicationStatus,
    requiredPermissions: topic.requiredPermissions,
    steps: [
      {
        stepNumber: 1,
        heading: L('Kiểm tra trạng thái tính năng trước khi thao tác', 'Confirm current feature status', '确认当前功能状态', '現在の機能状態を確認', '현재 기능 상태 확인'),
        instruction: topic.summary,
      },
      {
        stepNumber: 2,
        heading: L('Mở phân hệ liên quan', 'Open the related workspace route', '打开关联功能模块', '関連モジュールを開く', '관련 모듈 열기'),
        instruction: L(
          isPending
            ? 'Nội dung hướng dẫn chi tiết từng nút sẽ được xuất bản ngay sau khi chức năng hoàn tất nghiệm thu thực tế.'
            : 'Sử dụng nút liên kết bên dưới để mở trực tiếp màn hình nghiệp vụ tương ứng.',
          isPending
            ? 'Full step-by-step button instructions will be published once live acceptance completes.'
            : 'Use the action button below to jump directly to the corresponding workspace screen.',
          isPending ? '详细操作指南将在完成实盘验收后发布。' : '使用下方按钮直达对应功能页面。',
          isPending ? '詳細な操作手順は検収完了後に公開されます。' : '下のボタンから該当画面を直接開けます。',
          isPending ? '세부 절차는 실제 검수 완료 후 게시됩니다.' : '아래 버튼으로 해당 화면을 바로 열 수 있습니다.'
        ),
      },
    ],
    expectedOutcome: L(
      isPending
        ? 'Bạn nắm rõ phạm vi dự kiến và không thao tác nhầm trên tính năng chưa kết nối.'
        : 'Hoàn tất đúng quy trình cơ bản và điều hướng tới đúng phân hệ BIZBOX.',
      isPending
        ? 'Clear visibility of roadmap scope without relying on unverified connections.'
        : 'Reach the right BIZBOX screen with accurate expectations.',
      isPending ? '了解规划范围，不误用未验收连接。' : '准确进入对应 BIZBOX 功能页面。',
      isPending ? '未連携機能を誤認せず予定範囲を把握できます。' : '適切な BIZBOX 画面へ到達できます。',
      isPending ? '미연동 기능을 오해하지 않고 범위를 파악합니다.' : '정확한 BIZBOX 화면으로 이동합니다.'
    ),
    relatedRoutes: topic.relatedRoutes.map((p) => ({
      path: p,
      label: L(`Mở ${p}`, `Open ${p}`, `打开 ${p}`, `${p} を開く`, `${p} 열기`),
    })),
    faq: [],
    troubleshooting: [],
    relatedArticleIds: ['WK001', 'WK096', 'WK100'].filter((id) => id !== topic.articleId),
    appVersion: topic.appVersion,
    lastVerifiedAt: topic.lastVerifiedAt,
  };
}

export function getFeatureStatusLabel(status: WikiFeatureStatus, locale: WikiLocale): string {
  return WIKI_FEATURE_STATUS_LABELS[status]?.[locale] ?? WIKI_FEATURE_STATUS_LABELS[status].vi;
}

export function getPublicationStatusLabel(status: WikiPublicationStatus, locale: WikiLocale): string {
  return WIKI_PUB_STATUS_LABELS[status]?.[locale] ?? WIKI_PUB_STATUS_LABELS[status].vi;
}
