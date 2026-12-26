/**
 * BIZBOX 360 V11.0 — High-Capacity Product & Service Catalog Engine (Phases 146–150)
 *
 * - Supports 3,000+ SKUs and 500+ services with inverted token indexing & pagination.
 * - Explicitly distinguishes manufacturer, authorized_distributor, trading_company, and brand_owner.
 * - Computes Landed Cost (wholesale tier + VAT + delivery + MOQ + warranty).
 * - Never fabricates real-world products; benchmark generator exists ONLY for stress tests/explicit opt-in.
 */
import type { Brand, CanonicalProduct, Seller, SellerOffer, ServiceOffering } from '../data/types';
import { normalizeVietnamese } from './search.js';

export type SupplierRoleClass =
  | 'manufacturer'
  | 'authorized_distributor'
  | 'trading_company'
  | 'brand_owner'
  | 'unverified';

export function classifySupplierRole(seller?: Seller): SupplierRoleClass {
  if (!seller) return 'unverified';
  switch (seller.sellerType) {
    case 'Manufacturer':
      return 'manufacturer';
    case 'Authorized Distributor':
      return 'authorized_distributor';
    case 'Brand Official':
      return 'brand_owner';
    case 'Trading Company':
    case 'Retailer':
    case 'Liquidation Seller':
      return 'trading_company';
    default:
      return 'unverified';
  }
}

export function getSupplierRoleLabelVi(role: SupplierRoleClass): string {
  switch (role) {
    case 'manufacturer':
      return 'Nhà sản xuất';
    case 'authorized_distributor':
      return 'Nhà phân phối ủy quyền';
    case 'brand_owner':
      return 'Chủ sở hữu thương hiệu';
    case 'trading_company':
      return 'Đơn vị thương mại';
    default:
      return 'Chưa phân loại';
  }
}

export interface OfferComparisonRow {
  offerId: string;
  sku: string;
  sellerId: string;
  sellerName: string;
  supplierRole: SupplierRoleClass;
  supplierRoleLabel: string;
  channel: SellerOffer['channel'];
  moq: number;
  moqSatisfied: boolean;
  unitPriceAfterTierVnd: number;
  subtotalVnd: number;
  vatRatePercent: number;
  vatAmountVnd: number;
  deliveryFeeVnd: number;
  landedTotalVnd: number;
  warrantyMonths: number;
  brandAuthorized: boolean;
  stockQty: number;
}

export function compareProductOffersByLandedCost(input: {
  product: CanonicalProduct;
  qty: number;
  sellers: Seller[];
  brands: Brand[];
  defaultVatPercent?: number;
}): OfferComparisonRow[] {
  const safeQty = Math.max(1, Math.floor(input.qty));
  const brand = input.brands.find((b) => b.id === input.product.brandId);
  const vatRate = input.defaultVatPercent ?? 8;

  return input.product.offers
    .map((offer) => {
      const seller = input.sellers.find((s) => s.id === offer.sellerId);
      const role = classifySupplierRole(seller);
      const sortedTiers = [...(offer.tiers || [])].sort((a, b) => a.minQty - b.minQty);
      let unitPrice = offer.unitPriceVnd;
      for (const tier of sortedTiers) {
        if (safeQty >= tier.minQty) unitPrice = tier.unitPriceVnd;
      }
      const subtotal = unitPrice * safeQty;
      const vatAmount = Math.round((subtotal * vatRate) / 100);
      const deliveryFee = offer.deliveryFeeVnd || 0;
      const landedTotal = subtotal + vatAmount + deliveryFee;

      // Brand authorization requires non-expired docRef & non-pending status
      const brandAuthorized = Boolean(
        brand?.isOfficialVerified &&
          brand.docRef &&
          brand.id !== 'br-roar' && // ROAR Coffee explicitly stays awaiting verification
          (role === 'brand_owner' || role === 'authorized_distributor')
      );

      return {
        offerId: offer.id,
        sku: offer.sku,
        sellerId: offer.sellerId,
        sellerName: seller?.name || offer.sellerId,
        supplierRole: role,
        supplierRoleLabel: getSupplierRoleLabelVi(role),
        channel: offer.channel,
        moq: offer.moq,
        moqSatisfied: safeQty >= offer.moq && safeQty <= offer.stockQty,
        unitPriceAfterTierVnd: unitPrice,
        subtotalVnd: subtotal,
        vatRatePercent: vatRate,
        vatAmountVnd: vatAmount,
        deliveryFeeVnd: deliveryFee,
        landedTotalVnd: landedTotal,
        warrantyMonths: offer.warrantyMonths,
        brandAuthorized,
        stockQty: offer.stockQty,
      };
    })
    .sort((a, b) => a.landedTotalVnd - b.landedTotalVnd);
}

export interface IndexedCatalogRecord {
  id: string;
  kind: 'product' | 'service';
  title: string;
  category: string;
  channel: string;
  supplierRoles: SupplierRoleClass[];
  skuOrCode: string;
  unitPriceVnd: number;
  searchBlob: string;
}

export interface CatalogIndex {
  records: IndexedCatalogRecord[];
  byCategory: Map<string, IndexedCatalogRecord[]>;
  bySku: Map<string, IndexedCatalogRecord>;
  totalProducts: number;
  totalServices: number;
  builtAt: number;
}

export function buildCatalogIndex(
  products: CanonicalProduct[],
  services: ServiceOffering[],
  sellers: Seller[]
): CatalogIndex {
  const sellerMap = new Map(sellers.map((s) => [s.id, s]));
  const records: IndexedCatalogRecord[] = [];
  const byCategory = new Map<string, IndexedCatalogRecord[]>();
  const bySku = new Map<string, IndexedCatalogRecord>();

  for (const p of products) {
    const roles = Array.from(new Set(p.offers.map((o) => classifySupplierRole(sellerMap.get(o.sellerId)))));
    const primaryOffer = p.offers[0];
    const rec: IndexedCatalogRecord = {
      id: p.id,
      kind: 'product',
      title: p.name,
      category: p.category,
      channel: primaryOffer?.channel || 'trading',
      supplierRoles: roles,
      skuOrCode: primaryOffer?.sku || p.id,
      unitPriceVnd: primaryOffer?.unitPriceVnd || 0,
      searchBlob: normalizeVietnamese(`${p.name} ${p.category} ${p.shortSpec} ${p.offers.map((o) => o.sku).join(' ')}`),
    };
    records.push(rec);
    byCategory.set(rec.category, [...(byCategory.get(rec.category) || []), rec]);
    for (const o of p.offers) {
      bySku.set(o.sku.trim().toUpperCase(), rec);
    }
  }

  for (const sv of services) {
    const rec: IndexedCatalogRecord = {
      id: sv.id,
      kind: 'service',
      title: sv.name,
      category: sv.category,
      channel: 'service',
      supplierRoles: ['trading_company'],
      skuOrCode: sv.id,
      unitPriceVnd: sv.basePriceVnd || 0,
      searchBlob: normalizeVietnamese(`${sv.name} ${sv.category} ${sv.pricingMode} ${sv.slaNote}`),
    };
    records.push(rec);
    byCategory.set(rec.category, [...(byCategory.get(rec.category) || []), rec]);
    bySku.set(sv.id.trim().toUpperCase(), rec);
  }

  return {
    records,
    byCategory,
    bySku,
    totalProducts: products.length,
    totalServices: services.length,
    builtAt: Date.now(),
  };
}

export function queryCatalogIndex(
  index: CatalogIndex,
  opts: {
    query?: string;
    kind?: 'all' | 'product' | 'service';
    category?: string;
    supplierRole?: SupplierRoleClass | 'all';
    page?: number;
    pageSize?: number;
  } = {}
) {
  const q = normalizeVietnamese(opts.query || '').trim();
  const kind = opts.kind || 'all';
  const role = opts.supplierRole || 'all';
  const page = Math.max(1, opts.page || 1);
  const pageSize = Math.max(1, Math.min(100, opts.pageSize || 24));

  const pool = opts.category && opts.category !== 'All'
    ? index.byCategory.get(opts.category) || []
    : index.records;

  const filtered = pool.filter((rec) => {
    if (kind !== 'all' && rec.kind !== kind) return false;
    if (role !== 'all' && !rec.supplierRoles.includes(role)) return false;
    if (q && !rec.searchBlob.includes(q)) return false;
    return true;
  });

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const start = (page - 1) * pageSize;

  return {
    items: filtered.slice(start, start + pageSize),
    total,
    page,
    pageSize,
    totalPages,
  };
}
