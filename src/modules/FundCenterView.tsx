import { useState } from 'react';
import { Calculator, CheckCircle2, FileCheck2, Landmark, ShieldAlert } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useBizbox360 } from '../context/Bizbox360Context';
import { formatVND } from '../lib/tokens';
import type { FundCategoryId } from '../data/bizbox360Types';

export type FundTab = 'budgets' | 'allocations' | 'proposals' | 'reports' | 'support';

export function FundCenterView({ initialTab = 'budgets' }: { initialTab?: FundTab }) {
  const { toast } = useApp();
  const {
    fundCategories,
    fundPolicy,
    revenueAllocations,
    fundProposals,
    supportPrograms,
    runSimulatedAllocation,
    submitFundProposal,
    approveFundProposal,
    reconcileFundProposal,
    applySupportProgram,
  } = useBizbox360();

  const [tab, setTab] = useState<FundTab>(initialTab);
  const [grossReceipt, setGrossReceipt] = useState(500_000_000);
  const [sellerProceeds, setSellerProceeds] = useState(320_000_000);
  const [taxes, setTaxes] = useState(15_000_000);
  const [refunds, setRefunds] = useState(15_000_000);

  const [propFundId, setPropFundId] = useState<FundCategoryId>('F07');
  const [propTitle, setPropTitle] = useState('');
  const [propAmount, setPropAmount] = useState(10_000_000);
  const [propRequester, setPropRequester] = useState('Nguyễn Minh Quân');
  const [propPurpose, setPropPurpose] = useState('');

  const handleRunAlloc = () => {
    const res = runSimulatedAllocation({
      period: `Mô phỏng ${new Date().toISOString().slice(0, 10)}`,
      grossPlatformReceiptVnd: grossReceipt,
      excludedSellerProceedsVnd: sellerProceeds,
      excludedTaxesVnd: taxes,
      refundAdjustmentVnd: refunds,
    });
    if (!res.ok || !res.record) {
      toast(res.error || 'Không thể chạy phân bổ quỹ.', 'warning');
      return;
    }
    toast(`Đã chạy phân bổ mô phỏng trên doanh thu thuần đủ điều kiện: ${formatVND(res.record.eligibleNetRevenueVnd)}`, 'success');
  };

  const handleSubmitProposal = (e: React.FormEvent) => {
    e.preventDefault();
    const res = submitFundProposal({
      fundId: propFundId,
      title: propTitle,
      amountVnd: propAmount,
      purpose: propPurpose || 'Ngân sách chương trình cộng đồng / sự kiện DEMO',
      requesterName: propRequester,
    });
    if (!res.ok) {
      toast(res.error || 'Không thể gửi đề xuất', 'warning');
      return;
    }
    toast('Đã tạo đề xuất ngân sách mới (chờ Checker độc lập phê duyệt).', 'success');
    setPropTitle('');
    setPropPurpose('');
  };

  return (
    <div className="max-w-[1360px] mx-auto px-4 lg:px-6 py-8 space-y-6 pb-20">
      <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-2">
        <p className="text-xs font-semibold text-[#155EEF] uppercase tracking-wide">BIZBOX 360 Trung tâm điều hành quỹ · V13.1</p>
        <h1 className="text-2xl lg:text-3xl font-bold text-[#101828]">Quản trị ngân sách nội bộ & quỹ F01–F08 (mô phỏng)</h1>
        <p className="text-sm text-[#475467]">
          Tỷ lệ phân bổ <strong>3%, 3%, 2%, 3%, 2%, 1%, 1%, 1%</strong> là giả định hoạch định. Không trích từ tiền hàng người bán, thuế GTGT hoặc nguồn ủy thác. Không cho vay/huy động vốn trong chế độ trải nghiệm.
        </p>
      </div>

      <div className="flex flex-wrap gap-1 p-1 bg-white border border-[#E4E7EC] rounded-lg w-fit">
        {[
          { id: 'budgets', label: '8 quỹ (F01–F08)' },
          { id: 'allocations', label: 'Phân bổ doanh thu' },
          { id: 'proposals', label: `Đề xuất & kiểm tra hai cấp (${fundProposals.length})` },
          { id: 'support', label: 'Hỗ trợ doanh nghiệp' },
          { id: 'reports', label: 'Báo cáo minh bạch' },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id as FundTab)}
            className={`px-3.5 py-2 text-xs font-semibold rounded-md cursor-pointer ${
              tab === item.id ? 'bg-[#101828] text-white' : 'text-[#475467] hover:text-[#101828]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === 'budgets' && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {fundCategories.map((f) => {
            const avail = f.allocatedVnd - f.spentVnd;
            return (
              <div key={f.id} className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-2.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-mono font-bold text-[#155EEF]">{f.id}</span>
                  <span className="px-2 py-0.5 bg-[#F5F7FA] border border-[#E4E7EC] rounded font-mono">{f.referenceRatePercent}%</span>
                </div>
                <h2 className="text-sm font-bold text-[#101828]">{f.nameVi}</h2>
                <p className="text-[#667085]">{f.description}</p>
                <div className="pt-2 border-t border-[#E4E7EC] space-y-1 font-mono tabular-nums text-[11px]">
                  <p className="flex justify-between"><span>Kế hoạch:</span> <span>{formatVND(f.plannedBudgetVnd)}</span></p>
                  <p className="flex justify-between"><span>Đã phân bổ:</span> <span>{formatVND(f.allocatedVnd)}</span></p>
                  <p className="flex justify-between"><span>Đã cam kết:</span> <span>{formatVND(f.committedVnd)}</span></p>
                  <p className="flex justify-between"><span>Đã chi thực tế:</span> <span>{formatVND(f.spentVnd)}</span></p>
                  <p className="flex justify-between text-[#067647] font-bold"><span>Khả dụng:</span> <span>{formatVND(avail)}</span></p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {tab === 'allocations' && (
        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-3 text-xs">
            <h2 className="text-base font-bold text-[#101828] flex items-center gap-2">
              <Calculator className="w-4 h-4 text-[#155EEF]" /> Mô phỏng Phân bổ ({fundPolicy.version})
            </h2>
            <p className="text-[#667085]">{fundPolicy.notes}</p>
            <label className="block space-y-1"><span>Tổng tiền thu vào (VND)</span><input type="number" value={grossReceipt} onChange={(e) => setGrossReceipt(Number(e.target.value))} className="w-full h-9 px-3 border border-[#D0D5DD] rounded font-mono" /></label>
            <label className="block space-y-1"><span>Loại trừ tiền hàng người bán (VND)</span><input type="number" value={sellerProceeds} onChange={(e) => setSellerProceeds(Number(e.target.value))} className="w-full h-9 px-3 border border-[#D0D5DD] rounded font-mono" /></label>
            <label className="block space-y-1"><span>Loại trừ thuế (VND)</span><input type="number" value={taxes} onChange={(e) => setTaxes(Number(e.target.value))} className="w-full h-9 px-3 border border-[#D0D5DD] rounded font-mono" /></label>
            <label className="block space-y-1"><span>Điều chỉnh hoàn tiền (VND)</span><input type="number" value={refunds} onChange={(e) => setRefunds(Number(e.target.value))} className="w-full h-9 px-3 border border-[#D0D5DD] rounded font-mono" /></label>
            <div className="p-3 bg-[#EFF8FF] border border-[#B2DDFF] rounded font-mono font-bold text-[#175CD3]">
              Doanh thu thuần đủ điều kiện: {formatVND(Math.max(0, grossReceipt - sellerProceeds - taxes - refunds))}
            </div>
            <button type="button" onClick={handleRunAlloc} className="w-full h-10 bg-[#155EEF] text-white font-semibold rounded-md cursor-pointer">
              Chạy phân bổ mô phỏng
            </button>
          </div>
          <div className="lg:col-span-7 space-y-4">
            {revenueAllocations.map((rec) => (
              <div key={rec.id} className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#101828]">{rec.period} ({rec.revenueStreamCode})</span>
                  <span className="font-mono text-[#067647]">{rec.status}</span>
                </div>
                <p className="text-[#475467] font-mono tabular-nums">
                  Thu: {formatVND(rec.grossPlatformReceiptVnd)} − Hàng NCC: {formatVND(rec.excludedSellerProceedsVnd)} − Thuế: {formatVND(rec.excludedTaxesVnd)} − Hoàn: {formatVND(rec.refundAdjustmentVnd)} = <strong>{formatVND(rec.eligibleNetRevenueVnd)}</strong>
                </p>
                <div className="grid grid-cols-4 gap-2 pt-2">
                  {rec.allocations.map((a) => (
                    <div key={a.fundId} className="p-2 bg-[#F5F7FA] rounded border border-[#E4E7EC] font-mono tabular-nums text-[11px]">
                      <strong>{a.fundId}:</strong> {formatVND(a.amountVnd)}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'proposals' && (
        <div className="grid lg:grid-cols-12 gap-6">
          <form onSubmit={handleSubmitProposal} className="lg:col-span-5 bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-3 text-xs">
            <h2 className="text-base font-bold text-[#101828]">Lập đề xuất chi (Maker)</h2>
            <label className="block space-y-1">
              <span className="font-semibold">Quỹ sử dụng</span>
              <select value={propFundId} onChange={(e) => setPropFundId(e.target.value as FundCategoryId)} className="w-full h-9 px-2 border border-[#D0D5DD] rounded bg-white">
                {fundCategories.map((f) => <option key={f.id} value={f.id}>{f.id} · {f.nameVi} (KD: {formatVND(f.allocatedVnd - f.spentVnd)})</option>)}
              </select>
            </label>
            <label className="block space-y-1"><span className="font-semibold">Tiêu đề đề xuất *</span><input value={propTitle} onChange={(e) => setPropTitle(e.target.value)} className="w-full h-9 px-3 border border-[#D0D5DD] rounded" /></label>
            <label className="block space-y-1"><span className="font-semibold">Số tiền (VND)</span><input type="number" value={propAmount} onChange={(e) => setPropAmount(Number(e.target.value))} className="w-full h-9 px-3 border border-[#D0D5DD] rounded font-mono" /></label>
            <label className="block space-y-1"><span className="font-semibold">Người lập (Maker)</span><input value={propRequester} onChange={(e) => setPropRequester(e.target.value)} className="w-full h-9 px-3 border border-[#D0D5DD] rounded" /></label>
            <label className="block space-y-1"><span className="font-semibold">Mục đích</span><textarea rows={2} value={propPurpose} onChange={(e) => setPropPurpose(e.target.value)} className="w-full p-2.5 border border-[#D0D5DD] rounded" /></label>
            <button type="submit" className="w-full h-10 bg-[#155EEF] text-white font-semibold rounded-md cursor-pointer">Gửi đề xuất (DEMO)</button>
          </form>

          <div className="lg:col-span-7 space-y-4">
            {fundProposals.map((p) => (
              <div key={p.id} className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-3 text-xs">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <span className="font-mono font-bold text-[#155EEF]">{p.fundId}</span> · <span className="font-mono">{p.id}</span>
                    <h3 className="text-sm font-bold text-[#101828] mt-0.5">{p.title}</h3>
                    <p className="text-[#667085]">Maker: {p.requesterName} · Số tiền: <strong className="font-mono">{formatVND(p.amountVnd)}</strong></p>
                  </div>
                  <span className="px-2 py-0.5 bg-[#F5F7FA] border border-[#D0D5DD] rounded font-mono">{p.status}</span>
                </div>
                <p className="text-[#475467]">{p.purpose}</p>
                <div className="flex flex-wrap gap-2">
                  {p.status === 'submitted' && (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          const res = approveFundProposal(p.id, 'Ban Kiểm duyệt Độc lập (Checker)', 'approved');
                          toast(res.ok ? `Đã duyệt đề xuất ${p.id} (Maker-Checker)` : res.error || 'Lỗi', res.ok ? 'success' : 'warning');
                        }}
                        className="h-8 px-3 bg-[#067647] text-white font-semibold rounded cursor-pointer inline-flex items-center gap-1"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" /> Duyệt (Checker)
                      </button>
                      <button
                        type="button"
                        onClick={() => approveFundProposal(p.id, 'Ban Kiểm duyệt Độc lập (Checker)', 'rejected')}
                        className="h-8 px-3 border border-[#FECACA] text-[#B42318] font-semibold rounded cursor-pointer"
                      >
                        Từ chối
                      </button>
                    </>
                  )}
                  {p.status === 'approved' && (
                    <button
                      type="button"
                      onClick={() => {
                        reconcileFundProposal(p.id, Math.round(p.amountVnd * 0.9), 'Kế toán DEMO');
                        toast(`Đã đối soát mô phỏng ${p.id} (chi thực tế 90% ngân sách).`, 'success');
                      }}
                      className="h-8 px-3 bg-[#101828] text-white font-semibold rounded cursor-pointer inline-flex items-center gap-1"
                    >
                      <FileCheck2 className="w-3.5 h-3.5" /> Đối soát quyết toán (90%)
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'support' && (
        <div className="space-y-4">
          <div className="p-4 bg-[#FFF4E5] border border-[#FDB022] rounded-lg text-xs text-[#7A2E0E] flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 shrink-0" />
            <span>Chương trình hỗ trợ phi tài chính (cố vấn, đào tạo, số hóa). Không cho vay, nhận tiền gửi hay huy động đầu tư.</span>
          </div>
          <div className="grid md:grid-cols-3 gap-5">
            {supportPrograms.map((sp) => (
              <div key={sp.id} className="bg-white border border-[#E4E7EC] rounded-lg p-5 flex flex-col gap-3 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-[#155EEF]">{sp.category}</span>
                  <span className="font-mono text-[#667085]">{sp.applicantCount} hồ sơ</span>
                </div>
                <h3 className="text-base font-bold text-[#101828]">{sp.title}</h3>
                <p className="text-[#475467] flex-1">{sp.supportValueNote}</p>
                <p className="text-[11px] text-[#667085]">Điều kiện: {sp.eligibility}</p>
                <button
                  type="button"
                  onClick={() => {
                    applySupportProgram(sp.id);
                    toast(`Đã gửi đăng ký chương trình "${sp.title}" (DEMO).`, 'success');
                  }}
                  className="h-9 bg-[#155EEF] text-white font-semibold rounded-md cursor-pointer"
                >
                  Đăng ký tham gia
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'reports' && (
        <div className="bg-white border border-[#E4E7EC] rounded-lg p-5 overflow-x-auto space-y-3">
          <h2 className="text-base font-bold text-[#101828] flex items-center gap-2">
            <Landmark className="w-4 h-4 text-[#155EEF]" /> Báo cáo Minh bạch Nguồn lực (Tách biệt nội bộ vs Tài trợ vs Hiện vật)
          </h2>
          <table className="w-full text-xs text-left min-w-[780px]">
            <thead className="bg-[#F5F7FA] border-b border-[#E4E7EC] text-[#475467]">
              <tr>
                <th className="py-2.5 px-3">Quỹ</th>
                <th className="py-2.5 px-3 text-right">Kế hoạch</th>
                <th className="py-2.5 px-3 text-right">Đã phân bổ</th>
                <th className="py-2.5 px-3 text-right">Cam kết</th>
                <th className="py-2.5 px-3 text-right">Tài trợ ngoài</th>
                <th className="py-2.5 px-3 text-right">Hiện vật ước tính</th>
                <th className="py-2.5 px-3 text-right">Đã chi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4E7EC] font-mono tabular-nums">
              {fundCategories.map((f) => (
                <tr key={f.id}>
                  <td className="py-2.5 px-3 font-sans font-semibold text-[#101828]">{f.id} · {f.nameVi}</td>
                  <td className="py-2.5 px-3 text-right">{formatVND(f.plannedBudgetVnd)}</td>
                  <td className="py-2.5 px-3 text-right">{formatVND(f.allocatedVnd)}</td>
                  <td className="py-2.5 px-3 text-right">{formatVND(f.committedVnd)}</td>
                  <td className="py-2.5 px-3 text-right">{formatVND(f.receivedExternalVnd)}</td>
                  <td className="py-2.5 px-3 text-right">{formatVND(f.inKindEstimatedVnd)}</td>
                  <td className="py-2.5 px-3 text-right font-bold">{formatVND(f.spentVnd)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
