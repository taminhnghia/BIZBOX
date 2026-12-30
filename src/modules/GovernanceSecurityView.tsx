import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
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

const RBAC_MATRIX = [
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

  const [liveOverview, setLiveOverview] = useState<{
    organizationsReal: number;
    organizationsDemo: number;
    claimsPending: number;
    auditLogsTotal: number;
  } | null>(null);
  const [liveErr, setLiveErr] = useState<string | null>(null);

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

  return (
    <div className="max-w-[1360px] mx-auto px-4 lg:px-6 py-8 space-y-8">
      <header className="bg-white border border-[#E4E7EC] rounded-lg p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5 max-w-3xl">
          <p className="text-xs font-semibold text-[#155EEF] inline-flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5" />
            BIZBOX 360 V26.1 · Governance, Security & GoLive Readiness
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#101828] tracking-tight">
            Quản trị Dữ liệu, Phân quyền MFA & Bảo mật Hệ thống
          </h1>
          <p className="text-sm text-[#475467]">
            Theo dõi chất lượng 40 miền dữ liệu chuẩn MD01–MD40, công cụ XLSX/CSV an toàn, bộ điều hợp dữ liệu thực theo môi trường và ma trận phân quyền AAL2 phía máy chủ.
          </p>
        </div>
        <div className="flex flex-wrap gap-2 shrink-0">
          <button
            type="button"
            onClick={() => navigate('/admin')}
            className="h-9 px-3.5 bg-white border border-[#D0D5DD] rounded-md text-xs font-semibold text-[#101828] hover:border-[#155EEF] hover:text-[#155EEF] cursor-pointer"
          >
            Admin Command Center
          </button>
          <button
            type="button"
            onClick={() => navigate('/admin/data')}
            className="h-9 px-3.5 bg-white border border-[#D0D5DD] rounded-md text-xs font-semibold text-[#101828] hover:border-[#155EEF] hover:text-[#155EEF] cursor-pointer"
          >
            Master Data Studio
          </button>
          <button
            type="button"
            onClick={() => navigate('/readiness')}
            className="h-9 px-4 bg-[#155EEF] text-white rounded-md text-xs font-semibold hover:bg-[#104BC4] inline-flex items-center gap-1.5 cursor-pointer"
          >
            GoLive Readiness
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </header>

      <section className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-1">
          <p className="text-xs text-[#667085]">Miền dữ liệu chuẩn</p>
          <p className="text-2xl font-bold font-mono tabular-nums text-[#101828]">
            {audit.domainsWithRepository}/{audit.totalDomains}
          </p>
          <p className="text-[11px] text-[#067647]">{audit.importableDomains} miền hỗ trợ nhập hàng loạt</p>
        </div>

        <div className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-1">
          <p className="text-xs text-[#667085]">{demo ? 'Điểm cấu trúc dữ liệu' : 'Doanh nghiệp thực / mẫu (DB)'}</p>
          <p className="text-2xl font-bold font-mono tabular-nums text-[#101828]">
            {demo
              ? `${audit.dataQualityScore}/100`
              : liveOverview
              ? `${liveOverview.organizationsReal} / ${liveOverview.organizationsDemo}`
              : '—'}
          </p>
          <p className="text-[11px] text-[#475467]">
            {demo ? `${audit.duplicateCandidates.length} nhóm nghi trùng` : liveErr ? liveErr : `Audit logs: ${liveOverview?.auditLogsTotal ?? 0}`}
          </p>
        </div>

        <div className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-1">
          <p className="text-xs text-[#667085]">Công cụ nhập bảng tính</p>
          <p className="text-sm font-bold text-[#101828] inline-flex items-center gap-1.5 pt-1">
            <FileSpreadsheet className="w-4 h-4 text-[#067647]" />
            CSV / TSV / XLSX / JSON
          </p>
          <p className="text-[11px] text-[#067647]">
            Đã gỡ {SPREADSHEET_ENGINE_INFO.replacedPackage}
          </p>
        </div>

        <div className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-1">
          <p className="text-xs text-[#667085]">{demo ? 'Chờ xác minh hồ sơ' : 'Yêu cầu Claim chờ duyệt (DB)'}</p>
          <p className="text-2xl font-bold font-mono tabular-nums text-[#B54708]">
            {demo ? audit.pendingVerificationItems.length : liveOverview ? liveOverview.claimsPending : '—'}
          </p>
          <p className="text-[11px] text-[#667085]">{demo ? 'Bao gồm ROAR Coffee (PENDING)' : 'Từ bảng v22_business_claim_requests'}</p>
        </div>
      </section>

      <section className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-4">
          <h2 className="text-lg font-bold text-[#101828] inline-flex items-center gap-2">
            <Database className="w-5 h-5 text-[#155EEF]" />
            Trạng thái Bộ điều hợp dữ liệu (V26.1)
          </h2>
          <div className="space-y-3 text-xs">
            <div className="p-4 bg-[#F5F7FA] border border-[#155EEF]/40 rounded-md space-y-1">
              <p className="font-bold text-[#101828]">{activeHealth.engine} (Đang chạy · {activeHealth.mode})</p>
              <p className="text-[#344054]">{activeHealth.note}</p>
            </div>
            {demo && (
              <div className="p-4 bg-white border border-[#E4E7EC] rounded-md space-y-1">
                <p className="font-bold text-[#101828]">{postgresHealth.engine} (Dự phòng sản xuất)</p>
                <p className="text-[#667085]">{postgresHealth.note}</p>
              </div>
            )}
          </div>
          <ul className="space-y-1.5 text-xs text-[#344054] pt-2 border-t border-[#E4E7EC]">
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#155EEF] shrink-0 mt-0.5" />
              <span>Không fallback sang localStorage hoặc dữ liệu DEMO trong PRODUCTION_MODE.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#155EEF] shrink-0 mt-0.5" />
              <span>Kiểm tra bắt buộc MFA AAL2 cho mọi API quản trị đặc quyền.</span>
            </li>
          </ul>
        </div>

        <div className="lg:col-span-7 bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-4">
          <div>
            <h2 className="text-lg font-bold text-[#101828] inline-flex items-center gap-2">
              <Lock className="w-5 h-5 text-[#155EEF]" />
              Ma trận phân quyền & Cô lập tổ chức (Server-side)
            </h2>
            <p className="text-xs text-[#667085] mt-0.5">
              Ở chế độ kết nối thật, mọi thao tác quản trị, nhập dữ liệu, đọc nhật ký và cập nhật danh mục đều xác thực JWT Supabase, quyền thực tế và orgId phía máy chủ.
            </p>
          </div>
          <div className="overflow-x-auto border border-[#E4E7EC] rounded-lg">
            <table className="w-full text-xs text-left">
              <thead className="bg-[#F5F7FA] text-[#475467] border-b border-[#E4E7EC]">
                <tr>
                  <th className="px-3 py-2 font-semibold">Vai trò</th>
                  <th className="px-3 py-2 font-semibold">Nhật ký kiểm toán</th>
                  <th className="px-3 py-2 font-semibold">Danh mục</th>
                  <th className="px-3 py-2 font-semibold">Tạo đơn</th>
                  <th className="px-3 py-2 font-semibold">Phạm vi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E7EC]">
                {RBAC_MATRIX.map((r) => (
                  <tr key={r.role}>
                    <td className="px-3 py-2.5">
                      <p className="font-semibold text-[#101828]">{r.label}</p>
                      <p className="font-mono text-[10px] text-[#667085]">{r.role}</p>
                    </td>
                    <td className="px-3 py-2.5 text-[#344054]">{r.audit}</td>
                    <td className="px-3 py-2.5 text-[#344054]">{r.catalog}</td>
                    <td className="px-3 py-2.5 text-[#344054]">{r.order}</td>
                    <td className="px-3 py-2.5 text-[#475467]">{r.scope}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-[#101828] inline-flex items-center gap-2">
              <PlugZap className="w-5 h-5 text-[#FF7500]" />
              Kiểm thử khô Hợp đồng Hệ sinh thái NEXO ({ECOSYSTEM_CONNECTORS.length} connectors)
            </h2>
            <p className="text-xs text-[#667085] mt-0.5">
              Tất cả hợp đồng đều ở bản nháp <span className="font-mono">v1.0.0-draft</span>, bắt buộc có đồng thuận tổ chức và khóa chống trùng <span className="font-mono">X-Idempotency-Key</span>. Không có kết nối live trả phí nào được tự bật.
            </p>
          </div>
        </div>

        <div className="grid md:grid-cols-4 gap-3 items-end">
          <label className="space-y-1">
            <span className="text-xs font-medium text-[#344054]">Connector</span>
            <select
              value={selectedConnectorId}
              onChange={(e) => setSelectedConnectorId(e.target.value)}
              className="w-full h-9 px-3 text-xs border border-[#D0D5DD] rounded-md bg-[#F5F7FA] text-[#101828]"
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
              className="w-full h-9 px-3 text-xs font-mono border border-[#D0D5DD] rounded-md bg-[#F5F7FA] text-[#101828]"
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
            className={`p-4 rounded-md border text-xs space-y-1 ${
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
      </section>

      {demo && (
        <section className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-3">
          <h2 className="text-lg font-bold text-[#101828] inline-flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-[#FF7500]" />
            Hàng đợi xác minh & trùng lặp (DEMO)
          </h2>
          <div className="grid sm:grid-cols-2 gap-2">
            {audit.pendingVerificationItems.slice(0, 6).map((item) => (
              <div key={`${item.domainId}-${item.id}`} className="p-3 bg-[#FFF4E5]/60 border border-[#FEDF89] rounded-md text-xs">
                <p className="font-semibold text-[#101828]">[{item.domainId}] {item.label}</p>
                <p className="text-[#7A2E0E] mt-0.5">{item.note}</p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
