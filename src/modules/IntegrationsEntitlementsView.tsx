import { useMemo, useState } from 'react';
import { CheckCircle2, Layers, Plug, ShieldAlert, XCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  ECOSYSTEM_CONNECTORS,
  createIntegrationAdapter,
  type IntegrationSyncResult,
} from '../lib/integrationGateway';
import {
  COMMERCIAL_MEMBERSHIP_REGISTRY,
  type CommercialPlanCode,
} from '../lib/commercialMembership';
import {
  TIM_ECOSYSTEM_APPS,
  checkMembershipDeduplication,
  getEcosystemReadinessLabel,
  verifyEntitlementDecision,
  type MembershipRecord,
} from '../lib/timEcosystemRegistry';
import { separateFinancialBuckets } from '../lib/revenueEntitlements';
import { isDemoMode } from '../lib/runtimeMode';
import { formatVND } from '../lib/tokens';
import { ContextualHelpLink } from '../components/ContextualHelpLink';

export function IntegrationsEntitlementsView({ initialTab = 'entitlements' }: { initialTab?: 'integrations' | 'entitlements' }) {
  const { toast, navigate, locale, activeOrg } = useApp();
  const demo = isDemoMode();
  const [tab, setTab] = useState<'integrations' | 'entitlements'>(initialTab);
  const [syncHistory, setSyncHistory] = useState<IntegrationSyncResult[]>([]);
  const [selectedPlanCode, setSelectedPlanCode] = useState<CommercialPlanCode>('starter');
  const [sourceAppId, setSourceAppId] = useState<string>('bizbox');

  const selectedPlan = useMemo(
    () => COMMERCIAL_MEMBERSHIP_REGISTRY.find((p) => p.planCode === selectedPlanCode) ?? COMMERCIAL_MEMBERSHIP_REGISTRY[0],
    [selectedPlanCode]
  );

  // Build transparent simulated record for deduplication & entitlement inspection
  const existingRecord: MembershipRecord = useMemo(
    () => ({
      membershipId: `mem-sim-${activeOrg?.id || 'org-demo'}`,
      ecosystemOrgId: `eco-${activeOrg?.id || 'org-demo'}`,
      sourceAppId,
      planCode: selectedPlanCode,
      status: selectedPlanCode === 'free' ? 'free' : 'active',
      membershipVersion: 1,
      updatedAt: new Date().toISOString(),
      periodEnd: null,
      graceEndsAt: null,
      activeEntitlements: selectedPlan.featureKeys,
      isDemoSimulation: true,
    }),
    [activeOrg?.id, selectedPlanCode, sourceAppId, selectedPlan.featureKeys]
  );

  const dedupCheck = useMemo(
    () =>
      checkMembershipDeduplication([existingRecord], {
        ecosystemOrgId: existingRecord.ecosystemOrgId,
        sourceAppId: 'vinaoffice',
        planCode: 'starter',
      }),
    [existingRecord]
  );

  const bizboxDecision = useMemo(
    () =>
      verifyEntitlementDecision({
        record: existingRecord,
        targetAppId: 'bizbox',
        requiredCapability: selectedPlanCode === 'free' ? 'directory_profile' : 'business_storefront_enhanced',
        integrationConnected: true,
        inProductionMode: !demo,
      }),
    [existingRecord, selectedPlanCode, demo]
  );

  const vinaOfficeDecision = useMemo(
    () =>
      verifyEntitlementDecision({
        record: existingRecord,
        targetAppId: 'vinaoffice',
        requiredCapability: 'shared_docs_basic',
        integrationConnected: false,
        inProductionMode: !demo,
      }),
    [existingRecord, demo]
  );

  const bucketDemo = useMemo(
    () =>
      separateFinancialBuckets({
        gmvVnd: 1_000_000_000,
        platformRevenueVnd: 100_000_000,
        sellerProceedsVnd: 820_000_000,
        taxesVnd: 80_000_000,
        refundsVnd: 10_000_000,
        restrictedContributionsVnd: 25_000_000,
        internalFundAllocationVnd: 16_000_000,
      }),
    []
  );

  return (
    <div className="max-w-[1360px] mx-auto px-4 lg:px-6 py-8 space-y-6 pb-20">
      <div className="bg-white border border-[#E4E7EC] rounded-xl p-6 flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold text-[#155EEF] uppercase tracking-[0.06em]">
            BIZBOX 360 V25.0 · {locale === 'en' ? 'Membership Center & Ecosystem Connect' : 'Trung tâm Thành viên & Kết nối Hệ sinh thái TIM'}
          </p>
          <h1 className="text-2xl font-bold text-[#101828] mt-1">
            {locale === 'en' ? 'Membership, Entitlements & App Readiness' : 'Thành viên, Quyền lợi & Trạng thái kết nối ứng dụng'}
          </h1>
          <p className="text-sm text-[#475467] mt-1">
            {locale === 'en'
              ? 'Official lineup: 0 / 99k / 199k / 499k VND. Live billing, SSO, and cross-app sync remain disabled pending acceptance.'
              : 'Cơ cấu gói chính thức: 0đ / 99.000đ / 199.000đ / 499.000đ. Thanh toán thật, SSO liên ứng dụng và đồng bộ tự động đang khóa chờ nghiệm thu.'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <ContextualHelpLink screenKey="membership" />
          <button
            type="button"
            onClick={() => navigate('/gioi-thieu')}
            className="h-9 px-3.5 text-xs font-semibold border border-[#D0D5DD] text-[#101828] rounded-md hover:border-[#155EEF] cursor-pointer whitespace-nowrap"
          >
            {locale === 'en' ? 'Commercial page' : 'Trang giới thiệu'}
          </button>
          <button
            type="button"
            onClick={() => navigate('/integration-control')}
            className="h-9 px-3.5 text-xs font-semibold border border-[#155EEF] text-[#155EEF] rounded-md hover:bg-[#EFF4FF] cursor-pointer whitespace-nowrap"
          >
            {locale === 'en' ? 'Integration Control' : 'Kiểm soát tích hợp'}
          </button>
          <div className="flex gap-1 p-1 bg-[#F5F7FA] border border-[#E4E7EC] rounded-md">
            <button
              type="button"
              onClick={() => setTab('entitlements')}
              className={`px-3.5 py-2 text-xs font-semibold rounded cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap ${
                tab === 'entitlements' ? 'bg-white text-[#101828]' : 'text-[#667085]'
              }`}
            >
              <Layers className="w-3.5 h-3.5" /> {locale === 'en' ? 'Membership & Plans' : 'Gói & Quyền lợi'}
            </button>
            <button
              type="button"
              onClick={() => setTab('integrations')}
              className={`px-3.5 py-2 text-xs font-semibold rounded cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap ${
                tab === 'integrations' ? 'bg-white text-[#101828]' : 'text-[#667085]'
              }`}
            >
              <Plug className="w-3.5 h-3.5" /> {locale === 'en' ? 'Connectors (9)' : 'Đầu nối (9)'}
            </button>
          </div>
        </div>
      </div>

      {tab === 'entitlements' && (
        <div className="space-y-6 text-xs">
          {/* Current Status Summary */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-[#E4E7EC] rounded-lg p-4">
              <p className="text-[#667085]">Tổ chức hiện tại</p>
              <p className="text-sm font-bold text-[#101828] mt-1 truncate">{activeOrg?.name || 'Doanh nghiệp mẫu'}</p>
              <p className="text-[11px] font-mono text-[#667085] mt-0.5 truncate">{existingRecord.ecosystemOrgId}</p>
            </div>
            <div className="bg-white border border-[#E4E7EC] rounded-lg p-4">
              <p className="text-[#667085]">Gói đang xem mô phỏng</p>
              <p className="text-sm font-bold text-[#155EEF] mt-1">{selectedPlan.name[locale]}</p>
              <p className="text-[11px] font-mono text-[#101828] mt-0.5 tabular-nums">{formatVND(selectedPlan.monthlyPriceVnd)}/tháng</p>
            </div>
            <div className="bg-white border border-[#E4E7EC] rounded-lg p-4">
              <p className="text-[#667085]">Ứng dụng nguồn</p>
              <p className="text-sm font-bold text-[#101828] mt-1">{sourceAppId.toUpperCase()}</p>
              <p className="text-[11px] text-[#667085] mt-0.5">Chống tính phí trùng: {dedupCheck.shouldBlockDoubleCharge ? 'Đã bật chặn' : 'Không chồng lấn'}</p>
            </div>
            <div className="bg-white border border-[#E4E7EC] rounded-lg p-4">
              <p className="text-[#667085]">Kiểm tra liên thông</p>
              <p className="text-sm font-bold text-[#101828] mt-1">
                BIZBOX: {bizboxDecision.allowed ? 'Cho phép' : 'Chặn'} · VinaOffice: {vinaOfficeDecision.allowed ? 'Cho phép' : 'Đang khóa'}
              </p>
              <p className="text-[11px] text-[#667085] mt-0.5">Fail-closed khi chưa kết nối</p>
            </div>
          </div>

          <div className="grid lg:grid-cols-12 gap-6">
            {/* Official 4 plans selector */}
            <div className="lg:col-span-6 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-bold text-[#101828]">Chọn gói chính thức để kiểm thử quyền lợi</h2>
                <select
                  aria-label="Ứng dụng nguồn"
                  value={sourceAppId}
                  onChange={(e) => setSourceAppId(e.target.value)}
                  className="h-8 px-2.5 border border-[#D0D5DD] rounded bg-white text-xs text-[#101828]"
                >
                  <option value="bizbox">Nguồn: BIZBOX</option>
                  <option value="tth_v1">Nguồn: TTH-V1</option>
                  <option value="vinaoffice">Nguồn: VinaOffice</option>
                </select>
              </div>
              {COMMERCIAL_MEMBERSHIP_REGISTRY.map((plan) => {
                const active = selectedPlanCode === plan.planCode;
                return (
                  <button
                    key={plan.planId}
                    type="button"
                    onClick={() => setSelectedPlanCode(plan.planCode)}
                    className={`w-full text-left flex items-start justify-between gap-3 p-4 rounded-lg border cursor-pointer ${
                      active ? 'bg-[#F8FAFF] border-[#155EEF]' : 'bg-white border-[#E4E7EC] hover:border-[#155EEF]/60'
                    }`}
                  >
                    <div className="space-y-1">
                      <p className="font-bold text-[#101828] text-sm">
                        {plan.name[locale]} {plan.recommended ? '· Khuyến nghị' : ''}
                      </p>
                      <p className="text-[11px] text-[#475467]">{plan.ecosystemBenefitSummary[locale]}</p>
                    </div>
                    <span className="font-mono font-bold text-[#101828] whitespace-nowrap tabular-nums">
                      {formatVND(plan.monthlyPriceVnd)}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Deduplication & Entitlement Decision */}
            <div className="lg:col-span-6 space-y-4">
              <div className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-3">
                <div className="flex items-start gap-2 text-[#7A2E0E] bg-[#FFF4E5] border border-[#FDB022] rounded p-3">
                  <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>
                    Bản mô phỏng hợp đồng Membership. Dữ liệu trải nghiệm không thể tự cấp quyền sản xuất thật hoặc kích hoạt thanh toán.
                  </span>
                </div>
                <div className="space-y-2 border-t border-[#E4E7EC] pt-3">
                  <p className="font-semibold text-[#101828]">Kết quả kiểm tra chống tính phí trùng (VinaOffice Starter):</p>
                  <p className="text-[#475467] font-mono text-[11px]">
                    duplicateDetected={String(dedupCheck.duplicateDetected)} · shouldBlockDoubleCharge={String(dedupCheck.shouldBlockDoubleCharge)} · reason={dedupCheck.reason}
                  </p>
                </div>
                <div className="space-y-2 border-t border-[#E4E7EC] pt-3">
                  <p className="font-semibold text-[#101828]">Quyết định cấp quyền (Fail-Closed):</p>
                  <p className="text-[#475467] font-mono text-[11px]">BIZBOX → {bizboxDecision.reasonCode}</p>
                  <p className="text-[#475467] font-mono text-[11px]">VinaOffice → {vinaOfficeDecision.reasonCode}</p>
                </div>
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => navigate('/gioi-thieu')}
                    className="h-9 px-4 bg-[#155EEF] text-white font-semibold rounded-md hover:bg-[#104BC4] cursor-pointer whitespace-nowrap"
                  >
                    Đăng ký quan tâm nâng cấp gói
                  </button>
                </div>
              </div>

              <div className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-2">
                <h3 className="text-sm font-bold text-[#101828]">Minh họa tách biệt dòng tiền (1 tỷ đồng GMV giả định)</h3>
                <p className="text-[#475467]">
                  Tiền không phải doanh thu: <strong className="font-mono tabular-nums">{bucketDemo.nonRevenuePassThroughVnd.toLocaleString('vi-VN')} đ</strong>
                </p>
                <p className="text-[#475467]">
                  Doanh thu thuần vận hành: <strong className="font-mono tabular-nums">{bucketDemo.operatingNetVnd.toLocaleString('vi-VN')} đ</strong>
                </p>
                <p className="text-[#475467]">
                  Quỹ hạn chế: <strong className="font-mono tabular-nums">{bucketDemo.restrictedTotalVnd.toLocaleString('vi-VN')} đ</strong>
                </p>
              </div>
            </div>
          </div>

          {/* TIM Ecosystem App Readiness Table */}
          <div className="bg-white border border-[#E4E7EC] rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-[#E4E7EC] flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-[#101828]">
                Trạng thái thực tế các ứng dụng hệ sinh thái TIM ({TIM_ECOSYSTEM_APPS.length})
              </h2>
              <span className="text-[11px] text-[#667085]">Không đánh dấu “Đã bao gồm” khi app chưa kết nối thật</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs min-w-[680px]">
                <thead className="bg-[#F5F7FA] text-[#475467] border-b border-[#E4E7EC]">
                  <tr>
                    <th className="py-2.5 px-4 font-semibold">Ứng dụng</th>
                    <th className="py-2.5 px-4 font-semibold">Nhóm</th>
                    <th className="py-2.5 px-4 font-semibold">Trạng thái sẵn sàng</th>
                    <th className="py-2.5 px-4 font-semibold">SSO / Billing thật</th>
                    <th className="py-2.5 px-4 font-semibold">Lưu ý</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E4E7EC]">
                  {TIM_ECOSYSTEM_APPS.map((app) => (
                    <tr key={app.appId}>
                      <td className="py-3 px-4 font-bold text-[#101828]">{app.name}</td>
                      <td className="py-3 px-4 text-[#475467]">{app.group === 'priority' ? 'Ưu tiên' : 'Mở rộng'}</td>
                      <td className="py-3 px-4 text-[#101828] font-medium">
                        {getEcosystemReadinessLabel(app.readinessStatus, locale)}
                      </td>
                      <td className="py-3 px-4 text-[#667085]">
                        {app.ssoVerified ? 'Đã xác minh' : 'Chưa'} / {app.billingSyncVerified ? 'Đã xác minh' : 'Chưa'}
                      </td>
                      <td className="py-3 px-4 text-[#475467]">{app.honestDisclosure[locale]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {tab === 'integrations' && (
        <div className="space-y-6">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
            {ECOSYSTEM_CONNECTORS.map((def) => {
              const adapter = createIntegrationAdapter(def);
              return (
                <div key={def.id} className="bg-white border border-[#E4E7EC] rounded-lg p-5 flex flex-col justify-between gap-3">
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <h2 className="text-sm font-bold text-[#101828]">{def.name}</h2>
                      <span className="text-[11px] font-medium text-[#475467]">{def.adapterMode}</span>
                    </div>
                    <p className="text-[11px] text-[#667085]">
                      Hướng đồng bộ: <strong>{def.syncDirection}</strong> · Kết nối thật: <strong>Chưa</strong>
                    </p>
                    <p className="text-[#475467]">{def.disclosure}</p>
                  </div>

                  <div className="flex gap-2 pt-2 border-t border-[#E4E7EC]">
                    <button
                      type="button"
                      onClick={() => {
                        const res = adapter.testConnection();
                        toast(res.message, res.ok ? 'info' : 'warning');
                      }}
                      className="flex-1 h-8 border border-[#D0D5DD] rounded font-medium hover:border-[#155EEF] cursor-pointer"
                    >
                      Kiểm tra bộ điều hợp
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const res = adapter.simulateSync(`idem-${def.id}-${Date.now().toString(36)}`);
                        setSyncHistory((prev) => [res, ...prev.slice(0, 7)]);
                        toast(res.message, res.ok ? 'success' : 'warning');
                      }}
                      className="flex-1 h-8 bg-[#101828] text-white rounded font-medium cursor-pointer"
                    >
                      Mô phỏng đồng bộ
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {syncHistory.length > 0 && (
            <div className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-2 text-xs">
              <h3 className="text-sm font-bold text-[#101828]">Lịch sử mô phỏng đồng bộ trong phiên</h3>
              {syncHistory.map((h) => (
                <div key={h.idempotencyKey} className="p-2.5 border border-[#E4E7EC] rounded flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5">
                    {h.ok ? <CheckCircle2 className="w-3.5 h-3.5 text-[#067647]" /> : <XCircle className="w-3.5 h-3.5 text-[#B42318]" />}
                    <strong>{h.connectorId}</strong>: {h.message}
                  </span>
                  <span className="font-mono text-[10px] text-[#667085]">{h.idempotencyKey}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
