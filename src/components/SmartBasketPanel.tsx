import { useMemo, useState } from 'react';
import { SlidersHorizontal } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { optimizeSmartBasket, type SmartBasketPriority } from '../lib/smartBasket';
import { formatVND } from '../lib/tokens';
import { getChannelLabel } from '../lib/statusLabels';
import type { Locale } from '../data/types';

const SMART_COPY: Record<
  Locale,
  {
    empty: string;
    heading: string;
    priorities: Record<SmartBasketPriority, string>;
    budgetLabel: string;
    budgetPlaceholder: string;
    baseline: string;
    optimized: string;
    delta: string;
    unchanged: string;
    supplierCount: string;
    overBudget: (amount: string) => string;
    recommended: string;
    apply: string;
  }
> = {
  vi: {
    empty: 'Thêm sản phẩm vào giỏ hàng để chạy tối ưu theo chi phí, tốc độ giao hàng, số lượng nhà bán hoặc bảo hành.',
    heading: 'Tối ưu giỏ hàng tự động',
    priorities: {
      lowest_cost: 'Chi phí thấp nhất',
      fastest_delivery: 'Giao nhanh nhất',
      fewest_suppliers: 'Ít nhà bán nhất',
      official_only: 'Chỉ gian hàng chính hãng',
      best_warranty: 'Bảo hành tốt nhất',
    },
    budgetLabel: 'Giới hạn ngân sách (VND, tùy chọn)',
    budgetPlaceholder: 'Ví dụ: 15000000',
    baseline: 'Giỏ hàng hiện tại:',
    optimized: 'Sau khi tối ưu:',
    delta: 'Chênh lệch:',
    unchanged: 'Không thay đổi',
    supplierCount: 'Số nhà cung cấp:',
    overBudget: (amount) => `Vượt ngưỡng ngân sách đã đặt (${amount}).`,
    recommended: 'Đề xuất:',
    apply: 'Áp dụng phương án tối ưu',
  },
  en: {
    empty: 'Add items to your cart to optimize by cost, delivery speed, supplier count, or warranty.',
    heading: 'Smart Basket Optimizer',
    priorities: {
      lowest_cost: 'Lowest cost',
      fastest_delivery: 'Fastest delivery',
      fewest_suppliers: 'Fewest suppliers',
      official_only: 'Official Mall only',
      best_warranty: 'Best warranty',
    },
    budgetLabel: 'Budget limit (VND, optional)',
    budgetPlaceholder: 'e.g. 15000000',
    baseline: 'Current basket:',
    optimized: 'Optimized basket:',
    delta: 'Difference:',
    unchanged: 'No change',
    supplierCount: 'Suppliers:',
    overBudget: (amount) => `Exceeds configured budget limit (${amount}).`,
    recommended: 'Recommended:',
    apply: 'Apply optimized basket',
  },
  zh: {
    empty: '将商品加入采购车后，可按成本、配送速度、供应商数量或质保条件进行智能优化。',
    heading: '智能配单优化',
    priorities: {
      lowest_cost: '成本最低',
      fastest_delivery: '配送最快',
      fewest_suppliers: '供应商最少',
      official_only: '仅限官方商城',
      best_warranty: '质保最优',
    },
    budgetLabel: '预算上限（VND，可选）',
    budgetPlaceholder: '例如：15000000',
    baseline: '当前采购车：',
    optimized: '优化后总额：',
    delta: '差额：',
    unchanged: '无变化',
    supplierCount: '供应商数量：',
    overBudget: (amount) => `超出设定预算上限（${amount}）。`,
    recommended: '推荐：',
    apply: '应用优化方案',
  },
  ja: {
    empty: 'カートに商品を追加すると、価格・納期・サプライヤー数・保証で最適化できます。',
    heading: '購買バスケット最適化',
    priorities: {
      lowest_cost: '最安コスト',
      fastest_delivery: '最短納期',
      fewest_suppliers: '取引先最小',
      official_only: '公式モールのみ',
      best_warranty: '保証重視',
    },
    budgetLabel: '予算上限（VND・任意）',
    budgetPlaceholder: '例：15000000',
    baseline: '現在のカート：',
    optimized: '最適化後：',
    delta: '差額：',
    unchanged: '変更なし',
    supplierCount: 'サプライヤー数：',
    overBudget: (amount) => `設定予算の上限（${amount}）を超えています。`,
    recommended: '推奨：',
    apply: '最適化案を適用',
  },
  ko: {
    empty: '장바구니에 상품을 담으면 비용, 배송 속도, 공급업체 수 또는 보증 기준으로 최적화할 수 있습니다.',
    heading: '장바구니 자동 최적화',
    priorities: {
      lowest_cost: '최저 비용',
      fastest_delivery: '최단 배송',
      fewest_suppliers: '최소 공급업체',
      official_only: '공식 브랜드 몰 전용',
      best_warranty: '최고 보증 조건',
    },
    budgetLabel: '예산 한도 (VND, 선택 사항)',
    budgetPlaceholder: '예: 15000000',
    baseline: '현재 장바구니:',
    optimized: '최적화 후:',
    delta: '차이:',
    unchanged: '변경 없음',
    supplierCount: '공급업체 수:',
    overBudget: (amount) => `설정한 예산 한도(${amount})를 초과합니다.`,
    recommended: '추천:',
    apply: '최적화 구성 적용',
  },
};

export function SmartBasketPanel() {
  const { cart, catalog, replaceCartWithItems, locale } = useApp();
  const c = SMART_COPY[locale] ?? SMART_COPY.vi;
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
    const nextCart = result.items.map((rec) => ({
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
    })).filter((x) => x.qty >= x.moq);
    if (nextCart.length > 0) replaceCartWithItems(nextCart);
  };

  if (cart.length === 0) {
    return (
      <div className="p-4 bg-[#F5F7FA] border border-[#E4E7EC] rounded-lg text-xs text-[#667085] text-center">
        {c.empty}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 text-xs font-bold text-[#101828]">
        <SlidersHorizontal className="w-4 h-4 text-[#155EEF]" />
        <span>{c.heading}</span>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {(['lowest_cost', 'fastest_delivery', 'fewest_suppliers', 'official_only', 'best_warranty'] as SmartBasketPriority[]).map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => setPriority(p)}
            className={`px-2.5 py-1 text-[11px] font-medium rounded border cursor-pointer ${
              priority === p
                ? 'bg-[#155EEF] text-white border-[#155EEF]'
                : 'bg-white border-[#D0D5DD] text-[#475467]'
            }`}
          >
            {c.priorities[p]}
          </button>
        ))}
      </div>

      <div className="text-xs">
        <label className="block text-[#475467] mb-1">{c.budgetLabel}</label>
        <input
          type="number"
          value={budgetLimit}
          onChange={(e) => setBudgetLimit(e.target.value)}
          placeholder={c.budgetPlaceholder}
          className="w-full h-8 px-2.5 border border-[#D0D5DD] rounded font-mono"
        />
      </div>

      <div className="p-3.5 bg-[#F5F7FA] border border-[#E4E7EC] rounded-lg space-y-2 text-xs">
        <div className="flex justify-between">
          <span className="text-[#475467]">{c.baseline}</span>
          <span className="font-mono tabular-nums">{formatVND(result.baselineTotalVnd)}</span>
        </div>
        <div className="flex justify-between font-bold text-[#101828]">
          <span>{c.optimized}</span>
          <span className="font-mono tabular-nums text-[#155EEF]">{formatVND(result.optimizedTotalVnd)}</span>
        </div>
        <div className="flex justify-between text-[11px] text-[#667085]">
          <span>{c.delta}</span>
          <span className={`font-mono tabular-nums font-semibold ${result.deltaVnd < 0 ? 'text-[#067647]' : 'text-[#475467]'}`}>
            {result.deltaVnd === 0 ? c.unchanged : `${result.deltaVnd > 0 ? '+' : ''}${formatVND(result.deltaVnd)}`}
          </span>
        </div>
        <div className="flex justify-between text-[11px] text-[#667085]">
          <span>{c.supplierCount}</span>
          <span className="font-mono">{result.supplierCountBefore} → {result.supplierCountAfter}</span>
        </div>
        {!result.withinBudget && (
          <p className="text-[11px] font-semibold text-[#B42318]">
            {c.overBudget(formatVND(Number(budgetLimit)))}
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
              {c.recommended} <strong>{rec.recommendedSeller.name}</strong> ({getChannelLabel(rec.recommendedOffer.channel, locale)})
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
        {c.apply}
      </button>
    </div>
  );
}
