import { useState } from 'react';
import { CheckCircle2, ClipboardList, Download, FileSpreadsheet, ShieldAlert, Upload } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { ProcurementStatus } from '../data/types';
import {
  exportProcurementTemplateXlsx,
  parseSpreadsheetFile,
  validateProcurementImportRows,
  type ProcurementImportRow,
} from '../lib/importExport';
import { formatVND } from '../lib/tokens';

const STATE_MACHINE_FLOW: { status: ProcurementStatus; label: string; next?: ProcurementStatus; nextLabel?: string }[] = [
  { status: 'draft', label: 'Nháp', next: 'budget_checked', nextLabel: 'Kiểm tra ngân sách' },
  { status: 'budget_checked', label: 'Đã ktra ngân sách', next: 'pending_approval', nextLabel: 'Gửi phê duyệt' },
  { status: 'pending_approval', label: 'Chờ duyệt', next: 'approved', nextLabel: 'Phê duyệt (DEMO)' },
  { status: 'approved', label: 'Đã duyệt', next: 'rfq_sent', nextLabel: 'Phát hành RFQ' },
  { status: 'rfq_sent', label: 'Đã gửi RFQ', next: 'quote_compared', nextLabel: 'So sánh báo giá' },
  { status: 'quote_compared', label: 'Đã so sánh', next: 'negotiating', nextLabel: 'Đàm phán' },
  { status: 'negotiating', label: 'Đang đàm phán', next: 'po_issued', nextLabel: 'Phát hành PO' },
  { status: 'po_issued', label: 'Đã ra PO', next: 'delivered', nextLabel: 'Ghi nhận giao hàng' },
  { status: 'delivered', label: 'Đã giao hàng', next: 'goods_received', nextLabel: 'Xác nhận nhập kho' },
  { status: 'goods_received', label: 'Đã nhận hàng', next: 'accepted', nextLabel: 'Nghiệm thu' },
  { status: 'accepted', label: 'Đã nghiệm thu', next: 'invoiced', nextLabel: 'Ghi nhận hóa đơn' },
  { status: 'invoiced', label: 'Đã có hóa đơn', next: 'paid_demo', nextLabel: 'Mô phỏng thanh toán' },
  { status: 'paid_demo', label: 'Hoàn tất (DEMO)' },
];

export function BuyerStudioView() {
  const {
    activeOrg,
    orders,
    bookings,
    rentalOrders,
    viewings,
    procurementRequests,
    addProcurementRequest,
    transitionProcurementStatus,
    savedPurchaseLists,
    addSavedPurchaseList,
    catalog,
    addToCart,
    addRfq,
    navigate,
    toast,
  } = useApp();

  const [tab, setTab] = useState<'overview' | 'procurement' | 'import' | 'policies'>('procurement');

  // New PR form
  const [prTitle, setPrTitle] = useState('');
  const [prDept, setPrDept] = useState(activeOrg.departments[0] || 'Hành chính');
  const [prCostCenter, setPrCostCenter] = useState('CC-OPS-01');
  const [prAmount, setPrAmount] = useState(12_000_000);
  const [prItems, setPrItems] = useState('');

  // Procurement list CSV/XLSX import
  const [impRows, setImpRows] = useState<(ProcurementImportRow & { matchedOfferId?: string; matchedProductName?: string })[]>([]);
  const [impFile, setImpFile] = useState('');
  const [impErr, setImpErr] = useState('');

  const handleCreatePr = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prTitle.trim()) return;
    addProcurementRequest({
      branchId: activeOrg.branches[0]?.id || 'br-1',
      department: prDept,
      costCenter: prCostCenter,
      title: prTitle.trim(),
      totalEstimatedVnd: Math.max(1000, prAmount),
      budgetLimitVnd: Math.max(1000, activeOrg.monthlyBudgetVnd - activeOrg.usedBudgetVnd),
      itemsSummary: prItems.trim() || prTitle.trim(),
      emergency: false,
      createdBy: `Nhân sự ${activeOrg.name}`,
    });
    setPrTitle('');
    setPrItems('');
  };

  const handleProcurementUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImpErr('');
    setImpFile(file.name);
    try {
      const { records } = await parseSpreadsheetFile(file);
      const parsed = validateProcurementImportRows(records);
      const matched = parsed.map((row) => {
        const lower = row.productName.toLowerCase();
        const hit = catalog.products.find(
          (p) =>
            p.name.toLowerCase().includes(lower) ||
            lower.split(/\s+/).filter((w) => w.length > 2).some((w) => p.name.toLowerCase().includes(w))
        );
        const offer = hit?.offers[0];
        return {
          ...row,
          matchedOfferId: offer?.id,
          matchedProductName: hit?.name,
        };
      });
      setImpRows(matched);
    } catch (err) {
      setImpErr(err instanceof Error ? err.message : 'Không thể đọc tệp.');
      setImpRows([]);
    }
  };

  const handleConfirmMatchedToCart = () => {
    let added = 0;
    impRows.forEach((r) => {
      if (!r.matchedOfferId || r.errors.length > 0) return;
      const prod = catalog.products.find((p) => p.offers.some((o) => o.id === r.matchedOfferId));
      const off = prod?.offers.find((o) => o.id === r.matchedOfferId);
      const sel = catalog.sellers.find((s) => s.id === off?.sellerId);
      if (prod && off && sel) {
        addToCart({
          offerId: off.id,
          productId: prod.id,
          productName: prod.name,
          sellerId: sel.id,
          sellerName: sel.name,
          channel: off.channel,
          unitPriceVnd: off.unitPriceVnd,
          qty: Math.max(off.moq, r.qty),
          moq: off.moq,
          deliveryFeeVnd: off.deliveryFeeVnd,
          invoiceIssuer: off.invoiceIssuer,
          warrantyProvider: off.warrantyProvider,
        });
        added++;
      }
    });
    if (added > 0) {
      toast(`Đã thêm ${added} mặt hàng khớp vào giỏ của ${activeOrg.name}.`, 'success');
    } else {
      toast('Không có mặt hàng nào khớp danh mục.', 'warning');
    }
  };

  const handleConvertUnmatchedToRfq = () => {
    const unmatched = impRows.filter((r) => !r.matchedOfferId && r.errors.length === 0);
    if (unmatched.length === 0) {
      toast('Tất cả dòng hợp lệ đều đã khớp danh mục.', 'info');
      return;
    }
    addRfq({
      title: `RFQ từ danh sách mua ${impFile || 'import'} (${unmatched.length} mặt hàng)`,
      type: 'multi_product',
      mode: 'sealed',
      buyerOrg: activeOrg.name,
      contactProtected: true,
      budgetVnd: unmatched.reduce((s, r) => s + r.budgetVnd, 0) || 15_000_000,
      deadline: '2027-01-25',
      itemSummary: unmatched.map((r) => `${r.qty} ${r.unit} ${r.productName}`).join('; '),
    });
    addSavedPurchaseList(
      `Danh sách ${impFile || new Date().toLocaleDateString('vi-VN')}`,
      impRows.map((r) => ({
        productName: r.productName,
        qty: r.qty,
        unit: r.unit,
        estimatedUnitVnd: r.qty > 0 ? Math.round(r.budgetVnd / r.qty) : 0,
        matchedOfferId: r.matchedOfferId,
      }))
    );
  };

  return (
    <div className="max-w-[1360px] mx-auto px-4 lg:px-6 py-8 space-y-6 pb-20">
      <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-semibold text-[#155EEF] uppercase tracking-wider">Buyer & Procurement Studio · /buyer</p>
          <h1 className="text-2xl font-bold text-[#101828]">Không gian Thu mua & Kiểm soát Ngân sách</h1>
          <p className="text-xs text-[#475467]">
            Cô lập dữ liệu theo tổ chức: <strong>{activeOrg.name}</strong> (MST: <span className="font-mono">{activeOrg.taxCode}</span>). Chuyển tổ chức để xác minh tách biệt đơn hàng, PR và danh sách mua.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'procurement', label: 'Procurement State Machine' },
            { id: 'import', label: 'Import CSV/XLSX' },
            { id: 'overview', label: 'Tổng quan giao dịch' },
            { id: 'policies', label: 'Chính sách mua hàng' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as typeof tab)}
              className={`h-9 px-3.5 text-xs font-semibold rounded-md border cursor-pointer ${
                tab === t.id ? 'bg-[#101828] text-white border-[#101828]' : 'bg-white border-[#D0D5DD] text-[#475467]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* TAB 1: PROCUREMENT STATE MACHINE */}
      {tab === 'procurement' && (
        <div className="space-y-6">
          <form onSubmit={handleCreatePr} className="bg-white border border-[#E4E7EC] rounded-lg p-5 grid sm:grid-cols-12 gap-3 text-xs items-end">
            <label className="sm:col-span-4 space-y-1 block">
              <span className="text-[#475467] font-medium">Tiêu đề Yêu cầu thu mua (PR)</span>
              <input value={prTitle} onChange={(e) => setPrTitle(e.target.value)} placeholder="VD: Mua 10 laptop cho đội Engineering" className="w-full h-9 px-3 border border-[#D0D5DD] rounded" />
            </label>
            <label className="sm:col-span-2 space-y-1 block">
              <span className="text-[#475467] font-medium">Phòng ban</span>
              <select value={prDept} onChange={(e) => setPrDept(e.target.value)} className="w-full h-9 px-2 border border-[#D0D5DD] rounded bg-white">
                {activeOrg.departments.map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
            </label>
            <label className="sm:col-span-2 space-y-1 block">
              <span className="text-[#475467] font-medium">Cost Center</span>
              <input value={prCostCenter} onChange={(e) => setPrCostCenter(e.target.value)} className="w-full h-9 px-3 border border-[#D0D5DD] rounded font-mono" />
            </label>
            <label className="sm:col-span-2 space-y-1 block">
              <span className="text-[#475467] font-medium">Dự toán (VND)</span>
              <input type="number" value={prAmount} onChange={(e) => setPrAmount(Number(e.target.value))} className="w-full h-9 px-3 border border-[#D0D5DD] rounded font-mono" />
            </label>
            <button type="submit" className="sm:col-span-2 h-9 bg-[#155EEF] text-white font-semibold rounded cursor-pointer">
              Tạo PR mới
            </button>
          </form>

          <div className="space-y-4">
            {procurementRequests.length === 0 ? (
              <div className="bg-white border border-[#E4E7EC] rounded-lg p-10 text-center text-xs text-[#667085]">
                Tổ chức <strong>{activeOrg.name}</strong> chưa có yêu cầu thu mua (PR) nào.
              </div>
            ) : (
              procurementRequests.map((pr) => {
                const meta = STATE_MACHINE_FLOW.find((s) => s.status === pr.status);
                return (
                  <article key={pr.id} className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-3">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="text-[11px] font-mono text-[#155EEF]">
                          {pr.id} · {pr.department} · {pr.costCenter}
                        </p>
                        <h3 className="text-sm font-bold text-[#101828] mt-0.5">{pr.title}</h3>
                        <p className="text-xs text-[#475467]">{pr.itemsSummary}</p>
                      </div>
                      <div className="text-right text-xs">
                        <p className="font-mono font-bold text-[#101828]">{formatVND(pr.totalEstimatedVnd)}</p>
                        <p className="text-[11px] text-[#667085]">Hạn mức: {formatVND(pr.budgetLimitVnd)}</p>
                        <p className="mt-1 font-semibold text-[#155EEF]">{meta?.label ?? pr.status}</p>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#E4E7EC]">
                      <div className="flex flex-wrap gap-1.5 text-[10px]">
                        {pr.history.slice(-4).map((h, i) => (
                          <span key={`${h.status}-${i}`} className="px-2 py-0.5 bg-[#F5F7FA] border border-[#E4E7EC] rounded text-[#475467]">
                            {h.status}
                          </span>
                        ))}
                      </div>
                      <div className="flex gap-2">
                        {meta?.next && (
                          <button
                            type="button"
                            onClick={() => transitionProcurementStatus(pr.id, meta.next!)}
                            className="h-8 px-3 bg-[#155EEF] text-white text-xs font-semibold rounded cursor-pointer"
                          >
                            {meta.nextLabel}
                          </button>
                        )}
                        {pr.status === 'pending_approval' && (
                          <button
                            type="button"
                            onClick={() => transitionProcurementStatus(pr.id, 'rejected', 'Từ chối trong kiểm duyệt DEMO')}
                            className="h-8 px-3 border border-[#D92D20] text-[#B42318] text-xs font-semibold rounded cursor-pointer"
                          >
                            Từ chối
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* TAB 2: CSV / XLSX PROCUREMENT LIST IMPORT */}
      {tab === 'import' && (
        <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-5 text-xs">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-[#101828] flex items-center gap-2">
                <FileSpreadsheet className="w-4 h-4 text-[#155EEF]" /> Tải lên danh sách thu mua (CSV / Excel .xlsx)
              </h2>
              <p className="text-[#667085] mt-0.5">
                Tự động đối chiếu với các sản phẩm/chào bán hiện có, gắn cờ mục chưa khớp và yêu cầu xác nhận trước khi tạo giỏ hàng hoặc RFQ.
              </p>
            </div>
            <button type="button" onClick={exportProcurementTemplateXlsx} className="h-8 px-3 border border-[#D0D5DD] rounded inline-flex items-center gap-1 cursor-pointer">
              <Download className="w-3.5 h-3.5" /> Tải tệp mẫu XLSX
            </button>
          </div>

          <label className="flex flex-col items-center justify-center p-8 border-2 border-dashed border-[#D0D5DD] rounded-lg bg-[#F5F7FA] hover:border-[#155EEF] cursor-pointer">
            <Upload className="w-6 h-6 text-[#155EEF] mb-2" />
            <span className="font-semibold text-[#101828]">{impFile || 'Chọn tệp danh sách mua (.csv hoặc .xlsx)'}</span>
            <input type="file" accept=".csv,.xlsx,.xls,.txt" onChange={handleProcurementUpload} className="sr-only" />
          </label>

          {impErr && <p className="text-[#B42318] font-medium">{impErr}</p>}

          {impRows.length > 0 && (
            <div className="space-y-4">
              <div className="overflow-x-auto border border-[#E4E7EC] rounded">
                <table className="w-full text-left text-xs min-w-[700px]">
                  <thead className="bg-[#F5F7FA] border-b border-[#E4E7EC] text-[#667085]">
                    <tr>
                      <th className="p-2.5">Sản phẩm yêu cầu</th>
                      <th className="p-2.5 text-right">SL / ĐVT</th>
                      <th className="p-2.5 text-right">Ngân sách</th>
                      <th className="p-2.5">Trạng thái khớp danh mục</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E4E7EC]">
                    {impRows.map((r) => (
                      <tr key={r.rowIndex}>
                        <td className="p-2.5">
                          <p className="font-semibold text-[#101828]">{r.productName}</p>
                          <p className="text-[11px] text-[#667085]">{r.spec} · Giao: {r.deliveryLocation}</p>
                        </td>
                        <td className="p-2.5 text-right font-mono">{r.qty} {r.unit}</td>
                        <td className="p-2.5 text-right font-mono">{formatVND(r.budgetVnd)}</td>
                        <td className="p-2.5">
                          {r.errors.length > 0 ? (
                            <span className="text-[#B42318] font-semibold inline-flex items-center gap-1"><ShieldAlert className="w-3.5 h-3.5" /> {r.errors.join(', ')}</span>
                          ) : r.matchedOfferId ? (
                            <span className="text-[#067647] font-semibold inline-flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5" /> Khớp: {r.matchedProductName}</span>
                          ) : (
                            <span className="text-[#B54708] font-semibold">Chưa khớp — Đề xuất gửi RFQ</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={handleConfirmMatchedToCart} className="h-9 px-4 bg-[#155EEF] text-white font-semibold rounded cursor-pointer">
                  Xác nhận đưa mục khớp vào giỏ hàng
                </button>
                <button type="button" onClick={handleConvertUnmatchedToRfq} className="h-9 px-4 bg-[#101828] text-white font-semibold rounded cursor-pointer">
                  Tạo RFQ cho mục chưa khớp & Lưu danh sách
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: ORG TRANSACTION OVERVIEW */}
      {tab === 'overview' && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Đơn hàng (Org)', value: orders.length, path: '/orders' },
            { label: 'Lịch dịch vụ', value: bookings.length, path: '/bookings' },
            { label: 'Hợp đồng thuê thiết bị', value: rentalOrders.length, path: '/bookings' },
            { label: 'Lịch xem mặt bằng', value: viewings.length, path: '/bookings' },
          ].map((k) => (
            <button key={k.label} type="button" onClick={() => navigate(k.path)} className="bg-white border border-[#E4E7EC] rounded-lg p-5 text-left hover:border-[#155EEF] cursor-pointer">
              <p className="text-xs text-[#667085]">{k.label}</p>
              <p className="text-2xl font-bold font-mono text-[#101828] mt-1">{k.value}</p>
            </button>
          ))}
          <div className="sm:col-span-2 lg:col-span-4 bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-3">
            <h2 className="text-sm font-bold text-[#101828] flex items-center gap-2"><ClipboardList className="w-4 h-4 text-[#155EEF]" /> Danh sách mua đã lưu ({savedPurchaseLists.length})</h2>
            <div className="divide-y divide-[#E4E7EC] text-xs">
              {savedPurchaseLists.map((l) => (
                <div key={l.id} className="py-2.5 flex justify-between">
                  <span className="font-medium text-[#101828]">{l.name}</span>
                  <span className="text-[#667085]">{l.items.length} mặt hàng</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: PURCHASING POLICIES */}
      {tab === 'policies' && (
        <div className="grid md:grid-cols-2 gap-5 text-xs">
          <div className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-2">
            <h2 className="text-sm font-bold text-[#101828]">Ngân sách & Ngưỡng phê duyệt ({activeOrg.name})</h2>
            <p>Ngân sách tháng: <strong className="font-mono">{formatVND(activeOrg.monthlyBudgetVnd)}</strong></p>
            <p>Đã sử dụng: <strong className="font-mono">{formatVND(activeOrg.usedBudgetVnd)}</strong></p>
            <p>Ngưỡng yêu cầu duyệt cấp Quản lý (PO Approval): <strong className="font-mono text-[#155EEF]">≥ 20.000.000 VND</strong></p>
            <p>Phòng ban áp dụng: {activeOrg.departments.join(' · ')}</p>
          </div>
          <div className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-2">
            <h2 className="text-sm font-bold text-[#101828]">Chính sách nhà cung cấp & Mua khẩn cấp</h2>
            <p>· Ưu tiên nhà cung cấp Official Mall & Nhà phân phối ủy quyền cho nhóm tài sản IT/Nội thất.</p>
            <p>· Bắt buộc xuất hóa đơn GTGT đầy đủ với đơn hàng trên 5.000.000 VND.</p>
            <p>· Quy trình cô lập dữ liệu DEMO phía trình duyệt (PostgreSQL RLS được cấu hình sẵn cho bản thương mại).</p>
          </div>
        </div>
      )}
    </div>
  );
}
