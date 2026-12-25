/**
 * BIZBOX 360 V12.2 — Business Trust 2.0 Engine (Phases 216–218)
 *
 * Extends existing Trust Center without conflicting scoring systems:
 * - 10 evidence-based dimensions (separate commercial reliability vs community contribution)
 * - Separate scores for businesses vs consenting representatives
 * - Every score includes evidenceCoveragePct, calculationVersion, confidenceLevel, lastUpdated
 * - Missing evidence strictly returns score: null ('insufficient_evidence') — NEVER fabricated
 * - Verified review submission, duplicate review prevention, conflict-of-interest disclosure
 * - Appeals, correction workflows & moderation
 * - Zero score purchasing; zero public exposure of sensitive personal or financial data
 */
import type { Locale } from '../data/types';

export const TRUST_V2_CALC_VERSION = '2026.12.trust-v2';

export const TRUST_V2_DIMENSIONS = [
  'legal_identity',
  'operating_history',
  'transaction_fulfillment',
  'product_service_quality',
  'contract_compliance',
  'payment_performance',
  'customer_satisfaction',
  'referral_reliability',
  'community_contribution',
  'dispute_resolution',
] as const;

export type TrustV2Dimension = (typeof TRUST_V2_DIMENSIONS)[number];

export const TRUST_DIMENSION_LABELS: Record<TrustV2Dimension, Record<Locale, string>> = {
  legal_identity: { vi: 'Xác minh pháp lý', en: 'Legal identity verification', zh: '主体合法性核验', ja: '法人実在性確認', ko: '법적 신원 검증' },
  operating_history: { vi: 'Lịch sử hoạt động', en: 'Business operating history', zh: '经营历程', ja: '事業継続履歴', ko: '사업 운영 이력' },
  transaction_fulfillment: { vi: 'Hoàn tất giao dịch', en: 'Transaction fulfillment', zh: '交易履约', ja: '取引履行実績', ko: '거래 이행 실적' },
  product_service_quality: { vi: 'Chất lượng sản phẩm và dịch vụ', en: 'Product and service quality', zh: '产品与服务质量', ja: '商品・サービス品質', ko: '상품 및 서비스 품질' },
  contract_compliance: { vi: 'Tuân thủ hợp đồng', en: 'Contract compliance', zh: '合同合规性', ja: '契約遵守状況', ko: '계약 준수' },
  payment_performance: { vi: 'Hiệu suất thanh toán', en: 'Payment performance', zh: '付款表现', ja: '支払履行状況', ko: '결제 이행 실적' },
  customer_satisfaction: { vi: 'Mức độ hài lòng khách hàng', en: 'Customer satisfaction', zh: '客户满意度', ja: '顧客満足度', ko: '고객 만족도' },
  referral_reliability: { vi: 'Độ tin cậy giới thiệu', en: 'Referral reliability', zh: '推荐可靠性', ja: '紹介の信頼性', ko: '추천 신뢰도' },
  community_contribution: { vi: 'Đóng góp cộng đồng đã xác minh', en: 'Verified community contribution', zh: '已核验社区贡献', ja: '確認済み社会貢献', ko: '검증된 사회 공헌' },
  dispute_resolution: { vi: 'Giải quyết tranh chấp', en: 'Dispute resolution', zh: '争议解决', ja: '紛争解決実績', ko: '분쟁 해결 실적' },
};

export interface TrustDimensionScore {
  dimension: TrustV2Dimension;
  group: 'commercial' | 'community';
  score: number | null; // 0..100 or null when insufficient evidence
  evidenceCount: number;
  status: 'scored_demo' | 'insufficient_evidence';
}

export interface TrustV2Profile {
  id: string;
  entityType: 'business' | 'representative';
  entityName: string;
  consentGranted: boolean; // Mandatory for representative profiles
  commercialScore: number | null;
  communityScore: number | null;
  evidenceCoveragePct: number;
  confidenceLevel: 'high' | 'medium' | 'low' | 'insufficient';
  calculationVersion: string;
  lastUpdated: string;
  paidBoostApplied: false; // Strictly never purchasable
  dimensions: TrustDimensionScore[];
  isDemo: true;
}

export interface VerifiedReviewRecord {
  id: string;
  targetProfileId: string;
  reviewerOrgId: string;
  reviewerLabel: string;
  transactionRef: string;
  dimension: TrustV2Dimension;
  rating: number; // 1..5
  comment: string;
  conflictOfInterest: boolean;
  conflictNote?: string;
  moderationStatus: 'verified_demo' | 'pending_review' | 'flagged_duplicate' | 'rejected';
  createdAt: string;
}

export interface TrustAppealRecord {
  id: string;
  targetProfileId: string;
  dimension: TrustV2Dimension;
  submittedBy: string;
  reason: string;
  evidenceRef: string;
  status: 'open' | 'under_review' | 'accepted_correction' | 'rejected';
  moderatorId?: string;
  createdAt: string;
}

export function evaluateTrustV2Profile(
  base: Omit<TrustV2Profile, 'commercialScore' | 'communityScore' | 'evidenceCoveragePct' | 'confidenceLevel' | 'calculationVersion' | 'paidBoostApplied'>
): TrustV2Profile {
  const commercialDims = base.dimensions.filter((d) => d.group === 'commercial');
  const communityDims = base.dimensions.filter((d) => d.group === 'community');

  const scoredCommercial = commercialDims.filter((d) => d.score !== null && d.evidenceCount > 0);
  const scoredCommunity = communityDims.filter((d) => d.score !== null && d.evidenceCount > 0);
  const totalWithEvidence = base.dimensions.filter((d) => d.score !== null && d.evidenceCount > 0).length;
  const coveragePct = Math.round((totalWithEvidence / TRUST_V2_DIMENSIONS.length) * 100);

  const commercialScore =
    scoredCommercial.length >= 2
      ? Math.round(scoredCommercial.reduce((s, d) => s + (d.score ?? 0), 0) / scoredCommercial.length)
      : null;

  const communityScore =
    scoredCommunity.length >= 1
      ? Math.round(scoredCommunity.reduce((s, d) => s + (d.score ?? 0), 0) / scoredCommunity.length)
      : null;

  const confidenceLevel =
    coveragePct >= 80
      ? 'high'
      : coveragePct >= 50
      ? 'medium'
      : coveragePct >= 20
      ? 'low'
      : 'insufficient';

  return {
    ...base,
    commercialScore,
    communityScore,
    evidenceCoveragePct: coveragePct,
    confidenceLevel,
    calculationVersion: TRUST_V2_CALC_VERSION,
    paidBoostApplied: false,
  };
}

export function submitVerifiedReview(
  existing: VerifiedReviewRecord[],
  incoming: Omit<VerifiedReviewRecord, 'id' | 'moderationStatus' | 'createdAt'>
): { ok: boolean; error?: string; review?: VerifiedReviewRecord } {
  if (!incoming.transactionRef.trim()) {
    return { ok: false, error: 'MISSING_TRANSACTION_REF' };
  }
  if (incoming.conflictOfInterest && !incoming.conflictNote?.trim()) {
    return { ok: false, error: 'MISSING_CONFLICT_DISCLOSURE_NOTE' };
  }
  const dup = existing.find(
    (r) =>
      r.targetProfileId === incoming.targetProfileId &&
      r.reviewerOrgId === incoming.reviewerOrgId &&
      r.transactionRef.trim().toLowerCase() === incoming.transactionRef.trim().toLowerCase() &&
      r.dimension === incoming.dimension
  );
  if (dup) {
    return { ok: false, error: 'DUPLICATE_REVIEW_BLOCKED' };
  }
  const clamped = Math.max(1, Math.min(5, Math.round(incoming.rating)));
  return {
    ok: true,
    review: {
      ...incoming,
      rating: clamped,
      id: `REV-${Date.now()}`,
      moderationStatus: incoming.conflictOfInterest ? 'pending_review' : 'verified_demo',
      createdAt: new Date().toISOString(),
    },
  };
}

export function moderateTrustAppeal(
  appeal: TrustAppealRecord,
  moderatorId: string,
  decision: 'accepted_correction' | 'rejected'
): { ok: boolean; error?: string; appeal?: TrustAppealRecord } {
  if (moderatorId.trim().toLowerCase() === appeal.submittedBy.trim().toLowerCase()) {
    return { ok: false, error: 'SELF_MODERATION_BLOCKED' };
  }
  if (decision === 'accepted_correction' && !appeal.evidenceRef.trim()) {
    return { ok: false, error: 'EVIDENCE_REQUIRED_FOR_CORRECTION' };
  }
  return {
    ok: true,
    appeal: { ...appeal, status: decision, moderatorId },
  };
}

function makeDims(scores: Partial<Record<TrustV2Dimension, [number, number]>>): TrustDimensionScore[] {
  return TRUST_V2_DIMENSIONS.map((dim) => {
    const entry = scores[dim];
    return {
      dimension: dim,
      group: dim === 'community_contribution' ? 'community' : 'commercial',
      score: entry ? entry[0] : null,
      evidenceCount: entry ? entry[1] : 0,
      status: entry && entry[1] > 0 ? 'scored_demo' : 'insufficient_evidence',
    };
  });
}

export const DEMO_TRUST_V2_PROFILES: TrustV2Profile[] = [
  evaluateTrustV2Profile({
    id: 'trv2-biz-ergoviet',
    entityType: 'business',
    entityName: 'ErgoViet Pro (DEMO)',
    consentGranted: true,
    lastUpdated: '2026-12-22',
    isDemo: true,
    dimensions: makeDims({
      legal_identity: [90, 2],
      operating_history: [82, 2],
      transaction_fulfillment: [88, 6],
      product_service_quality: [86, 5],
      contract_compliance: [84, 3],
      payment_performance: [89, 4],
      customer_satisfaction: [87, 5],
      referral_reliability: [80, 2],
      community_contribution: [78, 2],
      dispute_resolution: [85, 1],
    }),
  }),
  evaluateTrustV2Profile({
    id: 'trv2-biz-roar',
    entityType: 'business',
    entityName: 'ROAR Coffee Roastery (PENDING_VERIFICATION)',
    consentGranted: true,
    lastUpdated: '2026-12-22',
    isDemo: true,
    dimensions: makeDims({}), // Strictly insufficient evidence — never fabricated
  }),
  evaluateTrustV2Profile({
    id: 'trv2-rep-demo-01',
    entityType: 'representative',
    entityName: 'Đại diện DN Mẫu 01 (DEMO)',
    consentGranted: true,
    lastUpdated: '2026-12-22',
    isDemo: true,
    dimensions: makeDims({
      legal_identity: [88, 1],
      referral_reliability: [84, 3],
      community_contribution: [82, 2],
    }),
  }),
];

export const INITIAL_DEMO_REVIEWS: VerifiedReviewRecord[] = [
  {
    id: 'REV-DEMO-001',
    targetProfileId: 'trv2-biz-ergoviet',
    reviewerOrgId: 'org-namviet',
    reviewerLabel: 'Đơn vị mua mẫu (DEMO)',
    transactionRef: 'PO-DEMO-2026-101',
    dimension: 'transaction_fulfillment',
    rating: 5,
    comment: 'Giao hàng đúng hạn mô phỏng.',
    conflictOfInterest: false,
    moderationStatus: 'verified_demo',
    createdAt: '2026-12-20T10:00:00.000Z',
  },
];

export const INITIAL_DEMO_APPEALS: TrustAppealRecord[] = [
  {
    id: 'APL-DEMO-001',
    targetProfileId: 'trv2-biz-roar',
    dimension: 'legal_identity',
    submittedBy: 'partner-intake',
    reason: 'Đang chờ hồ sơ xác minh thương hiệu chính thức.',
    evidenceRef: '',
    status: 'open',
    createdAt: '2026-12-21T08:00:00.000Z',
  },
];
