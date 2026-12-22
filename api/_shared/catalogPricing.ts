import crypto from 'crypto';

export const CATALOG_VERSION = '2026.12.v3';

export type ServerChannelType = 'mall' | 'factory' | 'trading' | 'clearance';

export interface ServerOfferRecord {
  offerId: string;
  productId: string;
  productName: string;
  sellerId: string;
  sellerName: string;
  sellerActive: boolean;
  offerActive: boolean;
  channel: ServerChannelType;
  currency: 'VND';
  unitPriceVnd: number;
  vatRatePercent: number;
  tiers: { minQty: number; unitPriceVnd: number }[];
  contractPriceVnd?: number;
  moq: number;
  stockQty: number;
  deliveryFeeVnd: number;
}

/**
 * Authoritative server-side offer registry (mirror of synthetic DEMO catalog).
 * Client-provided prices, totals, or commission rates are NEVER trusted.
 */
export const SERVER_OFFER_REGISTRY: Record<string, ServerOfferRecord> = {
  'off-e9-1': {
    offerId: 'off-e9-1',
    productId: 'prod-chair-e9',
    productName: 'Ghế công thái học lưới ErgoViet E9 Pro',
    sellerId: 'sel-ergo-official',
    sellerName: 'ErgoViet Official Store',
    sellerActive: true,
    offerActive: true,
    channel: 'mall',
    currency: 'VND',
    unitPriceVnd: 4_850_000,
    vatRatePercent: 8,
    tiers: [
      { minQty: 1, unitPriceVnd: 4_850_000 },
      { minQty: 10, unitPriceVnd: 4_450_000 },
      { minQty: 30, unitPriceVnd: 4_190_000 },
    ],
    moq: 1,
    stockQty: 185,
    deliveryFeeVnd: 0,
  },
  'off-e9-2': {
    offerId: 'off-e9-2',
    productId: 'prod-chair-e9',
    productName: 'Ghế công thái học lưới ErgoViet E9 Pro',
    sellerId: 'sel-saigon-dist',
    sellerName: 'NPP Thiết bị Văn phòng Gia Định',
    sellerActive: true,
    offerActive: true,
    channel: 'trading',
    currency: 'VND',
    unitPriceVnd: 4_690_000,
    vatRatePercent: 8,
    tiers: [
      { minQty: 5, unitPriceVnd: 4_550_000 },
      { minQty: 20, unitPriceVnd: 4_350_000 },
    ],
    moq: 5,
    stockQty: 64,
    deliveryFeeVnd: 150_000,
  },
  'off-e9-3': {
    offerId: 'off-e9-3',
    productId: 'prod-chair-e9',
    productName: 'Ghế công thái học lưới ErgoViet E9 Pro',
    sellerId: 'sel-circular',
    sellerName: 'Thu mua & Thanh lý VP Miền Nam',
    sellerActive: true,
    offerActive: true,
    channel: 'clearance',
    currency: 'VND',
    unitPriceVnd: 2_350_000,
    vatRatePercent: 8,
    tiers: [{ minQty: 1, unitPriceVnd: 2_350_000 }],
    moq: 1,
    stockQty: 18,
    deliveryFeeVnd: 120_000,
  },
  'off-desk-1': {
    offerId: 'off-desk-1',
    productId: 'prod-desk-mod4',
    productName: 'Cụm bàn làm việc module 4 chỗ An Phát OAK-120',
    sellerId: 'sel-anphat-factory',
    sellerName: 'Nội thất An Phát Direct Factory',
    sellerActive: true,
    offerActive: true,
    channel: 'factory',
    currency: 'VND',
    unitPriceVnd: 6_400_000,
    vatRatePercent: 8,
    tiers: [
      { minQty: 5, unitPriceVnd: 6_400_000 },
      { minQty: 15, unitPriceVnd: 5_850_000 },
      { minQty: 40, unitPriceVnd: 5_350_000 },
    ],
    moq: 5,
    stockQty: 120,
    deliveryFeeVnd: 450_000,
  },
  'off-desk-2': {
    offerId: 'off-desk-2',
    productId: 'prod-desk-mod4',
    productName: 'Cụm bàn làm việc module 4 chỗ An Phát OAK-120',
    sellerId: 'sel-circular',
    sellerName: 'Thu mua & Thanh lý VP Miền Nam',
    sellerActive: true,
    offerActive: true,
    channel: 'clearance',
    currency: 'VND',
    unitPriceVnd: 3_100_000,
    vatRatePercent: 8,
    tiers: [{ minQty: 1, unitPriceVnd: 3_100_000 }],
    moq: 1,
    stockQty: 9,
    deliveryFeeVnd: 350_000,
  },
  'off-paper-1': {
    offerId: 'off-paper-1',
    productId: 'prod-paper-a4',
    productName: 'Giấy in A4 Mekong 80gsm (Thùng 5 ram)',
    sellerId: 'sel-saigon-dist',
    sellerName: 'NPP Thiết bị Văn phòng Gia Định',
    sellerActive: true,
    offerActive: true,
    channel: 'mall',
    currency: 'VND',
    unitPriceVnd: 365_000,
    vatRatePercent: 8,
    tiers: [
      { minQty: 1, unitPriceVnd: 365_000 },
      { minQty: 20, unitPriceVnd: 342_000 },
      { minQty: 100, unitPriceVnd: 325_000 },
    ],
    moq: 2,
    stockQty: 1400,
    deliveryFeeVnd: 0,
  },
  'off-paper-2': {
    offerId: 'off-paper-2',
    productId: 'prod-paper-a4',
    productName: 'Giấy in A4 Mekong 80gsm (Thùng 5 ram)',
    sellerId: 'sel-hanoi-trading',
    sellerName: 'Thương mại Văn phòng Thăng Long',
    sellerActive: true,
    offerActive: true,
    channel: 'trading',
    currency: 'VND',
    unitPriceVnd: 358_000,
    vatRatePercent: 8,
    tiers: [
      { minQty: 10, unitPriceVnd: 339_000 },
      { minQty: 50, unitPriceVnd: 329_000 },
    ],
    contractPriceVnd: 335_000,
    moq: 5,
    stockQty: 920,
    deliveryFeeVnd: 45_000,
  },
  'off-coffee-1': {
    offerId: 'off-coffee-1',
    productId: 'prod-coffee-roar',
    productName: 'Cà phê hạt rang mộc ROAR Office Blend (Gói 1kg)',
    sellerId: 'sel-ergo-official',
    sellerName: 'ErgoViet Official Store',
    sellerActive: true,
    offerActive: true,
    channel: 'mall',
    currency: 'VND',
    unitPriceVnd: 285_000,
    vatRatePercent: 8,
    tiers: [
      { minQty: 1, unitPriceVnd: 285_000 },
      { minQty: 10, unitPriceVnd: 255_000 },
      { minQty: 50, unitPriceVnd: 232_000 },
    ],
    moq: 2,
    stockQty: 640,
    deliveryFeeVnd: 0,
  },
  'off-wifi-1': {
    offerId: 'off-wifi-1',
    productId: 'prod-ap-wifi6',
    productName: 'Bộ phát Wi-Fi 6 doanh nghiệp SinoTech AX3000',
    sellerId: 'sel-saigon-dist',
    sellerName: 'NPP Thiết bị Văn phòng Gia Định',
    sellerActive: true,
    offerActive: true,
    channel: 'mall',
    currency: 'VND',
    unitPriceVnd: 2_690_000,
    vatRatePercent: 10,
    tiers: [
      { minQty: 1, unitPriceVnd: 2_690_000 },
      { minQty: 5, unitPriceVnd: 2_490_000 },
    ],
    moq: 1,
    stockQty: 95,
    deliveryFeeVnd: 0,
  },
  'off-polo-1': {
    offerId: 'off-polo-1',
    productId: 'prod-uniform-polo',
    productName: 'Áo Polo đồng phục doanh nghiệp thêu logo (OEM)',
    sellerId: 'sel-anphat-factory',
    sellerName: 'Nội thất An Phát Direct Factory',
    sellerActive: true,
    offerActive: true,
    channel: 'factory',
    currency: 'VND',
    unitPriceVnd: 138_000,
    vatRatePercent: 8,
    tiers: [
      { minQty: 50, unitPriceVnd: 138_000 },
      { minQty: 200, unitPriceVnd: 118_000 },
      { minQty: 500, unitPriceVnd: 102_000 },
    ],
    moq: 50,
    stockQty: 5000,
    deliveryFeeVnd: 200_000,
  },
  'off-combo-1': {
    offerId: 'off-combo-1',
    productId: 'prod-pantry-combo',
    productName: 'Gói vật tư tiêu hao Pantry & Vệ sinh (50 nhân sự)',
    sellerId: 'sel-hanoi-trading',
    sellerName: 'Thương mại Văn phòng Thăng Long',
    sellerActive: true,
    offerActive: true,
    channel: 'trading',
    currency: 'VND',
    unitPriceVnd: 2_890_000,
    vatRatePercent: 8,
    tiers: [
      { minQty: 1, unitPriceVnd: 2_890_000 },
      { minQty: 6, unitPriceVnd: 2_690_000 },
    ],
    moq: 1,
    stockQty: 150,
    deliveryFeeVnd: 0,
  },
  'off-locker-1': {
    offerId: 'off-locker-1',
    productId: 'prod-locker-steel',
    productName: 'Tủ hồ sơ sắt sơn tĩnh điện 2 cánh kính (Thanh lý lô)',
    sellerId: 'sel-circular',
    sellerName: 'Thu mua & Thanh lý VP Miền Nam',
    sellerActive: true,
    offerActive: true,
    channel: 'clearance',
    currency: 'VND',
    unitPriceVnd: 1_450_000,
    vatRatePercent: 8,
    tiers: [{ minQty: 1, unitPriceVnd: 1_450_000 }],
    moq: 1,
    stockQty: 14,
    deliveryFeeVnd: 180_000,
  },
};

export const DEFAULT_CHANNEL_FEE_RATES: Record<ServerChannelType, number> = {
  factory: 2.0,
  mall: 3.5,
  trading: 5.0,
  clearance: 4.0,
};

export interface OrderLineInput {
  offerId: string;
  qty: number;
}

export interface ValidatedSubOrder {
  subOrderId: string;
  sellerId: string;
  sellerName: string;
  channel: ServerChannelType;
  subtotalVnd: number;
  vatVnd: number;
  deliveryFeeVnd: number;
  commissionRatePercent: number;
  commissionVnd: number;
  items: {
    offerId: string;
    productId: string;
    productName: string;
    qty: number;
    appliedUnitPriceVnd: number;
    lineSubtotalVnd: number;
    vatRatePercent: number;
  }[];
}

export interface OrderValidationResult {
  ok: boolean;
  status: number;
  error?: string;
  code?: string;
  subOrders?: ValidatedSubOrder[];
  totalGmvVnd?: number;
  totalVatVnd?: number;
  totalDeliveryVnd?: number;
  totalCommissionVnd?: number;
  grandTotalVnd?: number;
  requiresApproval?: boolean;
  currency?: 'VND';
  catalogVersion?: string;
}

export function createStrongId(prefix: string): string {
  return `${prefix}-${crypto.randomUUID().replace(/-/g, '').slice(0, 12).toUpperCase()}`;
}

/**
 * Computes a deterministic SHA-256 fingerprint for an order payload so conflicting
 * requests reusing the same idempotencyKey are rejected with HTTP 409.
 */
export function computeOrderFingerprint(currency: string, items: { offerId: string; qty: number }[]): string {
  const normalized = [...items]
    .map((x) => ({ offerId: x.offerId.trim(), qty: Number(x.qty) }))
    .sort((a, b) => a.offerId.localeCompare(b.offerId) || a.qty - b.qty);
  return crypto
    .createHash('sha256')
    .update(JSON.stringify({ currency, items: normalized }))
    .digest('hex');
}

function resolveTierPrice(offer: ServerOfferRecord, qty: number): number {
  let price = offer.unitPriceVnd;
  for (const t of offer.tiers) {
    if (qty >= t.minQty && t.unitPriceVnd < price) {
      price = t.unitPriceVnd;
    }
  }
  if (offer.contractPriceVnd && offer.contractPriceVnd < price) {
    return offer.contractPriceVnd;
  }
  return price;
}

export function validateAndPriceOrder(input: {
  items?: unknown;
  currency?: unknown;
  discountCode?: unknown;
}): OrderValidationResult {
  if (input.currency !== undefined && input.currency !== 'VND') {
    return {
      ok: false,
      status: 400,
      code: 'UNSUPPORTED_CURRENCY',
      error: 'Only VND is supported in the current demonstration environment.',
    };
  }

  if (!Array.isArray(input.items) || input.items.length === 0) {
    return {
      ok: false,
      status: 400,
      code: 'EMPTY_ITEMS',
      error: 'Order items array is required and cannot be empty.',
    };
  }

  if (input.items.length > 50) {
    return {
      ok: false,
      status: 400,
      code: 'TOO_MANY_ITEMS',
      error: 'Maximum 50 line items allowed per demo order.',
    };
  }

  // First pass: validate basic shape and aggregate duplicate offerId lines to prevent stock/MOQ bypass
  const aggregatedQty = new Map<string, number>();
  for (let i = 0; i < input.items.length; i++) {
    const raw = input.items[i] as Partial<OrderLineInput>;
    if (!raw || typeof raw.offerId !== 'string' || !raw.offerId.trim()) {
      return { ok: false, status: 400, code: 'INVALID_OFFER_ID', error: `Line ${i + 1}: valid offerId is required.` };
    }
    const offerId = raw.offerId.trim();
    const qty = Number(raw.qty);
    if (!Number.isInteger(qty) || qty <= 0) {
      return { ok: false, status: 400, code: 'INVALID_QTY', error: `Offer "${offerId}": quantity must be a positive integer.` };
    }
    aggregatedQty.set(offerId, (aggregatedQty.get(offerId) ?? 0) + qty);
  }

  const bySeller = new Map<string, ValidatedSubOrder>();

  for (const [offerId, qty] of aggregatedQty.entries()) {
    const offer = SERVER_OFFER_REGISTRY[offerId];
    if (!offer) {
      return { ok: false, status: 404, code: 'OFFER_NOT_FOUND', error: `Offer "${offerId}" was not found.` };
    }
    if (!offer.sellerActive || !offer.offerActive) {
      return { ok: false, status: 409, code: 'OFFER_UNAVAILABLE', error: `Offer "${offerId}" is inactive.` };
    }
    if (qty < offer.moq) {
      return { ok: false, status: 400, code: 'BELOW_MOQ', error: `Offer "${offerId}" requires MOQ of ${offer.moq}.` };
    }
    if (qty > offer.stockQty) {
      return {
        ok: false,
        status: 409,
        code: 'INSUFFICIENT_STOCK',
        error: `Offer "${offerId}" total aggregated quantity (${qty}) exceeds available stock (${offer.stockQty}).`,
      };
    }

    const appliedUnitPriceVnd = resolveTierPrice(offer, qty);
    const lineSubtotalVnd = appliedUnitPriceVnd * qty;
    const lineVatVnd = Math.round((lineSubtotalVnd * offer.vatRatePercent) / 100);

    let sub = bySeller.get(offer.sellerId);
    if (!sub) {
      sub = {
        subOrderId: createStrongId(`SUB-${offer.sellerId.slice(-4).toUpperCase()}`),
        sellerId: offer.sellerId,
        sellerName: offer.sellerName,
        channel: offer.channel,
        subtotalVnd: 0,
        vatVnd: 0,
        deliveryFeeVnd: 0,
        commissionRatePercent: DEFAULT_CHANNEL_FEE_RATES[offer.channel],
        commissionVnd: 0,
        items: [],
      };
      bySeller.set(offer.sellerId, sub);
    }

    sub.subtotalVnd += lineSubtotalVnd;
    sub.vatVnd += lineVatVnd;
    sub.deliveryFeeVnd = Math.max(sub.deliveryFeeVnd, offer.deliveryFeeVnd);
    sub.items.push({
      offerId: offer.offerId,
      productId: offer.productId,
      productName: offer.productName,
      qty,
      appliedUnitPriceVnd,
      lineSubtotalVnd,
      vatRatePercent: offer.vatRatePercent,
    });
  }

  let totalGmvVnd = 0;
  let totalVatVnd = 0;
  let totalDeliveryVnd = 0;
  let totalCommissionVnd = 0;
  const subOrders = Array.from(bySeller.values());

  for (const sub of subOrders) {
    sub.commissionVnd = Math.round((sub.subtotalVnd * sub.commissionRatePercent) / 100);
    totalGmvVnd += sub.subtotalVnd;
    totalVatVnd += sub.vatVnd;
    totalDeliveryVnd += sub.deliveryFeeVnd;
    totalCommissionVnd += sub.commissionVnd;
  }

  const grandTotalVnd = totalGmvVnd + totalVatVnd + totalDeliveryVnd;

  return {
    ok: true,
    status: 201,
    subOrders,
    totalGmvVnd,
    totalVatVnd,
    totalDeliveryVnd,
    totalCommissionVnd,
    grandTotalVnd,
    requiresApproval: totalGmvVnd >= 20_000_000,
    currency: 'VND',
    catalogVersion: CATALOG_VERSION,
  };
}
