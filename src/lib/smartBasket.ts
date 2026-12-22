import type { CanonicalProduct, CartItem, Seller, SellerOffer } from '../data/types';
import { resolveUnitPrice } from './pricing';

export type SmartBasketPriority =
  | 'lowest_cost'
  | 'fastest_delivery'
  | 'fewest_suppliers'
  | 'official_only'
  | 'best_warranty';

export interface SmartBasketRecommendation {
  productId: string;
  productName: string;
  qty: number;
  currentOfferId: string;
  currentLandedCost: number;
  recommendedOffer: SellerOffer;
  recommendedSeller: Seller;
  recommendedUnitPrice: number;
  recommendedLandedCost: number;
  reason: string;
}

export interface SmartBasketResult {
  priority: SmartBasketPriority;
  baselineTotalVnd: number;
  optimizedTotalVnd: number;
  deltaVnd: number;
  supplierCountBefore: number;
  supplierCountAfter: number;
  withinBudget: boolean;
  items: SmartBasketRecommendation[];
  tradeOffNote: string;
}

function parseDeliveryMaxDays(str: string): number {
  const nums = str.match(/\d+/g);
  if (!nums || nums.length === 0) return 5;
  return Number(nums[nums.length - 1]);
}

export function optimizeSmartBasket(
  cart: CartItem[],
  products: CanonicalProduct[],
  sellers: Seller[],
  priority: SmartBasketPriority,
  budgetLimitVnd?: number
): SmartBasketResult {
  if (cart.length === 0) {
    return {
      priority,
      baselineTotalVnd: 0,
      optimizedTotalVnd: 0,
      deltaVnd: 0,
      supplierCountBefore: 0,
      supplierCountAfter: 0,
      withinBudget: true,
      items: [],
      tradeOffNote: 'Thêm ít nhất 1 sản phẩm vào giỏ hàng để chạy tối ưu hóa.',
    };
  }

  const sellerMap = new Map(sellers.map((s) => [s.id, s]));
  const baselineTotalVnd = cart.reduce(
    (s, i) => s + i.unitPriceVnd * i.qty + i.deliveryFeeVnd,
    0
  );
  const supplierCountBefore = new Set(cart.map((c) => c.sellerId)).size;

  // Count seller frequency across all candidates to support fewest_suppliers
  const sellerCoverage = new Map<string, number>();
  for (const item of cart) {
    const product = products.find((p) => p.id === item.productId);
    if (!product) continue;
    for (const o of product.offers) {
      sellerCoverage.set(o.sellerId, (sellerCoverage.get(o.sellerId) ?? 0) + 1);
    }
  }

  const recommendations: SmartBasketRecommendation[] = [];

  for (const item of cart) {
    const product = products.find((p) => p.id === item.productId);
    if (!product) continue;

    let candidates = product.offers.filter((o) => item.qty >= o.moq && item.qty <= o.stockQty);
    if (priority === 'official_only') {
      const mallOnly = candidates.filter((o) => o.channel === 'mall');
      if (mallOnly.length > 0) candidates = mallOnly;
    }
    if (candidates.length === 0) {
      candidates = product.offers.filter((o) => o.id === item.offerId);
    }

    const scoreOffer = (o: SellerOffer) => {
      const unit = resolveUnitPrice(o.unitPriceVnd, o.tiers, item.qty, o.contractPriceVnd);
      const landed = unit * item.qty + o.deliveryFeeVnd;
      if (priority === 'lowest_cost') return landed;
      if (priority === 'fastest_delivery') return parseDeliveryMaxDays(o.estimatedDeliveryDays) * 1_000_000 + landed * 0.001;
      if (priority === 'best_warranty') return -o.warrantyMonths * 1_000_000 + landed * 0.001;
      if (priority === 'fewest_suppliers') return -(sellerCoverage.get(o.sellerId) ?? 0) * 10_000_000 + landed * 0.001;
      return o.channel === 'mall' ? landed : landed + 100_000_000;
    };

    const sorted = [...candidates].sort((a, b) => scoreOffer(a) - scoreOffer(b));
    const best = sorted[0];
    const bestSeller = sellerMap.get(best.sellerId) ?? sellers[0];
    const bestUnit = resolveUnitPrice(best.unitPriceVnd, best.tiers, item.qty, best.contractPriceVnd);
    const bestLanded = bestUnit * item.qty + best.deliveryFeeVnd;
    const currentLanded = item.unitPriceVnd * item.qty + item.deliveryFeeVnd;

    let reason = 'Giữ nguyên đề xuất hiện tại.';
    if (best.id !== item.offerId) {
      if (priority === 'lowest_cost') reason = 'Tổng chi phí thực tế (hàng + giao) thấp hơn.';
      else if (priority === 'fastest_delivery') reason = `Giao nhanh dự kiến ${best.estimatedDeliveryDays}.`;
      else if (priority === 'best_warranty') reason = `Thời gian bảo hành dài hơn (${best.warrantyMonths} tháng).`;
      else if (priority === 'fewest_suppliers') reason = 'Gộp chung nhà bán để giảm số đơn con và phí giao.';
      else if (priority === 'official_only') reason = 'Chuyển sang kênh Official Mall chính hãng.';
    }

    recommendations.push({
      productId: product.id,
      productName: product.name,
      qty: item.qty,
      currentOfferId: item.offerId,
      currentLandedCost: currentLanded,
      recommendedOffer: best,
      recommendedSeller: bestSeller,
      recommendedUnitPrice: bestUnit,
      recommendedLandedCost: bestLanded,
      reason,
    });
  }

  const optimizedTotalVnd = recommendations.reduce((s, r) => s + r.recommendedLandedCost, 0);
  const deltaVnd = optimizedTotalVnd - baselineTotalVnd;
  const supplierCountAfter = new Set(recommendations.map((r) => r.recommendedOffer.sellerId)).size;
  const withinBudget = budgetLimitVnd ? optimizedTotalVnd <= budgetLimitVnd : true;

  const tradeOffNote =
    priority === 'lowest_cost'
      ? 'Ưu tiên tổng chi phí thấp nhất có thể bao gồm cả hàng thanh lý Grade A/B nếu đủ tồn kho.'
      : priority === 'official_only'
      ? 'Chỉ chọn gian hàng Official Mall có xác thực, chi phí có thể cao hơn hàng thanh lý hoặc mua sỉ.'
      : priority === 'best_warranty'
      ? 'Tối ưu thời hạn bảo hành chính hãng thay vì đơn giá thấp nhất.'
      : priority === 'fastest_delivery'
      ? 'Ưu tiên nhà bán có kho giao nhanh nhất.'
      : 'Gộp đơn giảm số lượng nhà cung cấp và hóa đơn kế toán cần đối chiếu.';

  return {
    priority,
    baselineTotalVnd,
    optimizedTotalVnd,
    deltaVnd,
    supplierCountBefore,
    supplierCountAfter,
    withinBudget,
    items: recommendations,
    tradeOffNote,
  };
}
