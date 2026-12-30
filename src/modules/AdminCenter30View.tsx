import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Activity,
  ArrowRight,
  Building2,
  Coffee,
  Database,
  Download,
  Eye,
  Globe,
  LayoutGrid,
  Lock,
  PlugZap,
  Plus,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Store,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { isDemoMode } from '../lib/runtimeMode';
import {
  ADMIN_MODULE_GROUPS_30,
  PILLAR_STATUS_LABELS,
  type AdminModuleGroupMeta,
} from '../data/v15EcosystemMeta';
import type { Locale } from '../data/types';
import {
  ADMIN_SIDEBAR_GROUPS_10,
  CollapsibleSidebar,
  CompactAppShell,
  CompactHeader,
  CompactKpiCard,
  DataTable,
  DetailDrawer,
  EmptyState,
  FilterBar,
  StatusIndicator,
  WorkspaceTabs,
  type AdminCenterTabKey,
  type DataTableColumn,
  type SidebarNavGroup,
  type SidebarNavItem,
} from '../components/workspace';
import { CustomerZeroWorkspaceView } from './CustomerZeroWorkspaceView';

type AdminCat = 'all' | AdminModuleGroupMeta['category'];
type WorkspaceTab = AdminCenterTabKey;
type DomainKey =
  | 'organizations'
  | 'users'
  | 'memberships'
  | 'roles'
  | 'products'
  | 'services'
  | 'offices'
  | 'contact_spheres'
  | 'power_teams'
  | 'import_batches'
  | 'claims'
  | 'audit_logs';

interface OverviewStats {
  generatedAt: string;
  organizationsTotal: number;
  organizationsPublic: number;
  organizationsPendingReview: number;
  organizationsDraftPrivate: number;
  organizationsClaimed: number;
  organizationsDemo: number;
  organizationsReal: number;
  usersTotal: number;
  membershipsActive: number;
  rolesTotal: number;
  productsTotal: number;
  servicesTotal: number;
  officesTotal: number;
  contactSpheresTotal: number;
  powerTeamsTotal: number;
  importBatchesTotal: number;
  importBatchesPreview: number;
  claimsTotal: number;
  claimsPending: number;
  auditLogsTotal: number;
}

const DOMAIN_OPTIONS: Array<{ key: DomainKey; labels: Record<Locale, string> }> = [
  { key: 'organizations', labels: { vi: 'Doanh nghiệp & Tổ chức', en: 'Organizations', zh: '组织与企业', ja: '組織・企業', ko: '조직 및 기업' } },
  { key: 'users', labels: { vi: 'Người dùng', en: 'Users', zh: '用户', ja: 'ユーザー', ko: '사용자' } },
  { key: 'memberships', labels: { vi: 'Thành viên tổ chức', en: 'Memberships', zh: '组织成员', ja: 'メンバーシップ', ko: '멤버십' } },
  { key: 'roles', labels: { vi: 'Vai trò & Phân quyền', en: 'Roles & RBAC', zh: '角色权限', ja: 'ロール・権限', ko: '역할 및 권한' } },
  { key: 'products', labels: { vi: 'Sản phẩm B2B', en: 'Products', zh: 'B2B产品', ja: 'B2B製品', ko: 'B2B 상품' } },
  { key: 'services', labels: { vi: 'Dịch vụ doanh nghiệp', en: 'Services', zh: '企业服务', ja: '法人サービス', ko: '기업 서비스' } },
  { key: 'offices', labels: { vi: 'Văn phòng & Không gian', en: 'Offices', zh: '办公空间', ja: 'オフィス', ko: '오피스' } },
  { key: 'contact_spheres', labels: { vi: 'Vòng kết nối ngành', en: 'Contact Spheres', zh: '人脉圈层', ja: 'コンタクトスフィア', ko: '컨택트 스피어' } },
  { key: 'power_teams', labels: { vi: 'Đội giải pháp', en: 'Power Teams', zh: '协作团队', ja: 'パワーチーム', ko: '파워 팀' } },
  { key: 'import_batches', labels: { vi: 'Lô nhập dữ liệu', en: 'Import Batches', zh: '导入批次', ja: 'インポート履歴', ko: '가져오기 배치' } },
  { key: 'claims', labels: { vi: 'Yêu cầu xác nhận DN', en: 'Claim Requests', zh: '认领申请', ja: '所有権申請', ko: '소유권 요청' } },
  { key: 'audit_logs', labels: { vi: 'Nhật ký kiểm toán', en: 'Audit Logs', zh: '审计日志', ja: '監査ログ', ko: '감사 로그' } },
];

const CAT_LABELS: Record<AdminCat, Record<Locale, string>> = {
  all: { vi: 'Tất cả (30)', en: 'All (30)', zh: '全部 (30)', ja: 'すべて (30)', ko: '전체 (30)' },
  users: { vi: 'Người dùng & phân quyền', en: 'Users & RBAC', zh: '用户与权限', ja: 'ユーザー・権限', ko: '사용자·권한' },
  catalog: { vi: 'Danh mục & dữ liệu', en: 'Catalog & Data', zh: '目录与数据', ja: '製品・データ', ko: '카탈로그·데이터' },
  commerce: { vi: 'Giao dịch & không gian', en: 'Commerce & Spaces', zh: '交易与空间', ja: '取引・空間', ko: '거래·공간' },
  finance: { vi: 'Tài chính & quỹ', en: 'Finance & Funds', zh: '财务与基金', ja: '財務・基金', ko: '재무·기금' },
  trust: { vi: 'Tín nhiệm & cộng đồng', en: 'Trust & Community', zh: '信用与社群', ja: '信用・地域', ko: '신뢰·커뮤니티' },
  platform: { vi: 'Nền tảng & bảo mật', en: 'Platform & Security', zh: '平台与安全', ja: '基盤・安全', ko: '플랫폼·보안' },
};

const COPY: Record<
  Locale,
  {
    eyebrow: string;
    title: string;
    sidebarTitle: string;
    sidebarSub: string;
    roleLabel: string;
    openBtn: string;
    tabOverview: string;
    tabEnterprises: string;
    tabCustomerZero: string;
    tabOnboarding: string;
    tabWebsites: string;
    tabData: string;
    tabAudit: string;
    tabModules: string;
    refreshBtn: string;
    exportCsvBtn: string;
    searchPlaceholder: string;
    demoFilterAll: string;
    demoFilterReal: string;
    demoFilterDemo: string;
    loading: string;
    noRows: string;
    mfaRequiredTitle: string;
    mfaRequiredBtn: string;
    demoModeBanner: string;
    quickMasterData: string;
    quickImport: string;
    quickGovernance: string;
    quickReadiness: string;
    prevPage: string;
    nextPage: string;
    createGroupBtn: string;
    codePlaceholder: string;
    slugPlaceholder: string;
    nameViPlaceholder: string;
    saveBtn: string;
    savedToast: string;
    errorPrefix: string;
    enterpriseTitle: string;
    enterpriseSubtitle: string;
    enterpriseDemoNotice: string;
    enterpriseEmpty: string;
    enterpriseDrawerTitle: string;
    closeBtn: string;
  }
> = {
  vi: {
    eyebrow: 'BIZBOX 360 V26.2 · V26.3 Compact Workspace',
    title: 'Trung tâm Điều hành Quản trị',
    sidebarTitle: 'Quản trị Hợp nhất',
    sidebarSub: '10 nhóm · 12 đích đến',
    roleLabel: 'Vai trò tối thiểu',
    openBtn: 'Mở mô-đun',
    tabOverview: 'Tổng quan',
    tabEnterprises: 'Doanh nghiệp',
    tabCustomerZero: 'Customer Zero',
    tabOnboarding: 'Xét duyệt',
    tabWebsites: 'Nhà máy website',
    tabData: 'Dữ liệu chuẩn',
    tabAudit: 'Kiểm toán',
    tabModules: '30 mô-đun',
    refreshBtn: 'Làm mới',
    exportCsvBtn: 'Xuất CSV',
    searchPlaceholder: 'Tìm tên, MST, slug hoặc email...',
    demoFilterAll: 'Tất cả nguồn',
    demoFilterReal: 'Chỉ dữ liệu thật',
    demoFilterDemo: 'Chỉ mẫu (is_demo)',
    loading: 'Đang tải dữ liệu thực...',
    noRows: 'Chưa có bản ghi phù hợp.',
    mfaRequiredTitle: 'Cần xác thực hai lớp (MFA AAL2) để truy cập dữ liệu và thao tác quản trị',
    mfaRequiredBtn: 'Xác thực tại Tài khoản',
    demoModeBanner: 'Chế độ trải nghiệm mẫu (DEMO). Số liệu vận hành thật chỉ truy vấn từ Supabase khi kết nối Production.',
    quickMasterData: 'Trung tâm dữ liệu chuẩn',
    quickImport: 'Nhập Pilot 20 DN',
    quickGovernance: 'Quản trị & Bảo mật',
    quickReadiness: 'Sẵn sàng Vận hành',
    prevPage: 'Trước',
    nextPage: 'Sau',
    createGroupBtn: 'Thêm nhóm mới',
    codePlaceholder: 'Mã (vd: CS-NEW-01)',
    slugPlaceholder: 'Slug (vd: nhom-moi)',
    nameViPlaceholder: 'Tên hiển thị',
    saveBtn: 'Lưu vào DB',
    savedToast: 'Đã lưu vào cơ sở dữ liệu.',
    errorPrefix: 'Lỗi máy chủ',
    enterpriseTitle: 'Quản lý Doanh nghiệp Hợp nhất',
    enterpriseSubtitle: 'Tổng hợp trực tiếp từ các API hiện hữu (/api/v1/admin/master-data, /api/v1/websites, /api/v1/nexo/connections) — không tạo dữ liệu giả.',
    enterpriseDemoNotice: 'Môi trường DEMO không trả về danh sách doanh nghiệp thật từ Production. Hãy xem tab Customer Zero để kiểm tra hồ sơ nguồn AG & ROAR Coffee.',
    enterpriseEmpty: 'Không có doanh nghiệp nào khớp bộ lọc (0 bản ghi).',
    enterpriseDrawerTitle: 'Hồ sơ doanh nghiệp',
    closeBtn: 'Đóng',
  },
  en: {
    eyebrow: 'BIZBOX 360 V26.2 · V26.3 Compact Workspace',
    title: 'Unified Admin Center',
    sidebarTitle: 'Unified Admin',
    sidebarSub: '10 groups · 12 modules',
    roleLabel: 'Minimum role',
    openBtn: 'Open module',
    tabOverview: 'Overview',
    tabEnterprises: 'Enterprises',
    tabCustomerZero: 'Customer Zero',
    tabOnboarding: 'Verification',
    tabWebsites: 'Website Factory',
    tabData: 'Master Data',
    tabAudit: 'Audit Logs',
    tabModules: '30 Modules',
    refreshBtn: 'Refresh',
    exportCsvBtn: 'Export CSV',
    searchPlaceholder: 'Search name, tax ID, slug, or email...',
    demoFilterAll: 'All sources',
    demoFilterReal: 'Real data only',
    demoFilterDemo: 'Sample only (is_demo)',
    loading: 'Loading live records...',
    noRows: 'No matching records found.',
    mfaRequiredTitle: 'Two-factor authentication (MFA AAL2) is required for privileged admin operations',
    mfaRequiredBtn: 'Verify in Account Center',
    demoModeBanner: 'Sandbox demo mode is active. Live operational metrics are queried only in connected Supabase environments.',
    quickMasterData: 'Master Data Studio',
    quickImport: 'Pilot Import (20 Co.)',
    quickGovernance: 'Governance & Security',
    quickReadiness: 'Operational Readiness',
    prevPage: 'Previous',
    nextPage: 'Next',
    createGroupBtn: 'Add new group',
    codePlaceholder: 'Code (e.g. CS-NEW-01)',
    slugPlaceholder: 'Slug (e.g. new-group)',
    nameViPlaceholder: 'Display name',
    saveBtn: 'Save to DB',
    savedToast: 'Saved to database.',
    errorPrefix: 'Server error',
    enterpriseTitle: 'Unified Enterprise Management',
    enterpriseSubtitle: 'Composes existing authorized APIs (/api/v1/admin/master-data, /api/v1/websites, /api/v1/nexo/connections) — zero fabricated records.',
    enterpriseDemoNotice: 'DEMO mode does not expose Production enterprise lists. Open Customer Zero tab to review verified AG & ROAR Coffee source dossiers.',
    enterpriseEmpty: 'No enterprises match the current filters (0 records).',
    enterpriseDrawerTitle: 'Enterprise details',
    closeBtn: 'Close',
  },
  zh: {
    eyebrow: 'BIZBOX 360 V26.2 · V26.3 Compact Workspace',
    title: '统一管理中心',
    sidebarTitle: '统一管理',
    sidebarSub: '10 分组 · 12 模块',
    roleLabel: '最低权限',
    openBtn: '进入模块',
    tabOverview: '总览',
    tabEnterprises: '企业管理',
    tabCustomerZero: '零号客户',
    tabOnboarding: '核验审批',
    tabWebsites: '建站工厂',
    tabData: '主数据',
    tabAudit: '审计日志',
    tabModules: '30 模块',
    refreshBtn: '刷新',
    exportCsvBtn: '导出 CSV',
    searchPlaceholder: '搜索名称、税号、slug 或邮箱...',
    demoFilterAll: '全部来源',
    demoFilterReal: '仅真实数据',
    demoFilterDemo: '仅示例数据',
    loading: '正在加载实时数据...',
    noRows: '暂无匹配记录。',
    mfaRequiredTitle: '执行特权管理操作前需要完成双重验证 (MFA AAL2)',
    mfaRequiredBtn: '前往账户验证',
    demoModeBanner: '当前处于演示体验模式。真实统计仅在连接 Supabase 的环境中查询。',
    quickMasterData: '主数据工坊',
    quickImport: '试点导入 (20家)',
    quickGovernance: '治理与安全',
    quickReadiness: '运行就绪度',
    prevPage: '上一页',
    nextPage: '下一页',
    createGroupBtn: '新增分组',
    codePlaceholder: '编码 (如 CS-NEW-01)',
    slugPlaceholder: 'Slug (如 new-group)',
    nameViPlaceholder: '显示名称',
    saveBtn: '保存到数据库',
    savedToast: '已保存到数据库。',
    errorPrefix: '服务器错误',
    enterpriseTitle: '统一企业管理',
    enterpriseSubtitle: '仅调用现有授权 API，不伪造企业记录。',
    enterpriseDemoNotice: '演示模式不返回生产企业列表。请查看“零号客户”页签核验 AG 与 ROAR Coffee 档案。',
    enterpriseEmpty: '没有匹配筛选条件的企业（0 条记录）。',
    enterpriseDrawerTitle: '企业详情',
    closeBtn: '关闭',
  },
  ja: {
    eyebrow: 'BIZBOX 360 V26.2 · V26.3 Compact Workspace',
    title: '統合管理センター',
    sidebarTitle: '統合管理',
    sidebarSub: '10 グループ · 12 機能',
    roleLabel: '必要ロール',
    openBtn: '開く',
    tabOverview: '概要',
    tabEnterprises: '企業管理',
    tabCustomerZero: 'Customer Zero',
    tabOnboarding: '審査承認',
    tabWebsites: 'Website Factory',
    tabData: 'マスタ',
    tabAudit: '監査ログ',
    tabModules: '30 モジュール',
    refreshBtn: '更新',
    exportCsvBtn: 'CSV出力',
    searchPlaceholder: '名称・税番号・slug・メールで検索...',
    demoFilterAll: 'すべて',
    demoFilterReal: '実データのみ',
    demoFilterDemo: 'サンプルのみ',
    loading: '実データを読み込み中...',
    noRows: '該当するレコードがありません。',
    mfaRequiredTitle: '管理操作の実行には二要素認証 (MFA AAL2) が必要です',
    mfaRequiredBtn: 'アカウントで認証',
    demoModeBanner: 'デモ体験モードで稼働中です。実データ統計はSupabase接続環境でのみ取得します。',
    quickMasterData: 'マスタデータ工房',
    quickImport: 'パイロット取込(20社)',
    quickGovernance: 'ガバナンス',
    quickReadiness: '運用準備状況',
    prevPage: '前へ',
    nextPage: '次へ',
    createGroupBtn: '新規グループ追加',
    codePlaceholder: 'コード (例: CS-NEW-01)',
    slugPlaceholder: 'スラッグ (例: new-group)',
    nameViPlaceholder: '表示名',
    saveBtn: 'DBに保存',
    savedToast: 'データベースに保存しました。',
    errorPrefix: 'サーバーエラー',
    enterpriseTitle: '統合企業管理',
    enterpriseSubtitle: '既存の認可済み API のみを利用し、架空データは生成しません。',
    enterpriseDemoNotice: 'DEMO モードでは本番企業一覧を表示しません。Customer Zero タブで AG と ROAR Coffee の証憑を確認できます。',
    enterpriseEmpty: '条件に一致する企業はありません（0 件）。',
    enterpriseDrawerTitle: '企業詳細',
    closeBtn: '閉じる',
  },
  ko: {
    eyebrow: 'BIZBOX 360 V26.2 · V26.3 Compact Workspace',
    title: '통합 관리 센터',
    sidebarTitle: '통합 관리',
    sidebarSub: '10 그룹 · 12 메뉴',
    roleLabel: '최소 역할',
    openBtn: '모듈 열기',
    tabOverview: '개요',
    tabEnterprises: '기업 관리',
    tabCustomerZero: 'Customer Zero',
    tabOnboarding: '검증 및 승인',
    tabWebsites: 'Website Factory',
    tabData: '마스터 데이터',
    tabAudit: '감사 로그',
    tabModules: '30 모듈',
    refreshBtn: '새로고침',
    exportCsvBtn: 'CSV 내보내기',
    searchPlaceholder: '이름, 세번, slug, 이메일 검색...',
    demoFilterAll: '전체 출처',
    demoFilterReal: '실데이터만',
    demoFilterDemo: '샘플만',
    loading: '실시간 데이터 불러오는 중...',
    noRows: '일치하는 항목이 없습니다.',
    mfaRequiredTitle: '관리 작업을 수행하려면 2단계 인증 (MFA AAL2)이 필요합니다',
    mfaRequiredBtn: '계정에서 인증',
    demoModeBanner: '데모 체험 모드 실행 중입니다. 실제 통계는 Supabase 연결 환경에서만 조회됩니다.',
    quickMasterData: '마스터 데이터 스튜디오',
    quickImport: '파일럿 가져오기(20사)',
    quickGovernance: '거버넌스',
    quickReadiness: '운영 준비 상태',
    prevPage: '이전',
    nextPage: '다음',
    createGroupBtn: '새 그룹 추가',
    codePlaceholder: '코드 (예: CS-NEW-01)',
    slugPlaceholder: '슬러그 (예: new-group)',
    nameViPlaceholder: '표시 이름',
    saveBtn: 'DB에 저장',
    savedToast: '데이터베이스에 저장되었습니다.',
    errorPrefix: '서버 오류',
    enterpriseTitle: '통합 기업 관리',
    enterpriseSubtitle: '기존 승인 API만 조합하여 표시하며 가상 기업을 생성하지 않습니다.',
    enterpriseDemoNotice: 'DEMO 모드에서는 운영 기업 목록을 반환하지 않습니다. Customer Zero 탭에서 AG & ROAR Coffee 근거를 확인하세요.',
    enterpriseEmpty: '필터와 일치하는 기업이 없습니다 (0건).',
    enterpriseDrawerTitle: '기업 상세',
    closeBtn: '닫기',
  },
};

function formatCellValue(value: unknown): string {
  if (value === null || value === undefined || value === '') return '—';
  if (typeof value === 'boolean') return value ? 'true' : 'false';
  if (typeof value === 'object') {
    const obj = value as Record<string, unknown>;
    if (typeof obj.vi === 'string') return obj.vi;
    if (typeof obj.en === 'string') return obj.en;
    return JSON.stringify(value).slice(0, 80);
  }
  const s = String(value);
  return s.length > 72 ? `${s.slice(0, 72)}…` : s;
}

function getSidebarIcon(id: string) {
  switch (id) {
    case 'overview':
      return <Building2 className="w-4 h-4" />;
    case 'customer_zero':
      return <Coffee className="w-4 h-4" />;
    case 'enterprises':
    case 'directory_claims':
      return <Building2 className="w-4 h-4" />;
    case 'users_orgs':
      return <Users className="w-4 h-4" />;
    case 'onboarding':
    case 'governance':
      return <ShieldCheck className="w-4 h-4" />;
    case 'storefronts':
    case 'products_services':
      return <Store className="w-4 h-4" />;
    case 'websites':
    case 'website_builder':
      return <Globe className="w-4 h-4" />;
    case 'nexo_integrations':
    case 'ecosystem_hub':
      return <PlugZap className="w-4 h-4" />;
    case 'data':
    case 'data_import':
    case 'data_acquisition':
      return <Database className="w-4 h-4" />;
    case 'audit':
      return <Activity className="w-4 h-4" />;
    case 'modules':
      return <LayoutGrid className="w-4 h-4" />;
    default:
      return <Lock className="w-4 h-4" />;
  }
}

export function AdminCenter30View() {
  const { locale, navigate, toast } = useApp();
  const auth = useAuth();
  const c = COPY[locale] ?? COPY.vi;
  const demo = isDemoMode();

  const [tab, setTab] = useState<WorkspaceTab>('overview');
  const [cat, setCat] = useState<AdminCat>('all');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Live overview state
  const [overview, setOverview] = useState<OverviewStats | null>(null);
  const [overviewSource, setOverviewSource] = useState<string>('');
  const [overviewError, setOverviewError] = useState<string | null>(null);
  const [overviewBusy, setOverviewBusy] = useState(false);

  // Enterprise Management state (reusing authorized APIs honestly)
  const [entSearch, setEntSearch] = useState('');
  const [entDemoFilter, setEntDemoFilter] = useState<'all' | 'real' | 'demo'>('all');
  const [entPage, setEntPage] = useState(1);
  const [entRows, setEntRows] = useState<Record<string, unknown>[]>([]);
  const [entTotal, setEntTotal] = useState(0);
  const [entBusy, setEntBusy] = useState(false);
  const [entError, setEntError] = useState<string | null>(null);
  const [entStatusCode, setEntStatusCode] = useState<number | null>(null);
  const [entWebsiteByOrg, setEntWebsiteByOrg] = useState<Record<string, Record<string, unknown>>>({});
  const [selectedOrg, setSelectedOrg] = useState<Record<string, unknown> | null>(null);
  const [drawerNexoStatus, setDrawerNexoStatus] = useState<'idle' | 'loading' | 'unavailable' | 'ok'>('idle');
  const [drawerNexoCount, setDrawerNexoCount] = useState<number | null>(null);

  // Live Master Data Explorer state
  const [domain, setDomain] = useState<DomainKey>('organizations');
  const [searchQ, setSearchQ] = useState('');
  const [demoFilter, setDemoFilter] = useState<'all' | 'real' | 'demo'>('all');
  const [page, setPage] = useState(1);
  const [rows, setRows] = useState<Record<string, unknown>[]>([]);
  const [totalRows, setTotalRows] = useState(0);
  const [canCreate, setCanCreate] = useState(false);
  const [dataBusy, setDataBusy] = useState(false);
  const [dataError, setDataError] = useState<string | null>(null);

  // Inline create form
  const [showCreate, setShowCreate] = useState(false);
  const [newCode, setNewCode] = useState('');
  const [newSlug, setNewSlug] = useState('');
  const [newNameVi, setNewNameVi] = useState('');
  const [savingNew, setSavingNew] = useState(false);

  // Onboarding Review Queue state (V24/V25)
  const [onboardingRows, setOnboardingRows] = useState<Array<Record<string, unknown>>>([]);
  const [onboardingBusy, setOnboardingBusy] = useState(false);
  const [onboardingError, setOnboardingError] = useState<string | null>(null);
  const [reviewNote, setReviewNote] = useState('');

  // Website Factory & NEXO Admin state (V26)
  const [websiteSummary, setWebsiteSummary] = useState<Record<string, unknown> | null>(null);
  const [websiteRows, setWebsiteRows] = useState<Array<Record<string, unknown>>>([]);
  const [websiteBusy, setWebsiteBusy] = useState(false);
  const [websiteError, setWebsiteError] = useState<string | null>(null);

  // Persistent Audit Log state
  const [auditRows, setAuditRows] = useState<Record<string, unknown>[]>([]);
  const [auditSource, setAuditSource] = useState('');
  const [auditError, setAuditError] = useState<string | null>(null);
  const [auditBusy, setAuditBusy] = useState(false);

  // DEMO-only reset panel
  const [previewData, setPreviewData] = useState<Record<string, unknown> | null>(null);
  const [backupDownloaded, setBackupDownloaded] = useState(false);
  const [backupAck, setBackupAck] = useState(false);
  const [confirmCode, setConfirmCode] = useState('');
  const [resetBusy, setResetBusy] = useState(false);

  const getAuthHeaders = useCallback(() => {
    const token = auth.getAccessToken();
    const h: Record<string, string> = { 'Content-Type': 'application/json' };
    if (token) h.Authorization = `Bearer ${token}`;
    return h;
  }, [auth]);

  const loadOverview = useCallback(async () => {
    if (demo) {
      setOverview(null);
      setOverviewSource('demo_mode_notice');
      setOverviewError(null);
      return;
    }
    setOverviewBusy(true);
    setOverviewError(null);
    try {
      const res = await fetch('/api/v1/admin/overview', { headers: getAuthHeaders() });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        stats?: OverviewStats | null;
        source?: string;
        error?: string;
        code?: string;
      };
      if (!res.ok || !data.ok) {
        setOverview(null);
        setOverviewError(`${data.code || `HTTP_${res.status}`}: ${data.error || c.errorPrefix}`);
        return;
      }
      setOverview(data.stats ?? null);
      setOverviewSource(data.source || 'supabase_live');
    } catch {
      setOverview(null);
      setOverviewError('NETWORK_ERROR: Unable to reach /api/v1/admin/overview');
    } finally {
      setOverviewBusy(false);
    }
  }, [demo, getAuthHeaders, c.errorPrefix]);

  const loadEnterprises = useCallback(async () => {
    if (demo) {
      setEntRows([]);
      setEntTotal(0);
      setEntError(null);
      setEntStatusCode(null);
      return;
    }
    setEntBusy(true);
    setEntError(null);
    setEntStatusCode(null);
    try {
      const qs = new URLSearchParams({
        domain: 'organizations',
        page: String(entPage),
        pageSize: '20',
      });
      if (entSearch.trim()) qs.set('q', entSearch.trim());
      if (entDemoFilter !== 'all') qs.set('demo', entDemoFilter);
      const headers = getAuthHeaders();
      const [orgRes, webRes] = await Promise.all([
        fetch(`/api/v1/admin/master-data?${qs.toString()}`, { headers }),
        fetch('/api/v1/websites?view=admin-overview', { headers }).catch(() => null),
      ]);
      setEntStatusCode(orgRes.status);
      const orgData = (await orgRes.json().catch(() => ({}))) as {
        ok?: boolean;
        rows?: Record<string, unknown>[];
        total?: number;
        error?: string;
        code?: string;
      };
      if (!orgRes.ok || !orgData.ok) {
        setEntRows([]);
        setEntTotal(0);
        setEntError(`${orgData.code || `HTTP_${orgRes.status}`}: ${orgData.error || c.errorPrefix}`);
        return;
      }
      setEntRows(Array.isArray(orgData.rows) ? orgData.rows : []);
      setEntTotal(Number(orgData.total || 0));

      if (webRes && webRes.ok) {
        const webJson = (await webRes.json().catch(() => ({}))) as {
          ok?: boolean;
          websites?: Array<Record<string, unknown>>;
        };
        if (webJson.ok && Array.isArray(webJson.websites)) {
          const map: Record<string, Record<string, unknown>> = {};
          for (const w of webJson.websites) {
            const oid = String(w.orgId ?? w.org_id ?? '');
            if (oid) map[oid] = w;
          }
          setEntWebsiteByOrg(map);
        }
      }
    } catch {
      setEntRows([]);
      setEntTotal(0);
      setEntError('NETWORK_ERROR: Unable to reach /api/v1/admin/master-data');
    } finally {
      setEntBusy(false);
    }
  }, [demo, entPage, entSearch, entDemoFilter, getAuthHeaders, c.errorPrefix]);

  useEffect(() => {
    if (!selectedOrg || demo) {
      setDrawerNexoStatus('idle');
      setDrawerNexoCount(null);
      return;
    }
    const oid = String(selectedOrg.id ?? '');
    if (!oid) return;
    let active = true;
    setDrawerNexoStatus('loading');
    fetch(`/api/v1/nexo/connections?orgId=${encodeURIComponent(oid)}`, { headers: getAuthHeaders() })
      .then(async (res) => {
        if (!active) return;
        if (!res.ok) {
          setDrawerNexoStatus('unavailable');
          setDrawerNexoCount(null);
          return;
        }
        const json = (await res.json().catch(() => ({}))) as { connections?: unknown[] };
        setDrawerNexoCount(Array.isArray(json.connections) ? json.connections.length : 0);
        setDrawerNexoStatus('ok');
      })
      .catch(() => {
        if (active) setDrawerNexoStatus('unavailable');
      });
    return () => {
      active = false;
    };
  }, [selectedOrg, demo, getAuthHeaders]);

  const loadMasterData = useCallback(async () => {
    if (demo) {
      setRows([]);
      setTotalRows(0);
      setDataError(null);
      return;
    }
    setDataBusy(true);
    setDataError(null);
    try {
      const qs = new URLSearchParams({
        domain,
        page: String(page),
        pageSize: '20',
      });
      if (searchQ.trim()) qs.set('q', searchQ.trim());
      if (domain === 'organizations' && demoFilter !== 'all') qs.set('demo', demoFilter);
      const res = await fetch(`/api/v1/admin/master-data?${qs.toString()}`, { headers: getAuthHeaders() });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        rows?: Record<string, unknown>[];
        total?: number;
        spec?: { canCreate?: boolean };
        error?: string;
        code?: string;
      };
      if (!res.ok || !data.ok) {
        setRows([]);
        setTotalRows(0);
        setDataError(`${data.code || `HTTP_${res.status}`}: ${data.error || c.errorPrefix}`);
        return;
      }
      setRows(Array.isArray(data.rows) ? data.rows : []);
      setTotalRows(Number(data.total || 0));
      setCanCreate(Boolean(data.spec?.canCreate));
    } catch {
      setRows([]);
      setDataError('NETWORK_ERROR: Unable to reach /api/v1/admin/master-data');
    } finally {
      setDataBusy(false);
    }
  }, [demo, domain, page, searchQ, demoFilter, getAuthHeaders, c.errorPrefix]);

  const loadAudit = useCallback(async () => {
    if (demo) {
      setAuditRows([]);
      setAuditSource('demo_memory_buffer');
      setAuditError(null);
      return;
    }
    setAuditBusy(true);
    setAuditError(null);
    try {
      const res = await fetch('/api/v1/admin/audit?limit=50', { headers: getAuthHeaders() });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        logs?: Record<string, unknown>[];
        source?: string;
        error?: string;
        code?: string;
      };
      if (!res.ok || !data.ok) {
        setAuditRows([]);
        setAuditError(`${data.code || `HTTP_${res.status}`}: ${data.error || c.errorPrefix}`);
        return;
      }
      setAuditRows(Array.isArray(data.logs) ? data.logs : []);
      setAuditSource(data.source || 'supabase_v14_audit_logs');
    } catch {
      setAuditRows([]);
      setAuditError('NETWORK_ERROR: Unable to reach /api/v1/admin/audit');
    } finally {
      setAuditBusy(false);
    }
  }, [demo, getAuthHeaders, c.errorPrefix]);

  const loadOnboardingQueue = useCallback(async () => {
    setOnboardingBusy(true);
    setOnboardingError(null);
    try {
      const qs = demo ? '/api/v1/onboarding' : '/api/v1/onboarding?view=review-queue';
      const res = await fetch(qs, { headers: getAuthHeaders(), cache: 'no-store' });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        applications?: Array<Record<string, unknown>>;
        error?: string;
        code?: string;
      };
      if (!res.ok || !data.ok) {
        setOnboardingRows([]);
        setOnboardingError(`${data.code || `HTTP_${res.status}`}: ${data.error || c.errorPrefix}`);
        return;
      }
      setOnboardingRows(Array.isArray(data.applications) ? data.applications : []);
    } catch {
      setOnboardingRows([]);
      setOnboardingError('NETWORK_ERROR: Unable to reach /api/v1/onboarding');
    } finally {
      setOnboardingBusy(false);
    }
  }, [demo, getAuthHeaders, c.errorPrefix]);

  const handleOnboardingTransition = async (id: string, nextStatus: 'under_review' | 'info_required' | 'approved' | 'rejected') => {
    const note = reviewNote.trim();
    if (['info_required', 'approved', 'rejected'].includes(nextStatus) && note.length < 5) {
      toast('Vui lòng nhập ghi chú xét duyệt (>= 5 ký tự) trước khi chuyển trạng thái.', 'warning');
      return;
    }
    try {
      const res = await fetch('/api/v1/onboarding', {
        method: 'PATCH',
        headers: { ...getAuthHeaders(), 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id,
          workflowStatus: nextStatus,
          reviewNote: note,
          ...(demo ? { demoReviewAsAdmin: true } : {}),
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; code?: string; error?: string };
      if (!res.ok || !data.ok) {
        toast(`${data.code || `HTTP_${res.status}`}: ${data.error || c.errorPrefix}`, 'warning');
        return;
      }
      toast(`${c.savedToast} → ${nextStatus}`, 'success');
      setReviewNote('');
      void loadOnboardingQueue();
    } catch {
      toast('NETWORK_ERROR', 'warning');
    }
  };

  const loadWebsitesOverview = useCallback(async () => {
    setWebsiteBusy(true);
    setWebsiteError(null);
    try {
      const headers = demo ? {} : getAuthHeaders();
      const res = await fetch('/api/v1/websites?view=admin-overview', { headers });
      const data = (await res.json()) as {
        ok?: boolean;
        summary?: Record<string, unknown>;
        websites?: Array<Record<string, unknown>>;
        error?: string;
      };
      if (!res.ok || !data.ok) {
        setWebsiteError(data.error || `HTTP_${res.status}`);
      } else {
        setWebsiteSummary(data.summary ?? null);
        setWebsiteRows(data.websites ?? []);
      }
    } catch {
      setWebsiteError('NETWORK_ERROR');
    } finally {
      setWebsiteBusy(false);
    }
  }, [demo, getAuthHeaders]);

  const handleModerateWebsite = async (websiteId: string, action: 'suspend' | 'restore') => {
    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        ...(demo ? {} : getAuthHeaders()),
      };
      const res = await fetch('/api/v1/websites', {
        method: 'PATCH',
        headers,
        body: JSON.stringify({ websiteId, action }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        toast(data.error || 'MODERATION_FAILED', 'warning');
        return;
      }
      toast(`${action === 'suspend' ? 'Suspended' : 'Restored'} (${websiteId.slice(0, 8)})`, 'success');
      void loadWebsitesOverview();
    } catch {
      toast('NETWORK_ERROR', 'warning');
    }
  };

  useEffect(() => {
    if (tab === 'overview') void loadOverview();
  }, [tab, loadOverview]);

  useEffect(() => {
    if (tab === 'enterprises') void loadEnterprises();
  }, [tab, loadEnterprises]);

  useEffect(() => {
    if (tab === 'onboarding') void loadOnboardingQueue();
  }, [tab, loadOnboardingQueue]);

  useEffect(() => {
    if (tab === 'websites') void loadWebsitesOverview();
  }, [tab, loadWebsitesOverview]);

  useEffect(() => {
    if (tab === 'data') void loadMasterData();
  }, [tab, loadMasterData]);

  useEffect(() => {
    if (tab === 'audit') void loadAudit();
  }, [tab, loadAudit]);

  const handleExportCsv = async () => {
    if (demo) return;
    const qs = new URLSearchParams({ domain, format: 'csv' });
    if (searchQ.trim()) qs.set('q', searchQ.trim());
    if (domain === 'organizations' && demoFilter !== 'all') qs.set('demo', demoFilter);
    const res = await fetch(`/api/v1/admin/master-data?${qs.toString()}`, { headers: getAuthHeaders() });
    if (!res.ok) {
      toast(`${c.errorPrefix} (HTTP ${res.status})`, 'warning');
      return;
    }
    const text = await res.text();
    const blob = new Blob([text], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bizbox-${domain}-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCreateGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCode.trim() || !newSlug.trim() || !newNameVi.trim()) return;
    setSavingNew(true);
    try {
      const res = await fetch(`/api/v1/admin/master-data?domain=${encodeURIComponent(domain)}`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          code: newCode.trim().toUpperCase(),
          slug: newSlug.trim().toLowerCase(),
          names_i18n: { vi: newNameVi.trim(), en: newNameVi.trim() },
          is_active: true,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        toast(data.error || `${c.errorPrefix} (${res.status})`, 'warning');
        return;
      }
      toast(c.savedToast, 'success');
      setShowCreate(false);
      setNewCode('');
      setNewSlug('');
      setNewNameVi('');
      void loadMasterData();
    } finally {
      setSavingNew(false);
    }
  };

  const handleQuickPatch = async (rowId: string, patch: Record<string, unknown>, targetDomain: DomainKey = domain) => {
    const res = await fetch(`/api/v1/admin/master-data?domain=${encodeURIComponent(targetDomain)}`, {
      method: 'PATCH',
      headers: getAuthHeaders(),
      body: JSON.stringify({ id: rowId, patch }),
    });
    const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
    if (!res.ok || !data.ok) {
      toast(data.error || `${c.errorPrefix} (${res.status})`, 'warning');
      return;
    }
    toast(c.savedToast, 'success');
    if (tab === 'enterprises') void loadEnterprises();
    else void loadMasterData();
  };

  const handlePreviewReset = async () => {
    setResetBusy(true);
    try {
      const res = await fetch('/api/v1/admin/demo-reset', { headers: getAuthHeaders() });
      const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
      if (!res.ok) {
        toast(String(data.error || 'ERROR'), 'warning');
        return;
      }
      setPreviewData(data);
    } finally {
      setResetBusy(false);
    }
  };

  const handleDownloadBackup = () => {
    if (!previewData) return;
    const blob = new Blob([JSON.stringify({ exportedAt: new Date().toISOString(), ...previewData }, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bizbox-demo-reset-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setBackupDownloaded(true);
  };

  const handleExecuteReset = async () => {
    setResetBusy(true);
    try {
      const res = await fetch('/api/v1/admin/demo-reset', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          confirmation: confirmCode.trim(),
          backupAcknowledged: backupAck,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
      if (!res.ok) {
        toast(String(data.error || 'ERROR'), 'warning');
        return;
      }
      toast('OK', 'success');
    } finally {
      setResetBusy(false);
    }
  };

  const sidebarGroups: SidebarNavGroup[] = useMemo(
    () =>
      ADMIN_SIDEBAR_GROUPS_10.map((g) => ({
        id: g.id,
        label: g.label[locale] ?? g.label.vi,
        defaultOpen: g.defaultOpen,
        items: g.items.map((item) => ({
          id: item.id,
          label: item.label[locale] ?? item.label.vi,
          route: item.route,
          tabId: item.tabId,
          icon: getSidebarIcon(item.id),
        })),
      })),
    [locale]
  );

  const handleSidebarSelect = (item: SidebarNavItem) => {
    if (item.tabId) {
      setTab(item.tabId as WorkspaceTab);
      return;
    }
    if (item.route) navigate(item.route);
  };

  const items = useMemo(
    () => (cat === 'all' ? ADMIN_MODULE_GROUPS_30 : ADMIN_MODULE_GROUPS_30.filter((m) => m.category === cat)),
    [cat]
  );

  const visibleCols = useMemo(() => {
    if (rows.length === 0) return [];
    return Object.keys(rows[0]).slice(0, 7);
  }, [rows]);

  const entColumns: DataTableColumn<Record<string, unknown>>[] = [
    {
      key: 'name',
      header: locale === 'en' ? 'Enterprise' : 'Doanh nghiệp',
      render: (r) => (
        <div className="min-w-0 max-w-[230px]">
          <p className="font-semibold text-[#101828] truncate">
            {String(r.name ?? r.legal_name ?? r.display_name ?? r.slug ?? '—')}
          </p>
          <p className="font-mono text-[10px] text-[#667085] truncate">
            {String(r.slug ?? r.id ?? '—')}
          </p>
        </div>
      ),
    },
    {
      key: 'tax',
      header: 'MST',
      render: (r) => <span className="font-mono text-[11px] text-[#344054]">{String(r.tax_code ?? r.tax_id ?? '—')}</span>,
    },
    {
      key: 'verification',
      header: locale === 'en' ? 'Verification' : 'Xác minh',
      render: (r) => {
        const st = String(r.verification_status ?? 'PENDING');
        return (
          <StatusIndicator
            label={st}
            tone={st === 'VERIFIED' || st === 'APPROVED' ? 'success' : st === 'REJECTED' ? 'danger' : 'pending'}
            mono
          />
        );
      },
    },
    {
      key: 'type',
      header: locale === 'en' ? 'Source' : 'Nguồn',
      render: (r) => (
        <StatusIndicator
          label={r.is_demo ? 'DEMO' : 'REAL'}
          tone={r.is_demo ? 'warning' : 'info'}
          mono
        />
      ),
    },
    {
      key: 'website',
      header: 'Website',
      render: (r) => {
        const w = entWebsiteByOrg[String(r.id ?? '')];
        if (!w) return <span className="text-[#667085] text-[11px]">—</span>;
        return (
          <StatusIndicator
            label={String(w.publicationStatus ?? 'draft').toUpperCase()}
            tone={w.publicationStatus === 'published' ? 'success' : 'pending'}
            mono
          />
        );
      },
    },
    {
      key: 'updated',
      header: locale === 'en' ? 'Updated' : 'Cập nhật',
      render: (r) => (
        <span className="font-mono text-[11px] text-[#667085] whitespace-nowrap">
          {formatCellValue(r.updated_at ?? r.created_at).slice(0, 10)}
        </span>
      ),
    },
  ];

  return (
    <CompactAppShell
      sidebar={
        <CollapsibleSidebar
          title={c.sidebarTitle}
          subtitle={c.sidebarSub}
          groups={sidebarGroups}
          activeId={tab}
          onSelect={handleSidebarSelect}
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed((v) => !v)}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
          footer={
            <div className="space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#667085]">MFA</span>
                <StatusIndicator
                  label={demo ? 'DEMO' : auth.mfaVerifiedAal2 ? 'AAL2' : 'AAL1'}
                  tone={demo ? 'neutral' : auth.mfaVerifiedAal2 ? 'success' : 'warning'}
                  mono
                />
              </div>
              <p className="text-[10px] font-mono text-[#667085]">DB 107 tables · 19/19 OFF</p>
            </div>
          }
        />
      }
      header={
        <CompactHeader
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          mobileMenuLabel="Mở menu quản trị"
          left={
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 min-w-0">
                <ShieldCheck className="w-4 h-4 text-[#155EEF] shrink-0" />
                <h1 className="text-sm font-bold text-[#101828] truncate">{c.title}</h1>
              </div>
              <p className="hidden sm:block text-[11px] text-[#667085] truncate">{c.eyebrow}</p>
            </div>
          }
          right={
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => navigate('/governance')}
                className="hidden sm:inline-flex h-8 px-2.5 border border-[#D0D5DD] bg-white rounded-md text-[11px] font-semibold text-[#344054] hover:border-[#155EEF] hover:text-[#155EEF] items-center whitespace-nowrap cursor-pointer"
              >
                {c.quickGovernance}
              </button>
              <button
                type="button"
                onClick={() => navigate('/readiness')}
                className="h-8 px-2.5 bg-[#155EEF] text-white rounded-md text-[11px] font-semibold hover:bg-[#104BC4] inline-flex items-center gap-1 whitespace-nowrap cursor-pointer"
              >
                {c.quickReadiness}
              </button>
            </div>
          }
        />
      }
    >
      <div className="p-3 lg:p-4 space-y-3 pb-16">
        {!demo && auth.isPlatformAdmin && !auth.mfaVerifiedAal2 && (
          <section className="bg-[#FFF4E5] border border-[#FEDF89] rounded-lg px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xs font-bold text-[#7A2E0E] flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4 shrink-0" />
              {c.mfaRequiredTitle}
            </h2>
            <button
              type="button"
              onClick={() => navigate('/account')}
              className="h-8 px-3 bg-[#B54708] text-white rounded-md text-xs font-semibold cursor-pointer"
            >
              {c.mfaRequiredBtn}
            </button>
          </section>
        )}

        {demo && (
          <div className="bg-white border border-[#E4E7EC] rounded-lg px-3.5 py-2 text-xs text-[#475467]">
            {c.demoModeBanner}
          </div>
        )}

        <WorkspaceTabs<WorkspaceTab>
          activeId={tab}
          onChange={setTab}
          ariaLabel={c.title}
          items={[
            { id: 'overview', label: c.tabOverview, icon: <Building2 className="w-3.5 h-3.5" /> },
            { id: 'customer_zero', label: c.tabCustomerZero, icon: <Coffee className="w-3.5 h-3.5" /> },
            { id: 'enterprises', label: c.tabEnterprises, icon: <Building2 className="w-3.5 h-3.5" /> },
            { id: 'onboarding', label: c.tabOnboarding, icon: <ShieldCheck className="w-3.5 h-3.5" /> },
            { id: 'websites', label: c.tabWebsites, icon: <Globe className="w-3.5 h-3.5" /> },
            { id: 'data', label: c.tabData, icon: <Database className="w-3.5 h-3.5" /> },
            { id: 'audit', label: c.tabAudit, icon: <Activity className="w-3.5 h-3.5" /> },
            { id: 'modules', label: c.tabModules, count: 30, icon: <LayoutGrid className="w-3.5 h-3.5" /> },
          ]}
        />

        {tab === 'customer_zero' && <CustomerZeroWorkspaceView />}

        {tab === 'overview' && (
          <section className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[11px] text-[#667085] font-mono">
                {overviewSource ? `source=${overviewSource}` : 'V26.2 live API'}
              </p>
              <button
                type="button"
                onClick={() => void loadOverview()}
                disabled={overviewBusy}
                className="h-8 px-3 border border-[#D0D5DD] bg-white rounded-md text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${overviewBusy ? 'animate-spin' : ''}`} />
                {c.refreshBtn}
              </button>
            </div>

            {overviewError && (
              <div className="p-3 rounded-lg border border-[#FECDCA] bg-[#FEF3F2] text-xs text-[#B42318] font-mono">
                {overviewError}
              </div>
            )}

            <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5">
              <CompactKpiCard
                label={DOMAIN_OPTIONS[0].labels[locale]}
                value={overview ? overview.organizationsTotal : '—'}
                detail={overview ? `Real: ${overview.organizationsReal} · Demo: ${overview.organizationsDemo}` : demo ? 'DEMO mode' : 'Pending live query'}
                onClick={() => setTab('enterprises')}
              />
              <CompactKpiCard
                label="Public / Draft / Review"
                value={overview ? overview.organizationsPublic : '—'}
                detail={overview ? `Draft: ${overview.organizationsDraftPrivate} · Review: ${overview.organizationsPendingReview}` : '—'}
              />
              <CompactKpiCard
                label={DOMAIN_OPTIONS[1].labels[locale]}
                value={overview ? overview.usersTotal : '—'}
                detail={overview ? `Memberships: ${overview.membershipsActive}` : '—'}
              />
              <CompactKpiCard
                label={DOMAIN_OPTIONS[10].labels[locale]}
                value={overview ? overview.claimsPending : '—'}
                detail={overview ? `Total: ${overview.claimsTotal} · Audit: ${overview.auditLogsTotal}` : '—'}
                tone={overview && overview.claimsPending > 0 ? 'warning' : 'default'}
              />
            </div>

            {overview && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5">
                <CompactKpiCard label={DOMAIN_OPTIONS[3].labels[locale]} value={overview.rolesTotal} detail={`Claimed: ${overview.organizationsClaimed}`} />
                <CompactKpiCard label={DOMAIN_OPTIONS[4].labels[locale]} value={overview.productsTotal} detail={`Services: ${overview.servicesTotal}`} />
                <CompactKpiCard label={DOMAIN_OPTIONS[6].labels[locale]} value={overview.officesTotal} detail={`Spheres: ${overview.contactSpheresTotal} · PT: ${overview.powerTeamsTotal}`} />
                <CompactKpiCard label={DOMAIN_OPTIONS[9].labels[locale]} value={overview.importBatchesTotal} detail={`Preview: ${overview.importBatchesPreview}`} />
              </div>
            )}

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              {[
                { title: 'Customer Zero: AG & ROAR', desc: 'Hồ sơ nguồn, dry-run catalog & cô lập tenant', action: () => setTab('customer_zero') },
                { title: c.quickMasterData, desc: 'MD01–MD40 & kiểm tra chất lượng dữ liệu', action: () => navigate('/admin/data') },
                { title: c.quickImport, desc: 'Nhập CSV/XLSX an toàn theo lô', action: () => navigate('/admin/data/import') },
                { title: 'Website Factory', desc: '12 mẫu ngành · bản nháp & lịch sử phiên bản', action: () => setTab('websites') },
              ].map((card) => (
                <button
                  key={card.title}
                  type="button"
                  onClick={card.action}
                  className="bg-white border border-[#E4E7EC] rounded-lg p-3 text-left hover:border-[#155EEF] transition-colors cursor-pointer space-y-0.5"
                >
                  <p className="text-xs font-bold text-[#101828] flex items-center justify-between gap-2">
                    <span className="truncate">{card.title}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#155EEF] shrink-0" />
                  </p>
                  <p className="text-[11px] text-[#667085]">{card.desc}</p>
                </button>
              ))}
            </div>
          </section>
        )}

        {tab === 'enterprises' && (
          <section className="space-y-2.5">
            <div className="space-y-0.5">
              <h2 className="text-sm font-bold text-[#101828]">{c.enterpriseTitle}</h2>
              <p className="text-[11px] text-[#667085]">{c.enterpriseSubtitle}</p>
            </div>

            {demo ? (
              <EmptyState
                title="DEMO_MODE"
                description={c.enterpriseDemoNotice}
                action={
                  <button
                    type="button"
                    onClick={() => setTab('customer_zero')}
                    className="h-9 px-3.5 rounded-md bg-[#155EEF] text-white text-xs font-semibold cursor-pointer"
                  >
                    {c.tabCustomerZero}
                  </button>
                }
              />
            ) : (
              <>
                <FilterBar
                  searchValue={entSearch}
                  onSearchChange={(v) => {
                    setEntSearch(v);
                    setEntPage(1);
                  }}
                  searchPlaceholder={c.searchPlaceholder}
                  filters={
                    <select
                      value={entDemoFilter}
                      onChange={(e) => {
                        setEntDemoFilter(e.target.value as 'all' | 'real' | 'demo');
                        setEntPage(1);
                      }}
                      className="h-11 lg:h-8 px-2.5 text-xs border border-[#D0D5DD] rounded-md bg-white"
                    >
                      <option value="all">{c.demoFilterAll}</option>
                      <option value="real">{c.demoFilterReal}</option>
                      <option value="demo">{c.demoFilterDemo}</option>
                    </select>
                  }
                  actions={
                    <button
                      type="button"
                      onClick={() => void loadEnterprises()}
                      className="h-11 lg:h-8 px-3 border border-[#D0D5DD] bg-white rounded-md text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${entBusy ? 'animate-spin' : ''}`} />
                      {c.refreshBtn}
                    </button>
                  }
                />

                {entError ? (
                  <EmptyState
                    tone="error"
                    title={entStatusCode === 401 || entStatusCode === 403 ? 'Không đủ quyền truy cập (401/403 MFA)' : 'Không thể tải danh sách doanh nghiệp'}
                    description={entError}
                  />
                ) : (
                  <DataTable
                    columns={entColumns}
                    rows={entRows}
                    loading={entBusy}
                    getRowKey={(r) => String(r.id ?? r.slug ?? Math.random())}
                    onRowClick={(r) => setSelectedOrg(r)}
                    page={entPage}
                    pageSize={20}
                    total={entTotal}
                    onPageChange={setEntPage}
                    empty={<EmptyState title={c.enterpriseEmpty} />}
                    mobileCard={(r) => (
                      <button
                        type="button"
                        onClick={() => setSelectedOrg(r)}
                        className="w-full text-left space-y-1 cursor-pointer"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-[#101828] truncate">
                            {String(r.name ?? r.legal_name ?? r.slug ?? '—')}
                          </span>
                          <StatusIndicator label={r.is_demo ? 'DEMO' : 'REAL'} tone={r.is_demo ? 'warning' : 'info'} mono />
                        </div>
                        <p className="font-mono text-[11px] text-[#667085]">
                          MST: {String(r.tax_code ?? r.tax_id ?? '—')} · {String(r.verification_status ?? 'PENDING')}
                        </p>
                      </button>
                    )}
                  />
                )}
              </>
            )}
          </section>
        )}

        {tab === 'onboarding' && (
          <section className="space-y-3">
            <div className="bg-white border border-[#E4E7EC] rounded-lg p-3 flex flex-wrap items-center justify-between gap-2">
              <input
                type="text"
                value={reviewNote}
                onChange={(e) => setReviewNote(e.target.value)}
                placeholder={locale === 'en' ? 'Review note (>= 5 chars required for approve/reject)...' : 'Ghi chú xét duyệt (bắt buộc >= 5 ký tự)...'}
                className="flex-1 min-w-[220px] h-9 px-3 rounded-md border border-[#D0D5DD] text-xs"
              />
              <button
                type="button"
                onClick={() => void loadOnboardingQueue()}
                disabled={onboardingBusy}
                className="h-9 px-3 border border-[#D0D5DD] bg-white rounded-md text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${onboardingBusy ? 'animate-spin' : ''}`} />
                {c.refreshBtn}
              </button>
            </div>

            {onboardingError && (
              <div className="p-3 rounded-lg border border-[#FECDCA] bg-[#FEF3F2] text-xs text-[#B42318] font-mono">
                {onboardingError}
              </div>
            )}

            <DataTable
              columns={[
                { key: 'form', header: 'Form', render: (r) => <span className="font-mono text-[#155EEF]">{String(r.formId || '')}</span> },
                { key: 'name', header: locale === 'en' ? 'Legal / Brand' : 'Pháp nhân / Thương hiệu', render: (r) => <span className="font-medium text-[#101828]">{String(r.legalName || r.brandName || '—')}</span> },
                { key: 'contact', header: 'MST / Email', render: (r) => <span className="font-mono text-[11px] text-[#475467]">{String(r.normalizedTaxId || '—')} · {String(r.applicantEmail || '')}</span> },
                { key: 'status', header: 'Status', render: (r) => <StatusIndicator label={String(r.workflowStatus || 'draft')} tone={r.workflowStatus === 'approved' ? 'success' : 'pending'} mono /> },
                {
                  key: 'actions',
                  header: 'Actions',
                  align: 'right',
                  render: (r) => {
                    const rowId = String(r.id || '');
                    const status = String(r.workflowStatus || 'draft');
                    return (
                      <div className="inline-flex gap-1">
                        {status === 'submitted' && (
                          <button type="button" onClick={() => void handleOnboardingTransition(rowId, 'under_review')} className="h-7 px-2 rounded border border-[#155EEF] text-[#155EEF] cursor-pointer">
                            under_review
                          </button>
                        )}
                        {status === 'under_review' && (
                          <>
                            <button type="button" onClick={() => void handleOnboardingTransition(rowId, 'info_required')} className="h-7 px-2 rounded border border-[#F79009] text-[#B54708] cursor-pointer">
                              info_required
                            </button>
                            <button type="button" onClick={() => void handleOnboardingTransition(rowId, 'approved')} className="h-7 px-2 rounded border border-[#12B76A] text-[#067647] cursor-pointer">
                              approve
                            </button>
                            <button type="button" onClick={() => void handleOnboardingTransition(rowId, 'rejected')} className="h-7 px-2 rounded border border-[#F04438] text-[#B42318] cursor-pointer">
                              reject
                            </button>
                          </>
                        )}
                      </div>
                    );
                  },
                },
              ]}
              rows={onboardingRows}
              loading={onboardingBusy}
              getRowKey={(r) => String(r.id || '')}
              empty={<EmptyState title={c.noRows} />}
            />
          </section>
        )}

        {tab === 'websites' && (
          <section className="space-y-3">
            <div className="bg-white border border-[#E4E7EC] rounded-lg p-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-bold text-[#101828]">Website Factory & NEXO Ecosystem (V26.2)</h2>
                <p className="text-[11px] text-[#475467]">
                  Free Plan Quota: 1 website / approved org · 10 pages · 25 MB · card_required=false · live_billing=false · live_nexo_sync=false
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => void loadWebsitesOverview()}
                  className="h-8 px-3 rounded-md border border-[#D0D5DD] text-xs font-semibold text-[#101828] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${websiteBusy ? 'animate-spin' : ''}`} />
                  {c.refreshBtn}
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/website-factory')}
                  className="h-8 px-3 rounded-md bg-[#101828] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Globe className="w-3.5 h-3.5" />
                  Open Factory
                </button>
              </div>
            </div>

            {websiteError && (
              <div className="rounded-md border border-[#FECDCA] bg-[#FEF3F2] px-3 py-2 text-xs text-[#B42318]">
                {websiteError}
              </div>
            )}

            {websiteSummary && (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
                <CompactKpiCard label="Total Sites" value={String(websiteSummary.totalWebsites ?? 0)} />
                <CompactKpiCard label="Draft" value={String(websiteSummary.draftCount ?? 0)} tone="warning" />
                <CompactKpiCard label="Published" value={String(websiteSummary.publishedCount ?? 0)} tone="success" />
                <CompactKpiCard label="Suspended" value={String(websiteSummary.suspendedCount ?? 0)} tone="danger" />
                <CompactKpiCard label="Templates" value={String(websiteSummary.templatesCount ?? 12)} />
                <CompactKpiCard label="Leads / RFQ" value={String(websiteSummary.leadsCount ?? 0)} />
              </div>
            )}

            <DataTable
              columns={[
                { key: 'slug', header: 'Slug', render: (r) => <span className="font-mono text-[#101828]">/site/{String(r.slug || '')}</span> },
                { key: 'tpl', header: 'Template', render: (r) => <span className="text-[#475467]">{String(r.templateId || '')}</span> },
                { key: 'status', header: 'Status', render: (r) => <StatusIndicator label={String(r.publicationStatus || 'draft')} tone={r.publicationStatus === 'published' ? 'success' : r.publicationStatus === 'suspended' ? 'danger' : 'pending'} mono /> },
                { key: 'rev', header: 'Rev', render: (r) => <span className="font-mono text-[#475467]">#{String(r.currentRevision || 1)}</span> },
                {
                  key: 'actions',
                  header: 'Actions',
                  align: 'right',
                  render: (r) => {
                    const id = String(r.id || '');
                    const slug = String(r.slug || '');
                    const status = String(r.publicationStatus || 'draft');
                    return (
                      <div className="inline-flex gap-1.5">
                        <button type="button" onClick={() => navigate(`/site/${slug}?preview=1`)} className="px-2 py-1 rounded border border-[#D0D5DD] hover:bg-slate-50 cursor-pointer">
                          Preview
                        </button>
                        {status === 'suspended' ? (
                          <button type="button" onClick={() => void handleModerateWebsite(id, 'restore')} className="px-2 py-1 rounded bg-[#067647] text-white cursor-pointer">
                            Restore
                          </button>
                        ) : (
                          <button type="button" onClick={() => void handleModerateWebsite(id, 'suspend')} className="px-2 py-1 rounded bg-[#B42318] text-white cursor-pointer">
                            Suspend
                          </button>
                        )}
                      </div>
                    );
                  },
                },
              ]}
              rows={websiteRows}
              loading={websiteBusy}
              getRowKey={(r) => String(r.id || '')}
              empty={<EmptyState title="No websites registered yet." />}
            />
          </section>
        )}

        {tab === 'data' && (
          <section className="space-y-3">
            <FilterBar
              searchValue={searchQ}
              onSearchChange={(v) => {
                setSearchQ(v);
                setPage(1);
              }}
              searchPlaceholder={c.searchPlaceholder}
              filters={
                <>
                  <select
                    value={domain}
                    onChange={(e) => {
                      setDomain(e.target.value as DomainKey);
                      setPage(1);
                      setShowCreate(false);
                    }}
                    className="h-11 lg:h-8 px-2.5 text-xs border border-[#D0D5DD] rounded-md bg-white font-semibold"
                  >
                    {DOMAIN_OPTIONS.map((d) => (
                      <option key={d.key} value={d.key}>{d.labels[locale]}</option>
                    ))}
                  </select>
                  {domain === 'organizations' && (
                    <select
                      value={demoFilter}
                      onChange={(e) => {
                        setDemoFilter(e.target.value as 'all' | 'real' | 'demo');
                        setPage(1);
                      }}
                      className="h-11 lg:h-8 px-2.5 text-xs border border-[#D0D5DD] rounded-md bg-white"
                    >
                      <option value="all">{c.demoFilterAll}</option>
                      <option value="real">{c.demoFilterReal}</option>
                      <option value="demo">{c.demoFilterDemo}</option>
                    </select>
                  )}
                </>
              }
              actions={
                <>
                  {!demo && canCreate && (
                    <button type="button" onClick={() => setShowCreate((v) => !v)} className="h-8 px-2.5 bg-[#155EEF] text-white rounded-md text-xs font-semibold inline-flex items-center gap-1 cursor-pointer">
                      <Plus className="w-3.5 h-3.5" />
                      {c.createGroupBtn}
                    </button>
                  )}
                  {!demo && (
                    <button type="button" onClick={() => void handleExportCsv()} className="h-8 px-2.5 border border-[#D0D5DD] bg-white rounded-md text-xs font-medium inline-flex items-center gap-1 cursor-pointer">
                      <Download className="w-3.5 h-3.5" />
                      {c.exportCsvBtn}
                    </button>
                  )}
                  <button type="button" onClick={() => void loadMasterData()} className="h-8 px-2.5 border border-[#D0D5DD] bg-white rounded-md text-xs font-medium inline-flex items-center gap-1 cursor-pointer">
                    <RefreshCw className={`w-3.5 h-3.5 ${dataBusy ? 'animate-spin' : ''}`} />
                    {c.refreshBtn}
                  </button>
                </>
              }
            />

            {showCreate && !demo && canCreate && (
              <form onSubmit={handleCreateGroup} className="p-3 bg-white border border-[#E4E7EC] rounded-lg grid sm:grid-cols-4 gap-2 text-xs">
                <input value={newCode} onChange={(e) => setNewCode(e.target.value)} placeholder={c.codePlaceholder} required className="h-8 px-2.5 border border-[#D0D5DD] rounded-md font-mono" />
                <input value={newSlug} onChange={(e) => setNewSlug(e.target.value)} placeholder={c.slugPlaceholder} required className="h-8 px-2.5 border border-[#D0D5DD] rounded-md font-mono" />
                <input value={newNameVi} onChange={(e) => setNewNameVi(e.target.value)} placeholder={c.nameViPlaceholder} required className="h-8 px-2.5 border border-[#D0D5DD] rounded-md" />
                <button type="submit" disabled={savingNew} className="h-8 px-3 bg-[#101828] text-white rounded-md font-semibold cursor-pointer disabled:opacity-50">
                  {c.saveBtn}
                </button>
              </form>
            )}

            {dataError && (
              <div className="p-3 rounded-md border border-[#FECDCA] bg-[#FEF3F2] text-xs text-[#B42318] font-mono">
                {dataError}
              </div>
            )}

            <DataTable
              columns={[
                ...visibleCols.map((col) => ({
                  key: col,
                  header: col,
                  render: (r: Record<string, unknown>) => (
                    <span className="font-mono text-[11px] text-[#344054] block max-w-[200px] truncate">
                      {formatCellValue(r[col])}
                    </span>
                  ),
                })),
                ...(domain === 'organizations' || domain === 'products' || domain === 'services'
                  ? [
                      {
                        key: '__actions',
                        header: 'Actions',
                        align: 'right' as const,
                        render: (r: Record<string, unknown>) => {
                          const rowId = String(r.id || r.code || '');
                          if (domain === 'organizations') {
                            return (
                              <span className="space-x-2 whitespace-nowrap">
                                <button type="button" onClick={() => void handleQuickPatch(rowId, { directory_status: 'HIDDEN' })} className="text-[#B42318] font-semibold hover:underline cursor-pointer">
                                  Hide
                                </button>
                                <button type="button" onClick={() => void handleQuickPatch(rowId, { directory_status: 'PENDING_PUBLISH_REVIEW' })} className="text-[#155EEF] font-semibold hover:underline cursor-pointer">
                                  Review
                                </button>
                              </span>
                            );
                          }
                          return (
                            <span className="space-x-2 whitespace-nowrap">
                              <button type="button" onClick={() => void handleQuickPatch(rowId, { moderation_status: 'approved' })} className="text-[#067647] font-semibold hover:underline cursor-pointer">
                                Approve
                              </button>
                              <button type="button" onClick={() => void handleQuickPatch(rowId, { moderation_status: 'rejected' })} className="text-[#B42318] font-semibold hover:underline cursor-pointer">
                                Reject
                              </button>
                            </span>
                          );
                        },
                      },
                    ]
                  : []),
              ]}
              rows={rows}
              loading={dataBusy}
              getRowKey={(r) => String(r.id || r.code || Math.random())}
              page={page}
              pageSize={20}
              total={totalRows}
              onPageChange={setPage}
              empty={<EmptyState title={c.noRows} />}
            />
          </section>
        )}

        {tab === 'audit' && (
          <section className="space-y-2.5">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-mono text-[#667085]">{auditSource}</p>
              <button type="button" onClick={() => void loadAudit()} className="h-8 px-3 border border-[#D0D5DD] bg-white rounded-md text-xs inline-flex items-center gap-1 cursor-pointer">
                <RefreshCw className={`w-3.5 h-3.5 ${auditBusy ? 'animate-spin' : ''}`} />
                {c.refreshBtn}
              </button>
            </div>
            {auditError && (
              <div className="p-3 rounded-md border border-[#FECDCA] bg-[#FEF3F2] text-xs text-[#B42318] font-mono">
                {auditError}
              </div>
            )}
            <DataTable
              columns={[
                { key: 'time', header: 'Time', render: (l) => <span className="font-mono text-[11px] whitespace-nowrap">{formatCellValue(l.created_at || l.timestamp)}</span> },
                { key: 'role', header: 'Role', render: (l) => <span className="font-mono text-[11px] text-[#155EEF]">{formatCellValue(l.actor_role)}</span> },
                { key: 'action', header: 'Action', render: (l) => <span className="font-mono text-[11px] font-semibold">{formatCellValue(l.action)}</span> },
                { key: 'res', header: 'Resource', render: (l) => <span className="font-mono text-[11px]">{formatCellValue(l.resource_type)}</span> },
                { key: 'out', header: 'Outcome', render: (l) => <span className="font-mono text-[11px]">{formatCellValue(l.outcome)}</span> },
              ]}
              rows={auditRows}
              loading={auditBusy}
              getRowKey={(l) => String(l.id ?? Math.random())}
              empty={<EmptyState title={c.noRows} />}
            />
          </section>
        )}

        {tab === 'modules' && (
          <section className="space-y-3">
            <div className="flex flex-wrap gap-1.5">
              {(['all', 'users', 'catalog', 'commerce', 'finance', 'trust', 'platform'] as AdminCat[]).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setCat(k)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md border cursor-pointer ${
                    cat === k ? 'bg-[#155EEF] text-white border-[#155EEF]' : 'bg-white border-[#D0D5DD] text-[#475467] hover:border-[#155EEF]'
                  }`}
                >
                  {CAT_LABELS[k][locale]}
                </button>
              ))}
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {items.map((m) => (
                <div key={m.id} className="bg-white border border-[#E4E7EC] rounded-lg p-3 flex flex-col justify-between gap-2">
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="font-mono text-[#667085]">{m.id}</span>
                      <span className="text-[#475467]">{PILLAR_STATUS_LABELS[m.status][locale]}</span>
                    </div>
                    <h2 className="text-xs font-bold text-[#101828]">{m.name[locale]}</h2>
                    <p className="text-[11px] text-[#475467]">{m.scope[locale]}</p>
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-1 border-t border-[#E4E7EC]">
                    <span className="font-mono text-[10px] text-[#667085]">{m.requiredRole}</span>
                    <button
                      type="button"
                      onClick={() => navigate(m.route)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#155EEF] hover:underline cursor-pointer"
                    >
                      {c.openBtn}
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {demo && (
          <section className="bg-[#FFF4E5]/60 border border-[#FEDF89] rounded-lg p-3.5 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="space-y-0.5">
                <h2 className="text-xs font-bold text-[#7A2E0E] flex items-center gap-1.5">
                  <ShieldAlert className="w-4 h-4 shrink-0" />
                  Reset Demo một lần (Chỉ khả dụng khi TIM công bố chính thức)
                </h2>
                <p className="text-[11px] text-[#7A2E0E]/90">Chỉ xóa bản ghi gắn cờ is_demo; giữ nguyên toàn bộ dữ liệu thật.</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={resetBusy}
                  onClick={() => void handlePreviewReset()}
                  className="h-8 px-2.5 bg-white border border-[#FDB022] rounded-md text-xs font-semibold text-[#7A2E0E] inline-flex items-center gap-1 cursor-pointer disabled:opacity-60"
                >
                  <Eye className="w-3.5 h-3.5" />
                  Preview
                </button>
                {previewData && (
                  <button
                    type="button"
                    onClick={handleDownloadBackup}
                    className="h-8 px-2.5 bg-white border border-[#155EEF] rounded-md text-xs font-semibold text-[#155EEF] inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Backup JSON
                  </button>
                )}
              </div>
            </div>
            {previewData && (
              <div className="bg-white border border-[#E4E7EC] rounded-md p-3 space-y-2 text-xs">
                <pre className="text-[11px] text-[#344054] overflow-x-auto max-h-32 whitespace-pre-wrap">
                  {JSON.stringify(previewData.scope ?? previewData, null, 2)}
                </pre>
                <label className="flex items-start gap-2 cursor-pointer text-[#344054]">
                  <input type="checkbox" checked={backupAck} onChange={(e) => setBackupAck(e.target.checked)} className="mt-0.5" />
                  <span>Tôi đã sao lưu và xác nhận chỉ xóa dữ liệu mẫu đã đánh dấu.</span>
                </label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={confirmCode}
                    onChange={(e) => setConfirmCode(e.target.value)}
                    placeholder="RESET_DEMO_ONCE_TIM_LAUNCH"
                    className="flex-1 h-8 px-2.5 border border-[#D0D5DD] rounded-md font-mono text-xs"
                  />
                  <button
                    type="button"
                    disabled={resetBusy || !backupAck || !backupDownloaded || confirmCode.trim() !== 'RESET_DEMO_ONCE_TIM_LAUNCH'}
                    onClick={() => void handleExecuteReset()}
                    className="h-8 px-3 bg-[#B42318] text-white font-semibold rounded-md text-xs cursor-pointer disabled:opacity-50"
                  >
                    Xác nhận Reset
                  </button>
                </div>
              </div>
            )}
          </section>
        )}
      </div>

      {/* Enterprise Detail Drawer */}
      <DetailDrawer
        open={selectedOrg !== null}
        onClose={() => setSelectedOrg(null)}
        title={String(selectedOrg?.name ?? selectedOrg?.legal_name ?? selectedOrg?.slug ?? c.enterpriseDrawerTitle)}
        subtitle={selectedOrg ? `ID: ${String(selectedOrg.id ?? '—')}` : undefined}
        closeLabel={c.closeBtn}
        footer={
          selectedOrg ? (
            <>
              <button
                type="button"
                onClick={() => void handleQuickPatch(String(selectedOrg.id ?? ''), { directory_status: 'PENDING_PUBLISH_REVIEW' }, 'organizations')}
                className="h-8 px-3 rounded-md border border-[#155EEF] text-[#155EEF] text-xs font-semibold cursor-pointer"
              >
                Gửi xét duyệt
              </button>
              <button
                type="button"
                onClick={() => void handleQuickPatch(String(selectedOrg.id ?? ''), { directory_status: 'HIDDEN' }, 'organizations')}
                className="h-8 px-3 rounded-md border border-[#F04438] text-[#B42318] text-xs font-semibold cursor-pointer"
              >
                Ẩn danh bạ
              </button>
            </>
          ) : undefined
        }
      >
        {selectedOrg && (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2.5 border border-[#E4E7EC] rounded-lg p-3">
              <div>
                <p className="text-[#667085]">MST</p>
                <p className="font-mono text-[#101828]">{String(selectedOrg.tax_code ?? selectedOrg.tax_id ?? '—')}</p>
              </div>
              <div>
                <p className="text-[#667085]">Nguồn dữ liệu</p>
                <StatusIndicator label={selectedOrg.is_demo ? 'DEMO' : 'REAL'} tone={selectedOrg.is_demo ? 'warning' : 'info'} mono />
              </div>
              <div>
                <p className="text-[#667085]">Xác minh</p>
                <p className="font-mono text-[#101828]">{String(selectedOrg.verification_status ?? '—')}</p>
              </div>
              <div>
                <p className="text-[#667085]">Danh bạ</p>
                <p className="font-mono text-[#101828]">{String(selectedOrg.directory_status ?? '—')}</p>
              </div>
              <div>
                <p className="text-[#667085]">Website</p>
                <p className="font-mono text-[#101828]">
                  {entWebsiteByOrg[String(selectedOrg.id ?? '')]
                    ? String(entWebsiteByOrg[String(selectedOrg.id ?? '')].publicationStatus ?? 'draft')
                    : 'Chưa tạo'}
                </p>
              </div>
              <div>
                <p className="text-[#667085]">NEXO connections</p>
                <p className="font-mono text-[#101828]">
                  {drawerNexoStatus === 'loading'
                    ? 'Đang kiểm tra...'
                    : drawerNexoStatus === 'ok'
                    ? `${drawerNexoCount ?? 0} cấu hình`
                    : 'Chưa truy vấn được'}
                </p>
              </div>
            </div>
            <div className="space-y-1">
              <p className="font-semibold text-[#101828]">Thuộc tính gốc từ API</p>
              <pre className="p-2.5 bg-[#F8FAFC] border border-[#E4E7EC] rounded-md text-[11px] font-mono overflow-x-auto max-h-60 whitespace-pre-wrap">
                {JSON.stringify(selectedOrg, null, 2)}
              </pre>
            </div>
          </div>
        )}
      </DetailDrawer>
    </CompactAppShell>
  );
}
