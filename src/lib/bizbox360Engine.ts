import type {
  ContributionRecord,
  EventRegistrationRecord,
  FundCategoryId,
  FundPolicyVersion,
  InterlinkEntityType,
  InterlinkRecord,
  RevenueAllocationRecord,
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
  const sampleSize = indicators.reduce((s, i) => s + Math.max(0, Number.isFinite(i.evidenceCount) ? i.evidenceCount : 0), 0);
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
  timeEffort: number;
  consistency: number;
  outcomes: number;
  mobilization: number;
  innovation: number;
  transparency: number;
  evidenceCount: number;
}): { score: number | null; maxScore: 1000; confidence: TrustConfidence } {
  if (!Number.isFinite(parts.evidenceCount) || parts.evidenceCount < 1) {
    return { score: null, maxScore: 1000, confidence: 'insufficient_evidence' };
  }
  const clamp = (v: number, max: number) => Math.max(0, Math.min(max, Math.round(Number.isFinite(v) ? v : 0)));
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

const FUND_IDS: FundCategoryId[] = ['F01', 'F02', 'F03', 'F04', 'F05', 'F06', 'F07', 'F08'];

/**
 * V10 Critical Fix (Phase 102): Validate fund policy rates before allocation.
 * Ensures every rate is finite, >= 0, and total <= 100%.
 */
export function validateFundPolicy(policy: FundPolicyVersion | null | undefined): { ok: boolean; totalRatePercent: number; error?: string } {
  if (!policy || !policy.version || !policy.rates) {
    return { ok: false, totalRatePercent: 0, error: 'Chính sách quỹ không hợp lệ hoặc thiếu phiên bản.' };
  }
  let total = 0;
  for (const id of FUND_IDS) {
    const rate = policy.rates[id] ?? 0;
    if (typeof rate !== 'number' || !Number.isFinite(rate) || rate < 0) {
      return { ok: false, totalRatePercent: 0, error: `Tỷ lệ phân bổ quỹ ${id} không hợp lệ (${rate}).` };
    }
    total += rate;
  }
  if (total > 100) {
    return { ok: false, totalRatePercent: total, error: `Tổng tỷ lệ phân bổ (${total.toFixed(2)}%) vượt quá 100%.` };
  }
  return { ok: true, totalRatePercent: total };
}

/**
 * V10 Critical Fix (Phase 102): Prevent duplicate allocation for same period & policy version.
 */
export function hasDuplicateAllocation(
  existing: RevenueAllocationRecord[],
  period: string,
  policyVersion: string
): boolean {
  const normPeriod = period.trim().toLowerCase();
  const normVer = policyVersion.trim().toLowerCase();
  return existing.some(
    (r) => r.period.trim().toLowerCase() === normPeriod && r.policyVersion.trim().toLowerCase() === normVer
  );
}

export interface RevenueAllocationInput {
  grossPlatformReceiptVnd: number;
  excludedSellerProceedsVnd: number;
  excludedTaxesVnd: number;
  refundAdjustmentVnd: number;
}

/**
 * V10 strict validation wrapper for Revenue Allocation Engine.
 */
export function validateRevenueAllocationInput(input: RevenueAllocationInput): { ok: boolean; error?: string } {
  const fields: [string, number][] = [
    ['grossPlatformReceiptVnd', input.grossPlatformReceiptVnd],
    ['excludedSellerProceedsVnd', input.excludedSellerProceedsVnd],
    ['excludedTaxesVnd', input.excludedTaxesVnd],
    ['refundAdjustmentVnd', input.refundAdjustmentVnd],
  ];
  for (const [label, val] of fields) {
    if (typeof val !== 'number' || !Number.isFinite(val) || val < 0) {
      return { ok: false, error: `Giá trị ${label} phải là số hữu hạn không âm.` };
    }
  }
  return { ok: true };
}

/**
 * Revenue Allocation Engine (Phase 70 + Phase 102 hardened):
 * - Validates finite non-negative numbers and valid fund policy (total <= 100%).
 * - Excludes seller proceeds, taxes, and refund adjustments before applying fund rates.
 * - Guarantees exact reconciliation: totalAllocatedVnd + remainingOperatingVnd === eligibleNetRevenueVnd.
 */
export function computeRevenueAllocations(
  input: RevenueAllocationInput,
  policy: FundPolicyVersion
): {
  eligibleNetRevenueVnd: number;
  allocations: { fundId: FundCategoryId; amountVnd: number; ratePercent: number }[];
  totalAllocatedVnd: number;
  remainingOperatingVnd: number;
  reconciledExact: boolean;
} {
  const inValid = validateRevenueAllocationInput(input);
  if (!inValid.ok) {
    throw new Error(inValid.error || 'Invalid revenue allocation input');
  }
  const polValid = validateFundPolicy(policy);
  if (!polValid.ok) {
    throw new Error(polValid.error || 'Invalid fund policy');
  }

  const eligibleNetRevenueVnd = Math.max(
    0,
    Math.round(
      input.grossPlatformReceiptVnd -
        input.excludedSellerProceedsVnd -
        input.excludedTaxesVnd -
        input.refundAdjustmentVnd
    )
  );

  // Compute exact floor allocations + deterministic rounding guard so total never exceeds eligible net revenue
  let runningTotal = 0;
  const targetTotal = Math.round((eligibleNetRevenueVnd * polValid.totalRatePercent) / 100);
  const allocations = FUND_IDS.map((fundId) => {
    const ratePercent = policy.rates[fundId] ?? 0;
    const raw = (eligibleNetRevenueVnd * ratePercent) / 100;
    const amountVnd = Math.min(Math.round(raw), Math.max(0, eligibleNetRevenueVnd - runningTotal));
    runningTotal += amountVnd;
    return { fundId, amountVnd, ratePercent };
  });

  // If rounding caused 1..N VND drift from targetTotal while remaining positive, adjust the largest-rate bucket
  const totalAllocatedVnd = allocations.reduce((s, a) => s + a.amountVnd, 0);
  const drift = targetTotal - totalAllocatedVnd;
  if (drift !== 0 && totalAllocatedVnd + drift >= 0 && totalAllocatedVnd + drift <= eligibleNetRevenueVnd) {
    const largest = allocations.reduce((best, cur) => (cur.ratePercent > best.ratePercent ? cur : best), allocations[0]);
    if (largest && largest.amountVnd + drift >= 0) {
      largest.amountVnd += drift;
    }
  }

  const finalAllocated = allocations.reduce((s, a) => s + a.amountVnd, 0);
  const remainingOperatingVnd = eligibleNetRevenueVnd - finalAllocated;
  return {
    eligibleNetRevenueVnd,
    allocations,
    totalAllocatedVnd: finalAllocated,
    remainingOperatingVnd,
    reconciledExact: finalAllocated + remainingOperatingVnd === eligibleNetRevenueVnd && remainingOperatingVnd >= 0,
  };
}

/**
 * Rewards Ledger Balance (Phase 66):
 * Sums only non-reversed, non-expired entries. Points are strictly non-transferable DEMO points.
 */
export function computeRewardsBalance(
  entries: RewardLedgerEntry[],
  ownerId?: string,
  todayIso = new Date().toISOString().slice(0, 10)
): number {
  return entries.reduce((sum, e) => {
    if (ownerId && e.ownerId !== ownerId) return sum;
    if (e.status === 'reversed' || e.status === 'expired') return sum;
    if (e.expiresAt && e.expiresAt < todayIso && e.points > 0) return sum;
    return sum + e.points;
  }, 0);
}

/**
 * Duplicate checks for Contributions & Event Registrations (Phases 76, 84 & 102).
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

/**
 * V10 Critical Fix (Phase 102): Match by stable participantId when present so
 * two different individuals with identical names can both register safely.
 */
export function isParticipantRegistered(
  regs: EventRegistrationRecord[],
  eventId: string,
  participantIdOrKey: string
): boolean {
  const norm = participantIdOrKey.trim().toLowerCase();
  if (!norm) return false;
  return regs.some((r) => {
    if (r.eventId !== eventId || r.status === 'cancelled') return false;
    const stable = (r.participantId || r.participantKey).trim().toLowerCase();
    return stable === norm;
  });
}

/**
 * V10 Interlink Permission & Existence Checks (Phase 102 & 106).
 */
export interface InterlinkAccessOptions {
  viewerType?: 'public' | 'member' | 'admin';
  viewerOrgId?: string;
  requireConsent?: boolean;
}

export function canViewInterlink(record: InterlinkRecord, opts?: InterlinkAccessOptions): boolean {
  if (record.status === 'archived') return opts?.viewerType === 'admin';
  if (opts?.requireConsent !== false && !record.consent) return false;
  const viewer = opts?.viewerType ?? 'member';
  if (viewer === 'admin') return true;
  if (record.visibility === 'public') return true;
  if (record.visibility === 'members') return viewer === 'member';
  // private: only matching owning organization or admin
  return Boolean(opts?.viewerOrgId && record.ownerOrgId && record.ownerOrgId === opts.viewerOrgId);
}

export function queryInterlinks(
  records: InterlinkRecord[],
  entityType: InterlinkEntityType,
  entityId: string,
  opts?: InterlinkAccessOptions
): { outgoing: InterlinkRecord[]; incoming: InterlinkRecord[]; all: InterlinkRecord[] } {
  const visible = records.filter((r) => canViewInterlink(r, opts));
  const outgoing = visible.filter((r) => r.sourceType === entityType && r.sourceId === entityId);
  const incoming = visible.filter((r) => r.targetType === entityType && r.targetId === entityId);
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

export function validateInterlinkReferences(
  sourceKey: string,
  targetKey: string,
  knownKeys: Set<string>
): { ok: boolean; error?: string } {
  if (!sourceKey || !targetKey) return { ok: false, error: 'Thiếu mã định danh thực thể nguồn hoặc đích.' };
  if (sourceKey === targetKey) return { ok: false, error: 'Không thể tự liên kết thực thể với chính nó.' };
  if (!knownKeys.has(sourceKey)) return { ok: false, error: `Thực thể nguồn không tồn tại (${sourceKey}).` };
  if (!knownKeys.has(targetKey)) return { ok: false, error: `Thực thể đích không tồn tại (${targetKey}).` };
  return { ok: true };
}

/**
 * V10 Critical Fix (Phase 102): Spreadsheet formula injection protection.
 * Prefixes values starting with =, +, -, @, \t, or \r with an apostrophe before RFC 4180 quoting.
 */
export function escapeCsvCell(value: string | number | boolean | null | undefined): string {
  const raw = value === null || value === undefined ? '' : String(value);
  const neutralized = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${neutralized.replace(/"/g, '""')}"`;
}

/**
 * Voluntary internal CSR / Community Impact CSV Export (Phase 97 + Phase 102 formula-safe).
 */
export function generateCsrReportCsv(
  contributions: ContributionRecord[],
  volunteerHoursTotal: number,
  campaignsCount: number
): string {
  const lines = [
    ['REPORT_TYPE', 'BIZBOX 360 Voluntary Internal CSR Report (DEMO - NOT AUDITED ESG)'].map(escapeCsvCell).join(','),
    ['SUMMARY_CAMPAIGNS', campaignsCount, 'VOLUNTEER_HOURS_CONFIRMED', volunteerHoursTotal].map(escapeCsvCell).join(','),
    '',
    ['ID', 'Code', 'Campaign', 'Contributor', 'Description', 'Quantity', 'InKind', 'Status', 'EvidenceRef', 'VerifiedAt']
      .map(escapeCsvCell)
      .join(','),
    ...contributions.map((c) =>
      [
        c.id,
        c.code,
        c.campaignTitle,
        c.contributorName,
        c.description,
        c.quantityLabel,
        c.isInKind ? 'Yes' : 'No',
        c.status,
        c.evidenceRef,
        c.verifiedAt || '',
      ]
        .map(escapeCsvCell)
        .join(',')
    ),
  ];
  return '\uFEFF' + lines.join('\r\n');
}

// =============================================================================
// BIZBOX 360 V11.0 — Trust Anti-Abuse, No-Medical-Data Guard & Auditable Ledger
// =============================================================================

const FORBIDDEN_MEDICAL_KEYS = [
  'bloodtype',
  'blood_type',
  'nhommau',
  'diagnosis',
  'medicalhistory',
  'medical_history',
  'disease',
  'medication',
  'prescription',
  'labresult',
  'hiv',
  'hepatitis',
];

/**
 * Strictly blocks medical or sensitive health fields from event/blood-donation registrations.
 */
export function assertNoMedicalFields(record: Record<string, unknown>): {
  ok: boolean;
  rejectedKeys: string[];
} {
  const rejectedKeys: string[] = [];
  for (const key of Object.keys(record)) {
    const normalized = key.toLowerCase().replace(/[^a-z0-9_]/g, '');
    if (FORBIDDEN_MEDICAL_KEYS.some((bad) => normalized.includes(bad))) {
      rejectedKeys.push(key);
    }
  }
  return { ok: rejectedKeys.length === 0, rejectedKeys };
}

export interface AuditableLedgerEntry {
  entryId: string;
  deltaAmount: number;
  reason: string;
  evidenceRef: string;
  prevChecksum: string;
  checksum: string;
  simulatedOnly: true;
  createdAt: string;
}

export function computeLedgerChecksum(input: {
  entryId: string;
  deltaAmount: number;
  reason: string;
  evidenceRef: string;
  prevChecksum: string;
}): string {
  const payload = `${input.prevChecksum}|${input.entryId}|${input.deltaAmount}|${input.evidenceRef}|${input.reason}`;
  let h = 2166136261;
  for (let i = 0; i < payload.length; i++) {
    h ^= payload.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `fnv32-${(h >>> 0).toString(16).padStart(8, '0')}`;
}

export function verifySimulatedLedgerIntegrity(entries: AuditableLedgerEntry[]): {
  ok: boolean;
  totalBalance: number;
  brokenEntryId?: string;
} {
  let prev = 'GENESIS';
  let total = 0;
  for (const e of entries) {
    if (!e.simulatedOnly) {
      return { ok: false, totalBalance: total, brokenEntryId: e.entryId };
    }
    if (e.prevChecksum !== prev) {
      return { ok: false, totalBalance: total, brokenEntryId: e.entryId };
    }
    const expected = computeLedgerChecksum({
      entryId: e.entryId,
      deltaAmount: e.deltaAmount,
      reason: e.reason,
      evidenceRef: e.evidenceRef,
      prevChecksum: e.prevChecksum,
    });
    if (expected !== e.checksum) {
      return { ok: false, totalBalance: total, brokenEntryId: e.entryId };
    }
    prev = e.checksum;
    total += e.deltaAmount;
  }
  return { ok: true, totalBalance: total };
}

/**
 * Flags suspiciously concentrated or bursty trust/endorsement events for manual appeal review.
 */
export function evaluateTrustAntiAbuse(events: { actorId: string; targetId: string; day: string }[]): {
  flagged: boolean;
  reason?: string;
} {
  const counts = new Map<string, number>();
  for (const ev of events) {
    const key = `${ev.actorId.toLowerCase()}::${ev.targetId.toLowerCase()}::${ev.day}`;
    const next = (counts.get(key) || 0) + 1;
    counts.set(key, next);
    if (next > 3) {
      return {
        flagged: true,
        reason: `Phát hiện ${next} tín hiệu cùng người gửi/nhận trong cùng ngày (${ev.day}) — chuyển hàng đợi rà soát thủ công.`,
      };
    }
  }
  return { flagged: false };
}

