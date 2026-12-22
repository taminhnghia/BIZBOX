import { useState } from 'react';
import { CheckCircle2, Layers } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatVND } from '../lib/tokens';

export function SetupView() {
  const { catalog, addRfq, setActiveNav } = useApp();
  const [selectedTemplateId, setSelectedTemplateId] = useState(catalog.setupTemplates[0].id);
  const [headcount, setHeadcount] = useState(30);
  const [areaM2, setAreaM2] = useState(210);
  const [location, setLocation] = useState('TP. Hồ Chí Minh');
  const [targetDate, setTargetDate] = useState('2027-03-01');

  const template = catalog.setupTemplates.find((t) => t.id === selectedTemplateId) ?? catalog.setupTemplates[0];
  const scaleFactor = headcount / template.targetHeadcount;
  const computedItems = template.items.map((item) => {
    const scaledQty = item.group === 'Cleaning' || item.group === 'Air Conditioning'
      ? Math.max(1, Math.round(item.qty))
      : Math.max(1, Math.round(item.qty * scaleFactor));
    return { ...item, scaledQty, lineTotal: scaledQty * item.unitCostVnd };
  });
  const totalEstimate = computedItems.reduce((s, i) => s + i.lineTotal, 0);

  const handleConvertToRfq = () => {
    addRfq({
      title: `Dự án Setup Văn phòng ${headcount} nhân sự · ${areaM2}m² (${template.style})`,
      type: 'project',
      mode: 'survey',
      buyerOrg: `Doanh nghiệp tại ${location}`,
      contactProtected: true,
      budgetVnd: totalEstimate,
      deadline: targetDate,
      itemSummary: computedItems.map((i) => `${i.scaledQty}× ${i.item}`).join(' · '),
    });
    setActiveNav('rfq');
  };

  return (
    <div className="max-w-[1360px] mx-auto px-4 lg:px-6 py-8 space-y-6 pb-20">
      <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-2">
        <h1 className="text-2xl font-bold text-[#101828]">BIZBOX Setup — Dự án Thiết lập Văn phòng Trọn gói</h1>
        <p className="text-sm text-[#475467]">
          Tự động sinh cấu hình hạng mục nội thất, IT, mạng, máy lạnh, pantry, cây xanh, an ninh & tổng vệ sinh theo diện tích, nhân sự và ngân sách.
        </p>
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-4">
          <h2 className="text-sm font-bold text-[#101828] flex items-center gap-2">
            <Layers className="w-4 h-4 text-[#155EEF]" />
            Thông số văn phòng mục tiêu
          </h2>

          <div className="space-y-3 text-xs">
            <div>
              <label className="block font-medium text-[#101828] mb-1">Gói phong cách tham chiếu</label>
              <select
                value={selectedTemplateId}
                onChange={(e) => setSelectedTemplateId(e.target.value)}
                className="w-full h-9 px-3 border border-[#D0D5DD] rounded-md bg-white"
              >
                {catalog.setupTemplates.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-medium text-[#101828] mb-1">Số lượng nhân sự: {headcount}</label>
              <input
                type="range"
                min={10}
                max={120}
                step={5}
                value={headcount}
                onChange={(e) => {
                  const hc = Number(e.target.value);
                  setHeadcount(hc);
                  setAreaM2(hc * 7);
                }}
                className="w-full accent-[#155EEF]"
              />
            </div>
            <div>
              <label className="block font-medium text-[#101828] mb-1">Diện tích (m²)</label>
              <input
                type="number"
                value={areaM2}
                onChange={(e) => setAreaM2(Math.max(40, Number(e.target.value) || 40))}
                className="w-full h-9 px-3 border border-[#D0D5DD] rounded-md font-mono"
              />
            </div>
            <div>
              <label className="block font-medium text-[#101828] mb-1">Địa điểm</label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full h-9 px-3 border border-[#D0D5DD] rounded-md"
              />
            </div>
            <div>
              <label className="block font-medium text-[#101828] mb-1">Ngày khai trương dự kiến</label>
              <input
                type="date"
                value={targetDate}
                onChange={(e) => setTargetDate(e.target.value)}
                className="w-full h-9 px-3 border border-[#D0D5DD] rounded-md"
              />
            </div>
          </div>

          <div className="p-4 bg-[#F5F7FA] border border-[#E4E7EC] rounded-md space-y-1 text-xs">
            <p className="text-[#667085]">Dự toán trọn gói (DEMO)</p>
            <p className="text-xl font-bold font-mono tabular-nums text-[#155EEF]">
              {formatVND(totalEstimate)}
            </p>
            <p className="text-[11px] text-[#667085]">
              Trung bình {formatVND(totalEstimate / Math.max(1, headcount))}/nhân sự · Tiến độ ~{template.leadTimeDays} ngày
            </p>
          </div>

          <button
            type="button"
            onClick={handleConvertToRfq}
            className="w-full h-10 bg-[#155EEF] text-white text-xs font-semibold rounded-md hover:bg-[#104BC4] cursor-pointer"
          >
            Chuyển cấu hình thành RFQ dự án
          </button>
        </div>

        <div className="lg:col-span-8 bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-5 overflow-x-auto">
          <h2 className="text-base font-bold text-[#101828]">Danh mục hạng mục đề xuất</h2>
          <table className="w-full text-xs text-left min-w-[540px]">
            <thead className="border-b border-[#E4E7EC] text-[#667085]">
              <tr>
                <th className="py-2 pr-3 font-medium">Nhóm</th>
                <th className="py-2 px-3 font-medium">Hạng mục</th>
                <th className="py-2 px-3 text-right font-medium">Số lượng</th>
                <th className="py-2 px-3 text-right font-medium">Đơn giá dự kiến</th>
                <th className="py-2 pl-3 text-right font-semibold text-[#101828]">Thành tiền</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4E7EC]">
              {computedItems.map((i) => (
                <tr key={i.item}>
                  <td className="py-3 pr-3 font-medium text-[#155EEF]">{i.group}</td>
                  <td className="py-3 px-3 text-[#101828]">{i.item}</td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums">{i.scaledQty}</td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums">{formatVND(i.unitCostVnd)}</td>
                  <td className="py-3 pl-3 text-right font-mono tabular-nums font-semibold">{formatVND(i.lineTotal)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="pt-4 border-t border-[#E4E7EC]">
            <h3 className="text-sm font-bold text-[#101828] mb-3">Mốc bàn giao & nghiệm thu dự kiến</h3>
            <div className="grid sm:grid-cols-4 gap-3 text-xs">
              {[
                { step: '01. Khảo sát & Layout', note: 'Ngày 1–3' },
                { step: '02. Sản xuất & Đặt hàng', note: 'Ngày 4–10' },
                { step: '03. Lắp đặt M&E / IT', note: 'Ngày 11–13' },
                { step: '04. Vệ sinh & Bàn giao', note: `Ngày ${template.leadTimeDays}` },
              ].map((m) => (
                <div key={m.step} className="p-3 bg-[#F5F7FA] border border-[#E4E7EC] rounded">
                  <CheckCircle2 className="w-4 h-4 text-[#067647] mb-1" />
                  <p className="font-semibold text-[#101828]">{m.step}</p>
                  <p className="text-[11px] text-[#667085]">{m.note}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
