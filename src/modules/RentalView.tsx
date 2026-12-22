import { useState } from 'react';
import { Monitor } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatVND } from '../lib/tokens';
import { SafeImage } from '../components/SafeImage';

export function RentalView() {
  const { catalog, addRentalOrder, navigate } = useApp();
  const [monthsMap, setMonthsMap] = useState<Record<string, number>>({});
  const [qtyMap, setQtyMap] = useState<Record<string, number>>({});

  return (
    <div className="max-w-[1360px] mx-auto px-4 lg:px-6 py-8 space-y-6 pb-20">
      <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-2">
        <h1 className="text-2xl font-bold text-[#101828]">BIZBOX Rental — Thuê Thiết bị Văn phòng & Sự kiện</h1>
        <p className="text-sm text-[#475467]">
          Quản lý kỳ hạn thuê, tiền đặt cọc (không tính hoa hồng lên tiền cọc), giao nhận lắp đặt, bảo trì định kỳ, gia hạn và biên bản kiểm tra hoàn trả.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-5">
        {catalog.rentals.map((item) => {
          const months = monthsMap[item.id] ?? 3;
          const qty = qtyMap[item.id] ?? 1;
          const monthlyTotal = item.monthlyRateVnd * qty;
          const depositTotal = item.depositVnd * qty;

          return (
            <article key={item.id} className="bg-white border border-[#E4E7EC] rounded-lg overflow-hidden flex flex-col">
              <div className="aspect-[16/9] bg-[#F5F7FA] border-b border-[#E4E7EC] overflow-hidden">
                <SafeImage src={item.imageUrl} alt={item.name} fallbackLabel={item.name} />
              </div>
              <div className="p-5 space-y-3 flex-1 flex flex-col">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[11px] font-medium text-[#155EEF]">{item.category} · {item.providerName}</p>
                    <h2 className="text-base font-bold text-[#101828] mt-0.5">{item.name}</h2>
                  </div>
                  <Monitor className="w-4 h-4 text-[#667085] shrink-0 mt-1" />
                </div>
                <p className="text-xs text-[#475467]">{item.specs}</p>
                <p className="text-[11px] text-[#667085]">
                  Sẵn sàng: {item.availableQty} bộ · Tình trạng: {item.condition} · {item.maintenanceIncluded ? 'Đã bao gồm bảo trì' : 'Tự bảo trì'}
                </p>

                <div className="grid grid-cols-2 gap-3 bg-[#F5F7FA] p-3 rounded border border-[#E4E7EC] text-xs">
                  <label className="space-y-1 block">
                    <span className="text-[#667085] block">Số lượng thiết bị</span>
                    <input
                      type="number"
                      min={1}
                      max={item.availableQty}
                      value={qty}
                      onChange={(e) =>
                        setQtyMap((prev) => ({ ...prev, [item.id]: Math.max(1, Number(e.target.value) || 1) }))
                      }
                      className="w-full h-8 px-2 bg-white border border-[#D0D5DD] rounded font-mono tabular-nums"
                    />
                  </label>
                  <label className="space-y-1 block">
                    <span className="text-[#667085] block">Thời gian thuê (tháng)</span>
                    <input
                      type="number"
                      min={1}
                      max={36}
                      value={months}
                      onChange={(e) =>
                        setMonthsMap((prev) => ({ ...prev, [item.id]: Math.max(1, Number(e.target.value) || 1) }))
                      }
                      className="w-full h-8 px-2 bg-white border border-[#D0D5DD] rounded font-mono tabular-nums"
                    />
                  </label>
                </div>

                <div className="mt-auto pt-3 border-t border-[#E4E7EC] flex flex-wrap items-center justify-between gap-3">
                  <div className="text-xs">
                    <p className="font-mono tabular-nums font-bold text-[#101828]">
                      {formatVND(monthlyTotal)}/tháng <span className="font-normal text-[#667085]">({formatVND(item.dailyRateVnd)}/ngày)</span>
                    </p>
                    <p className="text-[11px] text-[#667085] font-mono tabular-nums">
                      Cọc thiết bị hoàn lại: {formatVND(depositTotal)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => navigate(`/rental/${item.id}`)}
                      className="h-9 px-3 border border-[#D0D5DD] text-[#101828] text-xs font-medium rounded-md hover:border-[#155EEF] cursor-pointer"
                    >
                      Chi tiết
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        addRentalOrder({
                          equipmentId: item.id,
                          equipmentName: item.name,
                          qty,
                          months,
                          monthlyTotalVnd: monthlyTotal,
                          depositVnd: depositTotal,
                          startDate: '2027-01-10',
                        })
                      }
                      className="h-9 px-4 bg-[#155EEF] text-white text-xs font-semibold rounded-md hover:bg-[#104BC4] cursor-pointer"
                    >
                      Tạo yêu cầu thuê (DEMO)
                    </button>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
