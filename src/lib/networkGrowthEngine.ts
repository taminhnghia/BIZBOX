/**
 * BIZBOX 360 V12.1 — Business Network Growth Engine (Phases 206–210)
 *
 * Transforms Business Atlas into an actionable, non-MLM networking engine:
 * - Business capability profiles (offers, needs, target segments/industries, distribution, partnership, investment interest with disclaimers)
 * - 8 networking group dimensions
 * - 8-stage Referral Lifecycle with strict consent gate, duplicate prevention, and zero MLM / automatic rewards
 * - Explainable partner matching (industry, needs, geography, capabilities, verified evidence, preferences, relationship/consent)
 * - Trust integration reusing SEED_TRUST_RECORDS without fabricating trust scores
 */
import type { Locale } from '../data/types';
import {
  SEED_BUSINESS_CLUBS,
  SEED_COMPANIES,
  SEED_CONTACT_SPHERES,
  SEED_NETWORK_MEMBERS,
  SEED_POWER_TEAMS,
} from '../data/ecosystemSeed.js';
import { SEED_TRUST_RECORDS } from '../data/bizbox360Seed.js';
import { SUPPLY_CHAIN_TEMPLATES } from '../data/businessUniverseTemplates.js';
import { normalizeVietnamese } from './search.js';

export const NETWORK_GROUP_DIMENSIONS = [
  'industry',
  'geography',
  'capability',
  'supply_chain',
  'customer_segment',
  'opportunity',
  'association',
  'local_chapter',
] as const;

export type NetworkGroupDimension = (typeof NETWORK_GROUP_DIMENSIONS)[number];

export const NETWORK_GROUP_LABELS: Record<NetworkGroupDimension, Record<Locale, string>> = {
  industry: { vi: 'Theo ngành nghề', en: 'Industry', zh: '按行业', ja: '業種別', ko: '업종별' },
  geography: { vi: 'Theo khu vực', en: 'Geography', zh: '按地区', ja: '地域別', ko: '지역별' },
  capability: { vi: 'Theo năng lực', en: 'Capability', zh: '按能力', ja: '機能・強み別', ko: '역량별' },
  supply_chain: { vi: 'Theo chuỗi cung ứng', en: 'Supply Chain', zh: '按供应链', ja: 'サプライチェーン別', ko: '공급망별' },
  customer_segment: { vi: 'Theo phân khúc khách hàng', en: 'Customer Segment', zh: '按客户群', ja: '顧客層別', ko: '고객군별' },
  opportunity: { vi: 'Theo cơ hội giao thương', en: 'Opportunity', zh: '按商机', ja: '商談機会別', ko: '거래 기회별' },
  association: { vi: 'Hiệp hội doanh nghiệp', en: 'Association', zh: '商业协会', ja: '経済団体', ko: '기업 협회' },
  local_chapter: { vi: 'Chi hội địa phương', en: 'Local Chapter', zh: '地方分会', ja: '地域支部', ko: '지역 지부' },
};

export const REFERRAL_LIFECYCLE_STAGES = [
  'created',
  'consent_obtained',
  'accepted',
  'meeting_scheduled',
  'opportunity_created',
  'negotiation',
  'outcome_won',
  'outcome_lost',
  'verified_contribution',
] as const;

export type ReferralLifecycleStage = (typeof REFERRAL_LIFECYCLE_STAGES)[number];

export interface NetworkReferralRecord {
  id: string;
  orgId: string;
  fromMemberId: string;
  fromMemberName: string;
  toCompanyId: string;
  toCompanyName: string;
  prospectLabel: string;
  stage: ReferralLifecycleStage;
  consentObtained: boolean;
  meetingDate?: string;
  opportunityTitle?: string;
  evidenceRef?: string;
  isMlmAllowed: false;
  autoRewardEnabled: false;
  isDemo: boolean;
  createdAt: string;
  updatedAt: string;
}

const ALLOWED_REFERRAL_TRANSITIONS: Record<ReferralLifecycleStage, ReferralLifecycleStage[]> = {
  created: ['consent_obtained'],
  consent_obtained: ['accepted', 'outcome_lost'],
  accepted: ['meeting_scheduled', 'outcome_lost'],
  meeting_scheduled: ['opportunity_created', 'outcome_lost'],
  opportunity_created: ['negotiation', 'outcome_lost'],
  negotiation: ['outcome_won', 'outcome_lost'],
  outcome_won: ['verified_contribution'],
  outcome_lost: [],
  verified_contribution: [],
};

export function transitionReferralStage(input: {
  referral: NetworkReferralRecord;
  to: ReferralLifecycleStage;
  consentConfirmed?: boolean;
  meetingDate?: string;
  evidenceRef?: string;
}): { ok: boolean; error?: string; referral?: NetworkReferralRecord } {
  const allowed = ALLOWED_REFERRAL_TRANSITIONS[input.referral.stage] || [];
  if (!allowed.includes(input.to)) {
    return {
      ok: false,
      error: `Không thể chuyển trạng thái giới thiệu từ ${input.referral.stage} sang ${input.to}.`,
    };
  }
  if (input.to === 'accepted' && !input.referral.consentObtained) {
    return {
      ok: false,
      error: 'Phải có xác nhận đồng thuận (consent) của khách hàng trước khi chấp nhận lời giới thiệu.',
    };
  }
  if (input.to === 'meeting_scheduled' && !input.meetingDate?.trim()) {
    return {
      ok: false,
      error: 'Vui lòng chọn ngày họp trước khi chuyển sang trạng thái đã đặt lịch.',
    };
  }
  if (input.to === 'verified_contribution' && !input.evidenceRef?.trim()) {
    return {
      ok: false,
      error: 'Cần mã bằng chứng xác nhận (evidenceRef) để ghi nhận đóng góp đã kiểm chứng.',
    };
  }

  return {
    ok: true,
    referral: {
      ...input.referral,
      stage: input.to,
      consentObtained:
        input.to === 'consent_obtained' ? Boolean(input.consentConfirmed ?? true) : input.referral.consentObtained,
      meetingDate: input.meetingDate ?? input.referral.meetingDate,
      evidenceRef: input.evidenceRef ?? input.referral.evidenceRef,
      updatedAt: new Date().toISOString(),
    },
  };
}

export function detectDuplicateNetworkReferral(
  existing: NetworkReferralRecord[],
  candidate: { toCompanyId: string; prospectLabel: string }
): NetworkReferralRecord | null {
  const normProspect = normalizeVietnamese(candidate.prospectLabel).trim();
  return (
    existing.find(
      (r) =>
        r.toCompanyId === candidate.toCompanyId &&
        normalizeVietnamese(r.prospectLabel).trim() === normProspect &&
        r.stage !== 'outcome_lost'
    ) ?? null
  );
}

export interface NetworkMatchFactor {
  factor:
    | 'industry_compatibility'
    | 'product_service_need'
    | 'geography_compatibility'
    | 'supplier_capability'
    | 'verified_evidence'
    | 'business_preference'
    | 'existing_relationship_consent';
  points: number;
  reason: string;
}

export interface NetworkRecommendation {
  companyId: string;
  companySlug: string;
  companyName: string;
  city: string;
  industries: string[];
  trustScore: number | null; // Never fabricated — null when insufficient evidence
  trustStatus: string;
  score: number;
  factors: NetworkMatchFactor[];
  disclaimer: string;
}

export function recommendNetworkPartners(input: {
  query?: string;
  preferredCity?: string;
  preferredIndustry?: string;
  requireVerifiedEvidence?: boolean;
  hasExistingConsent?: boolean;
  limit?: number;
}): NetworkRecommendation[] {
  const qNorm = normalizeVietnamese(input.query || '').trim();
  const qTokens = qNorm ? qNorm.split(/\s+/).filter((t) => t.length >= 2) : [];
  const cityNorm = normalizeVietnamese(input.preferredCity || '').trim();
  const indNorm = normalizeVietnamese(input.preferredIndustry || '').trim();
  const limit = Math.max(1, Math.min(30, input.limit ?? 12));

  const out: NetworkRecommendation[] = [];

  for (const co of SEED_COMPANIES) {
    const factors: NetworkMatchFactor[] = [];
    const blob = normalizeVietnamese(
      `${co.tradingName} ${co.description} ${co.dna.industries.join(' ')} ${co.dna.productsServices.join(' ')}`
    );

    if (indNorm && normalizeVietnamese(co.dna.industries.join(' ')).includes(indNorm)) {
      factors.push({
        factor: 'industry_compatibility',
        points: 25,
        reason: `Khớp ngành nghề mục tiêu: ${co.dna.industries.slice(0, 2).join(', ')}`,
      });
    } else if (co.dna.industries.length > 0) {
      factors.push({
        factor: 'industry_compatibility',
        points: 10,
        reason: `Hồ sơ thuộc ngành: ${co.dna.industries[0]}`,
      });
    }

    if (qTokens.length > 0) {
      const hits = qTokens.filter((t) => blob.includes(t));
      if (hits.length > 0) {
        factors.push({
          factor: 'product_service_need',
          points: Math.min(25, hits.length * 10),
          reason: `Khớp nhu cầu sản phẩm/dịch vụ: ${hits.join(', ')}`,
        });
      }
    }

    if (cityNorm && normalizeVietnamese(co.city).includes(cityNorm)) {
      factors.push({
        factor: 'geography_compatibility',
        points: 15,
        reason: `Cùng địa bàn hoạt động: ${co.city}`,
      });
    }

    if (co.dna.productsServices.length > 0) {
      factors.push({
        factor: 'supplier_capability',
        points: 10,
        reason: `Công bố ${co.dna.productsServices.length} nhóm sản phẩm/dịch vụ trong Business DNA`,
      });
    }

    const trustRec = SEED_TRUST_RECORDS.find((t) => t.entityId === co.id);
    const trustScore = trustRec ? trustRec.score : null;
    const trustStatus = trustRec ? trustRec.status : 'insufficient_evidence';

    if (co.verificationStatus === 'verified_demo' && trustScore !== null) {
      factors.push({
        factor: 'verified_evidence',
        points: 15,
        reason: 'Có bằng chứng xác minh DEMO (không tự suy diễn từ gói trả phí)',
      });
    } else if (input.requireVerifiedEvidence) {
      continue;
    }

    if (co.contactSphereIds.length > 0) {
      factors.push({
        factor: 'business_preference',
        points: 5,
        reason: `Gắn với ${co.contactSphereIds.length} Contact Sphere bổ trợ`,
      });
    }

    if (input.hasExistingConsent) {
      factors.push({
        factor: 'existing_relationship_consent',
        points: 5,
        reason: 'Đã có xác nhận đồng thuận kết nối giữa hai bên',
      });
    }

    const score = Math.min(100, factors.reduce((s, f) => s + f.points, 0));
    out.push({
      companyId: co.id,
      companySlug: co.slug,
      companyName: co.tradingName,
      city: co.city,
      industries: co.dna.industries,
      trustScore,
      trustStatus,
      score,
      factors,
      disclaimer:
        'Điểm tương thích chỉ mang tính gợi ý dựa trên quy tắc công khai (DEMO). Không tự động tạo quan hệ đối tác hoặc điểm tín nhiệm thật.',
    });
  }

  return out.sort((a, b) => b.score - a.score).slice(0, limit);
}

export interface NetworkOpportunityItem {
  id: string;
  orgId: string;
  title: string;
  type: 'distribution' | 'partnership' | 'supply' | 'investment_interest';
  stage: 'discovered' | 'qualified' | 'negotiation' | 'closed_won' | 'closed_lost';
  disclaimer?: string;
  isDemo: boolean;
}

export interface NetworkMeetingItem {
  id: string;
  orgId: string;
  title: string;
  date: string;
  format: 'online' | 'in_person';
  status: 'scheduled' | 'completed' | 'cancelled';
  partnerName: string;
}

export function buildNetworkDashboardsSnapshot(orgId: string) {
  return {
    myNetworkCount: SEED_NETWORK_MEMBERS.length,
    contactSpheres: SEED_CONTACT_SPHERES.slice(0, 8),
    powerTeams: SEED_POWER_TEAMS.slice(0, 6),
    clubs: SEED_BUSINESS_CLUBS,
    supplyChainCount: SUPPLY_CHAIN_TEMPLATES.length,
    initialReferrals: [
      {
        id: 'REF-V121-01',
        orgId,
        fromMemberId: SEED_NETWORK_MEMBERS[0]?.id || 'mem-demo',
        fromMemberName: `${SEED_NETWORK_MEMBERS[0]?.fullName || 'Thành viên DEMO'}`,
        toCompanyId: SEED_COMPANIES[0].id,
        toCompanyName: SEED_COMPANIES[0].tradingName,
        prospectLabel: 'Dự án cải tạo VP mẫu (DEMO)',
        stage: 'consent_obtained' as const,
        consentObtained: true,
        opportunityTitle: 'Tư vấn gói bàn ghế module',
        isMlmAllowed: false as const,
        autoRewardEnabled: false as const,
        isDemo: true,
        createdAt: '2026-12-20T09:00:00.000Z',
        updatedAt: '2026-12-22T09:00:00.000Z',
      },
    ],
    initialMeetings: [
      {
        id: 'MTG-V121-01',
        orgId,
        title: 'Họp kết nối 1-1 giới thiệu năng lực (DEMO)',
        date: '2027-01-12',
        format: 'online' as const,
        status: 'scheduled' as const,
        partnerName: SEED_COMPANIES[0].tradingName,
      },
    ],
    initialOpportunities: [
      {
        id: 'OPP-V121-01',
        orgId,
        title: 'Hợp tác phân phối thiết bị văn phòng khu vực miền Nam (DEMO)',
        type: 'distribution' as const,
        stage: 'qualified' as const,
        isDemo: true,
      },
      {
        id: 'OPP-V121-02',
        orgId,
        title: 'Quan tâm tìm hiểu đầu tư mở rộng xưởng sản xuất (DEMO)',
        type: 'investment_interest' as const,
        stage: 'discovered' as const,
        disclaimer:
          'Chỉ là ghi nhận mối quan tâm kết nối — KHÔNG phải chào bán chứng khoán hay tư vấn đầu tư tài chính.',
        isDemo: true,
      },
    ],
  };
}
