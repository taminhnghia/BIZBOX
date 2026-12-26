/**
 * BIZBOX 360 V11.0 — Master Data Governance, Verification & Duplicate Detection Engine (Phases 141–145)
 * Supports high-capacity validation (500 companies, 100 entrepreneurs, 200 brands,
 * 100 factories, 200 offices, 100 knowledge articles) without fabricating real-world records.
 */
import { MASTER_DATA_DOMAINS } from '../data/businessUniverseTaxonomies.js';
import {
  BRAND_ENCYCLOPEDIA,
  ENTREPRENEUR_DIRECTORY,
  FACTORY_ATLAS,
  KNOWLEDGE_ARTICLES,
  MEDIA_PROVENANCE_REGISTRY,
} from '../data/businessUniverseEntities.js';
import { SEED_COMPANIES } from '../data/ecosystemSeed.js';
import { SEED_SPACES } from '../data/seed.js';
import type { DataClassification, MasterDomainId } from '../data/businessUniverseTypes';
import { computeUniverseInventory } from './businessUniverseEngine.js';
import { normalizeVietnamese } from './search.js';

export type VerificationState =
  | 'unverified'
  | 'pending_review'
  | 'verified'
  | 'rejected'
  | 'expired'
  | 'archived';

const ALLOWED_VERIFICATION_TRANSITIONS: Record<VerificationState, VerificationState[]> = {
  unverified: ['pending_review', 'archived'],
  pending_review: ['verified', 'rejected', 'unverified', 'archived'],
  verified: ['expired', 'archived', 'pending_review'],
  rejected: ['pending_review', 'archived'],
  expired: ['pending_review', 'archived'],
  archived: ['pending_review'],
};

export interface VerificationTransitionResult {
  ok: boolean;
  nextState?: VerificationState;
  reason?: string;
}

/**
 * Enforce auditable entity verification transitions.
 * Paid status NEVER grants `verified` — requires an independent reviewer & evidenceRef.
 */
export function transitionEntityVerification(input: {
  from: VerificationState;
  to: VerificationState;
  reviewerActor: string;
  submitterActor?: string;
  evidenceRef?: string;
  paidPlanOnly?: boolean;
}): VerificationTransitionResult {
  if (!ALLOWED_VERIFICATION_TRANSITIONS[input.from]?.includes(input.to)) {
    return {
      ok: false,
      reason: `Chuyển trạng thái không hợp lệ: ${input.from} -> ${input.to}.`,
    };
  }
  if (input.to === 'verified') {
    if (input.paidPlanOnly) {
      return {
        ok: false,
        reason: 'Gói thuê bao trả phí không tự động cấp trạng thái VERIFIED.',
      };
    }
    if (!input.evidenceRef || input.evidenceRef.trim().length < 4) {
      return {
        ok: false,
        reason: 'Trạng thái VERIFIED bắt buộc phải có mã hồ sơ/bằng chứng (evidenceRef).',
      };
    }
    if (
      input.submitterActor &&
      input.reviewerActor.trim().toLowerCase() === input.submitterActor.trim().toLowerCase()
    ) {
      return {
        ok: false,
        reason: 'Người gửi hồ sơ không được tự duyệt xác minh (Maker-Checker).',
      };
    }
  }
  return { ok: true, nextState: input.to };
}

export interface DuplicateCandidate {
  domainId: MasterDomainId;
  matchType: 'exact_id' | 'tax_code' | 'normalized_name';
  normalizedKey: string;
  entityIds: string[];
  labels: string[];
}

export interface MasterDataAuditSummary {
  auditedAt: string;
  totalDomains: number;
  domainsWithRepository: number;
  importableDomains: number;
  capacitySupport: Record<string, number>;
  classificationTotals: Record<DataClassification, number>;
  duplicateCandidates: DuplicateCandidate[];
  pendingVerificationItems: { domainId: MasterDomainId; id: string; label: string; note: string }[];
  dataQualityScore: number; // Honest structural score (0..100), not completeness vs commercial target
  notes: string[];
}

export function detectDuplicatesInRecords(
  domainId: MasterDomainId,
  records: { id: string; label: string; taxCode?: string }[]
): DuplicateCandidate[] {
  const byId = new Map<string, { id: string; label: string }[]>();
  const byTax = new Map<string, { id: string; label: string }[]>();
  const byName = new Map<string, { id: string; label: string }[]>();

  for (const r of records) {
    const idKey = r.id.trim().toLowerCase();
    if (idKey) byId.set(idKey, [...(byId.get(idKey) || []), r]);

    if (r.taxCode && r.taxCode.trim()) {
      const txKey = r.taxCode.replace(/[^0-9A-Za-z]/g, '').toLowerCase();
      if (txKey) byTax.set(txKey, [...(byTax.get(txKey) || []), r]);
    }

    const nameKey = normalizeVietnamese(r.label).replace(/\s+/g, ' ').trim();
    if (nameKey) byName.set(nameKey, [...(byName.get(nameKey) || []), r]);
  }

  const out: DuplicateCandidate[] = [];
  for (const [key, list] of byId.entries()) {
    if (list.length > 1) {
      out.push({
        domainId,
        matchType: 'exact_id',
        normalizedKey: key,
        entityIds: list.map((x) => x.id),
        labels: list.map((x) => x.label),
      });
    }
  }
  for (const [key, list] of byTax.entries()) {
    if (list.length > 1) {
      out.push({
        domainId,
        matchType: 'tax_code',
        normalizedKey: key,
        entityIds: list.map((x) => x.id),
        labels: list.map((x) => x.label),
      });
    }
  }
  for (const [key, list] of byName.entries()) {
    if (list.length > 1) {
      out.push({
        domainId,
        matchType: 'normalized_name',
        normalizedKey: key,
        entityIds: list.map((x) => x.id),
        labels: list.map((x) => x.label),
      });
    }
  }
  return out;
}

export function runMasterDataAudit(): MasterDataAuditSummary {
  const inventory = computeUniverseInventory();
  const classificationTotals: Record<DataClassification, number> = {
    VERIFIED: 0,
    OWNER_MANAGED: 0,
    PUBLIC_REFERENCE: 0,
    PENDING_VERIFICATION: 0,
    DEMO: 0,
    ARCHIVED: 0,
  };

  for (const row of inventory.rows) {
    for (const [cls, count] of Object.entries(row.classificationBreakdown)) {
      classificationTotals[cls as DataClassification] =
        (classificationTotals[cls as DataClassification] || 0) + (count || 0);
    }
  }

  const duplicates: DuplicateCandidate[] = [
    ...detectDuplicatesInRecords(
      'MD04',
      SEED_COMPANIES.map((c) => ({ id: c.id, label: c.tradingName, taxCode: c.taxCode }))
    ),
    ...detectDuplicatesInRecords(
      'MD05',
      ENTREPRENEUR_DIRECTORY.map((e) => ({ id: e.id, label: e.fullName }))
    ),
    ...detectDuplicatesInRecords(
      'MD06',
      BRAND_ENCYCLOPEDIA.map((b) => ({ id: b.id, label: b.name }))
    ),
    ...detectDuplicatesInRecords(
      'MD08',
      FACTORY_ATLAS.map((f) => ({ id: f.id, label: f.name }))
    ),
  ];

  const pendingVerificationItems: MasterDataAuditSummary['pendingVerificationItems'] = [];
  for (const b of BRAND_ENCYCLOPEDIA) {
    if (b.classification === 'PENDING_VERIFICATION') {
      pendingVerificationItems.push({
        domainId: 'MD06',
        id: b.id,
        label: b.name,
        note: b.authorizedDistributorNote,
      });
    }
  }
  for (const f of FACTORY_ATLAS) {
    if (f.classification === 'PENDING_VERIFICATION') {
      pendingVerificationItems.push({
        domainId: 'MD08',
        id: f.id,
        label: f.name,
        note: 'Chờ xác minh hồ sơ năng lực và chứng nhận thực tế.',
      });
    }
  }
  for (const m of MEDIA_PROVENANCE_REGISTRY) {
    if (m.classification === 'PENDING_VERIFICATION') {
      pendingVerificationItems.push({
        domainId: 'MD38',
        id: m.id,
        label: m.title,
        note: m.restrictions,
      });
    }
  }

  const domainsWithRepo = MASTER_DATA_DOMAINS.filter((d) => Boolean(d.canonicalRepository)).length;
  const exactIdDups = duplicates.filter((d) => d.matchType === 'exact_id').length;
  const missingSourceMedia = MEDIA_PROVENANCE_REGISTRY.filter((m) => !m.license || !m.owner).length;

  const score = Math.max(
    0,
    Math.min(100, 100 - exactIdDups * 20 - missingSourceMedia * 10 - (domainsWithRepo < 40 ? 15 : 0))
  );

  return {
    auditedAt: new Date().toISOString(),
    totalDomains: MASTER_DATA_DOMAINS.length,
    domainsWithRepository: domainsWithRepo,
    importableDomains: MASTER_DATA_DOMAINS.filter((d) => d.importable).length,
    capacitySupport: {
      companies: 500,
      entrepreneurs: 100,
      brands: 200,
      factories: 100,
      offices: 200,
      knowledgeArticles: 100,
      skus: 3000,
      services: 500,
    },
    classificationTotals,
    duplicateCandidates: duplicates,
    pendingVerificationItems,
    dataQualityScore: score,
    notes: [
      `Kiểm tra ${MASTER_DATA_DOMAINS.length}/40 miền dữ liệu chuẩn MD01–MD40.`,
      'Tên trùng lặp có ID khác nhau (ví dụ: 2 hồ sơ Nguyễn Minh Tuấn) được giữ tách biệt để tránh gộp sai danh tính.',
      `Hiện có ${SEED_COMPANIES.length} DN, ${ENTREPRENEUR_DIRECTORY.length} doanh nhân, ${BRAND_ENCYCLOPEDIA.length} thương hiệu, ${FACTORY_ATLAS.length} nhà máy, ${SEED_SPACES.length} mặt bằng và ${KNOWLEDGE_ARTICLES.length} bài tri thức (KHÔNG bịa dữ liệu thật).`,
    ],
  };
}
