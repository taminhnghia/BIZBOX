import type {
  Brand,
  CanonicalProduct,
  Manufacturer,
  OfficeSpaceListing,
  RentalEquipment,
  Seller,
  SellerOffer,
  ServiceOffering,
} from '../data/types';

export type CatalogApprovalStatus = 'draft' | 'pending_review' | 'approved' | 'rejected' | 'archived';

export interface DynamicCatalogState {
  version: string;
  updatedAt: string;
  brands: Brand[];
  manufacturers: Manufacturer[];
  sellers: Seller[];
  products: (CanonicalProduct & { status?: CatalogApprovalStatus; ownerOrgId?: string })[];
  services: (ServiceOffering & { status?: CatalogApprovalStatus; ownerOrgId?: string })[];
  spaces: (OfficeSpaceListing & { status?: CatalogApprovalStatus; ownerOrgId?: string })[];
  rentals: (RentalEquipment & { status?: CatalogApprovalStatus; ownerOrgId?: string })[];
}

export interface CatalogQueryOptions {
  search?: string;
  category?: string;
  status?: CatalogApprovalStatus | 'all';
  channel?: 'mall' | 'factory' | 'trading' | 'clearance' | 'all';
  page?: number;
  pageSize?: number;
}

export function queryProducts(
  items: DynamicCatalogState['products'],
  opts: CatalogQueryOptions = {}
) {
  const q = (opts.search || '').trim().toLowerCase();
  const status = opts.status || 'all';
  const channel = opts.channel || 'all';
  const category = opts.category || 'All';
  const page = Math.max(1, opts.page || 1);
  const pageSize = Math.max(1, opts.pageSize || 20);

  const filtered = items.filter((p) => {
    const pStatus = p.status || 'approved';
    if (status !== 'all' && pStatus !== status) return false;
    if (status === 'all' && pStatus === 'archived') return false;
    if (category !== 'All' && p.category !== category) return false;
    if (channel !== 'all' && !p.offers.some((o) => o.channel === channel)) return false;
    if (q) {
      const hit =
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.shortSpec.toLowerCase().includes(q) ||
        p.offers.some((o) => o.sku.toLowerCase().includes(q));
      if (!hit) return false;
    }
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

export function checkOfferExistsBySku(
  products: DynamicCatalogState['products'],
  sku: string
): boolean {
  const norm = sku.trim().toUpperCase();
  return products.some((p) => p.offers.some((o) => o.sku.trim().toUpperCase() === norm));
}

export function attachOfferToProduct(
  products: DynamicCatalogState['products'],
  productId: string,
  newOffer: SellerOffer
): DynamicCatalogState['products'] {
  return products.map((p) => {
    if (p.id !== productId) return p;
    return {
      ...p,
      offers: [...p.offers, newOffer],
    };
  });
}

export function bulkSetProductStatus(
  products: DynamicCatalogState['products'],
  ids: Set<string>,
  status: CatalogApprovalStatus
): DynamicCatalogState['products'] {
  return products.map((p) => (ids.has(p.id) ? { ...p, status } : p));
}
