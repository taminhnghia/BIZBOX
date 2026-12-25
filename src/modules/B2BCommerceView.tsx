import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  CheckCircle2,
  FileText,
  Scale,
  ShoppingBag,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatVND } from '../lib/tokens';
import { parseOneRequestText } from '../lib/oneRequestParser';
import { runExplainableMatching } from '../lib/matchingEngine';
import {
  B2B_STAGE_LABELS,
  B2B_WORKFLOW_STAGES,
  buildInitialDemoCommerceState,
  compareQuotationsByLandedCost,
  listRfqsForOrg,
  submitQuotationVersion,
  SUPPLIER_CLASSIFICATION_LABELS,
  SUPPLIER_CLASSIFICATIONS,
  transitionB2BStage,
  type B2BWorkflowStage,
  type CommerceActivityLog,
  type CommerceDispute,
  type CommerceQuotation,
  type CommerceRfq,
  type PricingTierChannel,
  type SupplierClassification,
} from '../lib/b2bCommerceEngine';

type CommerceWorkspaceTab =
  | 'buyer'
  | 'supplier'
  | 'one_request'
  | 'compare'
  | 'disputes';

export function B2BCommerceView() {
  const { locale, activeOrg, navigate, toast } = useApp();

  const initial = useMemo(() => buildInitialDemoCommerceState(activeOrg.id), [activeOrg.id]);
  const [rfqs, setRfqs] = useState<CommerceRfq[]>(initial.rfqs);
  const [quotations, setQuotations] = useState<CommerceQuotation[]>(initial.quotations);
  const [disputes, setDisputes] = useState<CommerceDispute[]>(initial.disputes);
  const [activities, setActivities] = useState<CommerceActivityLog[]>(initial.activities);

  const [tab, setTab] = useState<CommerceWorkspaceTab>('buyer');
  const [selectedRfqId, setSelectedRfqId] = useState<string>(initial.rfqs[0]?.id ?? '');
  const [actorId, setActorId] = useState<string>('usr-demo-buyer');

  // Create RFQ form
  const [newTitle, setNewTitle] = useState('');
  const [newQty, setNewQty] = useState(10);
  const [newBudget, setNewBudget] = useState(25_000_000);
  const [newVisibility, setNewVisibility] = useState<'public' | 'private'>('public');
  const [newRecurring, setNewRecurring] = useState(false);
  const [newSample, setNewSample] = useState(false);
  const [newProvince, setNewProvince] = useState('TP. Hồ Chí Minh');

  // Supplier Quotation form
  const [qSupplierName, setQSupplierName] = useState('Nhà cung cấp mẫu (DEMO)');
  const [qSupplierClass, setQSupplierClass] = useState<SupplierClassification>('original_manufacturer');
  const [qChannel, setQChannel] = useState<PricingTierChannel>('manufacturer');
  const [qUnitPrice, setQUnitPrice] = useState(4_200_000);
  const [qMoq, setQMoq] = useState(5);
  const [qDelivery, setQDelivery] = useState(450_000);
  const [qLeadDays, setQLeadDays] = useState(7);

  // One Request
  const [oneReqInput, setOneReqInput] = useState(
    'Cần mua 15 ghế công thái học và 10 bàn nâng hạ giao tại TP. Hồ Chí Minh'
  );
  const [oneReqSubmitted, setOneReqSubmitted] = useState(false);

  // Dispute form
  const [disputeType, setDisputeType] = useState<'return' | 'complaint' | 'dispute'>('complaint');
  const [disputeReason, setDisputeReason] = useState('');

  const buyerRfqs = useMemo(() => listRfqsForOrg(rfqs, activeOrg.id, 'buyer'), [rfqs, activeOrg.id]);
  const supplierRfqs = useMemo(() => listRfqsForOrg(rfqs, activeOrg.id, 'supplier'), [rfqs, activeOrg.id]);

  const activeRfq = useMemo(
    () => rfqs.find((r) => r.id === selectedRfqId) ?? rfqs[0],
    [rfqs, selectedRfqId]
  );

  const rfqQuotes = useMemo(
    () => (activeRfq ? quotations.filter((q) => q.rfqId === activeRfq.id) : []),
    [quotations, activeRfq]
  );

  const comparison = useMemo(() => compareQuotationsByLandedCost(rfqQuotes), [rfqQuotes]);

  const oneReqParsed = useMemo(() => parseOneRequestText(oneReqInput), [oneReqInput]);
  const oneReqMatches = useMemo(
    () => runExplainableMatching({ query: oneReqInput, limit: 8 }),
    [oneReqInput]
  );

  const appendActivity = (rfqId: string, stage: B2BWorkflowStage, message: string, actorSide: CommerceActivityLog['actorSide']) => {
    setActivities((prev) => [
      {
        id: `ACT-${Date.now()}`,
        orgId: activeOrg.id,
        rfqId,
        actorId,
        actorSide,
        stage,
        message,
        createdAt: new Date().toISOString(),
      },
      ...prev,
    ]);
  };

  const handleCreateRfq = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) {
      toast('Vui lòng nhập tiêu đề nhu cầu mua sắm.', 'warning');
      return;
    }
    const created: CommerceRfq = {
      id: `RFQ-${Date.now()}`,
      orgId: activeOrg.id,
      title: newTitle.trim(),
      visibility: newVisibility,
      category: 'Office Furniture',
      quantity: Math.max(1, newQty),
      unit: 'Bộ',
      targetBudgetVnd: Math.max(1, newBudget),
      deliveryProvince: newProvince,
      deadline: '2027-02-15',
      stage: 'rfq',
      invitedSupplierIds: [],
      requestedSample: newSample,
      isRecurring: newRecurring,
      recurringCycle: newRecurring ? 'monthly' : undefined,
      createdBy: actorId,
      approvalThresholdVnd: 30_000_000,
      isDemo: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setRfqs((prev) => [created, ...prev]);
    setSelectedRfqId(created.id);
    setNewTitle('');
    appendActivity(created.id, 'rfq', `Tạo RFQ ${newVisibility === 'private' ? 'kín' : 'công khai'} (DEMO).`, 'buyer');
    toast(`Đã tạo RFQ ${created.id} (chế độ DEMO cục bộ).`, 'success');
  };

  const handleAdvanceStage = (rfq: CommerceRfq, to: B2BWorkflowStage) => {
    const bestCost = comparison[0]?.totalLandedCostVnd;
    const res = transitionB2BStage({
      rfq,
      to,
      actorId,
      totalValueVnd: bestCost ?? rfq.targetBudgetVnd,
      evidenceRef: to === 'settlement' ? 'BB-NT-DEMO-01' : undefined,
    });
    if (!res.ok || !res.rfq) {
      toast(res.error || 'Không thể chuyển bước.', 'warning');
      return;
    }
    setRfqs((prev) => prev.map((r) => (r.id === rfq.id ? res.rfq! : r)));
    appendActivity(
      rfq.id,
      to,
      `Chuyển trạng thái sang "${B2B_STAGE_LABELS[to][locale]}" bởi ${actorId}.`,
      to === 'purchase_order' ? 'approver' : 'buyer'
    );
    toast(`Đã chuyển ${rfq.id} sang bước ${B2B_STAGE_LABELS[to][locale]}.`, 'success');
  };

  const handleSubmitQuote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeRfq) return;
    const { updatedList, created } = submitQuotationVersion(quotations, {
      rfqId: activeRfq.id,
      orgId: activeRfq.orgId,
      supplierId: `sup-${qSupplierClass}`,
      supplierName: qSupplierName.trim() || 'Nhà cung cấp DEMO',
      supplierClass: qSupplierClass,
      pricingChannel: qChannel,
      unitPriceVnd: Math.max(1, qUnitPrice),
      moq: Math.max(1, qMoq),
      quantity: activeRfq.quantity,
      deliveryFeeVnd: Math.max(0, qDelivery),
      vatRatePct: 8,
      discountPct: qChannel === 'manufacturer' ? 5 : 2,
      leadTimeDays: Math.max(1, qLeadDays),
      warrantyMonths: 24,
      sampleAvailable: true,
      sampleFeeVnd: qUnitPrice,
      notes: 'Báo giá thử nghiệm trong chế độ trải nghiệm (không phải cam kết thương mại).',
      isDemo: true,
    });
    setQuotations(updatedList);
    appendActivity(
      activeRfq.id,
      'quotation',
      `Nộp báo giá v${created.version} (${SUPPLIER_CLASSIFICATION_LABELS[qSupplierClass][locale]}).`,
      'supplier'
    );
    toast(`Đã lưu báo giá phiên bản v${created.version}.`, 'success');
    setTab('compare');
  };

  const handleOpenDispute = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeRfq || !disputeReason.trim()) {
      toast('Vui lòng nhập nội dung phản ánh / khiếu nại.', 'warning');
      return;
    }
    const item: CommerceDispute = {
      id: `DSP-${Date.now()}`,
      rfqId: activeRfq.id,
      orgId: activeOrg.id,
      type: disputeType,
      reason: disputeReason.trim(),
      status: 'open',
      openedBy: actorId,
      createdAt: new Date().toISOString(),
    };
    setDisputes((prev) => [item, ...prev]);
    setDisputeReason('');
    appendActivity(activeRfq.id, activeRfq.stage, `Mở hồ sơ ${disputeType}: ${item.reason}`, 'buyer');
    toast('Đã ghi nhận yêu cầu xử lý sau giao hàng (DEMO).', 'success');
  };

  const nextPossibleStage = (stage: B2BWorkflowStage): B2BWorkflowStage | null => {
    const idx = B2B_WORKFLOW_STAGES.indexOf(stage);
    return idx >= 0 && idx < B2B_WORKFLOW_STAGES.length - 1 ? B2B_WORKFLOW_STAGES[idx + 1] : null;
  };

  return (
    <div className="max-w-[1360px] mx-auto px-4 lg:px-6 py-8 space-y-6 pb-20">
      <header className="bg-white border border-[#E4E7EC] rounded-lg p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5 max-w-3xl">
          <p className="text-xs font-semibold text-[#155EEF]">
            BIZBOX 360 V13.1 · Hệ thống giao thương doanh nghiệp hợp nhất
          </p>
          <h1 className="text-2xl lg:text-3xl font-bold text-[#101828]">
            Quy trình mua bán doanh nghiệp khép kín 12 bước (chế độ trải nghiệm)
          </h1>
          <p className="text-sm text-[#475467]">
            Lưu trữ mô phỏng theo tổ chức (<span className="font-mono">{activeOrg.id}</span>). Không phát sinh thanh toán thật, hóa đơn thật hoặc giao dịch thương mại thực tế.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <label className="text-xs flex items-center gap-2 bg-[#F5F7FA] border border-[#E4E7EC] rounded-md px-2.5 h-9">
            <span className="text-[#667085]">Người thao tác:</span>
            <select
              value={actorId}
              onChange={(e) => setActorId(e.target.value)}
              className="bg-transparent text-xs font-semibold text-[#101828] focus:outline-none"
            >
              <option value="usr-demo-buyer">Buyer (Người tạo)</option>
              <option value="usr-demo-approver">Approver (Duyệt độc lập)</option>
            </select>
          </label>
          <button
            type="button"
            onClick={() => navigate('/matching')}
            className="h-9 px-3.5 border border-[#D0D5DD] rounded-md text-xs font-semibold text-[#101828] hover:border-[#155EEF] cursor-pointer"
          >
            Matching Hub
          </button>
        </div>
      </header>

      {/* 12-stage workflow progress indicator */}
      {activeRfq && (
        <section className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs">
              <span className="font-mono font-semibold text-[#155EEF]">{activeRfq.id}</span>
              <span className="mx-2 text-[#D0D5DD]">|</span>
              <span className="font-bold text-[#101828]">{activeRfq.title}</span>
            </div>
            {nextPossibleStage(activeRfq.stage) && (
              <button
                type="button"
                onClick={() => handleAdvanceStage(activeRfq, nextPossibleStage(activeRfq.stage)!)}
                className="h-8 px-3 bg-[#101828] text-white text-xs font-semibold rounded hover:bg-[#1D2939] inline-flex items-center gap-1 cursor-pointer"
              >
                Chuyển bước: {B2B_STAGE_LABELS[nextPossibleStage(activeRfq.stage)!][locale]}
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          <div className="grid grid-cols-3 sm:grid-cols-6 lg:grid-cols-12 gap-1.5">
            {B2B_WORKFLOW_STAGES.map((st, idx) => {
              const curIdx = B2B_WORKFLOW_STAGES.indexOf(activeRfq.stage);
              const done = idx < curIdx;
              const current = idx === curIdx;
              return (
                <div
                  key={st}
                  className={`px-2 py-2 rounded border text-center text-[10px] font-medium ${
                    current
                      ? 'bg-[#155EEF] border-[#155EEF] text-white font-semibold'
                      : done
                      ? 'bg-[#ECFDF3] border-[#ABEFC6] text-[#067647]'
                      : 'bg-[#F5F7FA] border-[#E4E7EC] text-[#667085]'
                  }`}
                >
                  <div className="font-mono">{idx + 1}</div>
                  <div className="truncate">{B2B_STAGE_LABELS[st][locale]}</div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Workspace Tabs */}
      <div className="flex flex-wrap gap-1.5 p-1 bg-white border border-[#E4E7EC] rounded-lg">
        {[
          { id: 'buyer' as CommerceWorkspaceTab, label: 'Không gian thu mua', icon: ShoppingBag },
          { id: 'supplier' as CommerceWorkspaceTab, label: 'Không gian nhà cung cấp', icon: Building2 },
          { id: 'one_request' as CommerceWorkspaceTab, label: 'Ghép nối một yêu cầu', icon: Sparkles },
          { id: 'compare' as CommerceWorkspaceTab, label: 'So sánh tổng chi phí về tay', icon: Scale },
          { id: 'disputes' as CommerceWorkspaceTab, label: 'Hợp đồng, đổi trả & nhật ký', icon: FileText },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`h-10 px-4 rounded-md text-xs font-semibold inline-flex items-center gap-2 cursor-pointer ${
                tab === item.id
                  ? 'bg-[#155EEF] text-white'
                  : 'text-[#475467] hover:bg-[#F5F7FA] hover:text-[#101828]'
              }`}
            >
              <Icon className="w-4 h-4" />
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Buyer Workspace */}
      {tab === 'buyer' && (
        <div className="grid lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleCreateRfq}
            className="lg:col-span-5 bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-3"
          >
            <h2 className="text-base font-bold text-[#101828]">Tạo yêu cầu báo giá</h2>
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Ví dụ: Mua 20 bàn nâng hạ tiêu chuẩn VP"
              className="w-full h-10 px-3 text-xs border border-[#D0D5DD] rounded-md"
            />
            <div className="grid grid-cols-2 gap-3">
              <label className="text-xs space-y-1">
                <span className="text-[#475467]">Số lượng</span>
                <input
                  type="number"
                  min={1}
                  value={newQty}
                  onChange={(e) => setNewQty(Number(e.target.value))}
                  className="w-full h-9 px-3 border border-[#D0D5DD] rounded-md"
                />
              </label>
              <label className="text-xs space-y-1">
                <span className="text-[#475467]">Ngân sách dự kiến (VND)</span>
                <input
                  type="number"
                  min={1}
                  value={newBudget}
                  onChange={(e) => setNewBudget(Number(e.target.value))}
                  className="w-full h-9 px-3 border border-[#D0D5DD] rounded-md"
                />
              </label>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <select
                value={newVisibility}
                onChange={(e) => setNewVisibility(e.target.value as 'public' | 'private')}
                className="h-9 px-3 text-xs border border-[#D0D5DD] rounded-md bg-white"
              >
                <option value="public">Công khai (Public RFQ)</option>
                <option value="private">Kín (Private RFQ)</option>
              </select>
              <input
                type="text"
                value={newProvince}
                onChange={(e) => setNewProvince(e.target.value)}
                className="h-9 px-3 text-xs border border-[#D0D5DD] rounded-md"
              />
            </div>
            <div className="flex flex-wrap gap-4 text-xs text-[#344054]">
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input type="checkbox" checked={newSample} onChange={(e) => setNewSample(e.target.checked)} />
                Yêu cầu mẫu thử
              </label>
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input type="checkbox" checked={newRecurring} onChange={(e) => setNewRecurring(e.target.checked)} />
                Mua định kỳ hàng tháng
              </label>
            </div>
            <button
              type="submit"
              className="w-full h-10 bg-[#155EEF] text-white text-xs font-semibold rounded-md hover:bg-[#104BC4] cursor-pointer"
            >
              Tạo RFQ (DEMO)
            </button>
          </form>

          <section className="lg:col-span-7 bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-4">
            <h2 className="text-base font-bold text-[#101828]">Danh sách RFQ của {activeOrg.name} ({buyerRfqs.length})</h2>
            {buyerRfqs.length === 0 ? (
              <p className="text-xs text-[#667085]">Chưa có yêu cầu báo giá nào cho tổ chức này.</p>
            ) : (
              <div className="divide-y divide-[#E4E7EC] border border-[#E4E7EC] rounded-md">
                {buyerRfqs.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setSelectedRfqId(r.id)}
                    className={`w-full text-left p-4 flex flex-wrap items-center justify-between gap-3 cursor-pointer ${
                      activeRfq?.id === r.id ? 'bg-[#F5F7FA]' : 'bg-white hover:bg-[#F5F7FA]/60'
                    }`}
                  >
                    <div>
                      <p className="text-xs font-bold text-[#101828]">{r.title}</p>
                      <p className="text-[11px] text-[#667085] mt-0.5">
                        {r.id} · {r.visibility.toUpperCase()} · {r.quantity} {r.unit} · {r.deliveryProvince}
                        {r.requestedSample ? ' · Mẫu thử' : ''}
                        {r.isRecurring ? ' · Định kỳ' : ''}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-bold font-mono text-[#101828]">{formatVND(r.targetBudgetVnd)}</p>
                      <p className="text-[11px] font-semibold text-[#155EEF]">{B2B_STAGE_LABELS[r.stage][locale]}</p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* Supplier Workspace */}
      {tab === 'supplier' && (
        <div className="grid lg:grid-cols-12 gap-6">
          <section className="lg:col-span-5 bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-4">
            <h2 className="text-base font-bold text-[#101828]">8 nhóm phân loại nhà cung cấp</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {SUPPLIER_CLASSIFICATIONS.map((sc) => (
                <div key={sc} className="p-2.5 border border-[#E4E7EC] rounded bg-[#F5F7FA] text-xs font-medium text-[#101828]">
                  {SUPPLIER_CLASSIFICATION_LABELS[sc][locale]}
                </div>
              ))}
            </div>
            <p className="text-xs text-[#667085]">
              Hiện có {supplierRfqs.length} RFQ khả dụng cho góc nhìn nhà cung cấp (công khai hoặc được mời riêng).
            </p>
          </section>

          <form
            onSubmit={handleSubmitQuote}
            className="lg:col-span-7 bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-3"
          >
            <h2 className="text-base font-bold text-[#101828]">Gửi phiên bản báo giá mới (v{quotations.filter((q) => q.rfqId === activeRfq?.id && q.supplierId === `sup-${qSupplierClass}`).length + 1})</h2>
            <div className="grid sm:grid-cols-2 gap-3">
              <input
                type="text"
                value={qSupplierName}
                onChange={(e) => setQSupplierName(e.target.value)}
                className="h-10 px-3 text-xs border border-[#D0D5DD] rounded-md"
                placeholder="Tên đơn vị báo giá (DEMO)"
              />
              <select
                value={qSupplierClass}
                onChange={(e) => setQSupplierClass(e.target.value as SupplierClassification)}
                className="h-10 px-3 text-xs border border-[#D0D5DD] rounded-md bg-white"
              >
                {SUPPLIER_CLASSIFICATIONS.map((sc) => (
                  <option key={sc} value={sc}>{SUPPLIER_CLASSIFICATION_LABELS[sc][locale]}</option>
                ))}
              </select>
            </div>
            <div className="grid sm:grid-cols-3 gap-3">
              <select
                value={qChannel}
                onChange={(e) => setQChannel(e.target.value as PricingTierChannel)}
                className="h-9 px-3 text-xs border border-[#D0D5DD] rounded-md bg-white"
              >
                <option value="manufacturer">Giá nhà máy</option>
                <option value="distributor">Giá nhà phân phối</option>
                <option value="wholesale">Giá bán sỉ</option>
              </select>
              <input type="number" value={qUnitPrice} onChange={(e) => setQUnitPrice(Number(e.target.value))} className="h-9 px-3 text-xs border border-[#D0D5DD] rounded-md" placeholder="Đơn giá VND" />
              <input type="number" value={qMoq} onChange={(e) => setQMoq(Number(e.target.value))} className="h-9 px-3 text-xs border border-[#D0D5DD] rounded-md" placeholder="MOQ" />
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              <input type="number" value={qDelivery} onChange={(e) => setQDelivery(Number(e.target.value))} className="h-9 px-3 text-xs border border-[#D0D5DD] rounded-md" placeholder="Phí giao hàng VND" />
              <input type="number" value={qLeadDays} onChange={(e) => setQLeadDays(Number(e.target.value))} className="h-9 px-3 text-xs border border-[#D0D5DD] rounded-md" placeholder="Thời gian giao (ngày)" />
            </div>
            <button type="submit" className="h-10 px-5 bg-[#155EEF] text-white text-xs font-semibold rounded-md hover:bg-[#104BC4] cursor-pointer">
              Gửi báo giá & So sánh Landed Cost
            </button>
          </form>
        </div>
      )}

      {/* One Request Matching */}
      {tab === 'one_request' && (
        <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-5">
          <div className="space-y-2">
            <h2 className="text-lg font-bold text-[#101828]">Một yêu cầu — nhập một nhu cầu, nhận gợi ý có giải thích</h2>
            <textarea
              rows={3}
              value={oneReqInput}
              onChange={(e) => setOneReqInput(e.target.value)}
              className="w-full p-3 text-xs border border-[#D0D5DD] rounded-md"
            />
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#475467]">
              <span>
                Phân tích tự động: {oneReqParsed.items.length} hạng mục · Khu vực: {oneReqParsed.detectedLocation || 'Chưa rõ'}
              </span>
              <button
                type="button"
                onClick={() => {
                  setOneReqSubmitted(true);
                  toast('Đã ghép nối nhu cầu với danh mục và nhà cung cấp tham khảo (DEMO).', 'success');
                }}
                className="h-9 px-4 bg-[#155EEF] text-white rounded-md font-semibold cursor-pointer"
              >
                Tạo gợi ý nhà cung cấp
              </button>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            {oneReqMatches.recommendations.map((rec) => (
              <div key={rec.id} className="p-4 border border-[#E4E7EC] rounded-lg bg-[#F5F7FA] space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#101828]">{rec.title}</span>
                  <span className="text-xs font-mono font-bold text-[#155EEF]">{rec.score}/100</span>
                </div>
                <p className="text-[11px] text-[#475467]">{rec.subtitle}</p>
                <p className="text-[11px] text-[#344054]">
                  Lý do: {rec.reasons.map((r) => r.detail).join(' · ')}
                </p>
              </div>
            ))}
          </div>
          {oneReqSubmitted && (
            <p className="text-xs text-[#067647] flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" />
              {oneReqMatches.disclaimer}
            </p>
          )}
        </div>
      )}

      {/* Landed Cost Comparison */}
      {tab === 'compare' && (
        <section className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-4">
          <h2 className="text-base font-bold text-[#101828]">Bảng so sánh tổng chi phí thực tế (Landed Cost)</h2>
          {comparison.length === 0 ? (
            <p className="text-xs text-[#667085]">Chưa có báo giá nào cho RFQ này.</p>
          ) : (
            <div className="overflow-x-auto border border-[#E4E7EC] rounded-md">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F5F7FA] border-b border-[#E4E7EC] text-[#475467]">
                  <tr>
                    <th className="px-3 py-2 font-semibold">Nhà cung cấp / Phân loại</th>
                    <th className="px-3 py-2 font-semibold">Bản</th>
                    <th className="px-3 py-2 font-semibold">Đơn giá</th>
                    <th className="px-3 py-2 font-semibold">VAT + Ship</th>
                    <th className="px-3 py-2 font-semibold">Tổng Landed Cost</th>
                    <th className="px-3 py-2 font-semibold">Lead Time</th>
                    <th className="px-3 py-2 font-semibold">Điểm</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E4E7EC]">
                  {comparison.map((row) => (
                    <tr key={row.quotationId}>
                      <td className="px-3 py-2.5">
                        <div className="font-semibold text-[#101828]">{row.supplierName}</div>
                        <div className="text-[11px] text-[#667085]">
                          {SUPPLIER_CLASSIFICATION_LABELS[row.supplierClass][locale]} · {row.pricingChannel}
                          {!row.moqSatisfied && <span className="ml-1 text-[#B42318]">(Chưa đạt MOQ)</span>}
                        </div>
                      </td>
                      <td className="px-3 py-2.5 font-mono">v{row.version}</td>
                      <td className="px-3 py-2.5 font-mono tabular-nums">{formatVND(row.unitPriceVnd)}</td>
                      <td className="px-3 py-2.5 font-mono tabular-nums">{formatVND(row.vatVnd + row.deliveryFeeVnd)}</td>
                      <td className="px-3 py-2.5 font-mono font-bold tabular-nums text-[#101828]">{formatVND(row.totalLandedCostVnd)}</td>
                      <td className="px-3 py-2.5 tabular-nums">{row.leadTimeDays} ngày</td>
                      <td className="px-3 py-2.5 font-mono font-bold text-[#155EEF]">{row.weightedScore}/100</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* Contracts, Disputes & Activity History */}
      {tab === 'disputes' && (
        <div className="grid lg:grid-cols-12 gap-6">
          <form onSubmit={handleOpenDispute} className="lg:col-span-5 bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-3">
            <h2 className="text-base font-bold text-[#101828] flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-[#B54708]" />
              Đổi trả, khiếu nại & tranh chấp
            </h2>
            <p className="text-xs text-[#667085]">
              Hồ sơ hợp đồng tham chiếu: <span className="font-mono">{activeRfq?.contractRef || 'Chưa đính kèm'}</span>
            </p>
            <select
              value={disputeType}
              onChange={(e) => setDisputeType(e.target.value as 'return' | 'complaint' | 'dispute')}
              className="w-full h-10 px-3 text-xs border border-[#D0D5DD] rounded-md bg-white"
            >
              <option value="return">Yêu cầu đổi trả hàng</option>
              <option value="complaint">Khiếu nại chất lượng / SLA</option>
              <option value="dispute">Tranh chấp cần kiểm soát viên</option>
            </select>
            <textarea
              rows={3}
              value={disputeReason}
              onChange={(e) => setDisputeReason(e.target.value)}
              placeholder="Mô tả chi tiết sai lệch giao hàng hoặc vấn đề cần xử lý..."
              className="w-full p-3 text-xs border border-[#D0D5DD] rounded-md"
            />
            <button type="submit" className="w-full h-10 bg-[#101828] text-white text-xs font-semibold rounded-md cursor-pointer">
              Ghi nhận hồ sơ (DEMO)
            </button>
            {disputes.length > 0 && (
              <div className="space-y-2 pt-2 border-t border-[#E4E7EC]">
                {disputes.map((d) => (
                  <div key={d.id} className="p-2.5 bg-[#F5F7FA] border border-[#E4E7EC] rounded text-xs">
                    <span className="font-mono font-semibold">{d.id}</span> · {d.type} · {d.status}
                    <p className="text-[#475467] mt-0.5">{d.reason}</p>
                  </div>
                ))}
              </div>
            )}
          </form>

          <section className="lg:col-span-7 bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-4">
            <h2 className="text-base font-bold text-[#101828]">Lịch sử hoạt động người mua & người bán</h2>
            <div className="divide-y divide-[#E4E7EC] border border-[#E4E7EC] rounded-md max-h-96 overflow-y-auto">
              {activities.map((a) => (
                <div key={a.id} className="p-3.5 text-xs space-y-1">
                  <div className="flex items-center justify-between text-[#667085]">
                    <span className="font-mono">{a.rfqId} · {a.actorSide}</span>
                    <span>{a.createdAt.slice(0, 10)}</span>
                  </div>
                  <p className="text-[#101828] font-medium">{a.message}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
