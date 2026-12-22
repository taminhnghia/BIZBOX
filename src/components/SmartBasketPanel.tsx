import { useMemo, useState } from 'react';
import { SlidersHorizontal } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { optimizeSmartBasket, type SmartBasketPriority } from '../lib/smartBasket';
import { formatVND } from '../lib/tokens';

export function SmartBasketPanel() {
  const { cart, catalog, replaceCartWithItems } = useApp();
  const [priority, setPriority] = useState<SmartBasketPriority>('lowest_cost');
  const [budgetLimit, setBudgetLimit] = useState<string>('');

  const result = useMemo(
    () =>
      optimizeSmartBasket(
        cart,
        catalog.products,
        catalog.sellers,
        priority,
        budgetLimit ? Number(budgetLimit) : undefined
      ),
    [cart, catalog.products, catalog.sellers, priority, budgetLimit]
  );

  const handleApply = () => {
    const nextCart = result.items.map((rec) => {
      return {
        offerId: rec.recommendedOffer.id,
        productId: rec.productId,
        productName: rec.productName,
        sellerId: rec.recommendedOffer.sellerId,
        sellerName: rec.recommendedSeller.name,
        channel: rec.recommendedOffer.channel,
        unitPriceVnd: rec.recommendedUnitPrice,
        qty: rec.qty,
        moq: rec.recommendedOffer.moq,
        deliveryFeeVnd: rec.recommendedOffer.deliveryFeeVnd,
        invoiceIssuer: rec.recommendedOffer.invoiceIssuer,
        warrantyProvider: rec.recommendedOffer.warrantyProvider,
      };
    }).filter((x) => x.qty >= x.moq);
    if (nextCart.length > 0) replaceCartWithItems(nextCart);
  };

  if (cart.length === 0) {
    return (
      <div className="p-4 bg-[#F5F7FA] border border-[#E4E7EC] rounded-lg text-xs text-[#667085] text-center">
        Thêm sản phẩm vào giỏ hàng để chạy tối ưu hóa Smart Basket theo giá, tốc độ giao, số lượng nhà bán hoặc bảo hành.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 text-xs font-bold text-[#101828]">
        <SlidersHorizontal className="w-4 h-4 text-[#155EEF]" />
        <span>Tối ưu giỏ hàng (Smart Basket)</span>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {[
          { id: 'lowest_cost', label: 'Chi phí thấp nhất' },
          { id: 'fastest_delivery', label: 'Giao nhanh nhất' },
          { id: 'fewest_suppliers', label: 'Ít nhà bán nhất' },
          { id: 'official_only', label: 'Chỉ Official Mall' },
          { id: 'best_warranty', label: 'Bảo hành tốt nhất' },
        ].map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => setPriority(p.id as SmartBasketPriority)}
            className={`px-2.5 py-1 text-[11px] font-medium rounded border cursor-pointer ${
              priority === p.id
                ? 'bg-[#155EEF] text-white border-[#155EEF]'
                : 'bg-white border-[#D0D5DD] text-[#475467]'
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="text-xs">
        <label className="block text-[#475467] mb-1">Giới hạn ngân sách (VND, tùy chọn)</label>
        <input
          type="number"
          value={budgetLimit}
          onChange={(e) => setBudgetLimit(e.target.value)}
          placeholder="VD: 15000000"
          className="w-full h-8 px-2.5 border border-[#D0D5DD] rounded font-mono"
        />
      </div>

      <div className="p-3.5 bg-[#F5F7FA] border border-[#E4E7EC] rounded-lg space-y-2 text-xs">
        <div className="flex justify-between">
          <span className="text-[#475467]">Giỏ hiện tại (baseline):</span>
          <span className="font-mono tabular-nums">{formatVND(result.baselineTotalVnd)}</span>
        </div>
        <div className="flex justify-between font-bold text-[#101828]">
          <span>Sau tối ưu:</span>
          <span className="font-mono tabular-nums text-[#155EEF]">{formatVND(result.optimizedTotalVnd)}</span>
        </div>
        <div className="flex justify-between text-[11px] text-[#667085]">
          <span>Chênh lệch:</span>
          <span className={`font-mono tabular-nums font-semibold ${result.deltaVnd < 0 ? 'text-[#067647]' : 'text-[#475467]'}`}>
            {result.deltaVnd === 0 ? 'Không thay đổi' : `${result.deltaVnd > 0 ? '+' : ''}${formatVND(result.deltaVnd)}`}
          </span>
        </div>
        <div className="flex justify-between text-[11px] text-[#667085]">
          <span>Số nhà cung cấp:</span>
          <span className="font-mono">{result.supplierCountBefore} → {result.supplierCountAfter}</span>
        </div>
        {!result.withinBudget && (
          <p className="text-[11px] font-semibold text-[#B42318]">
            Vượt ngưỡng ngân sách đã đặt ({formatVND(Number(budgetLimit))}).
          </p>
        )}
        <p className="text-[11px] text-[#475467] pt-1 border-t border-[#E4E7EC]">
          {result.tradeOffNote}
        </p>
      </div>

      <div className="divide-y divide-[#E4E7EC] border border-[#E4E7EC] rounded-lg">
        {result.items.map((rec) => (
          <div key={rec.productId} className="p-3 text-xs space-y-1">
            <p className="font-semibold text-[#101828]">{rec.productName}</p>
            <p className="text-[#475467]">
              Đề xuất: <strong>{rec.recommendedSeller.name}</strong> ({rec.recommendedOffer.channel.toUpperCase()})
            </p>
            <p className="text-[11px] text-[#667085]">{rec.reason}</p>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={handleApply}
        className="w-full h-9 bg-[#101828] text-white text-xs font-semibold rounded-md hover:bg-[#1D2939] cursor-pointer"
      >
        Áp dụng phương án Smart Basket
      </button>
    </div>
  );
}
