import type { GeoCoord } from '../lib/geo';

// === PHASE 61-65: TRUST ENGINE ===
export type TrustIndexType = 'BTI' | 'ETI' | 'CTI' | 'SII';
export type TrustConfidence = 'high' | 'medium' | 'low' | 'insufficient_evidence';

export interface TrustIndicator {
  key: string;
  label: string;
  value: number; // 0..100 or raw points inside SII
  maxValue: number;
  evidenceCount: number;
  evidenceNote: string;
  verified: boolean;
}

export interface TrustRecord {
  id: string;
  indexType: TrustIndexType;
  entityType: 'company' | 'member' | 'club';
  entityId: string;
  entityName: string;
  score: number | null; // null when insufficient_evidence
  maxScore: number; // 100 for BTI/ETI/CTI, 1000 for SII
  methodologyVersion: string;
  calculatedAt: string;
  sampleSize: number;
  confidence: TrustConfidence;
  status: 'active' | 'insufficient_evidence' | 'under_appeal';
  indicators: TrustIndicator[];
  history: { date: string; score: number | null; note: string }[];
  paidPlanExcludedConfirmed: true;
  medicalDataExcludedConfirmed: true;
  isDemo: boolean;
}

export interface TrustAppeal {
  id: string;
  trustRecordId: string;
  entityId: string;
  entityName: string;
  indexType: TrustIndexType;
  submittedBy: string;
  reason: string;
  evidenceRef: string;
  status: 'submitted' | 'under_review' | 'resolved_adjusted' | 'resolved_upheld';
  resolutionNote?: string;
  createdAt: string;
  updatedAt: string;
}

// === PHASE 66-68: REWARDS & RECOGNITION ===
export type RewardCategory =
  | 'introduction'
  | 'collaboration'
  | 'training'
  | 'volunteering'
  | 'contribution'
  | 'event'
  | 'innovation'
  | 'redemption_sim'
  | 'reversal';

export interface RewardLedgerEntry {
  id: string;
  ownerType: 'company' | 'member';
  ownerId: string;
  ownerName: string;
  category: RewardCategory;
  points: number; // positive earn, negative reversal/redemption
  reason: string;
  evidenceRef: string;
  expiresAt?: string;
  status: 'active' | 'reversed' | 'expired' | 'simulated_redeemed';
  createdAt: string;
  isDemo: boolean;
}

export interface RewardCatalogItem {
  id: string;
  title: string;
  partnerName: string;
  kind: 'voucher' | 'fee_discount' | 'event_pass' | 'training_seat' | 'badge';
  pointsCost: number;
  description: string;
  eligibilityRule: string;
  simulationOnly: true;
}

export interface AchievementBadge {
  id: string;
  ownerId: string;
  ownerName: string;
  domain: 'commercial' | 'community';
  title: string;
  description: string;
  certificateCode: string;
  issuedAt: string;
  evidenceRef: string;
  isPublic: boolean;
}

// === PHASE 69-73 & 95: FUND MANAGEMENT ===
export type FundCategoryId = 'F01' | 'F02' | 'F03' | 'F04' | 'F05' | 'F06' | 'F07' | 'F08';

export interface FundCategory {
  id: FundCategoryId;
  name: string;
  nameVi: string;
  referenceRatePercent: number;
  description: string;
  plannedBudgetVnd: number;
  committedVnd: number;
  receivedExternalVnd: number;
  allocatedVnd: number;
  spentVnd: number;
  inKindEstimatedVnd: number;
  restrictedBalanceVnd: number;
}

export interface FundPolicyVersion {
  version: string;
  effectiveDate: string;
  approvedBy: string;
  rates: Record<FundCategoryId, number>;
  notes: string;
}

export interface RevenueAllocationRecord {
  id: string;
  period: string;
  revenueStreamCode: string;
  grossPlatformReceiptVnd: number;
  excludedSellerProceedsVnd: number;
  excludedTaxesVnd: number;
  refundAdjustmentVnd: number;
  eligibleNetRevenueVnd: number;
  policyVersion: string;
  allocations: { fundId: FundCategoryId; amountVnd: number }[];
  status: 'draft' | 'approved' | 'reconciled';
  createdAt: string;
}

export interface FundProposal {
  id: string;
  fundId: FundCategoryId;
  title: string;
  linkedCampaignId?: string;
  linkedEventId?: string;
  requesterName: string;
  requesterRole: string;
  amountVnd: number;
  purpose: string;
  status: 'draft' | 'submitted' | 'approved' | 'rejected' | 'spent' | 'reconciled';
  approvedBy?: string;
  reconciledSpentVnd?: number;
  createdAt: string;
  updatedAt: string;
  auditTrail: { at: string; actor: string; action: string }[];
}

export interface SupportProgram {
  id: string;
  title: string;
  category: 'mentoring' | 'training' | 'digital_transformation' | 'startup_support' | 'trade_promotion' | 'community_initiative';
  eligibility: string;
  supportValueNote: string;
  status: 'open' | 'reviewing' | 'closed';
  applicantCount: number;
  noLendingNotice: true;
}

// === PHASE 74-80 & 88-92: UNIFIED EVENT ENGINE ===
export type UnifiedEventKind =
  | 'networking'
  | 'trade_fair'
  | 'exhibition'
  | 'seminar'
  | 'workshop'
  | 'conference'
  | 'training'
  | 'sports'
  | 'marathon'
  | 'charity'
  | 'environment'
  | 'blood_donation'
  | 'health'
  | 'family'
  | 'culture'
  | 'mega_day';

export type EventLifecycleStatus =
  | 'draft'
  | 'pending_approval'
  | 'published'
  | 'rescheduled'
  | 'cancelled'
  | 'completed';

export type EventRegistrationType =
  | 'individual'
  | 'company'
  | 'team'
  | 'employee'
  | 'family'
  | 'volunteer'
  | 'exhibitor'
  | 'sponsor';

export interface EventSponsorshipSlot {
  id: string;
  tier: 'main' | 'co_sponsor' | 'product' | 'service' | 'venue' | 'media' | 'logistics' | 'technology' | 'volunteer_partner';
  title: string;
  benefits: string[];
  deliverables: string;
  status: 'open' | 'pledged' | 'confirmed' | 'fulfilled';
  sponsorCompanyId?: string;
  sponsorName?: string;
  isSponsoredLabel: true;
}

export interface UnifiedEventRecord {
  id: string;
  slug: string;
  title: string;
  kind: UnifiedEventKind;
  format: 'physical' | 'online' | 'hybrid';
  status: EventLifecycleStatus;
  date: string;
  timeRange: string;
  venue: string;
  city: string;
  coord: GeoCoord;
  organizer: string;
  organizerCompanyId?: string;
  capacity: number;
  registeredCount: number;
  waitlistCount: number;
  summary: string;
  accessibilityNote: string;
  safetyNote: string;
  privacyNote?: string; // e.g., blood donation / child safeguarding
  routeNote?: string; // e.g., marathon demo route disclaimer
  raceCategories?: string[];
  sportsFixtures?: { match: string; time: string; court: string; status: string }[];
  sponsorshipSlots: EventSponsorshipSlot[];
  linkedCampaignId?: string;
  isDemoEvent: true;
}

export interface EventRegistrationRecord {
  id: string;
  eventId: string;
  participantId?: string; // V10 stable person/org ID (allows identical display names)
  participantKey: string; // legacy/fallback unique key (eventId + participantId||participantKey)
  participantName: string;
  participantCount?: number; // V10 group registration size (>= 1)
  registrationType: EventRegistrationType;
  companyId?: string;
  teamOrGroupLabel?: string;
  bibNumber?: string;
  status: 'confirmed' | 'waitlisted' | 'cancelled' | 'checked_in';
  consentConfirmed: boolean;
  createdAt: string;
}

export interface AwardNomination {
  id: string;
  domain: 'business' | 'social_impact';
  category: string;
  nomineeId: string;
  nomineeName: string;
  nominatorName: string;
  evidenceSummary: string;
  conflictDeclared: boolean;
  status: 'nominated' | 'reviewing' | 'shortlisted' | 'awarded' | 'declined';
  isPaidAward: false;
  createdAt: string;
}

// === PHASE 81-94: COMMUNITY IMPACT, VOLUNTEER & CONTRIBUTIONS ===
export interface CampaignTemplate {
  code: string; // IMP01..IMP30
  name: string;
  nameVi: string;
  theme: 'health' | 'environment' | 'sports' | 'charity' | 'education' | 'business' | 'family' | 'culture' | 'awards';
  summary: string;
}

export interface CommunityCampaign {
  id: string;
  slug: string;
  templateCode: string; // IMP01..IMP30
  title: string;
  organizer: string;
  city: string;
  coord: GeoCoord;
  startDate: string;
  endDate: string;
  status: 'planned' | 'active' | 'completed';
  goalSummary: string;
  resourceNeeds: string[];
  safetyAndAuthNote: string;
  linkedEventId?: string;
  metrics: {
    participants: number;
    volunteerHoursConfirmed: number;
    verifiedOutcomesNote: string;
  };
  externalFundraisingEnabled: false;
  isDemo: true;
}

export interface VolunteerShift {
  id: string;
  campaignId: string;
  title: string;
  date: string;
  timeRange: string;
  coordinator: string;
  requiredVolunteers: number;
  assignedVolunteers: { memberId: string; name: string; companyId?: string; confirmedHours: number; status: 'registered' | 'attended' | 'confirmed' }[];
}

export interface ContributionTypeDef {
  code: string; // CON01..CON15
  name: string;
  nameVi: string;
  nonMonetary: boolean;
}

export type ContributionStatus = 'pledged' | 'approved' | 'delivered' | 'verified' | 'utilized' | 'cancelled';

export interface ContributionRecord {
  id: string;
  code: string; // CON01..CON15
  campaignId: string;
  campaignTitle: string;
  contributorType: 'company' | 'member' | 'club';
  contributorId: string;
  contributorName: string;
  description: string;
  quantityLabel: string;
  estimatedValueVnd: number; // for transparency only; never dominates SII
  isInKind: boolean;
  status: ContributionStatus;
  evidenceRef: string;
  recipientConfirmed: boolean;
  createdAt: string;
  verifiedAt?: string;
  isDemo: true;
}

export interface CommunityCalendarTheme {
  month: number;
  monthLabel: string;
  themeCode: string;
  themeName: string;
  focus: string;
  status: 'proposed';
}

// === PHASE 96: BIZBOX INTERLINK ENGINE ===
export type InterlinkEntityType =
  | 'company'
  | 'member'
  | 'organization'
  | 'brand'
  | 'product'
  | 'service'
  | 'supplier'
  | 'club'
  | 'contact_sphere'
  | 'product_sphere'
  | 'power_team'
  | 'trade_opportunity'
  | 'referral'
  | 'project'
  | 'event'
  | 'campaign'
  | 'volunteer'
  | 'sponsor'
  | 'contribution'
  | 'award'
  | 'fund';

export interface InterlinkRecord {
  id: string;
  sourceType: InterlinkEntityType;
  sourceId: string;
  sourceLabel: string;
  targetType: InterlinkEntityType;
  targetId: string;
  targetLabel: string;
  relationType: string;
  role: string;
  ownerOrgId?: string;
  status: 'active' | 'pending' | 'archived';
  visibility: 'public' | 'members' | 'private';
  consent: boolean;
  evidenceRef: string;
  effectiveFrom?: string;
  effectiveTo?: string;
  createdAt: string;
  updatedAt: string;
  verifiedAt?: string;
  auditHistory?: { at: string; actor: string; action: string }[];
}

export interface Bizbox360AuditEvent {
  id: string;
  at: string;
  actor: string;
  role: string;
  domain: 'trust' | 'rewards' | 'fund' | 'event' | 'community' | 'interlink' | 'governance';
  action: string;
  targetId: string;
  detail: string;
}
