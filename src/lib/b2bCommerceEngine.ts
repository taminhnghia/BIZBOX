/**
 * BIZBOX 360 V12.1 — Unified B2B Commerce Engine (Phases 196–200)
 *
 * End-to-end 12-stage procurement & sales workflow:
 *   requirement -> rfq -> supplier_matching -> quotation -> comparison -> negotiation
 *   -> approval -> purchase_order -> delivery -> acceptance -> settlement -> review
 *
 * Covers:
 * - 8 explicit supplier classifications (multilingual vi/en/zh/ja)
 * - Public & private/sealed multi-supplier RFQs
 * - Versioned quotations (v1, v2, ...)
 * - Total Landed Cost comparison (unit price by MOQ/tier + delivery + VAT - volume discount)
 * - Sample / trial orders & recurring procurement schedules
 * - Contract/document metadata & Maker-Checker order approval
 * - Delivery acceptance, returns, complaints & dispute tracking
 * - Org-scoped activity history (zero fabricated real-world records)
 */
import type { Locale } from '../data/types';
import { SEED_PRODUCTS, SEED_SELLERS } from '../data/seed.js';

export const B2B_WORKFLOW_STAGES = [
  'requirement',
  'rfq',
  'supplier_matching',
  'quotation',
  'comparison',
  'negotiation',
  'approval',
  'purchase_order',
  'delivery',
  'acceptance',
  'settlement',
  'review',
] as const;

export type B2BWorkflowStage = (typeof B2B_WORKFLOW_STAGES)[number];

export const B2B_STAGE_LABELS: Record<B2BWorkflowStage, Record<Locale, string>> = {
  requirement: { vi: 'Nhu cầu', en: 'Requirement', zh: '需求提出', ja: '要件定義', ko: '요구 사항' },
  rfq: { vi: 'Yêu cầu báo giá', en: 'RFQ', zh: '询价单', ja: '見積依頼', ko: '견적 요청' },
  supplier_matching: { vi: 'Kết nối nhà cung cấp', en: 'Supplier Matching', zh: '供应商匹配', ja: 'サプライヤー照合', ko: '공급업체 매칭' },
  quotation: { vi: 'Báo giá', en: 'Quotation', zh: '报价', ja: '見積提出', ko: '견적서' },
  comparison: { vi: 'So sánh', en: 'Comparison', zh: '比价', ja: '比較検討', ko: '비교' },
  negotiation: { vi: 'Đàm phán', en: 'Negotiation', zh: '谈判', ja: '価格交渉', ko: '협상' },
  approval: { vi: 'Phê duyệt', en: 'Approval', zh: '审批', ja: '承認', ko: '승인' },
  purchase_order: { vi: 'Đơn đặt hàng', en: 'Purchase Order', zh: '采购订单', ja: '発注書 (PO)', ko: '발주서' },
  delivery: { vi: 'Giao hàng', en: 'Delivery', zh: '交付', ja: '納品', ko: '배송' },
  acceptance: { vi: 'Nghiệm thu', en: 'Acceptance', zh: '验收', ja: '検収', ko: '검수' },
  settlement: { vi: 'Đối soát và thanh toán', en: 'Settlement', zh: '结算', ja: '精算', ko: '정산' },
  review: { vi: 'Đánh giá', en: 'Review', zh: '评价', ja: '評価', ko: '평가' },
};

export const SUPPLIER_CLASSIFICATIONS = [
  'original_manufacturer',
  'brand_owner',
  'authorized_distributor',
  'wholesale_supplier',
  'trading_company',
  'importer_exporter',
  'service_provider',
  'independent_business',
] as const;

export type SupplierClassification = (typeof SUPPLIER_CLASSIFICATIONS)[number];

export const SUPPLIER_CLASSIFICATION_LABELS: Record<SupplierClassification, Record<Locale, string>> = {
  original_manufacturer: {
    vi: 'Nhà sản xuất gốc',
    en: 'Original Manufacturer',
    zh: '源头制造商',
    ja: '原メーカー',
    ko: '원천 제조업체',
  },
  brand_owner: {
    vi: 'Chủ sở hữu thương hiệu',
    en: 'Brand Owner',
    zh: '品牌方',
    ja: 'ブランドオーナー',
    ko: '브랜드 보유사',
  },
  authorized_distributor: {
    vi: 'Nhà phân phối ủy quyền',
    en: 'Authorized Distributor',
    zh: '授权分销商',
    ja: '正規代理店',
    ko: '공식 유통업체',
  },
  wholesale_supplier: {
    vi: 'Nhà cung cấp bán sỉ',
    en: 'Wholesale Supplier',
    zh: '批发供应商',
    ja: '卸売業者',
    ko: '도매 공급업체',
  },
  trading_company: {
    vi: 'Doanh nghiệp thương mại',
    en: 'Trading Company',
    zh: '贸易公司',
    ja: '商社・トレーディング会社',
    ko: '무역회사',
  },
  importer_exporter: {
    vi: 'Đơn vị xuất nhập khẩu',
    en: 'Importer & Exporter',
    zh: '进出口商',
    ja: '輸出入事業者',
    ko: '수출입 기업',
  },
  service_provider: {
    vi: 'Nhà cung cấp dịch vụ',
    en: 'Service Provider',
    zh: '服务提供商',
    ja: 'サービス事業者',
    ko: '서비스 제공업체',
  },
  independent_business: {
    vi: 'Doanh nghiệp độc lập',
    en: 'Independent Business',
    zh: '独立商户',
    ja: '独立事業者',
    ko: '독립 사업자',
  },
};

export type PricingTierChannel = 'wholesale' | 'distributor' | 'manufacturer';

export interface CommerceRfq {
  id: string;
  orgId: string;
  title: string;
  visibility: 'public' | 'private';
  productId?: string;
  category: string;
  quantity: number;
  unit: string;
  targetBudgetVnd: number;
  deliveryProvince: string;
  deadline: string;
  stage: B2BWorkflowStage;
  invitedSupplierIds: string[];
  requestedSample: boolean;
  isRecurring: boolean;
  recurringCycle?: 'monthly' | 'quarterly' | 'semi_annual';
  createdBy: string;
  approverId?: string;
  approvalThresholdVnd: number;
  contractRef?: string;
  isDemo: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CommerceQuotation {
  id: string;
  rfqId: string;
  orgId: string;
  supplierId: string;
  supplierName: string;
  supplierClass: SupplierClassification;
  pricingChannel: PricingTierChannel;
  version: number;
  unitPriceVnd: number;
  moq: number;
  quantity: number;
  deliveryFeeVnd: number;
  vatRatePct: number;
  discountPct: number;
  leadTimeDays: number;
  warrantyMonths: number;
  sampleAvailable: boolean;
  sampleFeeVnd: number;
  notes: string;
  status: 'submitted' | 'superseded' | 'shortlisted' | 'negotiating' | 'accepted' | 'rejected';
  isDemo: boolean;
  createdAt: string;
}

export interface LandedCostBreakdown {
  quotationId: string;
  supplierName: string;
  supplierClass: SupplierClassification;
  pricingChannel: PricingTierChannel;
  version: number;
  unitPriceVnd: number;
  moqSatisfied: boolean;
  subtotalVnd: number;
  discountVnd: number;
  taxableBaseVnd: number;
  vatVnd: number;
  deliveryFeeVnd: number;
  totalLandedCostVnd: number;
  effectiveUnitLandedVnd: number;
  leadTimeDays: number;
  warrantyMonths: number;
  weightedScore: number; // 0..100 lower cost + faster lead + warranty
}

export interface CommerceDispute {
  id: string;
  rfqId: string;
  orgId: string;
  type: 'return' | 'complaint' | 'dispute';
  reason: string;
  status: 'open' | 'investigating' | 'resolved' | 'rejected';
  openedBy: string;
  createdAt: string;
}

export interface CommerceActivityLog {
  id: string;
  orgId: string;
  rfqId: string;
  actorId: string;
  actorSide: 'buyer' | 'supplier' | 'approver' | 'system';
  stage: B2BWorkflowStage;
  message: string;
  createdAt: string;
}

const ALLOWED_STAGE_TRANSITIONS: Record<B2BWorkflowStage, B2BWorkflowStage[]> = {
  requirement: ['rfq'],
  rfq: ['supplier_matching', 'quotation'],
  supplier_matching: ['quotation'],
  quotation: ['comparison'],
  comparison: ['negotiation', 'approval'],
  negotiation: ['quotation', 'approval'],
  approval: ['purchase_order', 'negotiation'],
  purchase_order: ['delivery'],
  delivery: ['acceptance'],
  acceptance: ['settlement', 'delivery'],
  settlement: ['review'],
  review: [],
};

export function mapSellerTypeToClassification(sellerType?: string): SupplierClassification {
  switch (sellerType) {
    case 'Manufacturer':
      return 'original_manufacturer';
    case 'Brand Official':
      return 'brand_owner';
    case 'Authorized Distributor':
      return 'authorized_distributor';
    case 'Trading Company':
      return 'trading_company';
    case 'Retailer':
    case 'Liquidation Seller':
      return 'independent_business';
    default:
      return 'wholesale_supplier';
  }
}

export function transitionB2BStage(input: {
  rfq: CommerceRfq;
  to: B2BWorkflowStage;
  actorId: string;
  totalValueVnd?: number;
  evidenceRef?: string;
}): { ok: boolean; error?: string; rfq?: CommerceRfq } {
  const allowed = ALLOWED_STAGE_TRANSITIONS[input.rfq.stage] || [];
  if (!allowed.includes(input.to)) {
    return {
      ok: false,
      error: `Chuyển bước không hợp lệ: ${input.rfq.stage} -> ${input.to}.`,
    };
  }

  // Maker-Checker guard when entering purchase_order above approval threshold
  if (input.to === 'purchase_order') {
    const value = input.totalValueVnd ?? input.rfq.targetBudgetVnd;
    if (value >= input.rfq.approvalThresholdVnd && input.actorId === input.rfq.createdBy) {
      return {
        ok: false,
        error:
          'Nguyên tắc Maker-Checker: đơn đặt hàng vượt ngưỡng phê duyệt phải do người duyệt khác với người tạo RFQ xác nhận.',
      };
    }
  }

  if (input.to === 'settlement' && !input.evidenceRef?.trim()) {
    return {
      ok: false,
      error: 'Cần mã biên bản nghiệm thu hoặc chứng từ trước khi chuyển sang đối soát (settlement).',
    };
  }

  return {
    ok: true,
    rfq: {
      ...input.rfq,
      stage: input.to,
      approverId: input.to === 'purchase_order' ? input.actorId : input.rfq.approverId,
      updatedAt: new Date().toISOString(),
    },
  };
}

export function calculateLandedCost(q: CommerceQuotation): LandedCostBreakdown {
  const qty = Math.max(1, Math.floor(q.quantity));
  const unitPrice = Math.max(0, Math.round(q.unitPriceVnd));
  const moqSatisfied = qty >= Math.max(1, q.moq);
  const subtotalVnd = unitPrice * qty;
  const clampedDisc = Math.max(0, Math.min(40, q.discountPct));
  const discountVnd = Math.round((subtotalVnd * clampedDisc) / 100);
  const taxableBaseVnd = Math.max(0, subtotalVnd - discountVnd);
  const clampedVat = Math.max(0, Math.min(20, q.vatRatePct));
  const vatVnd = Math.round((taxableBaseVnd * clampedVat) / 100);
  const deliveryFeeVnd = Math.max(0, Math.round(q.deliveryFeeVnd));
  const totalLandedCostVnd = taxableBaseVnd + vatVnd + deliveryFeeVnd;
  const effectiveUnitLandedVnd = Math.round(totalLandedCostVnd / qty);

  return {
    quotationId: q.id,
    supplierName: q.supplierName,
    supplierClass: q.supplierClass,
    pricingChannel: q.pricingChannel,
    version: q.version,
    unitPriceVnd: unitPrice,
    moqSatisfied,
    subtotalVnd,
    discountVnd,
    taxableBaseVnd,
    vatVnd,
    deliveryFeeVnd,
    totalLandedCostVnd,
    effectiveUnitLandedVnd,
    leadTimeDays: q.leadTimeDays,
    warrantyMonths: q.warrantyMonths,
    weightedScore: 0,
  };
}

export function compareQuotationsByLandedCost(
  quotations: CommerceQuotation[]
): LandedCostBreakdown[] {
  const active = quotations.filter((q) => q.status !== 'superseded' && q.status !== 'rejected');
  if (active.length === 0) return [];

  const rows = active.map(calculateLandedCost);
  const minCost = Math.min(...rows.map((r) => r.totalLandedCostVnd));
  const minLead = Math.min(...rows.map((r) => Math.max(1, r.leadTimeDays)));
  const maxWarranty = Math.max(1, ...rows.map((r) => r.warrantyMonths));

  return rows
    .map((r) => {
      const costScore = r.totalLandedCostVnd > 0 ? (minCost / r.totalLandedCostVnd) * 60 : 60;
      const leadScore = (minLead / Math.max(1, r.leadTimeDays)) * 25;
      const warrantyScore = (r.warrantyMonths / maxWarranty) * 15;
      const moqPenalty = r.moqSatisfied ? 0 : 15;
      const weightedScore = Math.max(0, Math.min(100, Math.round(costScore + leadScore + warrantyScore - moqPenalty)));
      return { ...r, weightedScore };
    })
    .sort((a, b) => b.weightedScore - a.weightedScore);
}

/**
 * Adds a new quotation version for the same (rfqId, supplierId), marking prior versions superseded.
 */
export function submitQuotationVersion(
  existing: CommerceQuotation[],
  incoming: Omit<CommerceQuotation, 'id' | 'version' | 'status' | 'createdAt'>
): { updatedList: CommerceQuotation[]; created: CommerceQuotation } {
  const priorForSupplier = existing.filter(
    (q) => q.rfqId === incoming.rfqId && q.supplierId === incoming.supplierId
  );
  const nextVersion = priorForSupplier.reduce((m, q) => Math.max(m, q.version), 0) + 1;

  const updatedExisting = existing.map((q) =>
    q.rfqId === incoming.rfqId && q.supplierId === incoming.supplierId && q.status === 'submitted'
      ? { ...q, status: 'superseded' as const }
      : q
  );

  const created: CommerceQuotation = {
    ...incoming,
    id: `QT-${Date.now()}-V${nextVersion}`,
    version: nextVersion,
    status: 'submitted',
    createdAt: new Date().toISOString(),
  };

  return {
    updatedList: [created, ...updatedExisting],
    created,
  };
}

/**
 * Tenant-scoped filter ensuring organizations never view private RFQs or quotes from another org.
 */
export function listRfqsForOrg(
  allRfqs: CommerceRfq[],
  viewerOrgId: string,
  viewerRole: 'buyer' | 'supplier' | 'admin'
): CommerceRfq[] {
  if (viewerRole === 'admin') return allRfqs;
  if (viewerRole === 'buyer') return allRfqs.filter((r) => r.orgId === viewerOrgId);
  // Supplier can view public RFQs or private RFQs where their orgId is explicitly invited
  return allRfqs.filter(
    (r) =>
      r.visibility === 'public' ||
      r.orgId === viewerOrgId ||
      r.invitedSupplierIds.includes(viewerOrgId)
  );
}

/**
 * Build initial DEMO-only RFQ & quotation set strictly referencing existing canonical seed offers.
 * Zero fabricated real-world companies or commercial transactions.
 */
export function buildInitialDemoCommerceState(orgId: string): {
  rfqs: CommerceRfq[];
  quotations: CommerceQuotation[];
  disputes: CommerceDispute[];
  activities: CommerceActivityLog[];
} {
  const chairProd = SEED_PRODUCTS[0];
  const primaryOffer = chairProd.offers[0];
  const secondOffer = chairProd.offers[1] ?? chairProd.offers[0];
  const seller1 = SEED_SELLERS.find((s) => s.id === primaryOffer.sellerId);
  const seller2 = SEED_SELLERS.find((s) => s.id === secondOffer.sellerId);

  const rfq1: CommerceRfq = {
    id: 'RFQ-V121-DEMO-01',
    orgId,
    title: `[DEMO] Mua sắm ${chairProd.name} cho văn phòng 20 nhân sự`,
    visibility: 'public',
    productId: chairProd.id,
    category: chairProd.category,
    quantity: 12,
    unit: chairProd.unit,
    targetBudgetVnd: primaryOffer.unitPriceVnd * 12,
    deliveryProvince: 'TP. Hồ Chí Minh',
    deadline: '2027-01-30',
    stage: 'comparison',
    invitedSupplierIds: [primaryOffer.sellerId, secondOffer.sellerId],
    requestedSample: true,
    isRecurring: false,
    createdBy: 'usr-demo-buyer',
    approvalThresholdVnd: 30_000_000,
    contractRef: 'DRAFT-HD-DEMO-01',
    isDemo: true,
    createdAt: '2026-12-20T08:00:00.000Z',
    updatedAt: '2026-12-22T10:00:00.000Z',
  };

  const q1: CommerceQuotation = {
    id: 'QT-DEMO-01-V1',
    rfqId: rfq1.id,
    orgId,
    supplierId: primaryOffer.sellerId,
    supplierName: `${seller1?.name || 'Supplier 1'} (DEMO)`,
    supplierClass: mapSellerTypeToClassification(seller1?.sellerType),
    pricingChannel: 'distributor',
    version: 1,
    unitPriceVnd: primaryOffer.unitPriceVnd,
    moq: primaryOffer.moq,
    quantity: 12,
    deliveryFeeVnd: primaryOffer.deliveryFeeVnd,
    vatRatePct: 8,
    discountPct: 2,
    leadTimeDays: 5,
    warrantyMonths: primaryOffer.warrantyMonths,
    sampleAvailable: true,
    sampleFeeVnd: primaryOffer.unitPriceVnd,
    notes: 'Giá mô phỏng lấy từ danh mục hạt giống chuẩn (canonical seed).',
    status: 'submitted',
    isDemo: true,
    createdAt: '2026-12-21T09:00:00.000Z',
  };

  const q2: CommerceQuotation = {
    id: 'QT-DEMO-02-V1',
    rfqId: rfq1.id,
    orgId,
    supplierId: secondOffer.sellerId,
    supplierName: `${seller2?.name || 'Supplier 2'} (DEMO)`,
    supplierClass: mapSellerTypeToClassification(seller2?.sellerType),
    pricingChannel: 'wholesale',
    version: 1,
    unitPriceVnd: secondOffer.unitPriceVnd,
    moq: secondOffer.moq,
    quantity: 12,
    deliveryFeeVnd: secondOffer.deliveryFeeVnd,
    vatRatePct: 8,
    discountPct: 0,
    leadTimeDays: 3,
    warrantyMonths: secondOffer.warrantyMonths,
    sampleAvailable: false,
    sampleFeeVnd: 0,
    notes: 'Phương án giao nhanh tham khảo trong DEMO_MODE.',
    status: 'submitted',
    isDemo: true,
    createdAt: '2026-12-21T14:00:00.000Z',
  };

  return {
    rfqs: [rfq1],
    quotations: [q1, q2],
    disputes: [],
    activities: [
      {
        id: 'ACT-DEMO-01',
        orgId,
        rfqId: rfq1.id,
        actorId: 'usr-demo-buyer',
        actorSide: 'buyer',
        stage: 'rfq',
        message: 'Tạo yêu cầu báo giá công khai từ dữ liệu danh mục DEMO.',
        createdAt: '2026-12-20T08:00:00.000Z',
      },
      {
        id: 'ACT-DEMO-02',
        orgId,
        rfqId: rfq1.id,
        actorId: 'system',
        actorSide: 'system',
        stage: 'comparison',
        message: 'Hệ thống tính tổng chi phí Landed Cost cho 2 báo giá mẫu.',
        createdAt: '2026-12-22T10:00:00.000Z',
      },
    ],
  };
}
