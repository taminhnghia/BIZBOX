import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  SEED_ACHIEVEMENTS,
  SEED_AWARD_NOMINATIONS,
  SEED_COMMUNITY_CAMPAIGNS,
  SEED_CONTRIBUTIONS,
  SEED_EVENT_REGISTRATIONS,
  SEED_FUND_CATEGORIES,
  SEED_FUND_POLICY,
  SEED_FUND_PROPOSALS,
  SEED_INTERLINKS,
  SEED_REVENUE_ALLOCATIONS,
  SEED_REWARD_CATALOG,
  SEED_REWARDS_LEDGER,
  SEED_SUPPORT_PROGRAMS,
  SEED_TRUST_APPEALS,
  SEED_TRUST_RECORDS,
  SEED_UNIFIED_EVENTS,
  SEED_VOLUNTEER_SHIFTS,
} from '../data/bizbox360Seed';
import type {
  AchievementBadge,
  AwardNomination,
  Bizbox360AuditEvent,
  CommunityCampaign,
  ContributionRecord,
  ContributionStatus,
  EventLifecycleStatus,
  EventRegistrationRecord,
  EventRegistrationType,
  FundCategory,
  FundCategoryId,
  FundPolicyVersion,
  FundProposal,
  InterlinkEntityType,
  InterlinkRecord,
  RevenueAllocationRecord,
  RewardCatalogItem,
  RewardLedgerEntry,
  SupportProgram,
  TrustAppeal,
  TrustIndexType,
  TrustRecord,
  UnifiedEventKind,
  UnifiedEventRecord,
  VolunteerShift,
} from '../data/bizbox360Types';
import {
  computeRevenueAllocations,
  computeRewardsBalance,
  findDuplicateContribution,
  findDuplicateInterlink,
  hasDuplicateAllocation,
  isParticipantRegistered,
  validateFundPolicy,
  validateInterlinkReferences,
  validateRevenueAllocationInput,
} from '../lib/bizbox360Engine';
import { validateSnapshotEnvelope } from '../lib/dataFoundation';
import { slugify } from '../lib/router';
import { isDemoMode, isPilotSampleCatalogEnabled } from '../lib/runtimeMode';

export const BIZBOX_360_STORAGE_KEY = 'bizbox_v9_360_state';
export const BIZBOX_360_SCHEMA_VERSION = 10;

interface Bizbox360State {
  schemaVersion: number;
  trustRecords: TrustRecord[];
  trustAppeals: TrustAppeal[];
  rewardsLedger: RewardLedgerEntry[];
  rewardCatalog: RewardCatalogItem[];
  achievements: AchievementBadge[];
  fundCategories: FundCategory[];
  fundPolicy: FundPolicyVersion;
  revenueAllocations: RevenueAllocationRecord[];
  fundProposals: FundProposal[];
  supportPrograms: SupportProgram[];
  events: UnifiedEventRecord[];
  eventRegistrations: EventRegistrationRecord[];
  campaigns: CommunityCampaign[];
  volunteerShifts: VolunteerShift[];
  contributions: ContributionRecord[];
  awards: AwardNomination[];
  interlinks: InterlinkRecord[];
  auditEvents: Bizbox360AuditEvent[];
  storageWarning: string | null;
}

const EMPTY_FUND_POLICY: FundPolicyVersion = {
  version: 'v0',
  effectiveDate: '',
  approvedBy: '',
  rates: { F01: 0, F02: 0, F03: 0, F04: 0, F05: 0, F06: 0, F07: 0, F08: 0 },
  notes: '',
};

function buildEmptyState(): Bizbox360State {
  return {
    schemaVersion: BIZBOX_360_SCHEMA_VERSION,
    trustRecords: [],
    trustAppeals: [],
    rewardsLedger: [],
    rewardCatalog: [],
    achievements: [],
    fundCategories: [],
    fundPolicy: EMPTY_FUND_POLICY,
    revenueAllocations: [],
    fundProposals: [],
    supportPrograms: [],
    events: [],
    eventRegistrations: [],
    campaigns: [],
    volunteerShifts: [],
    contributions: [],
    awards: [],
    interlinks: [],
    auditEvents: [],
    storageWarning: null,
  };
}

function buildInitialState(): Bizbox360State {
  if (!isPilotSampleCatalogEnabled()) return buildEmptyState();
  return {
    schemaVersion: BIZBOX_360_SCHEMA_VERSION,
    trustRecords: SEED_TRUST_RECORDS,
    trustAppeals: SEED_TRUST_APPEALS,
    rewardsLedger: SEED_REWARDS_LEDGER,
    rewardCatalog: SEED_REWARD_CATALOG,
    achievements: SEED_ACHIEVEMENTS,
    fundCategories: SEED_FUND_CATEGORIES,
    fundPolicy: SEED_FUND_POLICY,
    revenueAllocations: SEED_REVENUE_ALLOCATIONS,
    fundProposals: SEED_FUND_PROPOSALS,
    supportPrograms: SEED_SUPPORT_PROGRAMS,
    events: SEED_UNIFIED_EVENTS,
    eventRegistrations: SEED_EVENT_REGISTRATIONS,
    campaigns: SEED_COMMUNITY_CAMPAIGNS,
    volunteerShifts: SEED_VOLUNTEER_SHIFTS,
    contributions: SEED_CONTRIBUTIONS,
    awards: SEED_AWARD_NOMINATIONS,
    interlinks: SEED_INTERLINKS,
    auditEvents: isDemoMode()
      ? [
          {
            id: 'aud-360-init',
            at: '2026-12-22',
            actor: 'System',
            role: 'platform',
            domain: 'governance',
            action: 'SCHEMA_READY',
            targetId: 'v9',
            detail: 'Initialized BIZBOX 360 V9.0.0 DEMO schema (zero live payments/donations).',
          },
        ]
      : [],
    storageWarning: null,
  };
}

function loadMigratedState(): Bizbox360State {
  if (!isDemoMode()) return buildInitialState();
  if (typeof window === 'undefined') return buildInitialState();
  try {
    const raw = window.localStorage.getItem(BIZBOX_360_STORAGE_KEY);
    if (!raw) return buildInitialState();
    const parsed = JSON.parse(raw) as Partial<Bizbox360State>;
    const init = buildInitialState();
    const arr = <T,>(val: unknown, fb: T[]): T[] => (Array.isArray(val) ? (val as T[]) : fb);
    return {
      schemaVersion: BIZBOX_360_SCHEMA_VERSION,
      trustRecords: arr(parsed.trustRecords, init.trustRecords),
      trustAppeals: arr(parsed.trustAppeals, init.trustAppeals),
      rewardsLedger: arr(parsed.rewardsLedger, init.rewardsLedger),
      rewardCatalog: arr(parsed.rewardCatalog, init.rewardCatalog),
      achievements: arr(parsed.achievements, init.achievements),
      fundCategories: arr(parsed.fundCategories, init.fundCategories),
      fundPolicy: parsed.fundPolicy && parsed.fundPolicy.version ? parsed.fundPolicy : init.fundPolicy,
      revenueAllocations: arr(parsed.revenueAllocations, init.revenueAllocations),
      fundProposals: arr(parsed.fundProposals, init.fundProposals),
      supportPrograms: arr(parsed.supportPrograms, init.supportPrograms),
      events: arr(parsed.events, init.events),
      eventRegistrations: arr(parsed.eventRegistrations, init.eventRegistrations),
      campaigns: arr(parsed.campaigns, init.campaigns),
      volunteerShifts: arr(parsed.volunteerShifts, init.volunteerShifts),
      contributions: arr(parsed.contributions, init.contributions),
      awards: arr(parsed.awards, init.awards),
      interlinks: arr(parsed.interlinks, init.interlinks),
      auditEvents: arr(parsed.auditEvents, init.auditEvents),
      storageWarning: null,
    };
  } catch {
    return { ...buildInitialState(), storageWarning: 'Không thể đọc dữ liệu lưu cũ — đã khôi phục bản mặc định DEMO V9.' };
  }
}

interface Bizbox360ContextValue extends Bizbox360State {
  submitTrustAppeal: (input: { trustRecordId: string; submittedBy: string; reason: string; evidenceRef: string }) => { ok: boolean; error?: string };
  resolveTrustAppeal: (appealId: string, resolution: 'resolved_adjusted' | 'resolved_upheld', note: string) => void;
  toggleAchievementVisibility: (achievementId: string) => void;
  simulateRewardRedeem: (itemId: string, ownerId: string, ownerName: string) => { ok: boolean; error?: string };
  runSimulatedAllocation: (input: { period: string; grossPlatformReceiptVnd: number; excludedSellerProceedsVnd: number; excludedTaxesVnd: number; refundAdjustmentVnd: number }) => { ok: boolean; record?: RevenueAllocationRecord; error?: string };
  submitFundProposal: (input: { fundId: FundCategoryId; title: string; amountVnd: number; purpose: string; requesterName: string; linkedCampaignId?: string; linkedEventId?: string }) => { ok: boolean; error?: string };
  approveFundProposal: (proposalId: string, approverName: string, decision: 'approved' | 'rejected') => { ok: boolean; error?: string };
  reconcileFundProposal: (proposalId: string, actualSpentVnd: number, actorName: string) => void;
  applySupportProgram: (programId: string) => void;
  createEvent: (input: { title: string; kind: UnifiedEventKind; format: 'physical' | 'online' | 'hybrid'; date: string; timeRange: string; venue: string; city: string; capacity: number; organizer: string; summary: string; linkedCampaignId?: string }) => UnifiedEventRecord;
  setEventStatus: (eventId: string, status: EventLifecycleStatus) => void;
  registerForEvent: (input: { eventId: string; participantId?: string; participantKey: string; participantName: string; participantCount?: number; registrationType: EventRegistrationType; companyId?: string; teamOrGroupLabel?: string; consentConfirmed: boolean }) => { ok: boolean; registration?: EventRegistrationRecord; error?: string };
  cancelEventRegistration: (registrationId: string) => { ok: boolean; promotedId?: string };
  checkInRegistration: (registrationId: string) => void;
  pledgeSponsorship: (eventId: string, slotId: string, companyId: string, sponsorName: string) => void;
  createCampaignFromTemplate: (input: { templateCode: string; title: string; city: string; startDate: string; organizer: string; goalSummary: string; resourceNeeds: string[] }) => CommunityCampaign;
  registerVolunteerShift: (shiftId: string, memberId: string, name: string, companyId?: string) => { ok: boolean; error?: string };
  confirmVolunteerHours: (shiftId: string, memberId: string, hours: number) => void;
  addContribution: (input: { code: string; campaignId: string; contributorType: 'company' | 'member' | 'club'; contributorId: string; contributorName: string; description: string; quantityLabel: string; estimatedValueVnd: number; isInKind: boolean; evidenceRef: string }) => { ok: boolean; contribution?: ContributionRecord; error?: string };
  advanceContributionStatus: (contributionId: string, nextStatus: ContributionStatus, recipientConfirmed?: boolean) => void;
  submitAwardNomination: (input: { domain: 'business' | 'social_impact'; category: string; nomineeId: string; nomineeName: string; nominatorName: string; evidenceSummary: string; conflictDeclared: boolean }) => { ok: boolean; error?: string };
  addInterlink: (input: { sourceType: InterlinkEntityType; sourceId: string; sourceLabel: string; targetType: InterlinkEntityType; targetId: string; targetLabel: string; relationType: string; role: string; evidenceRef: string; consent: boolean; visibility?: 'public' | 'members' | 'private'; ownerOrgId?: string; knownKeys?: Set<string> }) => { ok: boolean; error?: string };
  exportBackupJson: () => string;
  importBackupJson: (raw: string) => { ok: boolean; error?: string };
  resetBizbox360Demo: () => void;
}

const Bizbox360Context = createContext<Bizbox360ContextValue | null>(null);

function makeAudit(domain: Bizbox360AuditEvent['domain'], action: string, targetId: string, detail: string, actor = 'Demo User', role = 'demo'): Bizbox360AuditEvent {
  return {
    id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    at: new Date().toISOString().slice(0, 10),
    actor,
    role,
    domain,
    action,
    targetId,
    detail,
  };
}

export function Bizbox360Provider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<Bizbox360State>(() => loadMigratedState());

  useEffect(() => {
    if (!isDemoMode()) return;
    try {
      const { storageWarning: _ignore, ...persistable } = state;
      window.localStorage.setItem(BIZBOX_360_STORAGE_KEY, JSON.stringify(persistable));
    } catch {
      // Surface warning honestly without crashing UI
      setState((prev) => (prev.storageWarning ? prev : { ...prev, storageWarning: 'Bộ nhớ trình duyệt đã đầy hoặc bị khóa — thay đổi mới chỉ giữ trong phiên hiện tại.' }));
    }
  }, [state]);

  const submitTrustAppeal = useCallback((input: { trustRecordId: string; submittedBy: string; reason: string; evidenceRef: string }) => {
    if (!input.reason.trim()) return { ok: false, error: 'Vui lòng nhập lý do khiếu nại / đề nghị rà soát.' };
    const rec = state.trustRecords.find((t) => t.id === input.trustRecordId);
    if (!rec) return { ok: false, error: 'Không tìm thấy bản ghi Trust tương ứng.' };
    const today = new Date().toISOString().slice(0, 10);
    const appeal: TrustAppeal = {
      id: `apl-${String(Date.now()).slice(-5)}`,
      trustRecordId: rec.id,
      entityId: rec.entityId,
      entityName: rec.entityName,
      indexType: rec.indexType as TrustIndexType,
      submittedBy: input.submittedBy.trim() || 'Thành viên DEMO',
      reason: input.reason.trim(),
      evidenceRef: input.evidenceRef.trim() || 'CHUA-DINH-KEM',
      status: 'submitted',
      createdAt: today,
      updatedAt: today,
    };
    setState((prev) => ({
      ...prev,
      trustAppeals: [appeal, ...prev.trustAppeals],
      trustRecords: prev.trustRecords.map((tr) => (tr.id === rec.id ? { ...tr, status: 'under_appeal' } : tr)),
      auditEvents: [makeAudit('trust', 'APPEAL_SUBMITTED', appeal.id, `Appeal on ${rec.entityName} (${rec.indexType})`), ...prev.auditEvents],
    }));
    return { ok: true };
  }, [state.trustRecords]);

  const resolveTrustAppeal = useCallback((appealId: string, resolution: 'resolved_adjusted' | 'resolved_upheld', note: string) => {
    const today = new Date().toISOString().slice(0, 10);
    setState((prev) => {
      const target = prev.trustAppeals.find((a) => a.id === appealId);
      return {
        ...prev,
        trustAppeals: prev.trustAppeals.map((a) =>
          a.id === appealId ? { ...a, status: resolution, resolutionNote: note.trim() || 'Đã rà soát hồ sơ chứng cứ.', updatedAt: today } : a
        ),
        trustRecords: target
          ? prev.trustRecords.map((tr) => (tr.id === target.trustRecordId ? { ...tr, status: tr.score === null ? 'insufficient_evidence' : 'active' } : tr))
          : prev.trustRecords,
        auditEvents: [makeAudit('trust', `APPEAL_${resolution.toUpperCase()}`, appealId, note || resolution, 'Trust Committee DEMO', 'platform_admin'), ...prev.auditEvents],
      };
    });
  }, []);

  const toggleAchievementVisibility = useCallback((achievementId: string) => {
    setState((prev) => ({
      ...prev,
      achievements: prev.achievements.map((a) => (a.id === achievementId ? { ...a, isPublic: !a.isPublic } : a)),
    }));
  }, []);

  const simulateRewardRedeem = useCallback((itemId: string, ownerId: string, ownerName: string) => {
    const item = state.rewardCatalog.find((i) => i.id === itemId);
    if (!item) return { ok: false, error: 'Không tìm thấy ưu đãi.' };
    const bal = computeRewardsBalance(state.rewardsLedger, ownerId);
    if (bal < item.pointsCost) {
      return { ok: false, error: `Số dư điểm mô phỏng (${bal}) chưa đủ (${item.pointsCost} điểm).` };
    }
    const entry: RewardLedgerEntry = {
      id: `rwd-${String(Date.now()).slice(-5)}`,
      ownerType: ownerId.startsWith('co-') ? 'company' : 'member',
      ownerId,
      ownerName,
      category: 'redemption_sim',
      points: -item.pointsCost,
      reason: `Đổi mô phỏng: ${item.title} (không quy đổi tiền mặt)`,
      evidenceRef: item.id,
      status: 'simulated_redeemed',
      createdAt: new Date().toISOString().slice(0, 10),
      isDemo: true,
    };
    setState((prev) => ({
      ...prev,
      rewardsLedger: [entry, ...prev.rewardsLedger],
      auditEvents: [makeAudit('rewards', 'REWARD_REDEEM_SIM', entry.id, `${ownerName} redeemed ${item.title}`), ...prev.auditEvents],
    }));
    return { ok: true };
  }, [state.rewardCatalog, state.rewardsLedger]);

  const runSimulatedAllocation = useCallback((input: { period: string; grossPlatformReceiptVnd: number; excludedSellerProceedsVnd: number; excludedTaxesVnd: number; refundAdjustmentVnd: number }) => {
    const period = input.period.trim() || 'Kỳ mô phỏng mới';
    const inCheck = validateRevenueAllocationInput(input);
    if (!inCheck.ok) return { ok: false, error: inCheck.error };
    const polCheck = validateFundPolicy(state.fundPolicy);
    if (!polCheck.ok) return { ok: false, error: polCheck.error };
    if (hasDuplicateAllocation(state.revenueAllocations, period, state.fundPolicy.version)) {
      return { ok: false, error: `Kỳ "${period}" với chính sách ${state.fundPolicy.version} đã được phân bổ rồi.` };
    }
    const calc = computeRevenueAllocations(input, state.fundPolicy);
    const rec: RevenueAllocationRecord = {
      id: `alloc-${String(Date.now()).slice(-5)}`,
      period,
      revenueStreamCode: 'REV01–REV08',
      grossPlatformReceiptVnd: input.grossPlatformReceiptVnd,
      excludedSellerProceedsVnd: input.excludedSellerProceedsVnd,
      excludedTaxesVnd: input.excludedTaxesVnd,
      refundAdjustmentVnd: input.refundAdjustmentVnd,
      eligibleNetRevenueVnd: calc.eligibleNetRevenueVnd,
      policyVersion: state.fundPolicy.version,
      allocations: calc.allocations.map((a) => ({ fundId: a.fundId, amountVnd: a.amountVnd })),
      status: 'approved',
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setState((prev) => ({
      ...prev,
      revenueAllocations: [rec, ...prev.revenueAllocations],
      fundCategories: prev.fundCategories.map((f) => {
        const add = calc.allocations.find((a) => a.fundId === f.id)?.amountVnd ?? 0;
        return { ...f, allocatedVnd: f.allocatedVnd + add };
      }),
      auditEvents: [makeAudit('fund', 'REVENUE_ALLOCATED_SIM', rec.id, `Eligible net: ${calc.eligibleNetRevenueVnd} VND (reconciled=${calc.reconciledExact})`), ...prev.auditEvents],
    }));
    return { ok: true, record: rec };
  }, [state.fundPolicy, state.revenueAllocations]);

  const submitFundProposal = useCallback((input: { fundId: FundCategoryId; title: string; amountVnd: number; purpose: string; requesterName: string; linkedCampaignId?: string; linkedEventId?: string }) => {
    if (!input.title.trim() || input.amountVnd <= 0) {
      return { ok: false, error: 'Vui lòng nhập tiêu đề và số tiền ngân sách hợp lệ.' };
    }
    const fund = state.fundCategories.find((f) => f.id === input.fundId);
    if (!fund) return { ok: false, error: 'Quỹ không hợp lệ.' };
    const available = fund.allocatedVnd - fund.spentVnd;
    if (input.amountVnd > available) {
      return { ok: false, error: `Số tiền đề xuất vượt khả dụng quỹ ${fund.id} (${available.toLocaleString('vi-VN')} đ).` };
    }
    const today = new Date().toISOString().slice(0, 10);
    const prop: FundProposal = {
      id: `prop-${String(Date.now()).slice(-5)}`,
      fundId: input.fundId,
      title: input.title.trim(),
      linkedCampaignId: input.linkedCampaignId,
      linkedEventId: input.linkedEventId,
      requesterName: input.requesterName.trim() || 'Organizer DEMO',
      requesterRole: 'Organizer',
      amountVnd: Math.round(input.amountVnd),
      purpose: input.purpose.trim(),
      status: 'submitted',
      createdAt: today,
      updatedAt: today,
      auditTrail: [{ at: today, actor: input.requesterName || 'Organizer DEMO', action: 'submitted' }],
    };
    setState((prev) => ({
      ...prev,
      fundProposals: [prop, ...prev.fundProposals],
      auditEvents: [makeAudit('fund', 'PROPOSAL_SUBMITTED', prop.id, prop.title), ...prev.auditEvents],
    }));
    return { ok: true };
  }, [state.fundCategories]);

  const approveFundProposal = useCallback((proposalId: string, approverName: string, decision: 'approved' | 'rejected') => {
    const prop = state.fundProposals.find((p) => p.id === proposalId);
    if (!prop) return { ok: false, error: 'Không tìm thấy đề xuất.' };
    if (approverName.trim().toLowerCase() === prop.requesterName.trim().toLowerCase()) {
      return { ok: false, error: 'Kiểm soát Maker-Checker: Người duyệt phải khác người lập đề xuất.' };
    }
    const today = new Date().toISOString().slice(0, 10);
    setState((prev) => ({
      ...prev,
      fundProposals: prev.fundProposals.map((p) =>
        p.id === proposalId
          ? {
              ...p,
              status: decision,
              approvedBy: approverName,
              updatedAt: today,
              auditTrail: [...p.auditTrail, { at: today, actor: approverName, action: decision }],
            }
          : p
      ),
      fundCategories:
        decision === 'approved'
          ? prev.fundCategories.map((f) => (f.id === prop.fundId ? { ...f, committedVnd: f.committedVnd + prop.amountVnd } : f))
          : prev.fundCategories,
      auditEvents: [makeAudit('fund', `PROPOSAL_${decision.toUpperCase()}`, proposalId, `${approverName} ${decision}`, approverName, 'checker'), ...prev.auditEvents],
    }));
    return { ok: true };
  }, [state.fundProposals]);

  const reconcileFundProposal = useCallback((proposalId: string, actualSpentVnd: number, actorName: string) => {
    const today = new Date().toISOString().slice(0, 10);
    setState((prev) => {
      const target = prev.fundProposals.find((p) => p.id === proposalId);
      if (!target || target.status !== 'approved') return prev;
      const safeSpent = Math.max(0, Math.min(target.amountVnd, Math.round(actualSpentVnd)));
      return {
        ...prev,
        fundProposals: prev.fundProposals.map((p) =>
          p.id === proposalId
            ? {
                ...p,
                status: 'reconciled',
                reconciledSpentVnd: safeSpent,
                updatedAt: today,
                auditTrail: [...p.auditTrail, { at: today, actor: actorName, action: `reconciled (${safeSpent.toLocaleString('vi-VN')} đ)` }],
              }
            : p
        ),
        fundCategories: prev.fundCategories.map((f) =>
          f.id === target.fundId
            ? { ...f, spentVnd: f.spentVnd + safeSpent, committedVnd: Math.max(0, f.committedVnd - target.amountVnd) }
            : f
        ),
        auditEvents: [makeAudit('fund', 'PROPOSAL_RECONCILED', proposalId, `Actual spent: ${safeSpent} VND`, actorName, 'accountant'), ...prev.auditEvents],
      };
    });
  }, []);

  const applySupportProgram = useCallback((programId: string) => {
    setState((prev) => ({
      ...prev,
      supportPrograms: prev.supportPrograms.map((p) => (p.id === programId ? { ...p, applicantCount: p.applicantCount + 1 } : p)),
      auditEvents: [makeAudit('fund', 'SUPPORT_APPLIED', programId, 'Simulated business support application'), ...prev.auditEvents],
    }));
  }, []);

  const createEvent = useCallback((input: { title: string; kind: UnifiedEventKind; format: 'physical' | 'online' | 'hybrid'; date: string; timeRange: string; venue: string; city: string; capacity: number; organizer: string; summary: string; linkedCampaignId?: string }) => {
    const id = `evt-${String(Date.now()).slice(-5)}`;
    const ev: UnifiedEventRecord = {
      id,
      slug: `${slugify(input.title) || id}-demo`,
      title: input.title.trim(),
      kind: input.kind,
      format: input.format,
      status: 'published',
      date: input.date,
      timeRange: input.timeRange || '08:00 – 12:00',
      venue: input.venue || input.city,
      city: input.city,
      coord: input.city.includes('Hà Nội') ? { lat: 21.0285, lng: 105.8542 } : input.city.includes('Đà Nẵng') ? { lat: 16.0544, lng: 108.2022 } : { lat: 10.7769, lng: 106.7009 },
      organizer: input.organizer || 'Organizer DEMO',
      capacity: Math.max(1, input.capacity || 50),
      registeredCount: 0,
      waitlistCount: 0,
      summary: input.summary,
      accessibilityNote: 'Thông tin tiếp cận theo tiêu chuẩn ban tổ chức.',
      safetyNote: 'Tuân thủ hướng dẫn an toàn tại địa điểm tổ chức.',
      privacyNote: input.kind === 'blood_donation' ? 'Không lưu trữ hoặc công khai thông tin y tế/nhóm máu.' : undefined,
      sponsorshipSlots: [],
      linkedCampaignId: input.linkedCampaignId,
      isDemoEvent: true,
    };
    setState((prev) => ({
      ...prev,
      events: [ev, ...prev.events],
      auditEvents: [makeAudit('event', 'EVENT_CREATED', ev.id, ev.title), ...prev.auditEvents],
    }));
    return ev;
  }, []);

  const setEventStatus = useCallback((eventId: string, status: EventLifecycleStatus) => {
    setState((prev) => ({
      ...prev,
      events: prev.events.map((e) => (e.id === eventId ? { ...e, status } : e)),
      auditEvents: [makeAudit('event', `EVENT_STATUS_${status.toUpperCase()}`, eventId, `Status -> ${status}`), ...prev.auditEvents],
    }));
  }, []);

  const registerForEvent = useCallback((input: { eventId: string; participantId?: string; participantKey: string; participantName: string; participantCount?: number; registrationType: EventRegistrationType; companyId?: string; teamOrGroupLabel?: string; consentConfirmed: boolean }) => {
    if (!input.consentConfirmed) {
      return { ok: false, error: 'Cần xác nhận đồng ý điều khoản tham dự & bảo mật trước khi đăng ký.' };
    }
    if (!input.participantName.trim()) return { ok: false, error: 'Vui lòng nhập tên người/đơn vị tham dự.' };
    const ev = state.events.find((e) => e.id === input.eventId);
    if (!ev) return { ok: false, error: 'Không tìm thấy sự kiện.' };
    const stableId = (input.participantId || input.participantKey || input.participantName).trim();
    if (isParticipantRegistered(state.eventRegistrations, input.eventId, stableId)) {
      return { ok: false, error: 'Mã định danh này đã đăng ký sự kiện này rồi (ràng buộc duy nhất theo ID).' };
    }
    const groupSize = Math.max(1, Math.min(500, Math.round(Number.isFinite(input.participantCount) ? (input.participantCount as number) : 1)));
    const isWaitlist = ev.registeredCount + groupSize > ev.capacity;
    const reg: EventRegistrationRecord = {
      id: `reg-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
      eventId: ev.id,
      participantId: input.participantId?.trim() || undefined,
      participantKey: stableId,
      participantName: input.participantName.trim(),
      participantCount: groupSize,
      registrationType: input.registrationType,
      companyId: input.companyId,
      teamOrGroupLabel: input.teamOrGroupLabel,
      bibNumber: ev.kind === 'marathon' ? `BBX-${Math.floor(1000 + Math.random() * 8999)}` : undefined,
      status: isWaitlist ? 'waitlisted' : 'confirmed',
      consentConfirmed: true,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    const newInterlink: InterlinkRecord = {
      id: `il-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
      sourceType: input.companyId && input.registrationType === 'company' ? 'company' : 'member',
      sourceId: input.companyId && input.registrationType === 'company' ? input.companyId : stableId,
      sourceLabel: reg.participantName,
      targetType: 'event',
      targetId: ev.id,
      targetLabel: ev.title,
      relationType: `REGISTERED_${input.registrationType.toUpperCase()}`,
      role: groupSize > 1 ? `Nhóm ${groupSize} người` : reg.bibNumber ? `BIB ${reg.bibNumber}` : input.registrationType,
      ownerOrgId: input.companyId,
      status: 'active',
      visibility: 'members',
      consent: true,
      evidenceRef: reg.id,
      createdAt: reg.createdAt,
      updatedAt: reg.createdAt,
      auditHistory: [{ at: reg.createdAt, actor: reg.participantName, action: 'registered' }],
    };
    setState((prev) => ({
      ...prev,
      eventRegistrations: [reg, ...prev.eventRegistrations],
      events: prev.events.map((e) =>
        e.id === ev.id
          ? {
              ...e,
              registeredCount: isWaitlist ? e.registeredCount : e.registeredCount + groupSize,
              waitlistCount: isWaitlist ? e.waitlistCount + groupSize : e.waitlistCount,
            }
          : e
      ),
      interlinks: findDuplicateInterlink(prev.interlinks, newInterlink) ? prev.interlinks : [newInterlink, ...prev.interlinks],
      auditEvents: [makeAudit('event', 'EVENT_REGISTERED', reg.id, `${reg.participantName} (x${groupSize}) -> ${ev.title}`), ...prev.auditEvents],
    }));
    return { ok: true, registration: reg };
  }, [state.events, state.eventRegistrations]);

  const cancelEventRegistration = useCallback((registrationId: string) => {
    const target = state.eventRegistrations.find((r) => r.id === registrationId);
    if (!target || target.status === 'cancelled') return { ok: false };
    const freed = target.participantCount || 1;
    let promotedId: string | undefined;

    setState((prev) => {
      const ev = prev.events.find((e) => e.id === target.eventId);
      if (!ev) return prev;
      let regCount = target.status === 'waitlisted' ? ev.registeredCount : Math.max(0, ev.registeredCount - freed);
      let waitCount = target.status === 'waitlisted' ? Math.max(0, ev.waitlistCount - freed) : ev.waitlistCount;

      const updatedRegs = prev.eventRegistrations.map((r) =>
        r.id === registrationId ? { ...r, status: 'cancelled' as const } : r
      );

      // Promote first fitting waitlisted entry if seats opened
      if (target.status !== 'waitlisted') {
        const idx = updatedRegs.findIndex(
          (r) => r.eventId === ev.id && r.status === 'waitlisted' && regCount + (r.participantCount || 1) <= ev.capacity
        );
        if (idx >= 0) {
          const w = updatedRegs[idx];
          const wCount = w.participantCount || 1;
          updatedRegs[idx] = { ...w, status: 'confirmed' };
          regCount += wCount;
          waitCount = Math.max(0, waitCount - wCount);
          promotedId = w.id;
        }
      }

      return {
        ...prev,
        eventRegistrations: updatedRegs,
        events: prev.events.map((e) => (e.id === ev.id ? { ...e, registeredCount: regCount, waitlistCount: waitCount } : e)),
        auditEvents: [makeAudit('event', 'EVENT_REG_CANCELLED', registrationId, `Cancelled ${target.participantName}${promotedId ? ` (promoted ${promotedId})` : ''}`), ...prev.auditEvents],
      };
    });
    return { ok: true, promotedId };
  }, [state.eventRegistrations]);

  const checkInRegistration = useCallback((registrationId: string) => {
    setState((prev) => ({
      ...prev,
      eventRegistrations: prev.eventRegistrations.map((r) => (r.id === registrationId ? { ...r, status: 'checked_in' } : r)),
    }));
  }, []);

  const pledgeSponsorship = useCallback((eventId: string, slotId: string, companyId: string, sponsorName: string) => {
    setState((prev) => {
      const ev = prev.events.find((e) => e.id === eventId);
      const link: InterlinkRecord | null = ev
        ? {
            id: `il-${String(Date.now()).slice(-5)}`,
            sourceType: 'company',
            sourceId: companyId,
            sourceLabel: sponsorName,
            targetType: 'event',
            targetId: ev.id,
            targetLabel: ev.title,
            relationType: 'SPONSORS_EVENT',
            role: 'Sponsor (Pledged)',
            status: 'pending',
            visibility: 'public',
            consent: true,
            evidenceRef: slotId,
            createdAt: new Date().toISOString().slice(0, 10),
            updatedAt: new Date().toISOString().slice(0, 10),
          }
        : null;
      return {
        ...prev,
        events: prev.events.map((e) =>
          e.id === eventId
            ? {
                ...e,
                sponsorshipSlots: e.sponsorshipSlots.map((sl) =>
                  sl.id === slotId ? { ...sl, status: 'pledged', sponsorCompanyId: companyId, sponsorName } : sl
                ),
              }
            : e
        ),
        interlinks: link && !findDuplicateInterlink(prev.interlinks, link) ? [link, ...prev.interlinks] : prev.interlinks,
      };
    });
  }, []);

  const createCampaignFromTemplate = useCallback((input: { templateCode: string; title: string; city: string; startDate: string; organizer: string; goalSummary: string; resourceNeeds: string[] }) => {
    const id = `cmp-${String(Date.now()).slice(-5)}`;
    const camp: CommunityCampaign = {
      id,
      slug: `${slugify(input.title) || id}-demo`,
      templateCode: input.templateCode,
      title: input.title.trim(),
      organizer: input.organizer || 'Organizer DEMO',
      city: input.city,
      coord: input.city.includes('Hà Nội') ? { lat: 21.0285, lng: 105.8542 } : { lat: 10.7769, lng: 106.7009 },
      startDate: input.startDate,
      endDate: input.startDate,
      status: 'planned',
      goalSummary: input.goalSummary,
      resourceNeeds: input.resourceNeeds.filter(Boolean),
      safetyAndAuthNote: 'Cần xác nhận phép địa phương và phương án an toàn trước khi triển khai thực tế.',
      metrics: { participants: 0, volunteerHoursConfirmed: 0, verifiedOutcomesNote: 'Chờ triển khai' },
      externalFundraisingEnabled: false,
      isDemo: true,
    };
    setState((prev) => ({
      ...prev,
      campaigns: [camp, ...prev.campaigns],
      auditEvents: [makeAudit('community', 'CAMPAIGN_CREATED', camp.id, `${camp.templateCode}: ${camp.title}`), ...prev.auditEvents],
    }));
    return camp;
  }, []);

  const registerVolunteerShift = useCallback((shiftId: string, memberId: string, name: string, companyId?: string) => {
    const shift = state.volunteerShifts.find((s) => s.id === shiftId);
    if (!shift) return { ok: false, error: 'Không tìm thấy ca trực.' };
    if (shift.assignedVolunteers.some((v) => v.memberId === memberId)) {
      return { ok: false, error: 'Bạn đã đăng ký ca trực này rồi.' };
    }
    setState((prev) => ({
      ...prev,
      volunteerShifts: prev.volunteerShifts.map((s) =>
        s.id === shiftId
          ? {
              ...s,
              assignedVolunteers: [...s.assignedVolunteers, { memberId, name, companyId, confirmedHours: 0, status: 'registered' }],
            }
          : s
      ),
    }));
    return { ok: true };
  }, [state.volunteerShifts]);

  const confirmVolunteerHours = useCallback((shiftId: string, memberId: string, hours: number) => {
    setState((prev) => {
      const shift = prev.volunteerShifts.find((s) => s.id === shiftId);
      const reward: RewardLedgerEntry | null = shift
        ? {
            id: `rwd-${String(Date.now()).slice(-5)}`,
            ownerType: 'member',
            ownerId: memberId,
            ownerName: shift.assignedVolunteers.find((v) => v.memberId === memberId)?.name || memberId,
            category: 'volunteering',
            points: Math.max(10, Math.round(hours * 20)),
            reason: `Xác nhận ${hours}h tình nguyện ca "${shift.title}"`,
            evidenceRef: shiftId,
            status: 'active',
            createdAt: new Date().toISOString().slice(0, 10),
            isDemo: true,
          }
        : null;
      return {
        ...prev,
        volunteerShifts: prev.volunteerShifts.map((s) =>
          s.id === shiftId
            ? {
                ...s,
                assignedVolunteers: s.assignedVolunteers.map((v) =>
                  v.memberId === memberId ? { ...v, confirmedHours: Math.max(0, hours), status: 'confirmed' } : v
                ),
              }
            : s
        ),
        rewardsLedger: reward ? [reward, ...prev.rewardsLedger] : prev.rewardsLedger,
      };
    });
  }, []);

  const addContribution = useCallback((input: { code: string; campaignId: string; contributorType: 'company' | 'member' | 'club'; contributorId: string; contributorName: string; description: string; quantityLabel: string; estimatedValueVnd: number; isInKind: boolean; evidenceRef: string }) => {
    if (!input.description.trim()) return { ok: false, error: 'Vui lòng mô tả đóng góp.' };
    const dup = findDuplicateContribution(state.contributions, input);
    if (dup) return { ok: false, error: `Phát hiện đóng góp trùng lặp (${dup.id}). Đã chặn ghi nhận hai lần.` };
    const camp = state.campaigns.find((c) => c.id === input.campaignId);
    const created: ContributionRecord = {
      id: `cnt-${String(Date.now()).slice(-5)}`,
      code: input.code,
      campaignId: input.campaignId,
      campaignTitle: camp?.title || input.campaignId,
      contributorType: input.contributorType,
      contributorId: input.contributorId,
      contributorName: input.contributorName,
      description: input.description.trim(),
      quantityLabel: input.quantityLabel.trim() || '1 hạng mục',
      estimatedValueVnd: Math.max(0, Math.round(input.estimatedValueVnd || 0)),
      isInKind: input.isInKind,
      status: 'pledged',
      evidenceRef: input.evidenceRef.trim() || 'CHO-BIEN-NHAN',
      recipientConfirmed: false,
      createdAt: new Date().toISOString().slice(0, 10),
      isDemo: true,
    };
    const link: InterlinkRecord = {
      id: `il-${String(Date.now()).slice(-5)}`,
      sourceType: input.contributorType,
      sourceId: input.contributorId,
      sourceLabel: input.contributorName,
      targetType: 'campaign',
      targetId: input.campaignId,
      targetLabel: camp?.title || input.campaignId,
      relationType: 'CONTRIBUTES_TO',
      role: `${input.code} (${created.status})`,
      status: 'pending',
      visibility: 'public',
      consent: true,
      evidenceRef: created.id,
      createdAt: created.createdAt,
      updatedAt: created.createdAt,
    };
    setState((prev) => ({
      ...prev,
      contributions: [created, ...prev.contributions],
      interlinks: findDuplicateInterlink(prev.interlinks, link) ? prev.interlinks : [link, ...prev.interlinks],
      auditEvents: [makeAudit('community', 'CONTRIBUTION_PLEDGED', created.id, `${created.contributorName} -> ${created.code}`), ...prev.auditEvents],
    }));
    return { ok: true, contribution: created };
  }, [state.contributions, state.campaigns]);

  const advanceContributionStatus = useCallback((contributionId: string, nextStatus: ContributionStatus, recipientConfirmed?: boolean) => {
    const today = new Date().toISOString().slice(0, 10);
    setState((prev) => ({
      ...prev,
      contributions: prev.contributions.map((c) =>
        c.id === contributionId
          ? {
              ...c,
              status: nextStatus,
              recipientConfirmed: typeof recipientConfirmed === 'boolean' ? recipientConfirmed : c.recipientConfirmed || nextStatus === 'verified',
              verifiedAt: nextStatus === 'verified' ? today : c.verifiedAt,
            }
          : c
      ),
      interlinks: prev.interlinks.map((il) =>
        il.evidenceRef === contributionId
          ? {
              ...il,
              status: nextStatus === 'cancelled' ? 'archived' : 'active',
              verifiedAt: nextStatus === 'verified' ? today : il.verifiedAt,
              updatedAt: today,
            }
          : il
      ),
      auditEvents: [makeAudit('community', `CONTRIBUTION_${nextStatus.toUpperCase()}`, contributionId, `Status -> ${nextStatus}`), ...prev.auditEvents],
    }));
  }, []);

  const submitAwardNomination = useCallback((input: { domain: 'business' | 'social_impact'; category: string; nomineeId: string; nomineeName: string; nominatorName: string; evidenceSummary: string; conflictDeclared: boolean }) => {
    if (!input.conflictDeclared) return { ok: false, error: 'Cần xác nhận khai báo xung đột lợi ích trước khi gửi đề cử.' };
    const nom: AwardNomination = {
      id: `awd-${String(Date.now()).slice(-5)}`,
      domain: input.domain,
      category: input.category,
      nomineeId: input.nomineeId,
      nomineeName: input.nomineeName,
      nominatorName: input.nominatorName,
      evidenceSummary: input.evidenceSummary,
      conflictDeclared: true,
      status: 'nominated',
      isPaidAward: false,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setState((prev) => ({
      ...prev,
      awards: [nom, ...prev.awards],
      auditEvents: [makeAudit('community', 'AWARD_NOMINATED', nom.id, `${nom.category}: ${nom.nomineeName}`), ...prev.auditEvents],
    }));
    return { ok: true };
  }, []);

  const addInterlink = useCallback((input: { sourceType: InterlinkEntityType; sourceId: string; sourceLabel: string; targetType: InterlinkEntityType; targetId: string; targetLabel: string; relationType: string; role: string; evidenceRef: string; consent: boolean; visibility?: 'public' | 'members' | 'private'; ownerOrgId?: string; knownKeys?: Set<string> }) => {
    if (!input.consent) return { ok: false, error: 'Cần xác nhận đồng ý (consent) khi tạo liên kết thực thể.' };
    if (input.knownKeys) {
      const refCheck = validateInterlinkReferences(`${input.sourceType}:${input.sourceId}`, `${input.targetType}:${input.targetId}`, input.knownKeys);
      if (!refCheck.ok) return { ok: false, error: refCheck.error };
    }
    if (findDuplicateInterlink(state.interlinks, input)) {
      return { ok: false, error: 'Liên kết này đã tồn tại trong Interlink Engine.' };
    }
    const today = new Date().toISOString().slice(0, 10);
    const { knownKeys: _ignoreKeys, ...clean } = input;
    const created: InterlinkRecord = {
      id: `il-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
      ...clean,
      status: 'active',
      visibility: clean.visibility || 'public',
      createdAt: today,
      updatedAt: today,
      auditHistory: [{ at: today, actor: clean.ownerOrgId || 'Demo User', action: 'created' }],
    };
    setState((prev) => ({
      ...prev,
      interlinks: [created, ...prev.interlinks],
      auditEvents: [makeAudit('interlink', 'INTERLINK_CREATED', created.id, `${created.sourceLabel} -> ${created.targetLabel}`), ...prev.auditEvents],
    }));
    return { ok: true };
  }, [state.interlinks]);

  const exportBackupJson = useCallback(() => {
    const { storageWarning: _ignore, ...persistable } = state;
    return JSON.stringify({ ...persistable, exportedAt: new Date().toISOString() }, null, 2);
  }, [state]);

  const importBackupJson = useCallback((raw: string) => {
    const check = validateSnapshotEnvelope(raw);
    if (!check.ok || !check.data) return { ok: false, error: check.error };
    const init = buildInitialState();
    const d = check.data;
    const arr = <T,>(val: unknown, fb: T[]): T[] => (Array.isArray(val) ? (val as T[]) : fb);
    setState({
      schemaVersion: BIZBOX_360_SCHEMA_VERSION,
      trustRecords: arr(d.trustRecords, init.trustRecords),
      trustAppeals: arr(d.trustAppeals, init.trustAppeals),
      rewardsLedger: arr(d.rewardsLedger, init.rewardsLedger),
      rewardCatalog: arr(d.rewardCatalog, init.rewardCatalog),
      achievements: arr(d.achievements, init.achievements),
      fundCategories: arr(d.fundCategories, init.fundCategories),
      fundPolicy: d.fundPolicy && typeof d.fundPolicy === 'object' ? (d.fundPolicy as FundPolicyVersion) : init.fundPolicy,
      revenueAllocations: arr(d.revenueAllocations, init.revenueAllocations),
      fundProposals: arr(d.fundProposals, init.fundProposals),
      supportPrograms: arr(d.supportPrograms, init.supportPrograms),
      events: arr(d.events, init.events),
      eventRegistrations: arr(d.eventRegistrations, init.eventRegistrations),
      campaigns: arr(d.campaigns, init.campaigns),
      volunteerShifts: arr(d.volunteerShifts, init.volunteerShifts),
      contributions: arr(d.contributions, init.contributions),
      awards: arr(d.awards, init.awards),
      interlinks: arr(d.interlinks, init.interlinks),
      auditEvents: [makeAudit('governance', 'BACKUP_RESTORED', 'v10', 'Validated snapshot imported into DEMO state'), ...arr(d.auditEvents, init.auditEvents)],
      storageWarning: null,
    });
    return { ok: true };
  }, []);

  const resetBizbox360Demo = useCallback(() => {
    if (!isDemoMode()) return;
    setState(buildInitialState());
    try {
      window.localStorage.removeItem(BIZBOX_360_STORAGE_KEY);
    } catch {
      // Ignore
    }
  }, []);

  const value = useMemo<Bizbox360ContextValue>(
    () => ({
      ...state,
      submitTrustAppeal,
      resolveTrustAppeal,
      toggleAchievementVisibility,
      simulateRewardRedeem,
      runSimulatedAllocation,
      submitFundProposal,
      approveFundProposal,
      reconcileFundProposal,
      applySupportProgram,
      createEvent,
      setEventStatus,
      registerForEvent,
      cancelEventRegistration,
      checkInRegistration,
      pledgeSponsorship,
      createCampaignFromTemplate,
      registerVolunteerShift,
      confirmVolunteerHours,
      addContribution,
      advanceContributionStatus,
      submitAwardNomination,
      addInterlink,
      exportBackupJson,
      importBackupJson,
      resetBizbox360Demo,
    }),
    [
      state,
      submitTrustAppeal,
      resolveTrustAppeal,
      toggleAchievementVisibility,
      simulateRewardRedeem,
      runSimulatedAllocation,
      submitFundProposal,
      approveFundProposal,
      reconcileFundProposal,
      applySupportProgram,
      createEvent,
      setEventStatus,
      registerForEvent,
      cancelEventRegistration,
      checkInRegistration,
      pledgeSponsorship,
      createCampaignFromTemplate,
      registerVolunteerShift,
      confirmVolunteerHours,
      addContribution,
      advanceContributionStatus,
      submitAwardNomination,
      addInterlink,
      exportBackupJson,
      importBackupJson,
      resetBizbox360Demo,
    ]
  );

  return <Bizbox360Context.Provider value={value}>{children}</Bizbox360Context.Provider>;
}

export function useBizbox360() {
  const ctx = useContext(Bizbox360Context);
  if (!ctx) throw new Error('useBizbox360 must be used inside Bizbox360Provider');
  return ctx;
}
