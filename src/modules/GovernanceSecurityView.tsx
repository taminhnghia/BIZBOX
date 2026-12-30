import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Database,
  FileSpreadsheet,
  Lock,
  PlugZap,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { isDemoMode } from '../lib/runtimeMode';
import { runMasterDataAudit } from '../lib/masterDataGovernance';
import { SPREADSHEET_ENGINE_INFO } from '../lib/importExport';
import { createActiveRepositoryAdapter, SupabasePostgresAdapter } from '../lib/db/repositoryAdapters';
import {
  ECOSYSTEM_CONNECTORS,
  executeGuardedContractDryRun,
  type IntegrationSyncResult,
} from '../lib/integrationGateway';
import {
  CompactKpiCard,
  CompactPageHeader,
  DataTable,
  EmptyState,
  StatusIndicator,
  WorkspaceTabs,
  type DataTableColumn,
} from '../components/workspace';

type GovTab = 'overview' | 'roles' | 'audit' | 'quality' | 'security';

interface RbacRow {
  role: string;
  label: string;
  audit: string;
  catalog: string;
  order: string;
  scope: string;
}

const RBAC_MATRIX: RbacRow[] = [
  { role: 'super_admin / platform_admin', label: 'Quản trị nền tảng', audit: 'Cho phép (AAL2)', catalog: 'Đọc/Ghi (AAL2)', order: 'Cho phép', scope: 'Toàn hệ thống' },
  { role: 'data_steward', label: 'Quản trị dữ liệu', audit: 'Cho phép', catalog: 'Đọc/Ghi', order: 'Không', scope: 'Dữ liệu chuẩn' },
  { role: 'org_admin', label: 'Quản trị tổ chức', audit: 'Theo tổ chức', catalog: 'Đọc', order: 'Cho phép', scope: 'Chỉ orgId riêng' },
  { role: 'buyer', label: 'Nhân sự thu mua', audit: 'Không', catalog: 'Đọc', order: 'Cho phép', scope: 'Chỉ orgId riêng' },
  { role: 'seller', label: 'Nhà cung cấp', audit: 'Không', catalog: 'Đọc/Ghi', order: 'Không', scope: 'Chỉ orgId riêng' },
  { role: 'auditor', label: 'Kiểm toán viên', audit: 'Theo tổ chức', catalog: 'Đọc', order: 'Không', scope: 'Chỉ orgId riêng' },
  { role: 'viewer', label: 'Khách xem DEMO', audit: 'Không', catalog: 'Đọc', order: 'Không', scope: 'Công khai DEMO' },
];

export function GovernanceSecurityView() {
  const { navigate } = useApp();
  const auth = useAuth();
  const demo = isDemoMode();
  const audit = useMemo(() => runMasterDataAudit(), []);
  const activeRepo = useMemo(() => createActiveRepositoryAdapter(), []);
  const activeHealth = useMemo(() => activeRepo.healthCheck(), [activeRepo]);
  const postgresHealth = useMemo(() => new SupabasePostgresAdapter().healthCheck(), []);

  const [tab, setTab] = useState<GovTab>('overview');

  const [liveOverview, setLiveOverview] = useState<{
    organizationsReal: number;
    organizationsDemo: number;
    claimsPending: number;
    auditLogsTotal: number;
  } | null>(null);
  const [liveErr, setLiveErr] = useState<string | null>(null);

  const [auditLogs, setAuditLogs] = useState<Record<string, unknown>[]>([]);
  const [auditLoading, setAuditLoading] = useState(false);
  const [auditErr, setAuditErr] = useState<string | null>(null);

  const [selectedConnectorId, setSelectedConnectorId] = useState(ECOSYSTEM_CONNECTORS[0].id);
  const [consentGranted, setConsentGranted] = useState(true);
  const [featureFlagEnabled, setFeatureFlagEnabled] = useState(false);
  const [idempotencyKey, setIdempotencyKey] = useState('v22-4-dryrun-001');
  const [seenKeys] = useState(() => new Set<string>());
  const [dryRunResult, setDryRunResult] = useState<IntegrationSyncResult | null>(null);

  useEffect(() => {
    if (demo) return;
    let active = true;
    const token = auth.getAccessToken();
    const headers: Record<string, string> = {};
    if (token) headers.Authorization = `Bearer ${token}`;
    fetch('/api/v1/admin/overview', { headers })
      .then(async (res) => {
        const json = (await res.json().catch(() => ({}))) as {
          ok?: boolean;
          stats?: { organizationsReal: number; organizationsDemo: number; claimsPending: number; auditLogsTotal: number };
          error?: string;
        };
        if (!active) return;
        if (!res.ok || !json.ok || !json.stats) {
          setLiveErr(json.error || `HTTP ${res.status}`);
          return;
        }
        setLiveOverview(json.stats);
      })
      .catch(() => {
        if (active) setLiveErr('Không thể kết nối /api/v1/admin/overview');
      });
    return () => {
      active = false;
    };
  }, [demo, auth]);

  useEffect(() => {
    if (tab !== 'audit' || demo) return;
    let active = true;
    setAuditLoading(true);
    setAuditErr(null);
    const token = auth.getAccessToken();
    const headers: Record<string, string> = {};
    if (token) headers.Authorization = `Bearer ${token}`;
    fetch('/api/v1/admin/audit?limit=40', { headers })
      .then(async (res) => {
        const json = (await res.json().catch(() => ({}))) as {
          ok?: boolean;
          logs?: Record<string, unknown>[];
          error?: string;
        };
        if (!active) return;
        if (!res.ok || !json.ok) {
          setAuditErr(json.error || `HTTP ${res.status}`);
          setAuditLogs([]);
          return;
        }
        setAuditLogs(Array.isArray(json.logs) ? json.logs : []);
      })
      .catch(() => {
        if (active) setAuditErr('Không thể tải /api/v1/admin/audit');
      })
      .finally(() => {
        if (active) setAuditLoading(false);
      });
    return () => {
      active = false;
    };
  }, [tab, demo, auth]);

  const handleDryRun = () => {
    const res = executeGuardedContractDryRun({
      connectorId: selectedConnectorId,
      consentGranted,
      featureFlagEnabled,
      idempotencyKey,
      seenKeys,
    });
    setDryRunResult(res);
  };

  const rbacColumns: DataTableColumn<RbacRow>[] = [
    {
      key: 'role',
      header: 'Vai trò',
      render: (r) => (
        <div>
          <p className="font-semibold text-[#101828]">{r.label}</p>
          <p className="font-mono text-[10px] text-[#667085]">{r.role}</p>
        </div>
      ),
    },
    { key: 'audit', header: 'Nhật ký kiểm toán', render: (r) => <span className="text-[#344054]">{r.audit}</span> },
    { key: 'catalog', header: 'Danh mục', render: (r) => <span className="text-[#344054]">{r.catalog}</span> },
    { key: 'order', header: 'Tạo đơn', render: (r) => <span className="text-[#344054]">{r.order}</span> },
    { key: 'scope', header: 'Phạm vi', render: (r) => <span className="text-[#475467]">{r.scope}</span> },
  ];

  const auditColumns: DataTableColumn<Record<string, unknown>>[] = [
    { key: 'time', header: 'Thời gian', render: (r) => <span className="font-mono text-[11px] whitespace-nowrap">{String(r.created_at ?? r.timestamp ?? '—')}</span> },
    { key: 'role', header: 'Vai trò', render: (r) => <span className="font-mono text-[11px] text-[#155EEF]">{String(r.actor_role ?? '—')}</span> },
    { key: 'action', header: 'Hành động', render: (r) => <span className="font-mono text-[11px] font-semibold text-[#101828]">{String(r.action ?? '—')}</span> },
    { key: 'resource', header: 'Tài nguyên', render: (r) => <span className="font-mono text-[11px] text-[#475467]">{String(r.resource_type ?? '—')}</span> },
    { key: 'outcome', header: 'Kết quả', render: (r) => <span className="font-mono text-[11px] text-[#344054]">{String(r.outcome ?? '—')}</span> },
  ];

  return (
    <div className="max-w-[1440px] mx-auto px-3 lg:px-5 py-4 space-y-3 pb-16">
      <CompactPageHeader
        icon={<ShieldCheck className="w-5 h-5" />}
        meta={
          <>
            <span>BIZBOX 360 V26.2</span>
            <span>·</span>
            <span>Quản trị, Bảo mật & Sẵn sàng Vận hành</span>
          </>
        }
        title="Quản trị Dữ liệu, Phân quyền MFA & Bảo mật"
        description="Theo dõi 40 miền dữ liệu chuẩn MD01–MD40, công cụ nhập CSV/XLSX an toàn, bộ điều hợp PostgreSQL và ma trận phân quyền AAL2 phía máy chủ."
        actions={
          <>
            <button
              type="button"
              onClick={() => navigate('/admin')}
              className="h-9 lg:h-8 px-3 bg-white border border-[#D0D5DD] rounded-md text-xs font-semibold text-[#101828] hover:border-[#155EEF] hover:text-[#155EEF] whitespace-nowrap cursor-pointer"
            >
              Trung tâm Điều hành Quản trị
            </button>
            <button
              type="button"
              onClick={() => navigate('/admin/data')}
              className="h-9 lg:h-8 px-3 bg-white border border-[#D0D5DD] rounded-md text-xs font-semibold text-[#101828] hover:border-[#155EEF] hover:text-[#155EEF] whitespace-nowrap cursor-pointer"
            >
              Xưởng Dữ liệu Chuẩn
            </button>
            <button
              type="button"
              onClick={() => navigate('/readiness')}
              className="h-9 lg:h-8 px-3.5 bg-[#155EEF] text-white rounded-md text-xs font-semibold hover:bg-[#104BC4] inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              Sẵn sàng Vận hành
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </>
        }
      />

      <section className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
        <CompactKpiCard
          label="Miền dữ liệu chuẩn"
          value={`${audit.domainsWithRepository}/${audit.totalDomains}`}
          detail={`${audit.importableDomains} miền hỗ trợ nhập hàng loạt`}
          tone="success"
        />
        <CompactKpiCard
          label={demo ? 'Điểm cấu trúc dữ liệu' : 'Doanh nghiệp thực / mẫu (DB)'}
          value={
            demo
              ? `${audit.dataQualityScore}/100`
              : liveOverview
              ? `${liveOverview.organizationsReal} / ${liveOverview.organizationsDemo}`
              : '—'
          }
          detail={
            demo
              ? `${audit.duplicateCandidates.length} nhóm nghi trùng`
              : liveErr
              ? liveErr
              : `Audit logs: ${liveOverview?.auditLogsTotal ?? '—'}`
          }
        />
        <CompactKpiCard
          label="Công cụ nhập bảng tính"
          value="CSV / XLSX"
          detail={`Đã gỡ ${SPREADSHEET_ENGINE_INFO.replacedPackage}`}
          icon={<FileSpreadsheet className="w-4 h-4 text-[#067647]" />}
          tone="success"
        />
        <CompactKpiCard
          label={demo ? 'Chờ xác minh hồ sơ' : 'Yêu cầu Claim chờ duyệt (DB)'}
          value={demo ? audit.pendingVerificationItems.length : liveOverview ? liveOverview.claimsPending : '—'}
          detail={demo ? 'Bao gồm ROAR Coffee (PENDING)' : 'Từ bảng v22_business_claim_requests'}
          tone="warning"
        />
      </section>

      <section className="bg-white border border-[#E4E7EC] rounded-lg overflow-hidden">
        <WorkspaceTabs<GovTab>
          activeId={tab}
          onChange={setTab}
          ariaLabel="Governance & Security Sections"
          items={[
            { id: 'overview', label: 'Tổng quan & Adapter', icon: <Database className="w-3.5 h-3.5" /> },
            { id: 'roles', label: 'Phân quyền RBAC', count: RBAC_MATRIX.length, icon: <Lock className="w-3.5 h-3.5" /> },
            { id: 'audit', label: 'Nhật ký kiểm toán', icon: <Activity className="w-3.5 h-3.5" /> },
            { id: 'quality', label: 'Chất lượng & Chờ duyệt', count: audit.pendingVerificationItems.length, icon: <AlertTriangle className="w-3.5 h-3.5" /> },
            { id: 'security', label: 'Kiểm thử NEXO', count: ECOSYSTEM_CONNECTORS.length, icon: <PlugZap className="w-3.5 h-3.5" /> },
          ]}
        />

        <div className="p-3 lg:p-4">
          {tab === 'overview' && (
            <div className="grid lg:grid-cols-12 gap-4">
              <div className="lg:col-span-5 space-y-2.5 text-xs">
                <h2 className="text-sm font-bold text-[#101828] flex items-center gap-1.5">
                  <Database className="w-4 h-4 text-[#155EEF]" />
                  Bộ điều hợp dữ liệu (V26.2)
                </h2>
                <div className="p-3 bg-[#F8FAFC] border border-[#E4E7EC] rounded-md space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-semibold text-[#101828]">{activeHealth.engine}</p>
                    <StatusIndicator label={activeHealth.mode.toUpperCase()} tone={demo ? 'pending' : 'success'} mono />
                  </div>
                  <p className="text-[#475467]">{activeHealth.note}</p>
                </div>
                {demo && (
                  <div className="p-3 bg-white border border-[#E4E7EC] rounded-md space-y-1">
                    <p className="font-semibold text-[#101828]">{postgresHealth.engine} (Dự phòng sản xuất)</p>
                    <p className="text-[#667085]">{postgresHealth.note}</p>
                  </div>
                )}
              </div>

              <div className="lg:col-span-7 space-y-2.5 text-xs">
                <h2 className="text-sm font-bold text-[#101828] flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-[#155EEF]" />
                  Trạng thái bảo mật phiên hiện tại
                </h2>
                <div className="border border-[#E4E7EC] rounded-md divide-y divide-[#E4E7EC]">
                  <div className="px-3 py-2 flex items-center justify-between gap-2">
                    <span className="text-[#344054]">Xác thực hai lớp quản trị (MFA AAL2)</span>
                    <StatusIndicator
                      label={demo ? 'DEMO_MODE' : auth.mfaVerifiedAal2 ? 'AAL2_VERIFIED' : 'AAL1_REQUIRED'}
                      tone={demo ? 'neutral' : auth.mfaVerifiedAal2 ? 'success' : 'warning'}
                      mono
                    />
                  </div>
                  <div className="px-3 py-2 flex items-center justify-between gap-2">
                    <span className="text-[#344054]">Fallback dữ liệu DEMO trong Production</span>
                    <StatusIndicator label="DISABLED" tone="success" mono />
                  </div>
                  <div className="px-3 py-2 flex items-center justify-between gap-2">
                    <span className="text-[#344054]">19/19 cờ tính năng thương mại</span>
                    <StatusIndicator label="ALL_FALSE" tone="success" mono />
                  </div>
                  <div className="px-3 py-2 flex items-center justify-between gap-2">
                    <span className="text-[#344054]">Tổng quan API trực tiếp (/api/v1/admin/overview)</span>
                    <StatusIndicator
                      label={demo ? 'DEMO_ONLY' : liveOverview ? 'LIVE_VERIFIED' : liveErr ? 'UNAVAILABLE' : 'CHECKING'}
                      tone={demo ? 'neutral' : liveOverview ? 'success' : liveErr ? 'warning' : 'pending'}
                      mono
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {tab === 'roles' && (
            <DataTable
              columns={rbacColumns}
              rows={RBAC_MATRIX}
              getRowKey={(r) => r.role}
              maxHeightClass="max-h-[420px]"
              mobileCard={(r) => (
                <div className="space-y-1 text-xs">
                  <p className="font-semibold text-[#101828]">{r.label}</p>
                  <p className="font-mono text-[10px] text-[#667085]">{r.role}</p>
                  <p className="text-[#344054]">Audit: {r.audit} · Catalog: {r.catalog} · Order: {r.order}</p>
                  <p className="text-[#667085]">Phạm vi: {r.scope}</p>
                </div>
              )}
            />
          )}

          {tab === 'audit' && (
            demo ? (
              <EmptyState
                title="Chế độ trải nghiệm mẫu (DEMO)"
                description="Nhật ký kiểm toán Production được đọc trực tiếp từ /api/v1/admin/audit khi chạy môi trường kết nối Supabase với quyền MFA AAL2."
              />
            ) : auditErr ? (
              <EmptyState
                tone="error"
                title="Không thể truy cập nhật ký kiểm toán"
                description={auditErr}
              />
            ) : (
              <DataTable
                columns={auditColumns}
                rows={auditLogs}
                loading={auditLoading}
                getRowKey={(r) => String(r.id ?? Math.random())}
                maxHeightClass="max-h-[420px]"
                empty={<EmptyState title="Chưa có bản ghi kiểm toán nào" />}
              />
            )
          )}

          {tab === 'quality' && (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {audit.pendingVerificationItems.map((item) => (
                <div key={`${item.domainId}-${item.id}`} className="p-3 bg-[#FFF4E5]/50 border border-[#FEDF89] rounded-md text-xs space-y-0.5">
                  <p className="font-semibold text-[#101828]">[{item.domainId}] {item.label}</p>
                  <p className="text-[#7A2E0E]">{item.note}</p>
                </div>
              ))}
            </div>
          )}

          {tab === 'security' && (
            <div className="space-y-3">
              <p className="text-xs text-[#667085]">
                Tất cả hợp đồng đều ở bản nháp <span className="font-mono">v1.0.0-draft</span>, bắt buộc có đồng thuận tổ chức và khóa chống trùng <span className="font-mono">X-Idempotency-Key</span>. Không có kết nối live trả phí nào được tự bật.
              </p>
              <div className="grid md:grid-cols-4 gap-3 items-end">
                <label className="space-y-1">
                  <span className="text-xs font-medium text-[#344054]">Connector</span>
                  <select
                    value={selectedConnectorId}
                    onChange={(e) => setSelectedConnectorId(e.target.value)}
                    className="w-full h-9 px-3 text-xs border border-[#D0D5DD] rounded-md bg-[#F8FAFC] text-[#101828]"
                  >
                    {ECOSYSTEM_CONNECTORS.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({c.adapterMode})
                      </option>
                    ))}
                  </select>
                </label>
                <label className="space-y-1">
                  <span className="text-xs font-medium text-[#344054]">X-Idempotency-Key</span>
                  <input
                    type="text"
                    value={idempotencyKey}
                    onChange={(e) => setIdempotencyKey(e.target.value)}
                    className="w-full h-9 px-3 text-xs font-mono border border-[#D0D5DD] rounded-md bg-[#F8FAFC] text-[#101828]"
                  />
                </label>
                <div className="flex flex-col gap-1.5 text-xs text-[#344054] pb-1">
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={consentGranted} onChange={(e) => setConsentGranted(e.target.checked)} />
                    Tổ chức đã đồng thuận chia sẻ
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={featureFlagEnabled} onChange={(e) => setFeatureFlagEnabled(e.target.checked)} />
                    Thử yêu cầu Live Sync (sẽ bị khóa)
                  </label>
                </div>
                <button
                  type="button"
                  onClick={handleDryRun}
                  className="h-9 px-4 bg-[#101828] text-white text-xs font-semibold rounded-md hover:bg-[#1D2939] inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Chạy kiểm thử khô
                </button>
              </div>
              {dryRunResult && (
                <div
                  role="status"
                  className={`p-3 rounded-md border text-xs space-y-0.5 ${
                    dryRunResult.ok ? 'bg-[#ECFDF3] border-[#ABEFC6] text-[#067647]' : 'bg-[#FFF4E5] border-[#FEDF89] text-[#7A2E0E]'
                  }`}
                >
                  <p className="font-semibold">
                    {dryRunResult.ok ? 'Mô phỏng thành công' : 'Bị chặn an toàn'} · {dryRunResult.connectorId} ({dryRunResult.contractVersion})
                  </p>
                  <p>{dryRunResult.message}</p>
                  <p className="font-mono text-[11px] opacity-80">
                    mode={dryRunResult.mode} · simulated={String(dryRunResult.simulated)} · records={dryRunResult.recordsProcessed} · key={dryRunResult.idempotencyKey}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
