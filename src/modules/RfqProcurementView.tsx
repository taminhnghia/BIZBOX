import { useState } from 'react';
import { FileText, ShieldCheck, Lock } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatVND } from '../lib/tokens';
import type { RfqRequest } from '../data/types';
import { ContextualHelpLink } from '../components/ContextualHelpLink';

export function RfqProcurementView() {
  const { rfqs, addRfq, awardRfq, activeOrg, orders, toast } = useApp();
  const [tab, setTab] = useState<'marketplace' | 'create' | 'procurement'>('marketplace');

  // Create RFQ state
  const [title, setTitle] = useState('');
  const [type, setType] = useState<RfqRequest['type']>('multi_product');
  const [mode, setMode] = useState<RfqRequest['mode']>('sealed');
  const [budgetVnd, setBudgetVnd] = useState(50_000_000);
  const [deadline, setDeadline] = useState('2027-01-25');
  const [itemSummary, setItemSummary] = useState('');
  const [contactProtected, setContactProtected] = useState(true);

  const handleSubmitRfq = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    addRfq({
      title: title.trim(),
      type,
      mode,
      buyerOrg: contactProtected ? 'Doanh nghiệp ẩn danh (Bảo vệ liên hệ)' : activeOrg.name,
      contactProtected,
      budgetVnd,
      deadline,
      itemSummary: itemSummary || 'Chi tiết đính kèm theo yêu cầu báo giá.',
    });
    setTitle('');
    setItemSummary('');
    setTab('marketplace');
  };

  return (
    <div className="max-w-[1360px] mx-auto px-4 lg:px-6 py-8 space-y-6 pb-20">
      <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#101828]">Yêu cầu báo giá & quản trị thu mua nâng cao</h1>
          <p className="text-sm text-[#475467] mt-1">
            Chế độ báo giá mở, mời thầu kín, khảo sát thực tế; bảo vệ thông tin liên hệ bên mua và so sánh báo giá đa tiêu chí (tổng chi phí sở hữu, số lượng tối thiểu, bảo hành, công nợ).
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <ContextualHelpLink screenKey="rfq" />
          <div className="flex gap-1 p-1 bg-[#F5F7FA] border border-[#E4E7EC] rounded-md">
          {[
            { id: 'marketplace', label: 'Sàn nhu cầu & so sánh' },
            { id: 'create', label: 'Tạo yêu cầu báo giá' },
            { id: 'procurement', label: 'Đề nghị mua, đơn hàng & ngân sách' },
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
      </div>

      {tab === 'marketplace' && (
        <div className="space-y-5">
          {rfqs.map((rfq) => (
            <article key={rfq.id} className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#667085]">
                    <span className="font-mono font-semibold text-[#155EEF]">{rfq.id}</span>
                    <span>·</span>
                    <span>{rfq.mode.toUpperCase()}</span>
                    <span>·</span>
                    <span>{rfq.type}</span>
                    <span>·</span>
                    <span className="font-medium text-[#101828]">Trạng thái: {rfq.status}</span>
                  </div>
                  <h2 className="text-base font-bold text-[#101828]">{rfq.title}</h2>
                  <p className="text-xs text-[#475467]">{rfq.itemSummary}</p>
                  <p className="text-[11px] text-[#667085] flex items-center gap-1">
                    {rfq.contactProtected && <Lock className="w-3 h-3 text-[#155EEF]" />}
                    <span>Bên mua: {rfq.buyerOrg} · Hạn nộp: {rfq.deadline}</span>
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[11px] text-[#667085]">Ngân sách dự kiến</p>
                  <p className="text-base font-bold font-mono tabular-nums text-[#101828]">
                    {formatVND(rfq.budgetVnd)}
                  </p>
                </div>
              </div>

              {rfq.quotes.length > 0 ? (
                <div className="overflow-x-auto border-t border-[#E4E7EC] pt-4">
                  <table className="w-full text-xs text-left min-w-[680px]">
                    <thead className="text-[#667085] border-b border-[#E4E7EC]">
                      <tr>
                        <th className="py-2 pr-3 font-medium">Nhà cung cấp</th>
                        <th className="py-2 px-3 text-right font-medium">Tổng chi phí</th>
                        <th className="py-2 px-3 font-medium">MOQ / Ghi chú</th>
                        <th className="py-2 px-3 text-right font-medium">Giao hàng</th>
                        <th className="py-2 px-3 text-right font-medium">Bảo hành</th>
                        <th className="py-2 px-3 font-medium">Thanh toán</th>
                        <th className="py-2 pl-3 text-right font-medium">Thao tác</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E4E7EC]">
                      {rfq.quotes.map((q) => (
                        <tr key={q.id}>
                          <td className="py-3 pr-3 font-medium text-[#101828]">
                            <span className="inline-flex items-center gap-1">
                              {q.verified && <ShieldCheck className="w-3.5 h-3.5 text-[#067647]" />}
                              {q.supplierName}
                            </span>
                          </td>
                          <td className="py-3 px-3 text-right font-mono tabular-nums font-bold text-[#101828]">
                            {formatVND(q.totalPriceVnd)}
                          </td>
                          <td className="py-3 px-3 text-[#475467]">{q.moqNote}</td>
                          <td className="py-3 px-3 text-right font-mono tabular-nums">{q.deliveryDays} ngày</td>
                          <td className="py-3 px-3 text-right font-mono tabular-nums">{q.warrantyMonths} tháng</td>
                          <td className="py-3 px-3 text-[#475467]">{q.paymentTerms}</td>
                          <td className="py-3 pl-3 text-right">
                            <button
                              type="button"
                              disabled={rfq.status === 'awarded'}
                              onClick={() => awardRfq(rfq.id, q.id)}
                              className="h-7 px-3 bg-[#155EEF] text-white rounded text-[11px] font-medium disabled:opacity-40 cursor-pointer"
                            >
                              {rfq.status === 'awarded' ? 'Đã chọn' : 'Chọn NCC'}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-xs text-[#667085] pt-3 border-t border-[#E4E7EC]">
                  Chưa có báo giá mô phỏng nào. Không tự động tạo dữ liệu nhu cầu hoặc báo giá giả lập.
                </p>
              )}
            </article>
          ))}
        </div>
      )}

      {tab === 'create' && (
        <form onSubmit={handleSubmitRfq} className="bg-white border border-[#E4E7EC] rounded-lg p-6 max-w-2xl space-y-4">
          <h2 className="text-base font-bold text-[#101828] flex items-center gap-2">
            <FileText className="w-4 h-4 text-[#155EEF]" />
            Đăng yêu cầu báo giá
          </h2>
          <div className="space-y-3 text-xs">
            <div>
              <label className="block font-medium text-[#101828] mb-1">Tiêu đề yêu cầu báo giá *</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="VD: Mua sắm 50 bộ máy tính văn phòng giao tại TP.HCM"
                className="w-full h-9 px-3 border border-[#D0D5DD] rounded-md"
              />
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-medium text-[#101828] mb-1">Loại nhu cầu</label>
                <select value={type} onChange={(e) => setType(e.target.value as RfqRequest['type'])} className="w-full h-9 px-3 border border-[#D0D5DD] rounded-md bg-white">
                  <option value="single_product">Một sản phẩm</option>
                  <option value="multi_product">Danh sách nhiều sản phẩm</option>
                  <option value="service">Dịch vụ doanh nghiệp</option>
                  <option value="office">Thuê văn phòng / mặt bằng</option>
                  <option value="project">Dự án Setup trọn gói</option>
                  <option value="recurring">Hợp đồng cung ứng định kỳ</option>
                </select>
              </div>
              <div>
                <label className="block font-medium text-[#101828] mb-1">Chế độ mời thầu</label>
                <select value={mode} onChange={(e) => setMode(e.target.value as RfqRequest['mode'])} className="w-full h-9 px-3 border border-[#D0D5DD] rounded-md bg-white">
                  <option value="open">Mở rộng (Open RFQ)</option>
                  <option value="invited">Chỉ NCC được mời</option>
                  <option value="limited">Giới hạn số lượng NCC</option>
                  <option value="sealed">Báo giá kín (Sealed Quotation)</option>
                  <option value="survey">Khảo sát thực tế trước báo giá</option>
                </select>
              </div>
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-medium text-[#101828] mb-1">Ngân sách dự kiến (VND)</label>
                <input
                  type="number"
                  value={budgetVnd}
                  onChange={(e) => setBudgetVnd(Number(e.target.value) || 0)}
                  className="w-full h-9 px-3 border border-[#D0D5DD] rounded-md font-mono"
                />
              </div>
              <div>
                <label className="block font-medium text-[#101828] mb-1">Hạn nhận báo giá</label>
                <input
                  type="date"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  className="w-full h-9 px-3 border border-[#D0D5DD] rounded-md"
                />
              </div>
            </div>
            <div>
              <label className="block font-medium text-[#101828] mb-1">Danh mục / Quy cách yêu cầu</label>
              <textarea
                rows={4}
                value={itemSummary}
                onChange={(e) => setItemSummary(e.target.value)}
                placeholder="Ghi rõ số lượng, thông số kỹ thuật, yêu cầu VAT và tiến độ giao hàng..."
                className="w-full p-3 border border-[#D0D5DD] rounded-md"
              />
            </div>
            <label className="flex items-center gap-2 cursor-pointer text-[#475467]">
              <input
                type="checkbox"
                checked={contactProtected}
                onChange={(e) => setContactProtected(e.target.checked)}
              />
              <span>Ẩn thông tin liên hệ bên mua cho đến khi duyệt mở khóa báo giá</span>
            </label>
          </div>
          <button
            type="submit"
            className="h-10 px-5 bg-[#155EEF] text-white text-xs font-semibold rounded-md hover:bg-[#104BC4] cursor-pointer"
          >
            Đăng RFQ (DEMO)
          </button>
        </form>
      )}

      {tab === 'procurement' && (
        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-4">
            <h2 className="text-base font-bold text-[#101828]">Kiểm soát ngân sách thu mua tháng</h2>
            <p className="text-xs text-[#667085]">{activeOrg.name} · MST: {activeOrg.taxCode}</p>
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-[#475467]">Đã sử dụng</span>
                <span className="font-mono font-bold tabular-nums">{formatVND(activeOrg.usedBudgetVnd)} / {formatVND(activeOrg.monthlyBudgetVnd)}</span>
              </div>
              <div className="h-2.5 bg-[#E4E7EC] rounded overflow-hidden">
                <div
                  className="h-full bg-[#155EEF]"
                  style={{ width: `${Math.min(100, Math.round((activeOrg.usedBudgetVnd / activeOrg.monthlyBudgetVnd) * 100))}%` }}
                />
              </div>
            </div>
            <div className="divide-y divide-[#E4E7EC] text-xs pt-2">
              {[
                ['Luồng duyệt PR/PO', 'Tự động yêu cầu Approver với đơn ≥ 20.000.000đ'],
                ['Hợp đồng khung (Framework)', '2 hợp đồng đang hiệu lực (Giấy A4, Pantry)'],
                ['Blanket PO / Call-off', 'Cho phép gọi hàng theo đợt, giữ đơn giá cố định'],
                ['Nghiệm thu & Đối chiếu 3 bên', 'PO · Phiếu nhận hàng (GRN) · Hóa đơn VAT'],
              ].map(([k, v]) => (
                <div key={k} className="py-2.5 flex justify-between gap-4">
                  <span className="font-medium text-[#101828]">{k}</span>
                  <span className="text-[#667085] text-right">{v}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7 bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#101828]">Danh sách PO mẫu đã phát sinh</h2>
              <button
                type="button"
                onClick={() => toast('Đã xuất báo cáo thu mua CSV mô phỏng (DEMO)', 'info')}
                className="h-8 px-3 border border-[#D0D5DD] rounded text-xs font-medium cursor-pointer"
              >
                Xuất CSV
              </button>
            </div>
            {orders.length === 0 ? (
              <p className="text-xs text-[#667085] py-8 text-center">
                Chưa có PO nào. Hãy tạo đơn hàng mẫu từ giỏ hàng để kiểm tra luồng phê duyệt và ngân sách.
              </p>
            ) : (
              <div className="divide-y divide-[#E4E7EC] text-xs">
                {orders.map((o) => (
                  <div key={o.id} className="py-3 flex justify-between gap-3">
                    <div>
                      <p className="font-mono font-semibold text-[#101828]">{o.id}</p>
                      <p className="text-[#667085]">{o.subOrders.length} đơn con · Duyệt: {o.approvalStatus}</p>
                    </div>
                    <p className="font-mono tabular-nums font-bold">{formatVND(o.totalGmvVnd)}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
