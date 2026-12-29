import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Building2,
  Calculator,
  Coffee,
  Handshake,
  Layers,
  Network,
  Plus,
  ShieldCheck,
  ShoppingCart,
  Store,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { isDemoMode } from '../../lib/runtimeMode';
import { V24_I18N } from '../../lib/v24I18n';
import {
  calculateRfqLandedCost,
  computeGrowthCrmKpis,
  getAllV24CommercialFlags,
  resolveTimConnectRegistry,
  type GrowthCrmRecordLite,
  type RfqQuoteLineInput,
  type TimConnectServiceEntry,
} from '../../lib/v24EcosystemEngine';
import { ROAR_COFFEE_CUSTOMER_ZERO_STEPS } from '../../lib/v24OnboardingEngine';

type HubTab = 'buyer' | 'supplier' | 'org_admin' | 'rfq' | 'growth' | 'ecosystem' | 'roar';

export function BusinessCommandHubView() {
  const { locale, navigate } = useApp();
  const tx = V24_I18N[locale] ?? V24_I18N.vi;
  const demo = isDemoMode();
  const [tab, setTab] = useState<HubTab>('buyer');

  // RFQ Landed-Cost Calculator state
  const [lines, setLines] = useState<RfqQuoteLineInput[]>([
    { sku: 'DEMO-SKU-01', name: 'Hạt cà phê rang mộc (1kg)', quantity: 20, unitPrice: 280000 },
  ]);
  const [taxRate, setTaxRate] = useState(8);
  const [shipping, setShipping] = useState(180000);
  const [discount, setDiscount] = useState(200000);
  const [validUntil, setValidUntil] = useState(() => {
    const d = new Date(Date.now() + 7 * 86400 * 1000);
    return d.toISOString().slice(0, 10);
  });

  const quoteCalc = useMemo(
    () =>
      calculateRfqLandedCost({
        lines,
        taxRatePercent: taxRate,
        shippingAmount: shipping,
        discountAmount: discount,
        validUntilIso: `${validUntil}T23:59:59.000Z`,
      }),
    [lines, taxRate, shipping, discount, validUntil]
  );

  // Growth CRM state — strictly empty in Production unless real records load
  const [crmRecords, setCrmRecords] = useState<GrowthCrmRecordLite[]>(() =>
    demo
      ? [
          { id: 'crm-1', recordType: 'lead', stage: 'qualified', estimatedValueVnd: 15000000 },
          { id: 'crm-2', recordType: 'opportunity', stage: 'proposal', estimatedValueVnd: 45000000 },
        ]
      : []
  );
  const kpis = useMemo(() => computeGrowthCrmKpis(crmRecords), [crmRecords]);

  // TIM Ecosystem Connect live readiness
  const [services, setServices] = useState<TimConnectServiceEntry[]>(() => resolveTimConnectRegistry({}));
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const resp = await fetch('/api/v1/ecosystem/connect', { cache: 'no-store' });
        if (!resp.ok) return;
        const json = (await resp.json()) as { services?: TimConnectServiceEntry[] };
        if (!cancelled && Array.isArray(json.services)) {
          setServices(json.services);
        }
      } catch {
        // Keep honest not_configured fallback
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const allFlags = useMemo(() => getAllV24CommercialFlags(), []);
  const enabledFlagsCount = Object.values(allFlags).filter(Boolean).length;

  const formatVnd = (n: number) => `${Math.round(n).toLocaleString('vi-VN')} đ`;

  const workspaceCards = {
    buyer: [
      { title: 'Tìm & lọc nhà cung cấp', route: '/directory', desc: 'Danh bạ, bản đồ OpenStreetMap và lọc trạng thái xác minh.' },
      { title: 'Sàn giao thương B2B', route: '/shopping', desc: 'Sản phẩm, combo văn phòng, bảng giá theo số lượng.' },
      { title: 'Trung tâm RFQ & Báo giá', route: '/rfq', desc: 'Tạo yêu cầu mua hàng, mời báo giá và so sánh.' },
      { title: 'Yêu cầu thông minh', route: '/one-request', desc: 'Chuyển mô tả nhu cầu thành yêu cầu báo giá có cấu trúc.' },
      { title: 'Không gian người mua', route: '/buyer', desc: 'Đơn hàng, phê duyệt nội bộ và mua hàng định kỳ.' },
      { title: 'Thuê văn phòng & thiết bị', route: '/office-space', desc: 'Đặt mặt bằng, phòng họp và thiết bị làm việc.' },
    ],
    supplier: [
      { title: 'Không gian nhà cung cấp', route: '/seller', desc: 'Quản lý gian hàng, sản phẩm, bảng giá B2B và MOQ.' },
      { title: 'Quản lý Showroom', route: '/company-studio', desc: 'Cập nhật hồ sơ thương hiệu, năng lực và liên hệ.' },
      { title: 'Đăng ký 20 vai trò', route: '/onboarding', desc: 'Hoàn thiện hồ sơ ngành nghề, MST và tài liệu xác minh.' },
      { title: 'Giao thương & RFQ', route: '/commerce', desc: 'Tiếp nhận RFQ, tạo báo giá nhiều vòng.' },
      { title: 'Kết nối nhà máy', route: '/factory', desc: 'Năng lực sản xuất OEM/ODM và chứng nhận.' },
      { title: 'Kênh phân phối', route: '/distribution', desc: 'Mạng lưới đại lý và khu vực giao hàng.' },
    ],
    org_admin: [
      { title: 'Trung tâm tài khoản & Tổ chức', route: '/account', desc: 'Quản lý hồ sơ, chi nhánh, nhân sự và vai trò.' },
      { title: 'Định danh hợp nhất', route: '/super-id', desc: 'Quản lý lời mời, đồng thuận và xuất dữ liệu.' },
      { title: 'Kiểm tra sẵn sàng hệ thống', route: '/readiness', desc: 'Kết nối PostgreSQL thật, phiên bản và cờ tính năng.' },
      { title: 'Quản trị & Bảo mật', route: '/governance', desc: 'Kiểm soát dữ liệu chủ và chống trùng.' },
      { title: 'Trung tâm Quản trị Nền tảng', route: '/admin-center', desc: 'Phê duyệt hồ sơ, phân quyền, MFA và nhật ký.' },
      { title: 'Kiểm soát tích hợp', route: '/integration-control', desc: 'Cấu hình kết nối hệ sinh thái TIM.' },
    ],
  };

  const tabs: Array<{ id: HubTab; label: string; icon: typeof ShoppingCart }> = [
    { id: 'buyer', label: tx.tabBuyer, icon: ShoppingCart },
    { id: 'supplier', label: tx.tabSupplier, icon: Store },
    { id: 'org_admin', label: tx.tabOrgAdmin, icon: Building2 },
    { id: 'rfq', label: tx.tabRfqCalc, icon: Calculator },
    { id: 'growth', label: tx.tabGrowthCrm, icon: TrendingUp },
    { id: 'ecosystem', label: tx.tabEcoConnect, icon: Network },
    { id: 'roar', label: tx.tabCustomerZero, icon: Coffee },
  ];

  return (
    <div className="max-w-[1360px] mx-auto px-4 lg:px-6 py-7 space-y-6 pb-20">
      <header className="bg-white border border-[#E4E7EC] rounded-xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5 max-w-3xl">
          <p className="text-xs font-semibold text-[#155EEF]">{tx.hubEyebrow}</p>
          <h1 className="text-2xl lg:text-3xl font-bold text-[#101828]">{tx.hubTitle}</h1>
          <p className="text-sm text-[#475467]">{tx.hubSubtitle}</p>
        </div>
        <div className="flex flex-wrap gap-2 shrink-0">
          <button
            type="button"
            onClick={() => navigate('/onboarding')}
            className="h-9 px-3.5 bg-[#155EEF] text-white rounded-md text-xs font-semibold hover:bg-[#104BC4] cursor-pointer"
          >
            20 biểu mẫu đăng ký
          </button>
          <button
            type="button"
            onClick={() => navigate('/contact-spheres')}
            className="h-9 px-3.5 border border-[#D0D5DD] rounded-md text-xs font-semibold text-[#101828] hover:border-[#155EEF] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Handshake className="w-3.5 h-3.5" /> Contact Sphere
          </button>
        </div>
      </header>

      <div className="bg-[#F9FAFB] border border-[#E4E7EC] rounded-lg px-4 py-2.5 text-xs text-[#475467] flex flex-wrap items-center justify-between gap-2">
        <span>{tx.noPaidFlagNotice}</span>
        <span className="font-mono font-semibold text-[#067647]">
          {enabledFlagsCount} / {Object.keys(allFlags).length} active
        </span>
      </div>

      <nav className="flex flex-wrap gap-1.5 bg-white border border-[#E4E7EC] rounded-lg p-1.5" aria-label="Business Hub tabs">
        {tabs.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`h-9 px-3 rounded-md text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                tab === item.id ? 'bg-[#101828] text-white' : 'text-[#475467] hover:bg-[#F5F7FA]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {item.label}
            </button>
          );
        })}
      </nav>

      {(tab === 'buyer' || tab === 'supplier' || tab === 'org_admin') && (
        <section className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {workspaceCards[tab].map((card) => (
            <article key={card.route + card.title} className="bg-white border border-[#E4E7EC] rounded-lg p-5 flex flex-col justify-between gap-4 hover:border-[#155EEF]">
              <div className="space-y-1.5">
                <h2 className="text-sm font-bold text-[#101828]">{card.title}</h2>
                <p className="text-xs text-[#475467] leading-relaxed">{card.desc}</p>
              </div>
              <button
                type="button"
                onClick={() => navigate(card.route)}
                className="h-9 px-3 bg-[#F5F7FA] hover:bg-[#155EEF] hover:text-white text-[#101828] border border-[#E4E7EC] rounded-md text-xs font-semibold inline-flex items-center justify-between cursor-pointer"
              >
                <span>{tx.openWorkspace}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </article>
          ))}
        </section>
      )}

      {tab === 'rfq' && (
        <section className="bg-white border border-[#E4E7EC] rounded-xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-bold text-[#101828] flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#155EEF]" /> Công cụ tính tổng chi phí báo giá (RFQ Landed Cost)
            </h2>
            <span className="text-[11px] font-medium text-[#B54708]">
              {demo ? 'Chế độ mô phỏng — không tạo giao dịch thật' : 'Chỉ tính toán tham khảo — chưa bật thanh toán thật'}
            </span>
          </div>

          <div className="space-y-2">
            {lines.map((line, idx) => (
              <div key={idx} className="grid sm:grid-cols-12 gap-2 items-center text-xs">
                <input
                  type="text"
                  value={line.sku}
                  onChange={(e) => setLines((prev) => prev.map((r, i) => (i === idx ? { ...r, sku: e.target.value } : r)))}
                  placeholder="SKU"
                  className="sm:col-span-2 h-9 px-2.5 border border-[#D0D5DD] rounded font-mono"
                />
                <input
                  type="text"
                  value={line.name}
                  onChange={(e) => setLines((prev) => prev.map((r, i) => (i === idx ? { ...r, name: e.target.value } : r)))}
                  placeholder="Tên sản phẩm / dịch vụ"
                  className="sm:col-span-4 h-9 px-2.5 border border-[#D0D5DD] rounded"
                />
                <input
                  type="number"
                  min={1}
                  value={line.quantity}
                  onChange={(e) => setLines((prev) => prev.map((r, i) => (i === idx ? { ...r, quantity: Number(e.target.value) } : r)))}
                  className="sm:col-span-2 h-9 px-2.5 border border-[#D0D5DD] rounded font-mono"
                />
                <input
                  type="number"
                  min={0}
                  value={line.unitPrice}
                  onChange={(e) => setLines((prev) => prev.map((r, i) => (i === idx ? { ...r, unitPrice: Number(e.target.value) } : r)))}
                  className="sm:col-span-3 h-9 px-2.5 border border-[#D0D5DD] rounded font-mono"
                />
                <button
                  type="button"
                  onClick={() => setLines((prev) => prev.filter((_, i) => i !== idx))}
                  aria-label="Xóa dòng"
                  className="sm:col-span-1 h-9 flex items-center justify-center border border-[#E4E7EC] rounded text-[#B42318] hover:bg-[#FEF3F2] cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={() => setLines((prev) => [...prev, { sku: `SKU-${prev.length + 1}`, name: '', quantity: 1, unitPrice: 0 }])}
              className="h-8 px-3 border border-[#D0D5DD] rounded text-xs font-medium text-[#155EEF] inline-flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Thêm dòng báo giá
            </button>
          </div>

          <div className="grid sm:grid-cols-4 gap-3 text-xs pt-2 border-t border-[#E4E7EC]">
            <label className="space-y-1">
              <span className="text-[#475467]">Thuế VAT (%)</span>
              <input type="number" min={0} max={100} value={taxRate} onChange={(e) => setTaxRate(Number(e.target.value))} className="w-full h-9 px-2.5 border border-[#D0D5DD] rounded font-mono" />
            </label>
            <label className="space-y-1">
              <span className="text-[#475467]">Vận chuyển (VND)</span>
              <input type="number" min={0} value={shipping} onChange={(e) => setShipping(Number(e.target.value))} className="w-full h-9 px-2.5 border border-[#D0D5DD] rounded font-mono" />
            </label>
            <label className="space-y-1">
              <span className="text-[#475467]">Chiết khấu (VND)</span>
              <input type="number" min={0} value={discount} onChange={(e) => setDiscount(Number(e.target.value))} className="w-full h-9 px-2.5 border border-[#D0D5DD] rounded font-mono" />
            </label>
            <label className="space-y-1">
              <span className="text-[#475467]">Hiệu lực đến</span>
              <input type="date" value={validUntil} onChange={(e) => setValidUntil(e.target.value)} className="w-full h-9 px-2.5 border border-[#D0D5DD] rounded font-mono" />
            </label>
          </div>

          <div className="grid sm:grid-cols-4 gap-3 bg-[#F9FAFB] border border-[#E4E7EC] rounded-lg p-4 text-xs">
            <div><p className="text-[#667085]">Tạm tính</p><p className="text-sm font-bold font-mono">{formatVnd(quoteCalc.subtotal)}</p></div>
            <div><p className="text-[#667085]">Thuế VAT</p><p className="text-sm font-bold font-mono">{formatVnd(quoteCalc.taxAmount)}</p></div>
            <div><p className="text-[#667085]">Vận chuyển / Giảm</p><p className="text-sm font-bold font-mono">+{formatVnd(quoteCalc.shippingAmount)} / -{formatVnd(quoteCalc.discountAmount)}</p></div>
            <div><p className="text-[#667085]">Tổng chi phí cuối</p><p className="text-base font-bold font-mono text-[#155EEF]">{formatVnd(quoteCalc.totalLandedCost)}</p></div>
          </div>
        </section>
      )}

      {tab === 'growth' && (
        <section className="bg-white border border-[#E4E7EC] rounded-xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-[#101828]">Trung tâm tăng trưởng & CRM cơ bản</h2>
              <p className="text-xs text-[#667085]">{tx.realDataOnlyNotice}</p>
            </div>
            {demo && (
              <button
                type="button"
                onClick={() =>
                  setCrmRecords((prev) => [
                    ...prev,
                    { id: `crm-${Date.now()}`, recordType: 'opportunity', stage: 'won', estimatedValueVnd: 25000000 },
                  ])
                }
                className="h-8 px-3 border border-[#155EEF] text-[#155EEF] rounded text-xs font-semibold cursor-pointer"
              >
                + Thêm bản ghi DEMO
              </button>
            )}
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
            {[
              { label: 'Tổng bản ghi', value: String(kpis.totalRecords) },
              { label: 'Khách hàng tiềm năng mở', value: String(kpis.openLeads) },
              { label: 'Cơ hội đang theo dõi', value: String(kpis.activeOpportunities) },
              { label: 'Giá trị cơ hội (VND)', value: formatVnd(kpis.pipelineValueVnd) },
              { label: 'Tỷ lệ chốt', value: kpis.conversionRatePercent === null ? '—' : `${kpis.conversionRatePercent}%` },
            ].map((m) => (
              <div key={m.label} className="border border-[#E4E7EC] rounded-lg p-4 bg-[#F9FAFB]">
                <p className="text-[#667085]">{m.label}</p>
                <p className="text-lg font-bold font-mono text-[#101828] mt-1">{m.value}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {tab === 'ecosystem' && (
        <section className="bg-white border border-[#E4E7EC] rounded-xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-bold text-[#101828] flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#155EEF]" /> Trạng thái kết nối hệ sinh thái TIM (Chuẩn hóa v1)
            </h2>
            <button
              type="button"
              onClick={() => navigate('/integration-control')}
              className="h-8 px-3 border border-[#D0D5DD] rounded text-xs font-semibold text-[#155EEF] cursor-pointer"
            >
              Mở Integration Control
            </button>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
            {services.map((svc) => (
              <div key={svc.appId} className="border border-[#E4E7EC] rounded-lg p-4 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#101828]">{svc.name}</span>
                  <span className={`font-mono text-[11px] font-semibold ${svc.connectionState === 'connected' ? 'text-[#067647]' : 'text-[#B54708]'}`}>
                    {svc.connectionState === 'connected' ? 'Connected' : 'Not Configured'}
                  </span>
                </div>
                <p className="text-[11px] font-mono text-[#667085]">API {svc.apiVersion} · {svc.requiredEnvKey}</p>
                <p className="text-[11px] text-[#475467]">Scopes: {svc.consentScopes.join(', ')}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {tab === 'roar' && (
        <section className="bg-white border border-[#E4E7EC] rounded-xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-[#101828]">Kịch bản nghiệm thu ROAR Coffee (Customer Zero — Cô lập)</h2>
              <p className="text-xs text-[#667085]">Sử dụng dữ liệu test cô lập. Không ghi đè hồ sơ ROAR Coffee thật trong Production.</p>
            </div>
          </div>
          <div className="divide-y divide-[#E4E7EC]">
            {ROAR_COFFEE_CUSTOMER_ZERO_STEPS.map((st) => (
              <div key={st.stepId} className="py-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="space-y-0.5 max-w-2xl">
                  <p className="font-bold text-[#101828]">
                    <span className="font-mono text-[#155EEF] mr-1.5">{st.stepId}</span>
                    {st.title[locale]}
                  </p>
                  <p className="text-[#475467]">{st.verificationCriteria}</p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate(st.route)}
                  className="h-8 px-3 border border-[#D0D5DD] rounded text-xs font-semibold text-[#155EEF] hover:border-[#155EEF] cursor-pointer"
                >
                  {st.route} →
                </button>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
