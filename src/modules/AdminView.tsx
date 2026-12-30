import { useMemo, useRef, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ShieldCheck, Sliders, Plug, Activity, Download, Upload, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useEcosystem } from '../context/EcosystemContext';
import { useBizbox360 } from '../context/Bizbox360Context';
import { REVENUE_BREAKDOWN_2031, SEED_INTEGRATIONS } from '../data/seed';
import { runDataIntegrityCheck } from '../lib/dataFoundation';
import { formatDateVN } from '../lib/tokens';
import { getEffectiveRuntimeMode } from '../lib/runtimeMode';

export function AdminView() {
  const isDemoMode = getEffectiveRuntimeMode() === 'DEMO_MODE';
  const {
    financialYears,
    pricingPolicies,
    updatePricingPolicyRate,
    catalog,
    verifyStatusMap,
    setSellerVerifyStatus,
    featureFlags,
    toggleFeatureFlag,
    auditLogs,
    toast,
    dynamicCatalog,
    setCatalogProductStatus,
    sellerOnboarding,
    adCampaigns,
    navigate,
  } = useApp();
  const {
    companies,
    contactSpheres,
    productSpheres,
    powerTeams,
    opportunities,
    referrals,
    approveCompanyModeration,
    verifyCompanyDemo,
    resetEcosystemDemo,
  } = useEcosystem();
  const {
    trustAppeals,
    fundProposals,
    fundPolicy,
    fundCategories,
    revenueAllocations,
    campaigns,
    interlinks,
    events: unifiedEvents,
    storageWarning,
    exportBackupJson,
    importBackupJson,
    resetBizbox360Demo,
  } = useBizbox360();

  const [tab, setTab] = useState<'financial' | 'policies' | 'verify' | 'moderation' | 'v7_governance' | 'ecosystem' | 'flags' | 'audit'>('financial');
  const [scenarioMultiplier, setScenarioMultiplier] = useState(1.0);
  const backupInputRef = useRef<HTMLInputElement | null>(null);

  const integrityReport = useMemo(() => {
    const knownKeys = new Set<string>();
    companies.forEach((c) => knownKeys.add(`company:${c.id}`));
    unifiedEvents.forEach((e) => knownKeys.add(`event:${e.id}`));
    campaigns.forEach((c) => knownKeys.add(`campaign:${c.id}`));
    opportunities.forEach((o) => knownKeys.add(`opportunity:${o.id}`));
    interlinks.forEach((il) => {
      knownKeys.add(`${il.sourceType}:${il.sourceId}`);
      knownKeys.add(`${il.targetType}:${il.targetId}`);
    });
    return runDataIntegrityCheck({
      fundPolicy,
      fundCategories,
      revenueAllocations,
      interlinks,
      knownEntityKeys: knownKeys,
      storageWarning,
    });
  }, [companies, unifiedEvents, campaigns, opportunities, interlinks, fundPolicy, fundCategories, revenueAllocations, storageWarning]);

  const handleExportBackup = () => {
    const json = exportBackupJson();
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bizbox-v23-0-sandbox-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    toast('Đã xuất tệp sao lưu JSON BIZBOX 360 V26.2.', 'success');
  };

  const handleImportBackup = (file: File | null) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const res = importBackupJson(String(reader.result || ''));
      if (res.ok) {
        toast('Đã khôi phục dữ liệu DEMO từ bản sao lưu hợp lệ.', 'success');
      } else {
        toast(res.error || 'Không thể nhập bản sao lưu.', 'warning');
      }
    };
    reader.readAsText(file, 'utf-8');
  };

  const simulatedYears = financialYears.map((fy) => {
    const gmv = Number((fy.gmvBillionVnd * scenarioMultiplier).toFixed(2));
    const rev = Number((fy.revenueBillionVnd * scenarioMultiplier).toFixed(3));
    const cashFlow = Number((rev - fy.opexBillionVnd).toFixed(3));
    return { ...fy, gmv, rev, cashFlow };
  });

  const breakEvenYear = simulatedYears.find((y) => y.cashFlow >= 0)?.year ?? 'Sau 2031';
  const y2031 = simulatedYears[simulatedYears.length - 1];
  if (!y2031) {
    return (
      <div className="max-w-[1360px] mx-auto px-4 lg:px-6 py-8 space-y-4">
        <div className="bg-white border border-[#E4E7EC] rounded-lg p-6">
          <h1 className="text-xl font-bold text-[#101828]">Hoạch định tài chính & Biểu phí (Mô phỏng)</h1>
          <p className="mt-2 text-sm text-[#667085]">Chưa có dữ liệu hoạch định tài chính. Không hiển thị số liệu giả định khi dữ liệu trống.</p>
          <button type="button" onClick={() => navigate('/admin-center')} className="mt-4 px-4 py-2 bg-[#155EEF] text-white font-semibold rounded">
            Mở Trung tâm Quản trị Hợp nhất
          </button>
        </div>
      </div>
    );
  }
  const takeRate2031 = y2031.gmv > 0 ? ((y2031.rev / y2031.gmv) * 100).toFixed(2) : '0.00';

  return (
    <div className="max-w-[1360px] mx-auto px-4 lg:px-6 py-8 space-y-6 pb-20">
      {!isDemoMode && (
        <div className="bg-[#FFF4E5] border border-[#FDB022] rounded-lg px-4 py-3 text-xs text-[#7A2E0E] flex flex-wrap items-center justify-between gap-3">
          <span>
            <strong>Lưu ý vận hành V26.2:</strong> Trang này là không gian hoạch định tài chính giả định & kiểm thử cục bộ. Mọi dữ liệu vận hành thật trên Supabase nằm tại Trung tâm Quản trị Hợp nhất.
          </span>
          <button
            type="button"
            onClick={() => navigate('/admin')}
            className="h-8 px-3 bg-[#101828] text-white font-semibold rounded cursor-pointer shrink-0"
          >
            Mở Trung tâm Quản trị Hợp nhất →
          </button>
        </div>
      )}
      <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#FF7500]">Hoạch định & Mô phỏng · V26.2</p>
          <h1 className="text-2xl font-bold text-[#101828] mt-0.5">Hoạch định tài chính & Biểu phí (Mô phỏng)</h1>
        </div>
        <div className="flex flex-wrap gap-1 p-1 bg-[#F5F7FA] border border-[#E4E7EC] rounded-md">
          {[
            { id: 'financial', label: 'Tài chính 2027–2031' },
            { id: 'policies', label: 'Biểu phí REV01–08' },
            { id: 'verify', label: 'Thẩm định nhà cung cấp' },
            { id: 'moderation', label: `Kiểm duyệt (${dynamicCatalog.products.filter((p) => p.status === 'pending_review').length})` },
            { id: 'v7_governance', label: 'Quản trị V26.2' },
            { id: 'ecosystem', label: 'Hệ sinh thái (9)' },
            { id: 'flags', label: `Cờ tính năng (${featureFlags.length})` },
            { id: 'audit', label: 'Nhật ký cục bộ' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as typeof tab)}
              className={`px-3 py-1.5 text-xs font-medium rounded cursor-pointer whitespace-nowrap ${
                tab === t.id ? 'bg-white text-[#101828] shadow-xs' : 'text-[#667085]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {tab === 'moderation' && (
        <div className="space-y-5">
          <div className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-2 text-xs">
            <h2 className="text-sm font-bold text-[#101828]">Hồ sơ đăng ký nhà bán mới nhất</h2>
            <p className="text-[#475467]">
              Công ty: <strong>{sellerOnboarding.companyName || 'Chưa có hồ sơ mới'}</strong> · Trạng thái: <strong className="text-[#155EEF]">{sellerOnboarding.status}</strong> · Hoạt động: {sellerOnboarding.activities.join(', ')}
            </p>
            <p className="text-[#667085]">Chiến dịch quảng cáo đang theo dõi: {adCampaigns.length} (tách biệt hoàn toàn khỏi tích xác thực).</p>
          </div>
          <div className="bg-white border border-[#E4E7EC] rounded-lg p-5 overflow-x-auto">
            <h2 className="text-sm font-bold text-[#101828] mb-3">Hàng đợi kiểm duyệt sản phẩm (Không gian nhà cung cấp → Sàn giao thương)</h2>
            <table className="w-full text-xs text-left min-w-[680px]">
              <thead className="border-b border-[#E4E7EC] text-[#667085]">
                <tr>
                  <th className="py-2 pr-3">Sản phẩm</th>
                  <th className="py-2 px-3">Danh mục</th>
                  <th className="py-2 px-3">Chào bán</th>
                  <th className="py-2 px-3">Trạng thái</th>
                  <th className="py-2 pl-3 text-right">Kiểm duyệt</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E7EC]">
                {dynamicCatalog.products.map((p) => {
                  const st = p.status || 'approved';
                  return (
                    <tr key={p.id}>
                      <td className="py-2.5 pr-3 font-medium text-[#101828]">{p.name}</td>
                      <td className="py-2.5 px-3 text-[#475467]">{p.category}</td>
                      <td className="py-2.5 px-3 font-mono">{p.offers.length}</td>
                      <td className="py-2.5 px-3 font-semibold">{st}</td>
                      <td className="py-2.5 pl-3 text-right space-x-2">
                        <button type="button" onClick={() => setCatalogProductStatus(p.id, 'approved')} className="text-[#067647] font-semibold hover:underline cursor-pointer">Duyệt</button>
                        <button type="button" onClick={() => setCatalogProductStatus(p.id, 'rejected')} className="text-[#B42318] font-semibold hover:underline cursor-pointer">Từ chối</button>
                        <button type="button" onClick={() => setCatalogProductStatus(p.id, 'archived')} className="text-[#667085] hover:underline cursor-pointer">Lưu trữ</button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'v7_governance' && (
        <div className="space-y-5">
          <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4 text-xs">
            {[
              { label: 'Hồ sơ DN (Directory)', value: String(companies.length) },
              { label: 'Contact / Product Spheres', value: `${contactSpheres.length} / ${productSpheres.length}` },
              { label: 'Power Teams', value: String(powerTeams.length) },
              { label: 'Cơ hội Trade Center', value: String(opportunities.length) },
              { label: 'Referrals (1 cấp)', value: String(referrals.length) },
            ].map((kpi) => (
              <div key={kpi.label} className="bg-white border border-[#E4E7EC] rounded-lg p-4">
                <p className="text-[#667085]">{kpi.label}</p>
                <p className="text-xl font-bold font-mono text-[#101828] mt-1">{kpi.value}</p>
              </div>
            ))}
          </div>

          <div className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-bold text-[#101828]">Tổng quan BIZBOX 360 (V26.2)</h2>
                <p className="text-xs text-[#667085]">
                  Trust Appeals, Quỹ F01–F08 (maker-checker), Sự kiện hợp nhất, Chiến dịch Cộng đồng & Interlink V2. 13 cờ thương mại ở trạng thái tắt trên server.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => navigate('/integrations')}
                  className="h-8 px-3 border border-[#D0D5DD] rounded text-xs font-medium text-[#155EEF] hover:border-[#155EEF] cursor-pointer"
                >
                  Integration Gateway (9)
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/entitlements')}
                  className="h-8 px-3 border border-[#D0D5DD] rounded text-xs font-medium text-[#155EEF] hover:border-[#155EEF] cursor-pointer"
                >
                  Gói & Entitlements
                </button>
                <button
                  type="button"
                  onClick={() => {
                    resetBizbox360Demo();
                    toast('Đã khôi phục dữ liệu trải nghiệm về mặc định DEMO.', 'info');
                  }}
                  className="h-8 px-3 border border-[#D0D5DD] rounded text-xs font-medium text-[#475467] hover:border-[#155EEF] cursor-pointer"
                >
                  Khôi phục dữ liệu mẫu
                </button>
              </div>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
              {[
                { label: 'Trust Appeals', value: String(trustAppeals.length) },
                { label: 'Đề xuất Quỹ (F01–F08)', value: String(fundProposals.length) },
                { label: 'Sự kiện (Canonical)', value: String(unifiedEvents.length) },
                { label: 'Chiến dịch Cộng đồng', value: String(campaigns.length) },
                { label: 'Liên kết Interlink', value: String(interlinks.length) },
              ].map((kpi) => (
                <div key={kpi.label} className="bg-[#F5F7FA] border border-[#E4E7EC] rounded p-3">
                  <p className="text-[#667085]">{kpi.label}</p>
                  <p className="text-lg font-bold font-mono text-[#101828] mt-0.5">{kpi.value}</p>
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-[#E4E7EC] grid lg:grid-cols-12 gap-4 items-start">
              <div className="lg:col-span-7 space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold text-[#101828]">
                  {integrityReport.ok ? (
                    <CheckCircle2 className="w-4 h-4 text-[#067647]" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 text-[#B42318]" />
                  )}
                  <span>
                    Kiểm tra toàn vẹn dữ liệu cục bộ (schema v{integrityReport.schemaVersion}) —{' '}
                    {integrityReport.ok ? 'Hợp lệ' : 'Cần xử lý lỗi'} ({integrityReport.issues.length} cảnh báo/lỗi)
                  </span>
                </div>
                {integrityReport.issues.length === 0 ? (
                  <p className="text-xs text-[#067647]">
                    Chính sách quỹ, số dư, kỳ phân bổ, liên kết Interlink và bộ nhớ trình duyệt đều sạch.
                  </p>
                ) : (
                  <ul className="space-y-1.5 text-xs">
                    {integrityReport.issues.map((issue, idx) => (
                      <li
                        key={`${issue.code}-${idx}`}
                        className={`px-3 py-2 rounded border ${
                          issue.severity === 'error'
                            ? 'bg-[#FEF3F2] border-[#FECDCA] text-[#B42318]'
                            : 'bg-[#FFFAEB] border-[#FEDF89] text-[#B54708]'
                        }`}
                      >
                        <strong className="font-mono">[{issue.code}]</strong> {issue.message}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <div className="lg:col-span-5 bg-[#F5F7FA] border border-[#E4E7EC] rounded-lg p-4 space-y-2.5 text-xs">
                <p className="font-bold text-[#101828]">Sao lưu & Khôi phục Snapshot (DEMO)</p>
                <p className="text-[#667085]">
                  Xuất JSON có kiểm soát phiên bản schema và chặn khóa nguy hiểm (`__proto__`) khi khôi phục.
                </p>
                <input
                  ref={backupInputRef}
                  type="file"
                  accept="application/json,.json"
                  className="hidden"
                  onChange={(e) => {
                    handleImportBackup(e.target.files?.[0] ?? null);
                    e.target.value = '';
                  }}
                />
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleExportBackup}
                    className="h-8 px-3 bg-[#155EEF] text-white rounded font-medium inline-flex items-center gap-1.5 hover:bg-[#104BC4] cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Xuất JSON
                  </button>
                  <button
                    type="button"
                    onClick={() => backupInputRef.current?.click()}
                    className="h-8 px-3 bg-white border border-[#D0D5DD] text-[#101828] rounded font-medium inline-flex items-center gap-1.5 hover:border-[#155EEF] cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    Nhập JSON
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-3 overflow-x-auto">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-bold text-[#101828]">Kiểm duyệt & xác minh hồ sơ doanh nghiệp (Sandbox cục bộ)</h2>
                <p className="text-xs text-[#667085]">Gói trả phí hoàn toàn độc lập với huy hiệu xác minh. Mọi thao tác chỉ lưu cục bộ trong chế độ trải nghiệm.</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  resetEcosystemDemo();
                  toast('Đã khôi phục dữ liệu hệ sinh thái về mặc định trải nghiệm.', 'info');
                }}
                className="h-8 px-3 border border-[#D0D5DD] rounded text-xs font-medium text-[#475467] hover:border-[#155EEF] cursor-pointer"
              >
                Khôi phục hệ sinh thái mẫu
              </button>
            </div>
            <table className="w-full text-xs text-left min-w-[720px]">
              <thead className="border-b border-[#E4E7EC] text-[#667085]">
                <tr>
                  <th className="py-2 pr-3">Doanh nghiệp</th>
                  <th className="py-2 px-3">Gói</th>
                  <th className="py-2 px-3">Nguồn</th>
                  <th className="py-2 px-3">Kiểm duyệt</th>
                  <th className="py-2 px-3">Xác minh</th>
                  <th className="py-2 pl-3 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E7EC]">
                {companies.map((c) => (
                  <tr key={c.id}>
                    <td className="py-2.5 pr-3 font-semibold text-[#101828]">{c.tradingName}</td>
                    <td className="py-2.5 px-3 font-mono">{c.paidPlanTier}</td>
                    <td className="py-2.5 px-3 font-mono">{c.provenance}</td>
                    <td className="py-2.5 px-3">{c.moderationStatus}</td>
                    <td className="py-2.5 px-3 font-medium">{c.verificationStatus}</td>
                    <td className="py-2.5 pl-3 text-right space-x-2 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => approveCompanyModeration(c.id, 'approved')}
                        className="text-[#067647] font-semibold hover:underline cursor-pointer"
                      >
                        Duyệt hiển thị
                      </button>
                      <button
                        type="button"
                        onClick={() => verifyCompanyDemo(c.id, 'verified_demo')}
                        className="text-[#155EEF] font-semibold hover:underline cursor-pointer"
                      >
                        Xác minh DEMO
                      </button>
                      <button
                        type="button"
                        onClick={() => approveCompanyModeration(c.id, 'flagged')}
                        className="text-[#B42318] font-semibold hover:underline cursor-pointer"
                      >
                        Gắn cờ
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'financial' && (
        <div className="space-y-6">
          <div className="p-4 bg-[#FFF4E5] border border-[#FDB022] rounded-lg text-xs text-[#7A2E0E]">
            <strong>Dữ liệu giả định kế hoạch (Planning Assumptions 2027–2031)</strong> — Không phải kết quả tài chính thực tế. Tách biệt hoàn toàn khỏi giao dịch thử nghiệm của phiên DEMO.
          </div>

          <div className="bg-white border border-[#E4E7EC] rounded-lg p-5 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#101828]">
              <Sliders className="w-4 h-4 text-[#155EEF]" />
              <span>Mô phỏng kịch bản quy mô (Scenario Multiplier)</span>
            </div>
            <div className="flex items-center gap-4 min-w-[260px]">
              <input
                type="range"
                min={0.6}
                max={1.6}
                step={0.1}
                value={scenarioMultiplier}
                onChange={(e) => setScenarioMultiplier(Number(e.target.value))}
                className="flex-1 accent-[#155EEF]"
              />
              <span className="font-mono tabular-nums font-bold text-sm text-[#155EEF] w-12 text-right">
                {scenarioMultiplier.toFixed(1)}×
              </span>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'GMV kế hoạch 2031', value: `${y2031.gmv.toFixed(2)} tỷ đ`, note: 'Tách biệt khỏi doanh thu nền tảng' },
              { label: 'Doanh thu nền tảng 2031', value: `${y2031.rev.toFixed(3)} tỷ đ`, note: `Take rate hiệu dụng ~${takeRate2031}%` },
              { label: 'Dòng tiền ròng 2031 (ước tính)', value: `${y2031.cashFlow.toFixed(2)} tỷ đ`, note: `Sau OpEx ${y2031.opexBillionVnd.toFixed(2)} tỷ đ` },
              { label: 'Điểm hòa vốn dự kiến', value: String(breakEvenYear), note: `Churn mục tiêu ${y2031.churnPercent}%` },
            ].map((k) => (
              <div key={k.label} className="bg-white border border-[#E4E7EC] rounded-lg p-5">
                <p className="text-xs text-[#667085]">{k.label}</p>
                <p className="text-2xl font-bold font-mono tabular-nums text-[#101828] mt-1">{k.value}</p>
                <p className="text-[11px] text-[#667085] mt-1">{k.note}</p>
              </div>
            ))}
          </div>

          <div className="grid lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 bg-white border border-[#E4E7EC] rounded-lg p-6">
              <h2 className="text-sm font-bold text-[#101828] mb-4">GMV & Doanh thu nền tảng 2027–2031 (tỷ VND)</h2>
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={simulatedYears}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E4E7EC" />
                    <XAxis dataKey="year" tick={{ fontSize: 12, fill: '#475467' }} />
                    <YAxis tick={{ fontSize: 12, fill: '#475467' }} />
                    <Tooltip />
                    <Legend wrapperStyle={{ fontSize: 12 }} />
                    <Bar dataKey="gmv" name="GMV (tỷ đ)" fill="#155EEF" radius={[3, 3, 0, 0]} />
                    <Bar dataKey="rev" name="Doanh thu (tỷ đ)" fill="#FF7500" radius={[3, 3, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="lg:col-span-5 bg-white border border-[#E4E7EC] rounded-lg p-6">
              <h2 className="text-sm font-bold text-[#101828] mb-4">Cơ cấu 8 nguồn thu 2031 (Cơ sở: 17.76 tỷ VND)</h2>
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={REVENUE_BREAKDOWN_2031} layout="vertical" margin={{ left: 10 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E4E7EC" />
                    <XAxis type="number" tick={{ fontSize: 11, fill: '#475467' }} />
                    <YAxis type="category" dataKey="stream" width={54} tick={{ fontSize: 11, fill: '#101828' }} />
                    <Tooltip formatter={(v) => `${Number(v).toFixed(4)} tỷ đ`} />
                    <Bar dataKey="valueBillionVnd" name="Tỷ VND" fill="#101828" radius={[0, 3, 3, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 overflow-x-auto">
            <h2 className="text-sm font-bold text-[#101828] mb-3">Bảng chi tiết 8 nguồn doanh thu (REV01–REV08, năm 2031)</h2>
            <table className="w-full text-xs text-left min-w-[520px]">
              <thead className="border-b border-[#E4E7EC] text-[#667085]">
                <tr>
                  <th className="py-2 pr-3">Mã</th>
                  <th className="py-2 px-3">Nguồn doanh thu</th>
                  <th className="py-2 px-3 text-right">Cơ sở 2031 (tỷ VND)</th>
                  <th className="py-2 pl-3 text-right">Tỷ trọng</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E7EC]">
                {REVENUE_BREAKDOWN_2031.map((row) => (
                  <tr key={row.stream}>
                    <td className="py-2.5 pr-3 font-mono font-semibold text-[#155EEF]">{row.stream}</td>
                    <td className="py-2.5 px-3 text-[#101828]">{row.label}</td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums">{row.valueBillionVnd.toFixed(4)}</td>
                    <td className="py-2.5 pl-3 text-right font-mono tabular-nums">
                      {((row.valueBillionVnd / 17.76) * 100).toFixed(1)}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'policies' && (
        <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-4 overflow-x-auto">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-[#101828]">Fee Policy Center & Commission Engine (Editable)</h2>
              <p className="text-xs text-[#667085]">
                Áp dụng luật ưu tiên (precedence) — không tự động cộng dồn hoa hồng chồng chéo. Thay đổi có hiệu lực ngay với giỏ hàng DEMO.
              </p>
            </div>
          </div>
          <table className="w-full text-xs text-left min-w-[680px]">
            <thead className="border-b border-[#E4E7EC] text-[#667085]">
              <tr>
                <th className="py-2 pr-3">Mã chính sách</th>
                <th className="py-2 px-3">Tên / Kênh</th>
                <th className="py-2 px-3">Stream</th>
                <th className="py-2 px-3 text-right">Precedence</th>
                <th className="py-2 px-3 text-right">Phiên bản</th>
                <th className="py-2 pl-3 text-right">Tỷ lệ (%)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4E7EC]">
              {pricingPolicies.map((pol) => (
                <tr key={pol.id}>
                  <td className="py-3 pr-3 font-mono font-semibold text-[#101828]">{pol.code}</td>
                  <td className="py-3 px-3">
                    <p className="font-medium text-[#101828]">{pol.name}</p>
                    <p className="text-[11px] text-[#667085]">{pol.editableNote}</p>
                  </td>
                  <td className="py-3 px-3 font-mono text-[#155EEF]">{pol.revenueStream}</td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums">{pol.precedence}</td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums">v{pol.version}</td>
                  <td className="py-3 pl-3 text-right">
                    <input
                      type="number"
                      step={0.5}
                      min={0}
                      max={25}
                      value={pol.ratePercent}
                      onChange={(e) => updatePricingPolicyRate(pol.id, Number(e.target.value) || 0)}
                      className="w-20 h-8 px-2 text-right border border-[#D0D5DD] rounded font-mono tabular-nums"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'verify' && (
        <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-4 overflow-x-auto">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[#155EEF]" />
            <h2 className="text-base font-bold text-[#101828]">Hàng đợi thẩm định Nhà cung cấp & Thương hiệu</h2>
          </div>
          <p className="text-xs text-[#667085]">
            Quy tắc cứng: Gói thuê bao trả phí (Plus / Pro / Enterprise) không bao giờ tự động cấp trạng thái Đã xác thực Mall.
          </p>
          <table className="w-full text-xs text-left min-w-[640px]">
            <thead className="border-b border-[#E4E7EC] text-[#667085]">
              <tr>
                <th className="py-2 pr-3">Nhà bán</th>
                <th className="py-2 px-3">Loại hình</th>
                <th className="py-2 px-3">Gói thuê bao</th>
                <th className="py-2 px-3">Trạng thái duyệt</th>
                <th className="py-2 pl-3 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4E7EC]">
              {catalog.sellers.map((s) => {
                const st = verifyStatusMap[s.id] ?? 'pending';
                return (
                  <tr key={s.id}>
                    <td className="py-3 pr-3 font-semibold text-[#101828]">{s.name}</td>
                    <td className="py-3 px-3 text-[#475467]">{s.sellerType}</td>
                    <td className="py-3 px-3 font-mono">{s.plan}</td>
                    <td className={`py-3 px-3 font-semibold ${st === 'verified' ? 'text-[#067647]' : st === 'rejected' ? 'text-[#B42318]' : 'text-[#B54708]'}`}>
                      {st}
                    </td>
                    <td className="py-3 pl-3 text-right space-x-2">
                      <button
                        type="button"
                        onClick={() => setSellerVerifyStatus(s.id, 'verified')}
                        className="h-7 px-2.5 bg-[#067647] text-white rounded text-[11px] cursor-pointer"
                      >
                        Xác thực
                      </button>
                      <button
                        type="button"
                        onClick={() => setSellerVerifyStatus(s.id, 'rejected')}
                        className="h-7 px-2.5 border border-[#FECACA] text-[#B42318] rounded text-[11px] cursor-pointer"
                      >
                        Từ chối
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'ecosystem' && (
        <div className="grid md:grid-cols-3 gap-4">
          {SEED_INTEGRATIONS.map((itg) => (
            <div key={itg.id} className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-2.5 text-xs">
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-sm font-bold text-[#101828] flex items-center gap-1.5">
                  <Plug className="w-4 h-4 text-[#155EEF]" />
                  {itg.name}
                </h3>
                <span className="text-[11px] font-mono text-[#667085]">{itg.status}</span>
              </div>
              <p className="text-[#475467]">{itg.domain}</p>
              <p className="text-[11px] text-[#667085]">Auth: {itg.authMethod}</p>
              <p className="text-[11px] text-[#667085] font-mono truncate">{itg.endpointTemplate}</p>
              <div className="pt-2 border-t border-[#E4E7EC] flex justify-between items-center">
                <span className="text-[11px] text-[#667085]">{itg.capabilities.join(' · ')}</span>
              </div>
              <button
                type="button"
                onClick={() => toast(`Adapter ${itg.name} đang chạy mock interface — cần API key production để kích hoạt.`, 'info')}
                className="w-full h-8 border border-[#D0D5DD] rounded text-[11px] font-medium hover:border-[#155EEF] cursor-pointer"
              >
                Kiểm tra Mock Adapter
              </button>
            </div>
          ))}
        </div>
      )}

      {tab === 'flags' && (
        <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 divide-y divide-[#E4E7EC]">
          {featureFlags.map((flag) => (
            <div key={flag.key} className="py-4 flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-[#101828]">
                  {flag.label} <span className="font-mono text-xs text-[#667085]">({flag.key})</span>
                </p>
                <p className="text-xs text-[#667085] mt-0.5">{flag.description}</p>
              </div>
              <button
                type="button"
                onClick={() => toggleFeatureFlag(flag.key)}
                className={`h-8 px-3.5 rounded text-xs font-semibold shrink-0 cursor-pointer ${
                  flag.enabled ? 'bg-[#155EEF] text-white' : 'bg-[#F5F7FA] text-[#475467] border border-[#D0D5DD]'
                }`}
              >
                {flag.enabled ? 'Đang bật' : 'Đang tắt'}
              </button>
            </div>
          ))}
        </div>
      )}

      {tab === 'audit' && (
        <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-3 overflow-x-auto">
          <h2 className="text-base font-bold text-[#101828] flex items-center gap-2">
            <Activity className="w-4 h-4 text-[#155EEF]" />
            Nhật ký kiểm toán (Audit Logs)
          </h2>
          <table className="w-full text-xs text-left min-w-[640px]">
            <thead className="border-b border-[#E4E7EC] text-[#667085]">
              <tr>
                <th className="py-2 pr-3">Ngày</th>
                <th className="py-2 px-3">Vai trò</th>
                <th className="py-2 px-3">Hành động</th>
                <th className="py-2 px-3">Đối tượng</th>
                <th className="py-2 pl-3">Chi tiết</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4E7EC]">
              {auditLogs.map((log) => (
                <tr key={log.id}>
                  <td className="py-2.5 pr-3 font-mono whitespace-nowrap">{formatDateVN(log.timestamp)}</td>
                  <td className="py-2.5 px-3 font-mono text-[#155EEF]">{log.role}</td>
                  <td className="py-2.5 px-3 font-mono font-semibold">{log.action}</td>
                  <td className="py-2.5 px-3">{log.target}</td>
                  <td className="py-2.5 pl-3 text-[#475467]">{log.detail}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
