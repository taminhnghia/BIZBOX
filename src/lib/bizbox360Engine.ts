import type {
  ContributionRecord,
  EventRegistrationRecord,
  FundCategoryId,
  FundPolicyVersion,
  InterlinkEntityType,
  InterlinkRecord,
  RewardLedgerEntry,
  TrustConfidence,
} from '../data/bizbox360Types';

/**
 * Pure deterministic calculation for BTI/ETI/CTI (0..100).
 * Strictly excludes paid subscription amounts, sponsorships, and medical data.
 * Returns null score when sample size < minimumEvidenceThreshold.
 */
export function computeTrustScore(
  indicators: { value: number; maxValue: number; evidenceCount: number }[],
  minSampleSize = 2
): { score: number | null; sampleSize: number; confidence: TrustConfidence; status: 'active' | 'insufficient_evidence' } {
  const sampleSize = indicators.reduce((s, i) => s + Math.max(0, i.evidenceCount), 0);
  if (indicators.length === 0 || sampleSize < minSampleSize) {
    return { score: null, sampleSize, confidence: 'insufficient_evidence', status: 'insufficient_evidence' };
  }
  const earned = indicators.reduce((s, i) => s + Math.max(0, Math.min(i.value, i.maxValue)), 0);
  const maxTotal = indicators.reduce((s, i) => s + Math.max(0, i.maxValue), 0);
  if (maxTotal <= 0) {
    return { score: null, sampleSize: 0, confidence: 'insufficient_evidence', status: 'insufficient_evidence' };
  }
  const score = Math.round((earned / maxTotal) * 100);
  const confidence: TrustConfidence = sampleSize >= 15 ? 'high' : sampleSize >= 6 ? 'medium' : 'low';
  return { score, sampleSize, confidence, status: 'active' };
}

/**
 * Optional Social Impact Index (SII) max reference 1,000 points.
 * Monetary contribution size never dominates; blood donation / medical participation are strictly excluded.
 */
export function computeSocialImpactIndex(parts: {
  timeEffort: number; // max 200
  consistency: number; // max 150
  outcomes: number; // max 250
  mobilization: number; // max 150
  innovation: number; // max 100
  transparency: number; // max 150
  evidenceCount: number;
}): { score: number | null; maxScore: 1000; confidence: TrustConfidence } {
  if (parts.evidenceCount < 1) {
    return { score: null, maxScore: 1000, confidence: 'insufficient_evidence' };
  }
  const clamp = (v: number, max: number) => Math.max(0, Math.min(max, Math.round(v)));
  const score =
    clamp(parts.timeEffort, 200) +
    clamp(parts.consistency, 150) +
    clamp(parts.outcomes, 250) +
    clamp(parts.mobilization, 150) +
    clamp(parts.innovation, 100) +
    clamp(parts.transparency, 150);
  const confidence: TrustConfidence = parts.evidenceCount >= 10 ? 'high' : parts.evidenceCount >= 4 ? 'medium' : 'low';
  return { score, maxScore: 1000, confidence };
}

/**
 * Revenue Allocation Engine (Phase 70):
 * Excludes seller proceeds, taxes, and refund adjustments before applying fund rates.
 */
export function computeRevenueAllocations(
  input: {
    grossPlatformReceiptVnd: number;
    excludedSellerProceedsVnd: number;
    excludedTaxesVnd: number;
    refundAdjustmentVnd: number;
  },
  policy: FundPolicyVersion
): {
  eligibleNetRevenueVnd: number;
  allocations: { fundId: FundCategoryId; amountVnd: number; ratePercent: number }[];
  totalAllocatedVnd: number;
  remainingOperatingVnd: number;
} {
  const eligibleNetRevenueVnd = Math.max(
    0,
    Math.round(
      input.grossPlatformReceiptVnd -
        input.excludedSellerProceedsVnd -
        input.excludedTaxesVnd -
        input.refundAdjustmentVnd
    )
  );
  const fundIds: FundCategoryId[] = ['F01', 'F02', 'F03', 'F04', 'F05', 'F06', 'F07', 'F08'];
  const allocations = fundIds.map((fundId) => {
    const ratePercent = Math.max(0, Math.min(20, policy.rates[fundId] ?? 0));
    const amountVnd = Math.round((eligibleNetRevenueVnd * ratePercent) / 100);
    return { fundId, amountVnd, ratePercent };
  });
  const totalAllocatedVnd = allocations.reduce((s, a) => s + a.amountVnd, 0);
  return {
    eligibleNetRevenueVnd,
    allocations,
    totalAllocatedVnd,
    remainingOperatingVnd: Math.max(0, eligibleNetRevenueVnd - totalAllocatedVnd),
  };
}

/**
 * Rewards Ledger Balance (Phase 66):
 * Sums only non-reversed, non-expired entries. Points are strictly non-transferable DEMO points.
 */
export function computeRewardsBalance(entries: RewardLedgerEntry[], ownerId?: string, todayIso = new Date().toISOString().slice(0, 10)): number {
  return entries.reduce((sum, e) => {
    if (ownerId && e.ownerId !== ownerId) return sum;
    if (e.status === 'reversed' || e.status === 'expired') return sum;
    if (e.expiresAt && e.expiresAt < todayIso && e.points > 0) return sum;
    return sum + e.points;
  }, 0);
}

/**
 * Duplicate checks for Contributions & Event Registrations (Phases 76 & 84).
 */
export function findDuplicateContribution(
  existing: ContributionRecord[],
  candidate: Pick<ContributionRecord, 'campaignId' | 'contributorId' | 'code' | 'description'>
): ContributionRecord | undefined {
  const normDesc = candidate.description.trim().toLowerCase();
  return existing.find(
    (c) =>
      c.status !== 'cancelled' &&
      c.campaignId === candidate.campaignId &&
      c.contributorId === candidate.contributorId &&
      c.code === candidate.code &&
      c.description.trim().toLowerCase() === normDesc
  );
}

export function isParticipantRegistered(
  regs: EventRegistrationRecord[],
  eventId: string,
  participantKey: string
): boolean {
  const norm = participantKey.trim().toLowerCase();
  return regs.some(
    (r) => r.eventId === eventId && r.status !== 'cancelled' && r.participantKey.trim().toLowerCase() === norm
  );
}

/**
 * BIZBOX Interlink Engine (Phase 96):
 * Forward & reverse typed queries + duplicate prevention.
 */
export function queryInterlinks(
  records: InterlinkRecord[],
  entityType: InterlinkEntityType,
  entityId: string
): { outgoing: InterlinkRecord[]; incoming: InterlinkRecord[]; all: InterlinkRecord[] } {
  const outgoing = records.filter((r) => r.sourceType === entityType && r.sourceId === entityId);
  const incoming = records.filter((r) => r.targetType === entityType && r.targetId === entityId);
  return { outgoing, incoming, all: [...outgoing, ...incoming] };
}

export function findDuplicateInterlink(
  records: InterlinkRecord[],
  candidate: Pick<InterlinkRecord, 'sourceType' | 'sourceId' | 'targetType' | 'targetId' | 'relationType'>
): InterlinkRecord | undefined {
  return records.find(
    (r) =>
      r.status !== 'archived' &&
      r.sourceType === candidate.sourceType &&
      r.sourceId === candidate.sourceId &&
      r.targetType === candidate.targetType &&
      r.targetId === candidate.targetId &&
      r.relationType === candidate.relationType
  );
}

/**
 * Voluntary internal CSR / Community Impact CSV Export (Phase 97).
 */
export function generateCsrReportCsv(
  contributions: ContributionRecord[],
  volunteerHoursTotal: number,
  campaignsCount: number
): string {
  const esc = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
  const lines = [
    ['REPORT_TYPE', 'BIZBOX 360 Voluntary Internal CSR Report (DEMO - NOT AUDITED ESG)'].map(esc).join(','),
    ['SUMMARY_CAMPAIGNS', campaignsCount, 'VOLUNTEER_HOURS_CONFIRMED', volunteerHoursTotal].map(esc).join(','),
    '',
    ['ID', 'Code', 'Campaign', 'Contributor', 'Description', 'Quantity', 'InKind', 'Status', 'EvidenceRef', 'VerifiedAt'].map(esc).join(','),
    ...contributions.map((c) =>
      [c.id, c.code, c.campaignTitle, c.contributorName, c.description, c.quantityLabel, c.isInKind ? 'Yes' : 'No', c.status, c.evidenceRef, c.verifiedAt || ''].map(esc).join(',')
    ),
  ];
  return '\uFEFF' + lines.join('\r\n');
}
