import { useState } from 'react';
import { Calculator } from 'lucide-react';
import { formatVND } from '../lib/tokens';
import { QrCodeSvg } from '../components/QrCodeSvg';

type ToolId =
  | 'office_cost'
  | 'area'
  | 'setup_budget'
  | 'rent_vs_buy'
  | 'vat'
  | 'reorder'
  | 'qr_gen'
  | 'checklist';

export function ToolsCenterView() {
  const [active, setActive] = useState<ToolId>('office_cost');

  // Shared calculator states
  const [headcount, setHeadcount] = useState(40);
  const [rentPerM2, setRentPerM2] = useState(550_000);
  const [areaM2, setAreaM2] = useState(280);
  const [vatBase, setVatBase] = useState(100_000_000);
  const [vatRate, setVatRate] = useState(8);
  const [dailyUsage, setDailyUsage] = useState(4);
  const [leadDays, setLeadDays] = useState(5);
  const [safetyDays, setSafetyDays] = useState(3);
  const [qrText, setQrText] = useState('BBX-AST-2027-0001');
  const [buyPrice, setBuyPrice] = useState(36_000_000);
  const [rentMonthly, setRentMonthly] = useState(1_850_000);
  const [horizonMonths, setHorizonMonths] = useState(24);
  const [checkedTasks, setCheckedTasks] = useState<Record<number, boolean>>({ 0: true });

  const tools: { id: ToolId; label: string }[] = [
    { id: 'office_cost', label: 'Chi phí văn phòng' },
    { id: 'area', label: 'Diện tích tiêu chuẩn' },
    { id: 'setup_budget', label: 'Dự toán Setup' },
    { id: 'rent_vs_buy', label: 'Thuê vs Mua' },
    { id: 'vat', label: 'Tính thuế VAT (8%/10%)' },
    { id: 'reorder', label: 'Điểm đặt lại (ROP)' },
    { id: 'qr_gen', label: 'Tạo mã QR tài sản' },
    { id: 'checklist', label: 'Checklist chuyển VP' },
  ];

  const movingChecklist = [
    'Khảo sát mặt bằng mới, hạ tầng điện mạng và PCCC',
    'Ký biên bản thanh lý hoặc gia hạn mặt bằng cũ',
    'Đặt dịch vụ chuyển văn phòng & đóng gói ngoài giờ',
    'Kiểm kê tài sản bằng mã QR trước khi bốc xếp',
    'Chuyển địa chỉ đăng ký kinh doanh và hóa đơn điện tử',
    'Tổng vệ sinh và nghiệm thu bàn giao sàn mới',
  ];

  return (
    <div className="max-w-[1360px] mx-auto px-4 lg:px-6 py-8 space-y-6 pb-20">
      <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-2">
        <h1 className="text-2xl font-bold text-[#101828] flex items-center gap-2">
          <Calculator className="w-5 h-5 text-[#155EEF]" />
          BIZBOX Tools Center — Công cụ Doanh nghiệp Miễn phí
        </h1>
        <p className="text-sm text-[#475467]">
          Tiện ích tính toán nhanh phục vụ thu mua, hành chính và lập kế hoạch văn phòng — sử dụng tự do không cần trả phí thuê bao.
        </p>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {tools.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setActive(t.id)}
            className={`px-3 py-1.5 text-xs font-medium rounded border cursor-pointer ${
              active === t.id ? 'bg-[#155EEF] text-white border-[#155EEF]' : 'bg-white border-[#D0D5DD] text-[#475467]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 max-w-3xl space-y-5">
        {active === 'office_cost' && (
          <div className="space-y-4 text-xs">
            <h2 className="text-base font-bold text-[#101828]">Ước tính chi phí thuê & vận hành văn phòng hàng tháng</h2>
            <div className="grid sm:grid-cols-3 gap-3">
              <label className="space-y-1"><span className="text-[#475467]">Diện tích (m²)</span><input type="number" value={areaM2} onChange={(e) => setAreaM2(Number(e.target.value) || 0)} className="w-full h-9 px-3 border border-[#D0D5DD] rounded font-mono" /></label>
              <label className="space-y-1"><span className="text-[#475467]">Giá thuê/m² (VND)</span><input type="number" value={rentPerM2} onChange={(e) => setRentPerM2(Number(e.target.value) || 0)} className="w-full h-9 px-3 border border-[#D0D5DD] rounded font-mono" /></label>
              <label className="space-y-1"><span className="text-[#475467]">Nhân sự</span><input type="number" value={headcount} onChange={(e) => setHeadcount(Math.max(1, Number(e.target.value) || 1))} className="w-full h-9 px-3 border border-[#D0D5DD] rounded font-mono" /></label>
            </div>
            <div className="grid sm:grid-cols-2 gap-4 pt-2">
              <div className="p-4 bg-[#F5F7FA] border border-[#E4E7EC] rounded">
                <p className="text-[#667085]">Tiền thuê ước tính/tháng</p>
                <p className="text-xl font-bold font-mono tabular-nums mt-1">{formatVND(areaM2 * rentPerM2)}</p>
              </div>
              <div className="p-4 bg-[#F5F7FA] border border-[#E4E7EC] rounded">
                <p className="text-[#667085]">Chi phí thuê / nhân sự</p>
                <p className="text-xl font-bold font-mono tabular-nums text-[#155EEF] mt-1">{formatVND((areaM2 * rentPerM2) / headcount)}</p>
              </div>
            </div>
          </div>
        )}

        {active === 'area' && (
          <div className="space-y-4 text-xs">
            <h2 className="text-base font-bold text-[#101828]">Tính diện tích văn phòng đề xuất</h2>
            <label className="block space-y-1 max-w-xs"><span className="text-[#475467]">Số lượng nhân sự dự kiến</span><input type="number" value={headcount} onChange={(e) => setHeadcount(Math.max(1, Number(e.target.value) || 1))} className="w-full h-9 px-3 border border-[#D0D5DD] rounded font-mono" /></label>
            <div className="grid sm:grid-cols-3 gap-4">
              <div className="p-4 bg-[#F5F7FA] border border-[#E4E7EC] rounded"><p className="text-[#667085]">Tối ưu (6 m²/người)</p><p className="text-lg font-bold font-mono mt-1">{headcount * 6} m²</p></div>
              <div className="p-4 bg-[#F5F7FA] border border-[#155EEF] rounded"><p className="text-[#155EEF]">Tiêu chuẩn (7.5 m²/người)</p><p className="text-lg font-bold font-mono mt-1">{Math.round(headcount * 7.5)} m²</p></div>
              <div className="p-4 bg-[#F5F7FA] border border-[#E4E7EC] rounded"><p className="text-[#667085]">Rộng rãi (10 m²/người)</p><p className="text-lg font-bold font-mono mt-1">{headcount * 10} m²</p></div>
            </div>
          </div>
        )}

        {active === 'setup_budget' && (
          <div className="space-y-4 text-xs">
            <h2 className="text-base font-bold text-[#101828]">Ước tính nhanh ngân sách Setup văn phòng</h2>
            <label className="block space-y-1 max-w-xs"><span className="text-[#475467]">Số chỗ ngồi</span><input type="number" value={headcount} onChange={(e) => setHeadcount(Math.max(1, Number(e.target.value) || 1))} className="w-full h-9 px-3 border border-[#D0D5DD] rounded font-mono" /></label>
            <div className="grid sm:grid-cols-3 gap-4">
              <div className="p-4 bg-[#F5F7FA] rounded border border-[#E4E7EC]"><p className="text-[#667085]">Tiết kiệm (7.5 tr/người)</p><p className="font-bold font-mono text-base mt-1">{formatVND(headcount * 7_500_000)}</p></div>
              <div className="p-4 bg-[#F5F7FA] rounded border border-[#155EEF]"><p className="text-[#155EEF]">Tiêu chuẩn (10.5 tr/người)</p><p className="font-bold font-mono text-base mt-1">{formatVND(headcount * 10_500_000)}</p></div>
              <div className="p-4 bg-[#F5F7FA] rounded border border-[#E4E7EC]"><p className="text-[#667085]">Cao cấp (16 tr/người)</p><p className="font-bold font-mono text-base mt-1">{formatVND(headcount * 16_000_000)}</p></div>
            </div>
          </div>
        )}

        {active === 'rent_vs_buy' && (
          <div className="space-y-4 text-xs">
            <h2 className="text-base font-bold text-[#101828]">So sánh Thuê vs Mua thiết bị</h2>
            <div className="grid sm:grid-cols-3 gap-3">
              <label className="space-y-1"><span className="text-[#475467]">Giá mua mới (VND)</span><input type="number" value={buyPrice} onChange={(e) => setBuyPrice(Number(e.target.value) || 0)} className="w-full h-9 px-3 border border-[#D0D5DD] rounded font-mono" /></label>
              <label className="space-y-1"><span className="text-[#475467]">Giá thuê/tháng (VND)</span><input type="number" value={rentMonthly} onChange={(e) => setRentMonthly(Number(e.target.value) || 0)} className="w-full h-9 px-3 border border-[#D0D5DD] rounded font-mono" /></label>
              <label className="space-y-1"><span className="text-[#475467]">Kỳ hạn xét (tháng)</span><input type="number" value={horizonMonths} onChange={(e) => setHorizonMonths(Math.max(1, Number(e.target.value) || 1))} className="w-full h-9 px-3 border border-[#D0D5DD] rounded font-mono" /></label>
            </div>
            <div className="p-4 bg-[#F5F7FA] border border-[#E4E7EC] rounded space-y-1.5">
              <p>Tổng chi phí thuê trong {horizonMonths} tháng: <strong className="font-mono">{formatVND(rentMonthly * horizonMonths)}</strong></p>
              <p>Điểm hòa vốn mua vs thuê: <strong className="font-mono">{(buyPrice / Math.max(1, rentMonthly)).toFixed(1)} tháng</strong></p>
              <p className="text-[#155EEF] font-semibold">
                {rentMonthly * horizonMonths < buyPrice ? 'Gợi ý: Thuê tiết kiệm dòng tiền hơn trong kỳ hạn này.' : 'Gợi ý: Mua đứt hiệu quả hơn về chi phí sở hữu dài hạn.'}
              </p>
            </div>
          </div>
        )}

        {active === 'vat' && (
          <div className="space-y-4 text-xs">
            <h2 className="text-base font-bold text-[#101828]">Máy tính thuế GTGT (VAT)</h2>
            <div className="grid sm:grid-cols-2 gap-3">
              <label className="space-y-1"><span className="text-[#475467]">Giá trị trước thuế (VND)</span><input type="number" value={vatBase} onChange={(e) => setVatBase(Number(e.target.value) || 0)} className="w-full h-9 px-3 border border-[#D0D5DD] rounded font-mono" /></label>
              <label className="space-y-1"><span className="text-[#475467]">Thuế suất</span><select value={vatRate} onChange={(e) => setVatRate(Number(e.target.value))} className="w-full h-9 px-3 border border-[#D0D5DD] rounded bg-white"><option value={8}>8%</option><option value={10}>10%</option></select></label>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="p-4 bg-[#F5F7FA] rounded border border-[#E4E7EC]"><p className="text-[#667085]">Tiền thuế VAT ({vatRate}%)</p><p className="font-bold font-mono text-lg mt-1">{formatVND((vatBase * vatRate) / 100)}</p></div>
              <div className="p-4 bg-[#F5F7FA] rounded border border-[#155EEF]"><p className="text-[#155EEF]">Tổng thanh toán sau thuế</p><p className="font-bold font-mono text-lg mt-1">{formatVND(vatBase + (vatBase * vatRate) / 100)}</p></div>
            </div>
          </div>
        )}

        {active === 'reorder' && (
          <div className="space-y-4 text-xs">
            <h2 className="text-base font-bold text-[#101828]">Tính điểm đặt lại hàng tồn (Reorder Point)</h2>
            <div className="grid sm:grid-cols-3 gap-3">
              <label className="space-y-1"><span className="text-[#475467]">Tiêu thụ TB/ngày</span><input type="number" value={dailyUsage} onChange={(e) => setDailyUsage(Number(e.target.value) || 0)} className="w-full h-9 px-3 border border-[#D0D5DD] rounded font-mono" /></label>
              <label className="space-y-1"><span className="text-[#475467]">Thời gian giao (ngày)</span><input type="number" value={leadDays} onChange={(e) => setLeadDays(Number(e.target.value) || 0)} className="w-full h-9 px-3 border border-[#D0D5DD] rounded font-mono" /></label>
              <label className="space-y-1"><span className="text-[#475467]">Tồn an toàn (ngày)</span><input type="number" value={safetyDays} onChange={(e) => setSafetyDays(Number(e.target.value) || 0)} className="w-full h-9 px-3 border border-[#D0D5DD] rounded font-mono" /></label>
            </div>
            <div className="p-4 bg-[#F5F7FA] border border-[#155EEF] rounded">
              <p className="text-[#667085]">Ngưỡng cảnh báo đặt lại (ROP):</p>
              <p className="text-2xl font-bold font-mono text-[#155EEF] mt-1">{dailyUsage * (leadDays + safetyDays)} đơn vị</p>
            </div>
          </div>
        )}

        {active === 'qr_gen' && (
          <div className="space-y-4 text-xs">
            <h2 className="text-base font-bold text-[#101828]">Tạo nhãn QR quản lý tài sản văn phòng</h2>
            <input type="text" value={qrText} onChange={(e) => setQrText(e.target.value)} className="w-full max-w-sm h-9 px-3 border border-[#D0D5DD] rounded font-mono" />
            <div className="p-5 bg-[#F5F7FA] border border-[#E4E7EC] rounded inline-flex flex-col items-center gap-2">
              <QrCodeSvg code={qrText || 'BIZBOX'} size={120} />
              <span className="font-mono font-semibold text-[#101828]">{qrText || 'BIZBOX'}</span>
            </div>
          </div>
        )}

        {active === 'checklist' && (
          <div className="space-y-3 text-xs">
            <h2 className="text-base font-bold text-[#101828]">Checklist chuyển văn phòng doanh nghiệp</h2>
            <div className="divide-y divide-[#E4E7EC]">
              {movingChecklist.map((task, idx) => (
                <label key={task} className="flex items-center gap-3 py-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(checkedTasks[idx])}
                    onChange={() => setCheckedTasks((prev) => ({ ...prev, [idx]: !prev[idx] }))}
                  />
                  <span className={checkedTasks[idx] ? 'line-through text-[#667085]' : 'text-[#101828] font-medium'}>{task}</span>
                </label>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
