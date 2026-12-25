import { useMemo, useState } from 'react';
import { ArrowRight, CheckSquare, FileText, Sparkles, Square } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { parseOneRequestText } from '../lib/oneRequestParser';

const SAMPLE_BRIEFS = [
  'Cần tìm văn phòng 25 người tại Quận 3, mua 25 ghế công thái học, thuê máy photocopy A3 và vệ sinh định kỳ cuối tuần',
  'Mở chi nhánh mới ở TP.HCM cho 50 nhân sự, khoảng 300 m2, setup bàn module, Wi-Fi doanh nghiệp và cung cấp giấy A4, cà phê pantry hàng tháng',
  'Chuyển văn phòng từ Quận 1 sang Quận 7, cải tạo nhẹ 180 m2, thuê 10 laptop cho dự án 3 tháng',
];

export function OneRequestView() {
  const { addRfq, activeOrg, navigate, toast } = useApp();
  const [brief, setBrief] = useState(SAMPLE_BRIEFS[0]);
  const [disabledIds, setDisabledIds] = useState<string[]>([]);
  const [submittedCode, setSubmittedCode] = useState<string | null>(null);

  const parsed = useMemo(() => parseOneRequestText(brief), [brief]);
  const selectedItems = parsed.items.filter((i) => !disabledIds.includes(i.id));

  const toggleItem = (id: string) => {
    setDisabledIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleSubmitUnifiedRfq = () => {
    if (selectedItems.length === 0) {
      toast('Vui lòng chọn ít nhất 1 hạng mục trước khi tạo yêu cầu.', 'warning');
      return;
    }
    addRfq({
      title: `Một yêu cầu: ${selectedItems.map((i) => i.categoryLabel).join(' + ')}`,
      type: 'project',
      mode: 'open',
      buyerOrg: activeOrg.name,
      contactProtected: true,
      budgetVnd: (parsed.detectedHeadcount ?? 20) * 12_000_000,
      deadline: '2027-01-30',
      itemSummary: selectedItems.map((i) => `${i.title} (${i.quantityHint})`).join('; '),
    });
    const code = `REQ-${Date.now().toString().slice(-5)}`;
    setSubmittedCode(code);
    toast('Đã tạo yêu cầu báo giá đa hạng mục từ Một yêu cầu (chế độ trải nghiệm)', 'success');
  };

  return (
    <div className="max-w-[1160px] mx-auto px-4 lg:px-6 py-8 space-y-6 pb-20">
      <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-2">
        <p className="text-xs font-semibold text-[#155EEF] inline-flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5" />
          BIZBOX Một yêu cầu · Một đầu vào, nhiều giải pháp
        </p>
        <h1 className="text-2xl font-bold text-[#101828]">
          Mô tả nhu cầu bằng ngôn ngữ tự nhiên — tự động tách hạng mục
        </h1>
        <p className="text-sm text-[#475467] max-w-3xl">
          Bộ phân tách từ khóa nội bộ (chạy ngay trong trình duyệt, không cần khóa kết nối trả phí) giúp tách một nhu cầu tổng hợp thành các yêu cầu con về văn phòng, nội thất, sản phẩm, dịch vụ và thuê thiết bị để bạn xác nhận trước khi gửi yêu cầu báo giá.
        </p>
      </div>

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-6 bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-4">
          <label className="block space-y-2">
            <span className="text-sm font-bold text-[#101828]">Nhập nhu cầu của doanh nghiệp</span>
            <textarea
              rows={5}
              value={brief}
              onChange={(e) => {
                setBrief(e.target.value);
                setDisabledIds([]);
                setSubmittedCode(null);
              }}
              placeholder="Ví dụ: Mở văn phòng 30 người tại Quận 1, cần bàn ghế, máy in thuê, vệ sinh định kỳ..."
              className="w-full p-3.5 text-sm bg-[#F5F7FA] border border-[#D0D5DD] rounded-md text-[#101828] focus:bg-white focus:border-[#155EEF] focus:outline-none leading-relaxed"
            />
          </label>

          <div className="space-y-2">
            <p className="text-xs font-medium text-[#667085]">Gợi ý kịch bản mẫu (chọn nhanh):</p>
            <div className="space-y-2">
              {SAMPLE_BRIEFS.map((sample) => (
                <button
                  key={sample}
                  type="button"
                  onClick={() => {
                    setBrief(sample);
                    setDisabledIds([]);
                    setSubmittedCode(null);
                  }}
                  className="w-full text-left p-3 text-xs text-[#475467] bg-[#F5F7FA] border border-[#E4E7EC] rounded-md hover:border-[#155EEF] hover:text-[#101828] transition-colors cursor-pointer"
                >
                  {sample}
                </button>
              ))}
            </div>
          </div>

          {(parsed.detectedHeadcount || parsed.detectedAreaM2 || parsed.detectedLocation) && (
            <div className="pt-3 border-t border-[#E4E7EC] flex flex-wrap gap-x-5 gap-y-2 text-xs text-[#475467]">
              {parsed.detectedHeadcount && (
                <span>Quy mô: <strong className="text-[#101828] tabular-nums">{parsed.detectedHeadcount} người</strong></span>
              )}
              {parsed.detectedAreaM2 && (
                <span>Diện tích: <strong className="text-[#101828] tabular-nums">{parsed.detectedAreaM2} m²</strong></span>
              )}
              {parsed.detectedLocation && (
                <span>Khu vực: <strong className="text-[#101828]">{parsed.detectedLocation}</strong></span>
              )}
            </div>
          )}
        </section>

        <section className="lg:col-span-6 bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-bold text-[#101828]">
              Hạng mục đã bóc tách ({selectedItems.length}/{parsed.items.length})
            </h2>
            <span className="text-[11px] text-[#667085]">Chờ bạn xác nhận</span>
          </div>

          <div className="divide-y divide-[#E4E7EC]">
            {parsed.items.map((item) => {
              const checked = !disabledIds.includes(item.id);
              return (
                <div key={item.id} className="py-3.5 flex items-start gap-3">
                  <button
                    type="button"
                    onClick={() => toggleItem(item.id)}
                    className="mt-0.5 text-[#155EEF] shrink-0 cursor-pointer"
                    aria-label={checked ? `Bỏ chọn ${item.title}` : `Chọn ${item.title}`}
                  >
                    {checked ? <CheckSquare className="w-4 h-4" /> : <Square className="w-4 h-4 text-[#98A2B3]" />}
                  </button>
                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold text-[#155EEF]">{item.categoryLabel}</span>
                      <span className="text-[11px] font-mono text-[#475467] tabular-nums">{item.quantityHint}</span>
                    </div>
                    <p className={`text-sm font-semibold ${checked ? 'text-[#101828]' : 'text-[#98A2B3] line-through'}`}>
                      {item.title}
                    </p>
                    <p className="text-xs text-[#667085]">{item.estimatedNote}</p>
                    <button
                      type="button"
                      onClick={() => navigate(item.suggestedRoute)}
                      className="text-xs font-medium text-[#155EEF] hover:underline inline-flex items-center gap-1 cursor-pointer"
                    >
                      Mở phân hệ tương ứng ({item.suggestedRoute})
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="pt-3 border-t border-[#E4E7EC] flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={handleSubmitUnifiedRfq}
              className="h-10 px-5 bg-[#155EEF] text-white text-xs font-semibold rounded-md hover:bg-[#104BC4] inline-flex items-center gap-2 cursor-pointer"
            >
              <FileText className="w-4 h-4" />
              Xác nhận & Tạo RFQ tổng hợp (DEMO)
            </button>
            <button
              type="button"
              onClick={() => navigate('/rfq')}
              className="text-xs font-semibold text-[#475467] hover:text-[#155EEF] cursor-pointer"
            >
              Xem danh sách RFQ
            </button>
          </div>

          {submittedCode && (
            <div className="p-3.5 bg-[#ECFDF3] border border-[#ABEFC6] rounded-md text-xs text-[#067647] space-y-1">
              <p className="font-semibold">Đã tạo thành công bản nháp RFQ tổng hợp ({submittedCode}).</p>
              <p>Thông tin liên hệ của {activeOrg.name} được bảo vệ cho tới khi bạn duyệt nhà cung cấp báo giá.</p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
