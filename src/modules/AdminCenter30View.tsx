import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Activity,
  ArrowRight,
  Building2,
  Database,
  Download,
  Eye,
  Globe,
  LayoutGrid,
  Plus,
  RefreshCw,
  Search,
  ShieldAlert,
  ShieldCheck,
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

type AdminCat = 'all' | AdminModuleGroupMeta['category'];
type WorkspaceTab = 'overview' | 'onboarding' | 'websites' | 'data' | 'audit' | 'modules';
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
  { key: 'contact_spheres', labels: { vi: 'Contact Spheres', en: 'Contact Spheres', zh: '人脉圈层', ja: 'コンタクトスフィア', ko: '컨택트 스피어' } },
  { key: 'power_teams', labels: { vi: 'Power Teams', en: 'Power Teams', zh: '协作团队', ja: 'パワーチーム', ko: '파워 팀' } },
  { key: 'import_batches', labels: { vi: 'Lô nhập dữ liệu', en: 'Import Batches', zh: '导入批次', ja: 'インポート履歴', ko: '가져오기 배치' } },
  { key: 'claims', labels: { vi: 'Yêu cầu Claim DN', en: 'Claim Requests', zh: '认领申请', ja: '所有権申請', ko: '소유권 요청' } },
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
    subtitle: string;
    roleLabel: string;
    openBtn: string;
    tabOverview: string;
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
    quickAccount: string;
    quickDirectory: string;
    quickSpheres: string;
    prevPage: string;
    nextPage: string;
    createGroupBtn: string;
    codePlaceholder: string;
    slugPlaceholder: string;
    nameViPlaceholder: string;
    saveBtn: string;
    savedToast: string;
    errorPrefix: string;
  }
> = {
  vi: {
    eyebrow: 'Trung tâm điều hành hợp nhất · BIZBOX 360 V26.0',
    title: 'Unified Admin Command Center',
    subtitle: 'Điều hành toàn bộ doanh nghiệp, người dùng, tổ chức, phân quyền, dữ liệu chủ MD01–MD40, nhập liệu, kiểm duyệt, kiểm toán và trạng thái GoLive trên cùng một không gian.',
    roleLabel: 'Vai trò tối thiểu',
    openBtn: 'Mở mô-đun',
    tabOverview: 'Tổng quan vận hành',
    tabData: 'Dữ liệu thực & Kiểm duyệt',
    tabAudit: 'Nhật ký kiểm toán',
    tabModules: '30 mô-đun quản trị',
    refreshBtn: 'Làm mới',
    exportCsvBtn: 'Xuất CSV',
    searchPlaceholder: 'Tìm kiếm theo tên, mã hoặc email...',
    demoFilterAll: 'Tất cả nguồn',
    demoFilterReal: 'Chỉ dữ liệu thật',
    demoFilterDemo: 'Chỉ mẫu (is_demo)',
    loading: 'Đang tải dữ liệu thực...',
    noRows: 'Chưa có bản ghi phù hợp.',
    mfaRequiredTitle: 'Cần xác thực hai lớp (MFA) để truy cập dữ liệu và thao tác quản trị',
    mfaRequiredBtn: 'Xác thực tại Tài khoản',
    demoModeBanner: 'Đang ở chế độ trải nghiệm mẫu. Số liệu vận hành thật chỉ truy vấn khi chạy môi trường kết nối Supabase.',
    quickMasterData: 'Master Data Studio',
    quickImport: 'Nhập Pilot 20 DN',
    quickGovernance: 'Quản trị & Bảo mật',
    quickReadiness: 'Trạng thái GoLive',
    quickAccount: 'Tài khoản & MFA',
    quickDirectory: 'Danh bạ DN',
    quickSpheres: 'Spheres & Power Teams',
    prevPage: 'Trước',
    nextPage: 'Sau',
    createGroupBtn: 'Thêm nhóm mới',
    codePlaceholder: 'Mã (vd: CS-NEW-01)',
    slugPlaceholder: 'Slug (vd: nhom-moi)',
    nameViPlaceholder: 'Tên hiển thị',
    saveBtn: 'Lưu vào DB',
    savedToast: 'Đã lưu vào cơ sở dữ liệu.',
    errorPrefix: 'Lỗi máy chủ',
  },
  en: {
    eyebrow: 'Unified Operations Center · BIZBOX 360 V26.0',
    title: 'Unified Admin Command Center',
    subtitle: 'Operate companies, users, organizations, RBAC, MD01–MD40 master data, imports, moderation, audit logs, and GoLive readiness inside one workspace.',
    roleLabel: 'Minimum role',
    openBtn: 'Open module',
    tabOverview: 'Operations Overview',
    tabData: 'Live Data & Moderation',
    tabAudit: 'Audit Logs',
    tabModules: '30 Admin Modules',
    refreshBtn: 'Refresh',
    exportCsvBtn: 'Export CSV',
    searchPlaceholder: 'Search by name, code, or email...',
    demoFilterAll: 'All sources',
    demoFilterReal: 'Real data only',
    demoFilterDemo: 'Sample only (is_demo)',
    loading: 'Loading live records...',
    noRows: 'No matching records found.',
    mfaRequiredTitle: 'Two-factor authentication (MFA) is required for privileged admin operations',
    mfaRequiredBtn: 'Verify in Account Center',
    demoModeBanner: 'Sandbox demo mode is active. Live operational metrics are queried only in connected Supabase environments.',
    quickMasterData: 'Master Data Studio',
    quickImport: 'Pilot Import (20 Co.)',
    quickGovernance: 'Governance & Security',
    quickReadiness: 'GoLive Readiness',
    quickAccount: 'Account & MFA',
    quickDirectory: 'Directory',
    quickSpheres: 'Spheres & Power Teams',
    prevPage: 'Previous',
    nextPage: 'Next',
    createGroupBtn: 'Add new group',
    codePlaceholder: 'Code (e.g. CS-NEW-01)',
    slugPlaceholder: 'Slug (e.g. new-group)',
    nameViPlaceholder: 'Display name',
    saveBtn: 'Save to DB',
    savedToast: 'Saved to database.',
    errorPrefix: 'Server error',
  },
  zh: {
    eyebrow: '统一管理中心 · BIZBOX 360 V26.0',
    title: 'Unified Admin Command Center',
    subtitle: '在一个工作区统一管理企业、用户、组织、权限、MD01–MD40主数据、导入、审核、审计日志与上线状态。',
    roleLabel: '最低权限',
    openBtn: '进入模块',
    tabOverview: '运营总览',
    tabData: '实时数据与审核',
    tabAudit: '审计日志',
    tabModules: '30项管理模块',
    refreshBtn: '刷新',
    exportCsvBtn: '导出 CSV',
    searchPlaceholder: '按名称、编码或邮箱搜索...',
    demoFilterAll: '全部来源',
    demoFilterReal: '仅真实数据',
    demoFilterDemo: '仅示例数据',
    loading: '正在加载实时数据...',
    noRows: '暂无匹配记录。',
    mfaRequiredTitle: '执行特权管理操作前需要完成双重验证 (MFA)',
    mfaRequiredBtn: '前往账户验证',
    demoModeBanner: '当前处于演示体验模式。真实统计仅在连接 Supabase 的环境中查询。',
    quickMasterData: '主数据工作室',
    quickImport: '试点导入 (20家)',
    quickGovernance: '治理与安全',
    quickReadiness: '上线就绪',
    quickAccount: '账户与 MFA',
    quickDirectory: '企业名录',
    quickSpheres: '圈层与团队',
    prevPage: '上一页',
    nextPage: '下一页',
    createGroupBtn: '新增分组',
    codePlaceholder: '编码 (如 CS-NEW-01)',
    slugPlaceholder: 'Slug (如 new-group)',
    nameViPlaceholder: '显示名称',
    saveBtn: '保存到数据库',
    savedToast: '已保存到数据库。',
    errorPrefix: '服务器错误',
  },
  ja: {
    eyebrow: '統合管理センター · BIZBOX 360 V26.0',
    title: 'Unified Admin Command Center',
    subtitle: '企業・ユーザー・組織・権限・MD01–MD40マスタ・インポート・審査・監査ログ・公開準備を単一画面で統合管理します。',
    roleLabel: '必要ロール',
    openBtn: '開く',
    tabOverview: '運用概要',
    tabData: '実データ・審査',
    tabAudit: '監査ログ',
    tabModules: '30の管理モジュール',
    refreshBtn: '更新',
    exportCsvBtn: 'CSV出力',
    searchPlaceholder: '名称・コード・メールで検索...',
    demoFilterAll: 'すべてのデータ',
    demoFilterReal: '実データのみ',
    demoFilterDemo: 'サンプルのみ',
    loading: '実データを読み込み中...',
    noRows: '該当するレコードがありません。',
    mfaRequiredTitle: '管理操作の実行には二要素認証 (MFA) が必要です',
    mfaRequiredBtn: 'アカウントで認証',
    demoModeBanner: 'デモ体験モードで稼働中です。実データ統計はSupabase接続環境でのみ取得します。',
    quickMasterData: 'マスタスタジオ',
    quickImport: 'パイロット取込(20社)',
    quickGovernance: 'ガバナンス',
    quickReadiness: '公開準備状況',
    quickAccount: 'アカウント・MFA',
    quickDirectory: '企業名簿',
    quickSpheres: 'スフィア・チーム',
    prevPage: '前へ',
    nextPage: '次へ',
    createGroupBtn: '新規グループ追加',
    codePlaceholder: 'コード (例: CS-NEW-01)',
    slugPlaceholder: 'スラッグ (例: new-group)',
    nameViPlaceholder: '表示名',
    saveBtn: 'DBに保存',
    savedToast: 'データベースに保存しました。',
    errorPrefix: 'サーバーエラー',
  },
  ko: {
    eyebrow: '통합 관리 센터 · BIZBOX 360 V26.0',
    title: 'Unified Admin Command Center',
    subtitle: '기업, 사용자, 조직, 권한, MD01–MD40 마스터 데이터, 가져오기, 검수, 감사 로그 및 출시 준비 상태를 하나의 공간에서 관리합니다.',
    roleLabel: '최소 역할',
    openBtn: '모듈 열기',
    tabOverview: '운영 개요',
    tabData: '실데이터 및 검수',
    tabAudit: '감사 로그',
    tabModules: '30개 관리 모듈',
    refreshBtn: '새로고침',
    exportCsvBtn: 'CSV 내보내기',
    searchPlaceholder: '이름, 코드, 이메일 검색...',
    demoFilterAll: '전체 출처',
    demoFilterReal: '실데이터만',
    demoFilterDemo: '샘플만',
    loading: '실시간 데이터 불러오는 중...',
    noRows: '일치하는 항목이 없습니다.',
    mfaRequiredTitle: '관리 작업을 수행하려면 2단계 인증 (MFA)이 필요합니다',
    mfaRequiredBtn: '계정에서 인증',
    demoModeBanner: '데모 체험 모드 실행 중입니다. 실제 통계는 Supabase 연결 환경에서만 조회됩니다.',
    quickMasterData: '마스터 스튜디오',
    quickImport: '파일럿 가져오기(20사)',
    quickGovernance: '거버넌스',
    quickReadiness: '출시 준비 상태',
    quickAccount: '계정 및 MFA',
    quickDirectory: '기업 디렉터리',
    quickSpheres: '스피어·팀',
    prevPage: '이전',
    nextPage: '다음',
    createGroupBtn: '새 그룹 추가',
    codePlaceholder: '코드 (예: CS-NEW-01)',
    slugPlaceholder: '슬러그 (예: new-group)',
    nameViPlaceholder: '표시 이름',
    saveBtn: 'DB에 저장',
    savedToast: '데이터베이스에 저장되었습니다.',
    errorPrefix: '서버 오류',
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

export function AdminCenter30View() {
  const { locale, navigate, toast } = useApp();
  const auth = useAuth();
  const c = COPY[locale] ?? COPY.vi;
  const demo = isDemoMode();

  const [tab, setTab] = useState<WorkspaceTab>('overview');
  const [cat, setCat] = useState<AdminCat>('all');

  // Live overview state
  const [overview, setOverview] = useState<OverviewStats | null>(null);
  const [overviewSource, setOverviewSource] = useState<string>('');
  const [overviewError, setOverviewError] = useState<string | null>(null);
  const [overviewBusy, setOverviewBusy] = useState(false);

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

  // Inline create form (contact_spheres / power_teams)
  const [showCreate, setShowCreate] = useState(false);
  const [newCode, setNewCode] = useState('');

  // Onboarding Review Queue state (V24/V25)
  const [onboardingRows, setOnboardingRows] = useState<Array<Record<string, unknown>>>([]);
  const [onboardingBusy, setOnboardingBusy] = useState(false);
  const [onboardingError, setOnboardingError] = useState<string | null>(null);

  // Website Factory & NEXO Admin state (V26)
  const [websiteSummary, setWebsiteSummary] = useState<Record<string, unknown> | null>(null);
  const [websiteRows, setWebsiteRows] = useState<Array<Record<string, unknown>>>([]);
  const [websiteBusy, setWebsiteBusy] = useState(false);
  const [websiteError, setWebsiteError] = useState<string | null>(null);
  const [reviewNote, setReviewNote] = useState('');
  const [newSlug, setNewSlug] = useState('');
  const [newNameVi, setNewNameVi] = useState('');
  const [savingNew, setSavingNew] = useState(false);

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

  const handleQuickPatch = async (rowId: string, patch: Record<string, unknown>) => {
    const res = await fetch(`/api/v1/admin/master-data?domain=${encodeURIComponent(domain)}`, {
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
    void loadMasterData();
  };

  const resetText: Record<Locale, { title: string; desc: string; previewBtn: string; backupBtn: string; ackLabel: string; codePlaceholder: string; execBtn: string; doneMsg: string; errMsg: string }> = {
    vi: {
      title: 'Reset Demo một lần (Khi TIM công bố chính thức)',
      desc: 'Chỉ xóa bản ghi mẫu được đánh dấu is_demo. Giữ nguyên toàn bộ dữ liệu thật, đơn hàng thật, thanh toán và master data.',
      previewBtn: 'Xem trước phạm vi xóa',
      backupBtn: 'Tải bản sao lưu JSON',
      ackLabel: 'Tôi đã sao lưu và xác nhận chỉ xóa dữ liệu mẫu đã đánh dấu.',
      codePlaceholder: 'Nhập mã xác nhận: RESET_DEMO_ONCE_TIM_LAUNCH',
      execBtn: 'Xác nhận Reset Demo',
      doneMsg: 'Đã kiểm tra quyền & xác nhận sao lưu. Thực thi RPC SQL public.bizbox_execute_demo_reset để hoàn tất.',
      errMsg: 'Không thể thực hiện thao tác. Kiểm tra quyền quản trị hoặc mã xác nhận.',
    },
    en: {
      title: 'One-Time Reset Demo (TIM Official Launch)',
      desc: 'Removes only records flagged is_demo. Preserves all real users, real orders, payments, and master data.',
      previewBtn: 'Preview deletion scope',
      backupBtn: 'Download JSON backup',
      ackLabel: 'I have downloaded the backup and confirm deleting only flagged sample data.',
      codePlaceholder: 'Enter code: RESET_DEMO_ONCE_TIM_LAUNCH',
      execBtn: 'Confirm Reset Demo',
      doneMsg: 'Authorization, backup ack, and confirmation verified. Ready for SQL RPC public.bizbox_execute_demo_reset.',
      errMsg: 'Action failed. Check admin permissions or confirmation code.',
    },
    zh: {
      title: '一次性重置演示数据（TIM正式发布）',
      desc: '仅删除标记为 is_demo 的示例数据，完整保留真实用户、真实订单、支付与主数据。',
      previewBtn: '预览删除范围',
      backupBtn: '下载 JSON 备份',
      ackLabel: '我已下载备份并确认仅删除已标记的示例数据。',
      codePlaceholder: '输入确认码：RESET_DEMO_ONCE_TIM_LAUNCH',
      execBtn: '确认重置演示数据',
      doneMsg: '权限、备份与确认码校验通过，可执行 SQL RPC public.bizbox_execute_demo_reset。',
      errMsg: '操作失败，请检查管理员权限或确认码。',
    },
    ja: {
      title: 'デモデータ一括リセット（TIM公式公開時・1回限定）',
      desc: 'is_demo フラグ付きのサンプルのみを削除し、実データ・実注文・決済・マスタデータはすべて保持します。',
      previewBtn: '削除範囲をプレビュー',
      backupBtn: 'JSONバックアップをダウンロード',
      ackLabel: 'バックアップを保存し、サンプルデータのみ削除することを確認します。',
      codePlaceholder: '確認コード入力: RESET_DEMO_ONCE_TIM_LAUNCH',
      execBtn: 'リセットを確認',
      doneMsg: '権限・バックアップ・確認コードを検証しました。SQL RPC public.bizbox_execute_demo_reset を実行できます。',
      errMsg: '操作に失敗しました。管理者権限または確認コードを確認してください。',
    },
    ko: {
      title: '데모 데이터 1회 초기화 (TIM 공식 출시 시)',
      desc: 'is_demo로 표시된 샘플만 삭제하며 실제 사용자·주문·결제 및 마스터 데이터는 모두 보존합니다.',
      previewBtn: '삭제 범위 미리보기',
      backupBtn: 'JSON 백업 다운로드',
      ackLabel: '백업을 다운로드했으며 표시된 샘플 데이터만 삭제함을 확인합니다.',
      codePlaceholder: '확인 코드 입력: RESET_DEMO_ONCE_TIM_LAUNCH',
      execBtn: '초기화 확인',
      doneMsg: '권한·백업·확인 코드 검증 완료. SQL RPC public.bizbox_execute_demo_reset 실행 준비가 되었습니다.',
      errMsg: '작업 실패. 관리자 권한 또는 확인 코드를 확인해 주세요.',
    },
  };
  const rt = resetText[locale] ?? resetText.vi;

  const handlePreviewReset = async () => {
    setResetBusy(true);
    try {
      const res = await fetch('/api/v1/admin/demo-reset', { headers: getAuthHeaders() });
      const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
      if (!res.ok) {
        toast(String(data.error || rt.errMsg), 'warning');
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
        toast(String(data.error || rt.errMsg), 'warning');
        return;
      }
      toast(rt.doneMsg, 'success');
    } finally {
      setResetBusy(false);
    }
  };

  const items = useMemo(
    () => (cat === 'all' ? ADMIN_MODULE_GROUPS_30 : ADMIN_MODULE_GROUPS_30.filter((m) => m.category === cat)),
    [cat]
  );

  const visibleCols = useMemo(() => {
    if (rows.length === 0) return [];
    const first = rows[0];
    return Object.keys(first).slice(0, 7);
  }, [rows]);

  return (
    <div className="max-w-[1360px] mx-auto px-4 lg:px-6 py-8 space-y-6 pb-20">
      <section className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5 max-w-3xl">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#155EEF]">{c.eyebrow}</p>
            <h1 className="text-2xl font-bold text-[#101828] flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-[#155EEF]" />
              {c.title}
            </h1>
            <p className="text-sm text-[#475467]">{c.subtitle}</p>
          </div>
          <div className="flex flex-wrap gap-2 text-xs">
            {[
              { label: c.quickMasterData, path: '/admin/data' },
              { label: c.quickImport, path: '/admin/data/import' },
              { label: c.quickGovernance, path: '/governance' },
              { label: c.quickReadiness, path: '/readiness' },
              { label: c.quickSpheres, path: '/contact-spheres' },
              { label: c.quickDirectory, path: '/directory' },
              { label: 'Onboarding (20)', path: '/onboarding' },
              { label: 'Business Hub', path: '/business-hub' },
              { label: c.quickAccount, path: '/account' },
            ].map((q) => (
              <button
                key={q.path}
                type="button"
                onClick={() => navigate(q.path)}
                className="h-8 px-2.5 border border-[#D0D5DD] bg-white hover:border-[#155EEF] hover:text-[#155EEF] rounded-md font-medium cursor-pointer"
              >
                {q.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5 pt-2 border-t border-[#E4E7EC]">
          {[
            { id: 'overview' as WorkspaceTab, label: c.tabOverview, icon: Building2 },
            {
              id: 'onboarding' as WorkspaceTab,
              label:
                locale === 'en'
                  ? 'Onboarding Review'
                  : locale === 'zh'
                  ? '入驻审核'
                  : locale === 'ja'
                  ? '登録審査'
                  : locale === 'ko'
                  ? '온보딩 심사'
                  : 'Xét duyệt Onboarding',
              icon: ShieldCheck,
            },
            {
              id: 'websites' as WorkspaceTab,
              label:
                locale === 'en'
                  ? 'Website Factory'
                  : locale === 'zh'
                  ? '建站工厂'
                  : locale === 'ja'
                  ? 'Website Factory'
                  : locale === 'ko'
                  ? '웹사이트 팩토리'
                  : 'Website Factory',
              icon: Globe,
            },
            { id: 'data' as WorkspaceTab, label: c.tabData, icon: Database },
            { id: 'audit' as WorkspaceTab, label: c.tabAudit, icon: Activity },
            { id: 'modules' as WorkspaceTab, label: c.tabModules, icon: LayoutGrid },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`h-9 px-3.5 rounded-md text-xs font-semibold inline-flex items-center gap-1.5 border cursor-pointer ${
                  tab === t.id ? 'bg-[#101828] text-white border-[#101828]' : 'bg-white text-[#475467] border-[#E4E7EC] hover:border-[#155EEF]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>
      </section>

      {!demo && auth.isPlatformAdmin && !auth.mfaVerifiedAal2 && (
        <section className="bg-[#FFF4E5]/70 border border-[#FEDF89] rounded-lg p-5 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-sm font-bold text-[#7A2E0E] flex items-center gap-1.5">
            <ShieldAlert className="w-4 h-4 shrink-0" />
            {c.mfaRequiredTitle}
          </h2>
          <button
            type="button"
            onClick={() => navigate('/account')}
            className="h-9 px-4 bg-[#B54708] text-white rounded-md text-xs font-semibold cursor-pointer"
          >
            {c.mfaRequiredBtn}
          </button>
        </section>
      )}

      {demo && (
        <section className="bg-[#F9FAFB] border border-[#E4E7EC] rounded-lg p-4 text-xs text-[#475467]">
          {c.demoModeBanner}
        </section>
      )}

      {tab === 'overview' && (
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs text-[#667085] font-mono">
              {overviewSource ? `source=${overviewSource}` : ''}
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
            <div className="p-4 rounded-lg border border-[#FECDCA] bg-[#FEF3F2] text-xs text-[#B42318] font-mono">
              {overviewError}
            </div>
          )}

          {overview && (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {[
                { label: DOMAIN_OPTIONS[0].labels[locale], value: overview.organizationsTotal, sub: `Real: ${overview.organizationsReal} · Demo: ${overview.organizationsDemo}` },
                { label: 'Public / Draft / Review', value: overview.organizationsPublic, sub: `Draft: ${overview.organizationsDraftPrivate} · Review: ${overview.organizationsPendingReview}` },
                { label: DOMAIN_OPTIONS[1].labels[locale], value: overview.usersTotal, sub: `Memberships: ${overview.membershipsActive}` },
                { label: DOMAIN_OPTIONS[3].labels[locale], value: overview.rolesTotal, sub: `Claimed orgs: ${overview.organizationsClaimed}` },
                { label: DOMAIN_OPTIONS[4].labels[locale], value: overview.productsTotal, sub: `Services: ${overview.servicesTotal}` },
                { label: DOMAIN_OPTIONS[6].labels[locale], value: overview.officesTotal, sub: `Spheres: ${overview.contactSpheresTotal} · PT: ${overview.powerTeamsTotal}` },
                { label: DOMAIN_OPTIONS[9].labels[locale], value: overview.importBatchesTotal, sub: `Preview: ${overview.importBatchesPreview}` },
                { label: DOMAIN_OPTIONS[10].labels[locale], value: overview.claimsPending, sub: `Total: ${overview.claimsTotal} · Audit: ${overview.auditLogsTotal}` },
              ].map((card) => (
                <div key={card.label} className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-1">
                  <p className="text-xs text-[#667085]">{card.label}</p>
                  <p className="text-2xl font-bold font-mono tabular-nums text-[#101828]">{card.value}</p>
                  <p className="text-[11px] text-[#475467] font-mono">{card.sub}</p>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {tab === 'onboarding' && (
        <section className="space-y-4">
          <div className="bg-white border border-[#E4E7EC] rounded-lg p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-1 flex-1 min-w-[240px]">
              <p className="text-xs font-semibold text-[#101828]">
                {locale === 'en' ? 'Review Note (required for approve/reject/info_required)' : 'Ghi chú xét duyệt (bắt buộc khi duyệt/từ chối/yêu cầu bổ sung)'}
              </p>
              <input
                type="text"
                value={reviewNote}
                onChange={(e) => setReviewNote(e.target.value)}
                placeholder={locale === 'en' ? 'Evidence verified / reason...' : 'Nhập căn cứ xác minh hoặc lý do...'}
                className="w-full h-9 px-3 rounded-md border border-[#D0D5DD] text-xs"
              />
            </div>
            <button
              type="button"
              onClick={() => void loadOnboardingQueue()}
              disabled={onboardingBusy}
              className="h-9 px-3.5 border border-[#D0D5DD] bg-white rounded-md text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${onboardingBusy ? 'animate-spin' : ''}`} />
              {c.refreshBtn}
            </button>
          </div>

          {onboardingError && (
            <div className="p-4 rounded-lg border border-[#FECDCA] bg-[#FEF3F2] text-xs text-[#B42318] font-mono">
              {onboardingError}
            </div>
          )}

          <div className="bg-white border border-[#E4E7EC] rounded-lg overflow-x-auto">
            <table className="w-full text-xs text-left min-w-[780px]">
              <thead className="bg-[#F9FAFB] border-b border-[#E4E7EC] text-[#475467]">
                <tr>
                  <th className="px-3 py-2.5 font-semibold">Form</th>
                  <th className="px-3 py-2.5 font-semibold">{locale === 'en' ? 'Legal / Brand' : 'Pháp nhân / Thương hiệu'}</th>
                  <th className="px-3 py-2.5 font-semibold">MST / Email</th>
                  <th className="px-3 py-2.5 font-semibold">{locale === 'en' ? 'Status' : 'Trạng thái'}</th>
                  <th className="px-3 py-2.5 font-semibold text-right">{locale === 'en' ? 'Actions' : 'Thao tác'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E7EC]">
                {onboardingRows.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-[#667085]">
                      {onboardingBusy ? c.loading : c.noRows}
                    </td>
                  </tr>
                ) : (
                  onboardingRows.map((row) => {
                    const rowId = String(row.id || '');
                    const status = String(row.workflowStatus || 'draft');
                    return (
                      <tr key={rowId}>
                        <td className="px-3 py-2.5 font-mono text-[#155EEF]">{String(row.formId || '')}</td>
                        <td className="px-3 py-2.5 font-medium text-[#101828]">
                          <div>{String(row.legalName || row.brandName || '—')}</div>
                          {row.isClaimRequest ? (
                            <span className="inline-block mt-0.5 px-1.5 py-0.5 text-[10px] font-semibold bg-[#EFF4FF] text-[#155EEF] rounded">
                              CLAIM
                            </span>
                          ) : null}
                        </td>
                        <td className="px-3 py-2.5 text-[#475467] font-mono">
                          <div>{String(row.normalizedTaxId || '—')}</div>
                          <div className="text-[11px]">{String(row.applicantEmail || '')}</div>
                        </td>
                        <td className="px-3 py-2.5 font-mono">{status}</td>
                        <td className="px-3 py-2.5 text-right whitespace-nowrap space-x-1">
                          {status === 'submitted' && (
                            <button
                              type="button"
                              onClick={() => void handleOnboardingTransition(rowId, 'under_review')}
                              className="h-7 px-2.5 rounded border border-[#155EEF] text-[#155EEF] hover:bg-[#EFF4FF] cursor-pointer"
                            >
                              under_review
                            </button>
                          )}
                          {status === 'under_review' && (
                            <>
                              <button
                                type="button"
                                onClick={() => void handleOnboardingTransition(rowId, 'info_required')}
                                className="h-7 px-2 rounded border border-[#F79009] text-[#B54708] hover:bg-[#FFFAEB] cursor-pointer"
                              >
                                info_required
                              </button>
                              <button
                                type="button"
                                onClick={() => void handleOnboardingTransition(rowId, 'approved')}
                                className="h-7 px-2 rounded border border-[#12B76A] text-[#067647] hover:bg-[#ECFDF3] cursor-pointer"
                              >
                                approve
                              </button>
                              <button
                                type="button"
                                onClick={() => void handleOnboardingTransition(rowId, 'rejected')}
                                className="h-7 px-2 rounded border border-[#F04438] text-[#B42318] hover:bg-[#FEF3F2] cursor-pointer"
                              >
                                reject
                              </button>
                            </>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {tab === 'websites' && (
        <section className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-[#101828]">Website Factory & NEXO Ecosystem (V26.0)</h2>
              <p className="text-xs text-[#475467]">
                {locale === 'en'
                  ? 'Free basic websites (12 templates), custom domain verification, quotas, moderation, and honest NEXO status.'
                  : 'Quản trị website doanh nghiệp miễn phí (12 mẫu ngành), tên miền, hạn mức, kiểm duyệt và trạng thái NEXO.'}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => void loadWebsitesOverview()}
                className="h-9 px-3 rounded-md border border-[#D0D5DD] text-xs font-semibold text-[#101828] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${websiteBusy ? 'animate-spin' : ''}`} />
                Refresh
              </button>
              <button
                type="button"
                onClick={() => navigate('/website-factory')}
                className="h-9 px-3 rounded-md bg-[#101828] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Globe className="w-3.5 h-3.5" />
                Open Factory
              </button>
            </div>
          </div>

          {websiteError && (
            <div className="rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800">
              {websiteError}
            </div>
          )}

          {websiteSummary && (
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
              {[
                { label: 'Total Sites', value: String(websiteSummary.totalWebsites ?? 0) },
                { label: 'Draft', value: String(websiteSummary.draftCount ?? 0) },
                { label: 'Published', value: String(websiteSummary.publishedCount ?? 0) },
                { label: 'Suspended', value: String(websiteSummary.suspendedCount ?? 0) },
                { label: 'Templates', value: String(websiteSummary.templatesCount ?? 12) },
                { label: 'Leads / RFQ', value: String(websiteSummary.leadsCount ?? 0) },
              ].map((kpi) => (
                <div key={kpi.label} className="rounded-lg border border-[#E4E7EC] p-3 bg-[#F9FAFB]">
                  <p className="text-[11px] text-[#475467]">{kpi.label}</p>
                  <p className="text-xl font-bold text-[#101828] mt-0.5">{kpi.value}</p>
                </div>
              ))}
            </div>
          )}

          <div className="rounded-lg border border-[#E4E7EC] bg-slate-50 px-3 py-2 text-[11px] text-[#344054]">
            Free Plan Quota: 1 website / approved org • 10 pages • 25 MB • 10,000 views/mo • card_required=false • live_billing=false • live_nexo_sync=false
          </div>

          <div className="overflow-x-auto border border-[#E4E7EC] rounded-lg">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F9FAFB] border-b border-[#E4E7EC] text-[#475467]">
                <tr>
                  <th className="py-2.5 px-3 font-semibold">Slug</th>
                  <th className="py-2.5 px-3 font-semibold">Template</th>
                  <th className="py-2.5 px-3 font-semibold">Status</th>
                  <th className="py-2.5 px-3 font-semibold">Revision</th>
                  <th className="py-2.5 px-3 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E7EC]">
                {websiteRows.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-6 px-3 text-center text-[#667085]">
                      {websiteBusy ? 'Loading...' : 'No websites registered yet.'}
                    </td>
                  </tr>
                ) : (
                  websiteRows.map((row) => {
                    const id = String(row.id || '');
                    const slug = String(row.slug || '');
                    const status = String(row.publicationStatus || 'draft');
                    return (
                      <tr key={id}>
                        <td className="py-2.5 px-3 font-mono text-[#101828]">/site/{slug}</td>
                        <td className="py-2.5 px-3 text-[#475467]">{String(row.templateId || '')}</td>
                        <td className="py-2.5 px-3">
                          <span className="px-2 py-0.5 rounded bg-slate-100 text-[#101828] font-semibold">
                            {status}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-[#475467]">#{String(row.currentRevision || 1)}</td>
                        <td className="py-2.5 px-3 flex flex-wrap gap-1.5">
                          <button
                            type="button"
                            onClick={() => navigate(`/site/${slug}`)}
                            className="px-2 py-1 rounded border border-[#D0D5DD] hover:bg-slate-50 cursor-pointer"
                          >
                            View
                          </button>
                          {status === 'suspended' ? (
                            <button
                              type="button"
                              onClick={() => void handleModerateWebsite(id, 'restore')}
                              className="px-2 py-1 rounded bg-emerald-600 text-white cursor-pointer"
                            >
                              Restore
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => void handleModerateWebsite(id, 'suspend')}
                              className="px-2 py-1 rounded bg-rose-600 text-white cursor-pointer"
                            >
                              Suspend
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {tab === 'data' && (
        <section className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <select
                value={domain}
                onChange={(e) => {
                  setDomain(e.target.value as DomainKey);
                  setPage(1);
                  setShowCreate(false);
                }}
                className="h-9 px-3 border border-[#D0D5DD] rounded-md bg-white font-semibold"
              >
                {DOMAIN_OPTIONS.map((d) => (
                  <option key={d.key} value={d.key}>{d.labels[locale]}</option>
                ))}
              </select>
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[#667085] absolute left-2.5 top-2.5" />
                <input
                  type="text"
                  value={searchQ}
                  onChange={(e) => {
                    setSearchQ(e.target.value);
                    setPage(1);
                  }}
                  placeholder={c.searchPlaceholder}
                  className="h-9 pl-8 pr-3 border border-[#D0D5DD] rounded-md bg-white w-56"
                />
              </div>
              {domain === 'organizations' && (
                <select
                  value={demoFilter}
                  onChange={(e) => {
                    setDemoFilter(e.target.value as 'all' | 'real' | 'demo');
                    setPage(1);
                  }}
                  className="h-9 px-2.5 border border-[#D0D5DD] rounded-md bg-white"
                >
                  <option value="all">{c.demoFilterAll}</option>
                  <option value="real">{c.demoFilterReal}</option>
                  <option value="demo">{c.demoFilterDemo}</option>
                </select>
              )}
            </div>
            <div className="flex flex-wrap gap-2 text-xs">
              {!demo && canCreate && (
                <button
                  type="button"
                  onClick={() => setShowCreate((v) => !v)}
                  className="h-9 px-3 bg-[#155EEF] text-white rounded-md font-semibold inline-flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  {c.createGroupBtn}
                </button>
              )}
              {!demo && (
                <button
                  type="button"
                  onClick={() => void handleExportCsv()}
                  className="h-9 px-3 border border-[#D0D5DD] rounded-md font-medium inline-flex items-center gap-1 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  {c.exportCsvBtn}
                </button>
              )}
              <button
                type="button"
                onClick={() => void loadMasterData()}
                className="h-9 px-3 border border-[#D0D5DD] rounded-md font-medium inline-flex items-center gap-1 cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${dataBusy ? 'animate-spin' : ''}`} />
                {c.refreshBtn}
              </button>
            </div>
          </div>

          {showCreate && !demo && canCreate && (
            <form onSubmit={handleCreateGroup} className="p-4 bg-[#F5F7FA] border border-[#E4E7EC] rounded-lg grid sm:grid-cols-4 gap-2 text-xs">
              <input value={newCode} onChange={(e) => setNewCode(e.target.value)} placeholder={c.codePlaceholder} required className="h-9 px-3 border border-[#D0D5DD] rounded-md bg-white font-mono" />
              <input value={newSlug} onChange={(e) => setNewSlug(e.target.value)} placeholder={c.slugPlaceholder} required className="h-9 px-3 border border-[#D0D5DD] rounded-md bg-white font-mono" />
              <input value={newNameVi} onChange={(e) => setNewNameVi(e.target.value)} placeholder={c.nameViPlaceholder} required className="h-9 px-3 border border-[#D0D5DD] rounded-md bg-white" />
              <button type="submit" disabled={savingNew} className="h-9 px-4 bg-[#101828] text-white rounded-md font-semibold cursor-pointer disabled:opacity-50">
                {c.saveBtn}
              </button>
            </form>
          )}

          {dataError && (
            <div className="p-3 rounded-md border border-[#FECDCA] bg-[#FEF3F2] text-xs text-[#B42318] font-mono">
              {dataError}
            </div>
          )}

          <div className="overflow-x-auto border border-[#E4E7EC] rounded-lg">
            <table className="w-full text-xs text-left min-w-[760px]">
              <thead className="bg-[#F9FAFB] border-b border-[#E4E7EC] text-[#667085]">
                <tr>
                  {visibleCols.map((col) => (
                    <th key={col} className="px-3 py-2.5 font-semibold font-mono">{col}</th>
                  ))}
                  {(domain === 'organizations' || domain === 'products' || domain === 'services') && rows.length > 0 && (
                    <th className="px-3 py-2.5 font-semibold text-right">Actions</th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E7EC]">
                {dataBusy ? (
                  <tr><td colSpan={8} className="px-4 py-8 text-center text-[#667085]">{c.loading}</td></tr>
                ) : rows.length === 0 ? (
                  <tr><td colSpan={8} className="px-4 py-8 text-center text-[#667085]">{c.noRows}</td></tr>
                ) : (
                  rows.map((r, idx) => {
                    const rowId = String(r.id || r.code || idx);
                    return (
                      <tr key={rowId}>
                        {visibleCols.map((col) => (
                          <td key={col} className="px-3 py-2.5 text-[#344054] font-mono text-[11px] max-w-[220px] truncate">
                            {formatCellValue(r[col])}
                          </td>
                        ))}
                        {domain === 'organizations' && (
                          <td className="px-3 py-2.5 text-right whitespace-nowrap space-x-2">
                            <button
                              type="button"
                              onClick={() => void handleQuickPatch(rowId, { directory_status: 'HIDDEN' })}
                              className="text-[#B42318] font-semibold hover:underline cursor-pointer"
                            >
                              Hide
                            </button>
                            <button
                              type="button"
                              onClick={() => void handleQuickPatch(rowId, { directory_status: 'PENDING_PUBLISH_REVIEW' })}
                              className="text-[#155EEF] font-semibold hover:underline cursor-pointer"
                            >
                              Review
                            </button>
                          </td>
                        )}
                        {(domain === 'products' || domain === 'services') && (
                          <td className="px-3 py-2.5 text-right whitespace-nowrap space-x-2">
                            <button
                              type="button"
                              onClick={() => void handleQuickPatch(rowId, { moderation_status: 'approved' })}
                              className="text-[#067647] font-semibold hover:underline cursor-pointer"
                            >
                              Approve
                            </button>
                            <button
                              type="button"
                              onClick={() => void handleQuickPatch(rowId, { moderation_status: 'rejected' })}
                              className="text-[#B42318] font-semibold hover:underline cursor-pointer"
                            >
                              Reject
                            </button>
                          </td>
                        )}
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between text-xs text-[#667085]">
            <span className="font-mono">Total: {totalRows} · Page {page}</span>
            <div className="flex gap-2">
              <button type="button" disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))} className="h-8 px-3 border border-[#D0D5DD] rounded disabled:opacity-40 cursor-pointer">
                {c.prevPage}
              </button>
              <button type="button" disabled={page * 20 >= totalRows} onClick={() => setPage((p) => p + 1)} className="h-8 px-3 border border-[#D0D5DD] rounded disabled:opacity-40 cursor-pointer">
                {c.nextPage}
              </button>
            </div>
          </div>
        </section>
      )}

      {tab === 'audit' && (
        <section className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-xs font-mono text-[#667085]">{auditSource}</p>
            <button type="button" onClick={() => void loadAudit()} className="h-8 px-3 border border-[#D0D5DD] rounded text-xs inline-flex items-center gap-1 cursor-pointer">
              <RefreshCw className={`w-3.5 h-3.5 ${auditBusy ? 'animate-spin' : ''}`} />
              {c.refreshBtn}
            </button>
          </div>
          {auditError && (
            <div className="p-3 rounded-md border border-[#FECDCA] bg-[#FEF3F2] text-xs text-[#B42318] font-mono">
              {auditError}
            </div>
          )}
          <div className="overflow-x-auto border border-[#E4E7EC] rounded-lg">
            <table className="w-full text-xs text-left min-w-[700px]">
              <thead className="bg-[#F9FAFB] border-b border-[#E4E7EC] text-[#667085]">
                <tr>
                  <th className="px-3 py-2">Time</th>
                  <th className="px-3 py-2">Role</th>
                  <th className="px-3 py-2">Action</th>
                  <th className="px-3 py-2">Resource</th>
                  <th className="px-3 py-2">Outcome</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E7EC] font-mono text-[11px]">
                {auditRows.length === 0 ? (
                  <tr><td colSpan={5} className="px-4 py-8 text-center text-[#667085]">{c.noRows}</td></tr>
                ) : (
                  auditRows.map((log, i) => (
                    <tr key={String(log.id || i)}>
                      <td className="px-3 py-2 whitespace-nowrap">{formatCellValue(log.created_at || log.timestamp)}</td>
                      <td className="px-3 py-2 text-[#155EEF]">{formatCellValue(log.actor_role)}</td>
                      <td className="px-3 py-2 font-semibold">{formatCellValue(log.action)}</td>
                      <td className="px-3 py-2">{formatCellValue(log.resource_type)}</td>
                      <td className="px-3 py-2">{formatCellValue(log.outcome)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {tab === 'modules' && (
        <section className="space-y-4">
          <div className="flex flex-wrap gap-1.5">
            {(['all', 'users', 'catalog', 'commerce', 'finance', 'trust', 'platform'] as AdminCat[]).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setCat(k)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md border cursor-pointer ${
                  cat === k ? 'bg-[#155EEF] text-white border-[#155EEF]' : 'bg-white border-[#D0D5DD] text-[#475467] hover:border-[#155EEF]'
                }`}
              >
                {CAT_LABELS[k][locale]}
              </button>
            ))}
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {items.map((m) => (
              <div key={m.id} className="bg-white border border-[#E4E7EC] rounded-lg p-4 flex flex-col justify-between gap-3">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="font-mono text-[#667085]">{m.id}</span>
                    <span className="px-2 py-0.5 rounded bg-[#F9FAFB] border border-[#E4E7EC] text-[#475467]">
                      {PILLAR_STATUS_LABELS[m.status][locale]}
                    </span>
                  </div>
                  <h2 className="text-sm font-bold text-[#101828]">{m.name[locale]}</h2>
                  <p className="text-xs text-[#475467]">{m.scope[locale]}</p>
                  <p className="text-[11px] text-[#667085]">
                    {c.roleLabel}: <span className="font-mono text-[#101828]">{m.requiredRole}</span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate(m.route)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#155EEF] hover:underline cursor-pointer w-fit"
                >
                  {c.openBtn}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {demo && (
        <section className="bg-[#FFF4E5]/60 border border-[#FEDF89] rounded-lg p-5 space-y-3">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1 max-w-2xl">
              <h2 className="text-sm font-bold text-[#7A2E0E] flex items-center gap-1.5">
                <ShieldAlert className="w-4 h-4 shrink-0" />
                {rt.title}
              </h2>
              <p className="text-xs text-[#7A2E0E]/90">{rt.desc}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={resetBusy}
                onClick={() => void handlePreviewReset()}
                className="h-9 px-3 bg-white border border-[#FDB022] rounded-md text-xs font-semibold text-[#7A2E0E] inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
              >
                <Eye className="w-3.5 h-3.5" />
                {rt.previewBtn}
              </button>
              {previewData && (
                <button
                  type="button"
                  onClick={handleDownloadBackup}
                  className="h-9 px-3 bg-white border border-[#155EEF] rounded-md text-xs font-semibold text-[#155EEF] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  {rt.backupBtn}
                </button>
              )}
            </div>
          </div>
          {previewData && (
            <div className="bg-white border border-[#E4E7EC] rounded-md p-3 space-y-3 text-xs">
              <pre className="text-[11px] text-[#344054] overflow-x-auto max-h-40 whitespace-pre-wrap">
                {JSON.stringify(previewData.scope ?? previewData, null, 2)}
              </pre>
              <label className="flex items-start gap-2 cursor-pointer text-[#344054]">
                <input
                  type="checkbox"
                  checked={backupAck}
                  onChange={(e) => setBackupAck(e.target.checked)}
                  className="mt-0.5"
                />
                <span>{rt.ackLabel}</span>
              </label>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={confirmCode}
                  onChange={(e) => setConfirmCode(e.target.value)}
                  placeholder={rt.codePlaceholder}
                  className="flex-1 h-9 px-3 border border-[#D0D5DD] rounded-md font-mono text-xs"
                />
                <button
                  type="button"
                  disabled={resetBusy || !backupAck || !backupDownloaded || confirmCode.trim() !== 'RESET_DEMO_ONCE_TIM_LAUNCH'}
                  onClick={() => void handleExecuteReset()}
                  className="h-9 px-4 bg-[#B42318] text-white font-semibold rounded-md text-xs cursor-pointer disabled:opacity-50"
                >
                  {rt.execBtn}
                </button>
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
