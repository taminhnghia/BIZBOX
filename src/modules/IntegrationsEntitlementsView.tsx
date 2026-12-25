import { useMemo, useState } from 'react';
import { CheckCircle2, Layers, Plug, ShieldAlert, XCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  ECOSYSTEM_CONNECTORS,
  createIntegrationAdapter,
  type IntegrationSyncResult,
} from '../lib/integrationGateway';
import {
  COMMERCIAL_PLANS_V10,
  resolveEffectiveEntitlements,
  separateFinancialBuckets,
} from '../lib/revenueEntitlements';

export function IntegrationsEntitlementsView({ initialTab = 'integrations' }: { initialTab?: 'integrations' | 'entitlements' }) {
  const { toast, navigate } = useApp();
  const [tab, setTab] = useState<'integrations' | 'entitlements'>(initialTab);
  const [syncHistory, setSyncHistory] = useState<IntegrationSyncResult[]>([]);
  const [selectedPlanIds, setSelectedPlanIds] = useState<string[]>(['plan-dir-pro', 'plan-seller-pro']);

  const togglePlan = (id: string) => {
    setSelectedPlanIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const entitlementResult = useMemo(() => resolveEffectiveEntitlements(selectedPlanIds), [selectedPlanIds]);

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
      <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#155EEF] uppercase tracking-wide">BIZBOX 360 V14.0 · Cổng kết nối và quyền lợi gói</p>
          <h1 className="text-2xl font-bold text-[#101828] mt-1">Cổng tích hợp hệ sinh thái và quyền lợi doanh thu</h1>
          <p className="text-sm text-[#475467] mt-1">
            Toàn bộ kết nối đối tác hiện đang ở trạng thái <strong>bộ điều hợp mô phỏng</strong> hoặc <strong>đã tạm tắt</strong> — chưa kích hoạt đồng bộ thật hay thanh toán thương mại.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => navigate('/integration-control')}
            className="h-9 px-3.5 text-xs font-semibold border border-[#155EEF] text-[#155EEF] rounded-md hover:bg-[#EFF8FF] cursor-pointer"
          >
            Trung tâm kiểm soát tích hợp
          </button>
          <div className="flex gap-1 p-1 bg-[#F5F7FA] border border-[#E4E7EC] rounded-md">
            <button
              type="button"
              onClick={() => setTab('integrations')}
              className={`px-3.5 py-2 text-xs font-semibold rounded cursor-pointer inline-flex items-center gap-1.5 ${
                tab === 'integrations' ? 'bg-white text-[#101828]' : 'text-[#667085]'
              }`}
            >
              <Plug className="w-3.5 h-3.5" /> Kết nối hệ sinh thái (9)
            </button>
            <button
              type="button"
              onClick={() => setTab('entitlements')}
              className={`px-3.5 py-2 text-xs font-semibold rounded cursor-pointer inline-flex items-center gap-1.5 ${
                tab === 'entitlements' ? 'bg-white text-[#101828]' : 'text-[#667085]'
              }`}
            >
              <Layers className="w-3.5 h-3.5" /> Gói và quyền lợi
            </button>
          </div>
        </div>
      </div>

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
                      <span
                        className={`px-2 py-0.5 rounded font-mono text-[10px] font-semibold ${
                          def.adapterMode === 'disabled' ? 'bg-[#FEF3F2] text-[#B42318]' : 'bg-[#EFF8FF] text-[#155EEF]'
                        }`}
                      >
                        {def.adapterMode}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#667085]">
                      Hướng đồng bộ: <strong>{def.syncDirection}</strong> · Kết nối thật: <strong>Chưa</strong>
                    </p>
                    <p className="text-[#475467]">{def.disclosure}</p>
                    <div className="flex flex-wrap gap-1 pt-1">
                      {def.domains.slice(0, 5).map((d) => (
                        <span key={d} className="px-2 py-0.5 bg-[#F5F7FA] border border-[#E4E7EC] rounded text-[10px] text-[#344054]">
                          {d}
                        </span>
                      ))}
                      {def.domains.length > 5 && (
                        <span className="text-[10px] text-[#667085] self-center">+{def.domains.length - 5}</span>
                      )}
                    </div>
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

      {tab === 'entitlements' && (
        <div className="grid lg:grid-cols-12 gap-6 text-xs">
          <div className="lg:col-span-6 space-y-3">
            <h2 className="text-sm font-bold text-[#101828]">Chọn nhiều gói để kiểm thử chống tính phí trùng</h2>
            {COMMERCIAL_PLANS_V10.map((plan) => {
              const checked = selectedPlanIds.includes(plan.id);
              return (
                <label
                  key={plan.id}
                  className={`flex items-start justify-between gap-3 p-4 rounded-lg border cursor-pointer ${
                    checked ? 'bg-[#EFF8FF] border-[#155EEF]' : 'bg-white border-[#E4E7EC]'
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    <input type="checkbox" checked={checked} onChange={() => togglePlan(plan.id)} className="mt-0.5 accent-[#155EEF]" />
                    <div>
                      <p className="font-bold text-[#101828] text-sm">{plan.name}</p>
                      <p className="text-[11px] text-[#475467] mt-0.5">Quyền lợi: {plan.features.join(', ')}</p>
                    </div>
                  </div>
                  <span className="font-mono font-bold text-[#101828] whitespace-nowrap">
                    {plan.monthlyPriceVnd.toLocaleString('vi-VN')} đ
                  </span>
                </label>
              );
            })}
          </div>

          <div className="lg:col-span-6 space-y-4">
            <div className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-3">
              <div className="flex items-center gap-2 text-[#7A2E0E] bg-[#FFF4E5] border border-[#FDB022] rounded p-3">
                <ShieldAlert className="w-4 h-4 shrink-0" />
                <span>Tính toán mô phỏng chế độ trải nghiệm (không thu phí thực tế — đăng ký gói thật đang tắt).</span>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div className="p-3 bg-[#F5F7FA] rounded">
                  <p className="text-[#667085]">Tổng gộp</p>
                  <p className="font-bold font-mono text-sm text-[#101828]">{entitlementResult.grossMonthlyVnd.toLocaleString('vi-VN')} đ</p>
                </div>
                <div className="p-3 bg-[#F5F7FA] rounded">
                  <p className="text-[#667085]">Khấu trừ trùng</p>
                  <p className="font-bold font-mono text-sm text-[#067647]">-{entitlementResult.overlapCreditVnd.toLocaleString('vi-VN')} đ</p>
                </div>
                <div className="p-3 bg-[#101828] text-white rounded">
                  <p className="text-white/70">Ròng mô phỏng</p>
                  <p className="font-bold font-mono text-sm">{entitlementResult.netMonthlyVnd.toLocaleString('vi-VN')} đ</p>
                </div>
              </div>
              <div>
                <p className="font-semibold text-[#101828] mb-1">Tính năng trùng đã chặn tính phí 2 lần:</p>
                <p className="font-mono text-[#155EEF]">
                  {entitlementResult.overlappingFeaturesPrevented.length > 0
                    ? entitlementResult.overlappingFeaturesPrevented.join(', ')
                    : 'Không có tính năng trùng lặp'}
                </p>
              </div>
              <div>
                <p className="font-semibold text-[#101828] mb-1">Quyền lợi hiệu lực ({entitlementResult.uniqueFeatures.length}):</p>
                <div className="flex flex-wrap gap-1.5">
                  {entitlementResult.uniqueFeatures.map((f) => (
                    <span key={f} className="px-2 py-0.5 bg-[#F5F7FA] border border-[#E4E7EC] rounded font-mono text-[10px]">
                      {f}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-2">
              <h3 className="text-sm font-bold text-[#101828]">Minh họa tách biệt dòng tiền (1 tỷ đồng doanh số mô phỏng)</h3>
              <p className="text-[#475467]">
                Tiền không phải doanh thu (tiền hàng người bán và thuế): <strong className="font-mono">{bucketDemo.nonRevenuePassThroughVnd.toLocaleString('vi-VN')} đ</strong>
              </p>
              <p className="text-[#475467]">
                Doanh thu thuần vận hành sau hoàn tiền và trích quỹ: <strong className="font-mono">{bucketDemo.operatingNetVnd.toLocaleString('vi-VN')} đ</strong>
              </p>
              <p className="text-[#475467]">
                Quỹ hạn chế (đóng góp mục đích riêng và trích nội bộ): <strong className="font-mono">{bucketDemo.restrictedTotalVnd.toLocaleString('vi-VN')} đ</strong>
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
