/**
 * BIZBOX 360 V24.0 — Pure 5-Language Dictionary (vi / en / zh / ja / ko)
 * Zero English leakage in Vietnamese UI copy outside brand/protocol tokens.
 */
import type { Locale } from '../data/types';

export interface V24Dictionary {
  onboardingEyebrow: string;
  onboardingTitle: string;
  onboardingSubtitle: string;
  allCategories: string;
  searchPlaceholder: string;
  startForm: string;
  resumeDraft: string;
  saveDraft: string;
  submitApplication: string;
  backToForms: string;
  stepAccount: string;
  stepIdentity: string;
  stepSpecifics: string;
  stepDocs: string;
  stepReview: string;
  prevStep: string;
  nextStep: string;
  claimToggle: string;
  claimHint: string;
  nonPrivilegeNotice: string;
  privateDocNotice: string;
  duplicateWarning: string;
  draftSavedToast: string;
  submittedToast: string;
  trackerTitle: string;
  trackerEmpty: string;
  statusSelfDeclared: string;
  statusChecked: string;
  statusVerified: string;
  catAccount: string;
  catCommerce: string;
  catSupply: string;
  catSpaceRental: string;
  catEcosystem: string;
  hubEyebrow: string;
  hubTitle: string;
  hubSubtitle: string;
  tabBuyer: string;
  tabSupplier: string;
  tabOrgAdmin: string;
  tabRfqCalc: string;
  tabGrowthCrm: string;
  tabEcoConnect: string;
  tabCustomerZero: string;
  realDataOnlyNotice: string;
  noPaidFlagNotice: string;
  openWorkspace: string;
  wikiRoleFilterLabel: string;
  helpRoleFilterLabel: string;
}

export const V24_I18N: Record<Locale, V24Dictionary> = {
  vi: {
    onboardingEyebrow: 'BIZBOX 360 V24.0 · Trung tâm đăng ký hệ sinh thái thống nhất',
    onboardingTitle: 'Đăng ký tham gia 20 vai trò nghiệp vụ trên một tài khoản duy nhất',
    onboardingSubtitle:
      'Lưu nháp, bổ sung hồ sơ động theo ngành nghề, kiểm tra trùng mã số thuế, gắn tài liệu xác minh riêng tư và theo dõi tiến độ xét duyệt minh bạch.',
    allCategories: 'Tất cả (20)',
    searchPlaceholder: 'Tìm biểu mẫu (nhà cung cấp, văn phòng, logistics, đại lý...)',
    startForm: 'Bắt đầu đăng ký',
    resumeDraft: 'Tiếp tục bản nháp',
    saveDraft: 'Lưu nháp',
    submitApplication: 'Gửi hồ sơ xét duyệt',
    backToForms: 'Quay lại 20 biểu mẫu',
    stepAccount: 'Tài khoản & Vai trò',
    stepIdentity: 'Định danh DN & Bản đồ',
    stepSpecifics: 'Thông tin nghiệp vụ',
    stepDocs: 'Tài liệu & Xác nhận sở hữu',
    stepReview: 'Kiểm tra & Gửi',
    prevStep: 'Bước trước',
    nextStep: 'Bước tiếp theo',
    claimToggle: 'Tôi muốn yêu cầu xác nhận sở hữu một doanh nghiệp đã có trong danh bạ',
    claimHint: 'Nhập mã định danh hoặc đường dẫn hồ sơ doanh nghiệp hiện hữu. Hồ sơ luôn qua bước xét duyệt của quản trị viên.',
    nonPrivilegeNotice:
      'Việc chọn biểu mẫu chỉ tạo hồ sơ đề nghị tham gia, không tự động cấp quyền quản trị nền tảng hay kích hoạt quyền thương mại trả phí.',
    privateDocNotice:
      'Tài liệu nhạy cảm chỉ được ghi nhận siêu dữ liệu lưu tại kho riêng tư (tối đa 10 MB, PDF/PNG/JPG/WEBP), có kiểm soát quyền và nhật ký kiểm toán.',
    duplicateWarning: 'Phát hiện mã số thuế hoặc email trùng lặp với hồ sơ hiện có. Vui lòng kiểm tra hoặc chuyển sang yêu cầu xác nhận sở hữu.',
    draftSavedToast: 'Đã lưu nháp hồ sơ đăng ký an toàn.',
    submittedToast: 'Đã gửi hồ sơ xét duyệt ở trạng thái tự khai.',
    trackerTitle: 'Theo dõi tiến độ hồ sơ của bạn',
    trackerEmpty: 'Chưa có hồ sơ nháp hoặc hồ sơ đã gửi nào trong phiên này.',
    statusSelfDeclared: 'Tự khai',
    statusChecked: 'Đã kiểm tra',
    statusVerified: 'Đã xác minh',
    catAccount: 'Tài khoản & Mua hàng',
    catCommerce: 'Cung ứng & Sản xuất',
    catSupply: 'Chuyên ngành & Dịch vụ',
    catSpaceRental: 'Mặt bằng & Vận chuyển',
    catEcosystem: 'Mạng lưới & Hệ sinh thái',
    hubEyebrow: 'BIZBOX 360 V24.0 · Trung tâm kích hoạt hệ sinh thái doanh nghiệp',
    hubTitle: 'Điều hành mua hàng, bán hàng, báo giá và kết nối TIM trên một không gian',
    hubSubtitle:
      'Tổng hợp các phân hệ đã hoàn thiện theo vai trò thực tế, công cụ tính tổng chi phí báo giá, kiểm tra sẵn sàng tích hợp và kịch bản nghiệm thu ROAR Coffee cô lập.',
    tabBuyer: 'Không gian người mua',
    tabSupplier: 'Không gian nhà cung cấp',
    tabOrgAdmin: 'Quản trị doanh nghiệp',
    tabRfqCalc: 'Báo giá & Thương lượng',
    tabGrowthCrm: 'Tăng trưởng & CRM',
    tabEcoConnect: 'Kết nối hệ sinh thái TIM',
    tabCustomerZero: 'Kịch bản ROAR Coffee',
    realDataOnlyNotice:
      'Chỉ số kinh doanh chỉ được tính từ dữ liệu thật có sẵn; khi chưa có bản ghi sẽ hiển thị 0 hoặc chưa có dữ liệu thay vì số liệu giả.',
    noPaidFlagNotice: 'Toàn bộ 13 cờ thương mại hiện hữu và 3 cờ thương mại mới V24.0 đều ở trạng thái tắt mặc định.',
    openWorkspace: 'Mở không gian',
    wikiRoleFilterLabel: 'Lọc hướng dẫn theo vai trò:',
    helpRoleFilterLabel: 'Lọc câu hỏi theo vai trò:',
  },
  en: {
    onboardingEyebrow: 'BIZBOX 360 V24.0 · Unified Ecosystem Onboarding Center',
    onboardingTitle: 'Apply across 20 business roles with one unified account',
    onboardingSubtitle:
      'Save drafts, complete dynamic industry fields, detect duplicate tax IDs, attach private verification document metadata, and track review status transparently.',
    allCategories: 'All (20)',
    searchPlaceholder: 'Search forms (supplier, office, logistics, distributor...)',
    startForm: 'Start application',
    resumeDraft: 'Resume draft',
    saveDraft: 'Save draft',
    submitApplication: 'Submit for review',
    backToForms: 'Back to 20 forms',
    stepAccount: 'Account & Role',
    stepIdentity: 'Identity & Map',
    stepSpecifics: 'Role Details',
    stepDocs: 'Documents & Claim',
    stepReview: 'Review & Submit',
    prevStep: 'Previous',
    nextStep: 'Next step',
    claimToggle: 'I want to claim an existing business profile in the directory',
    claimHint: 'Enter the existing profile slug or ID. All claims undergo manual administrator review.',
    nonPrivilegeNotice:
      'Selecting a form creates an application only. It never auto-grants platform admin privileges or live commercial billing permissions.',
    privateDocNotice:
      'Sensitive document metadata targets private storage only (max 10 MB, PDF/PNG/JPG/WEBP) with access control and audit logging.',
    duplicateWarning: 'A matching tax ID or email already exists. Please review or switch to a claim request.',
    draftSavedToast: 'Application draft saved safely.',
    submittedToast: 'Application submitted with self-declared provenance.',
    trackerTitle: 'Your application status tracker',
    trackerEmpty: 'No drafts or submitted applications in this session yet.',
    statusSelfDeclared: 'Self-declared',
    statusChecked: 'Checked',
    statusVerified: 'Verified',
    catAccount: 'Account & Buying',
    catCommerce: 'Supply & Manufacturing',
    catSupply: 'Verticals & Services',
    catSpaceRental: 'Space & Logistics',
    catEcosystem: 'Network & Ecosystem',
    hubEyebrow: 'BIZBOX 360 V24.0 · Business Ecosystem Activation Hub',
    hubTitle: 'Operate buying, selling, RFQ quotes, and TIM connections in one place',
    hubSubtitle:
      'Unified role-based entry points into verified workspaces, multi-line landed-cost quote math, honest integration readiness, and the isolated ROAR Coffee acceptance fixture.',
    tabBuyer: 'Buyer Workspace',
    tabSupplier: 'Supplier Workspace',
    tabOrgAdmin: 'Org Admin',
    tabRfqCalc: 'RFQ & Negotiation',
    tabGrowthCrm: 'Growth & CRM',
    tabEcoConnect: 'TIM Ecosystem Connect',
    tabCustomerZero: 'ROAR Coffee Test',
    realDataOnlyNotice:
      'KPIs are computed strictly from real records; empty datasets report 0 or insufficient data instead of fabricated metrics.',
    noPaidFlagNotice: 'All 13 existing commercial flags and 3 new V24.0 commercial flags remain disabled by default.',
    openWorkspace: 'Open workspace',
    wikiRoleFilterLabel: 'Filter guides by role:',
    helpRoleFilterLabel: 'Filter FAQs by role:',
  },
  zh: {
    onboardingEyebrow: 'BIZBOX 360 V24.0 · 统一生态入驻中心',
    onboardingTitle: '使用同一账号申请 20 种企业与生态角色',
    onboardingSubtitle: '支持草稿保存、动态行业字段、税号查重、私密核验文件元数据登记与透明审核跟踪。',
    allCategories: '全部 (20)',
    searchPlaceholder: '搜索表单（供应商、办公、物流、代理商...）',
    startForm: '开始申请',
    resumeDraft: '继续草稿',
    saveDraft: '保存草稿',
    submitApplication: '提交审核',
    backToForms: '返回 20 个表单',
    stepAccount: '账号与角色',
    stepIdentity: '企业身份与地图',
    stepSpecifics: '业务字段',
    stepDocs: '资料与认领',
    stepReview: '核对并提交',
    prevStep: '上一步',
    nextStep: '下一步',
    claimToggle: '我要申请认领目录中已存在的企业档案',
    claimHint: '请输入现有企业档案标识。所有认领均需管理员审核。',
    nonPrivilegeNotice: '选择表单仅创建申请记录，不会自动授予平台管理权或开启付费商业权限。',
    privateDocNotice: '敏感文件元数据仅指向私密存储桶（最大 10 MB，PDF/PNG/JPG/WEBP），全程受权限与审计保护。',
    duplicateWarning: '检测到重复税号或邮箱，请检查或改用认领流程。',
    draftSavedToast: '已安全保存申请草稿。',
    submittedToast: '申请已按自申报状态提交审核。',
    trackerTitle: '申请进度跟踪',
    trackerEmpty: '当前会话尚无草稿或已提交申请。',
    statusSelfDeclared: '自申报',
    statusChecked: '已核对',
    statusVerified: '已核验',
    catAccount: '账号与采购',
    catCommerce: '供应与制造',
    catSupply: '细分行业与服务',
    catSpaceRental: '场地与物流',
    catEcosystem: '网络与生态',
    hubEyebrow: 'BIZBOX 360 V24.0 · 企业生态激活中心',
    hubTitle: '一站式联动采购、供应、询价谈判与 TIM 生态连接',
    hubSubtitle: '按角色汇集已上线工作台、多行报价综合成本计算、真实集成状态与隔离的 ROAR Coffee 验收测试方案。',
    tabBuyer: '采购工作台',
    tabSupplier: '供应商工作台',
    tabOrgAdmin: '企业管理',
    tabRfqCalc: '询价与谈判',
    tabGrowthCrm: '增长与 CRM',
    tabEcoConnect: 'TIM 生态连接',
    tabCustomerZero: 'ROAR Coffee 测试',
    realDataOnlyNotice: 'KPI 仅根据真实记录计算；无数据时显示 0，绝不使用虚假数据。',
    noPaidFlagNotice: '全部 13 个原有商业开关及 3 个 V24.0 新商业开关均默认保持关闭。',
    openWorkspace: '打开工作台',
    wikiRoleFilterLabel: '按角色筛选指南：',
    helpRoleFilterLabel: '按角色筛选问答：',
  },
  ja: {
    onboardingEyebrow: 'BIZBOX 360 V24.0 · 統合エコシステム登録センター',
    onboardingTitle: '1つのアカウントで20種類のビジネス役割に申請',
    onboardingSubtitle: '下書き保存、業種別の動的項目、税番号重複チェック、非公開書類メタデータ管理、審査状況追跡に対応。',
    allCategories: 'すべて (20)',
    searchPlaceholder: 'フォームを検索（サプライヤー、オフィス、物流、代理店...）',
    startForm: '申請を開始',
    resumeDraft: '下書きを再開',
    saveDraft: '下書き保存',
    submitApplication: '審査に提出',
    backToForms: '20フォーム一覧へ',
    stepAccount: 'アカウントと役割',
    stepIdentity: '企業情報と地図',
    stepSpecifics: '業務詳細',
    stepDocs: '書類と所有権申請',
    stepReview: '確認して提出',
    prevStep: '前へ',
    nextStep: '次へ',
    claimToggle: 'ディレクトリ登録済みの既存企業プロフィールの所有権を申請する',
    claimHint: '既存プロフィールの識別子を入力してください。すべての申請は管理者審査を経ます。',
    nonPrivilegeNotice: 'フォーム選択のみでプラットフォーム管理権限や有料商用権限が自動付与されることはありません。',
    privateDocNotice: '機密書類のメタデータは非公開ストレージ専用（最大10 MB、PDF/PNG/JPG/WEBP）で監査記録付きです。',
    duplicateWarning: '同じ税番号またはメールアドレスが存在します。確認するか所有権申請へ切り替えてください。',
    draftSavedToast: '申請の下書きを安全に保存しました。',
    submittedToast: '自己申告ステータスで審査に提出しました。',
    trackerTitle: '申請ステータス追跡',
    trackerEmpty: 'このセッションにはまだ下書き・提出済み申請はありません。',
    statusSelfDeclared: '自己申告',
    statusChecked: '確認済み',
    statusVerified: '認証済み',
    catAccount: 'アカウント・購買',
    catCommerce: '供給・製造',
    catSupply: '専門分野・サービス',
    catSpaceRental: 'スペース・物流',
    catEcosystem: 'ネットワーク・エコシステム',
    hubEyebrow: 'BIZBOX 360 V24.0 · ビジネスエコシステム起動ハブ',
    hubTitle: '購買・供給・見積交渉・TIM連携をひとつの空間で運用',
    hubSubtitle: '役割別ワークスペース、複数明細の総コスト見積計算、正直な連携準備状況、隔離されたROAR Coffee受入テストを統合。',
    tabBuyer: 'バイヤー',
    tabSupplier: 'サプライヤー',
    tabOrgAdmin: '組織管理',
    tabRfqCalc: '見積・交渉',
    tabGrowthCrm: '成長・CRM',
    tabEcoConnect: 'TIM連携',
    tabCustomerZero: 'ROAR Coffee テスト',
    realDataOnlyNotice: 'KPIは実データのみから算出されます。データがない場合は0または未取得と表示します。',
    noPaidFlagNotice: '既存の13商用フラグと新規V24.0の3商用フラグはすべて既定で無効です。',
    openWorkspace: 'ワークスペースを開く',
    wikiRoleFilterLabel: '役割別にガイドを絞り込み:',
    helpRoleFilterLabel: '役割別にFAQを絞り込み:',
  },
  ko: {
    onboardingEyebrow: 'BIZBOX 360 V24.0 · 통합 생태계 입점 센터',
    onboardingTitle: '단일 계정으로 20개 비즈니스 역할 신청',
    onboardingSubtitle: '임시저장, 업종별 동적 항목, 사업자번호 중복 검사, 비공개 증빙 메타데이터 등록 및 심사 현황 추적을 지원합니다.',
    allCategories: '전체 (20)',
    searchPlaceholder: '양식 검색 (공급사, 오피스, 물류, 대리점...)',
    startForm: '신청 시작',
    resumeDraft: '임시저장 이어하기',
    saveDraft: '임시저장',
    submitApplication: '심사 제출',
    backToForms: '20개 양식 목록',
    stepAccount: '계정 및 역할',
    stepIdentity: '기업 정보 및 지도',
    stepSpecifics: '업종 상세',
    stepDocs: '서류 및 소유권 요청',
    stepReview: '검토 및 제출',
    prevStep: '이전 단계',
    nextStep: '다음 단계',
    claimToggle: '디렉터리에 이미 등록된 기업 프로필 소유권을 요청합니다',
    claimHint: '기존 프로필 슬러그 또는 ID를 입력하세요. 모든 소유권 요청은 관리자 심사를 거칩니다.',
    nonPrivilegeNotice: '양식을 선택해도 플랫폼 관리자 권한이나 유료 상용 권한이 자동으로 부여되지 않습니다.',
    privateDocNotice: '민감 문서 메타데이터는 비공개 저장소 전용(최대 10 MB, PDF/PNG/JPG/WEBP)이며 감사 로그가 남습니다.',
    duplicateWarning: '중복된 사업자번호 또는 이메일이 감지되었습니다. 확인 후 소유권 요청으로 전환하세요.',
    draftSavedToast: '신청서 임시저장이 안전하게 완료되었습니다.',
    submittedToast: '자체 신고 상태로 심사 제출이 완료되었습니다.',
    trackerTitle: '신청 진행 현황',
    trackerEmpty: '현재 세션에 임시저장 또는 제출된 신청서가 없습니다.',
    statusSelfDeclared: '자체 신고',
    statusChecked: '검토됨',
    statusVerified: '검증 완료',
    catAccount: '계정 및 구매',
    catCommerce: '공급 및 제조',
    catSupply: '전문 업종 및 서비스',
    catSpaceRental: '공간 및 물류',
    catEcosystem: '네트워크 및 생태계',
    hubEyebrow: 'BIZBOX 360 V24.0 · 비즈니스 생태계 활성화 허브',
    hubTitle: '구매, 공급, 견적 협상 및 TIM 연동을 한 곳에서 운영',
    hubSubtitle: '역할별 워크스페이스, 다중 품목 총비용 계산기, 정직한 연동 준비 상태, 격리된 ROAR Coffee 인수 테스트를 통합했습니다.',
    tabBuyer: '구매자 공간',
    tabSupplier: '공급사 공간',
    tabOrgAdmin: '조직 관리',
    tabRfqCalc: '견적 및 협상',
    tabGrowthCrm: '성장 및 CRM',
    tabEcoConnect: 'TIM 생태계 연동',
    tabCustomerZero: 'ROAR Coffee 테스트',
    realDataOnlyNotice: 'KPI는 실제 기록으로만 계산되며, 기록이 없을 때는 허위 수치 대신 0을 표시합니다.',
    noPaidFlagNotice: '기존 13개 상용 플래그와 신규 V24.0 상용 플래그 3개는 모두 기본 비활성화 상태입니다.',
    openWorkspace: '워크스페이스 열기',
    wikiRoleFilterLabel: '역할별 가이드 필터:',
    helpRoleFilterLabel: '역할별 FAQ 필터:',
  },
};
