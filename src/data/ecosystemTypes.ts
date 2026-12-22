import type { GeoCoord } from '../lib/geo';

export type DataProvenance = 'verified' | 'company_declared' | 'suggested' | 'demo';
export type VerificationBadgeStatus = 'verified_demo' | 'pending_review' | 'unverified' | 'awaiting_approved_assets';

export type CompanyTemplateType =
  | 'manufacturer'
  | 'brand_owner'
  | 'distributor'
  | 'trading'
  | 'service_provider'
  | 'technology'
  | 'exporter'
  | 'professional_service';

export interface BusinessDNA {
  industries: string[];
  productsServices: string[];
  targetSegments: string[];
  idealCustomerProfile: string;
  idealReferralProfile: string;
  customerIndustries: string[];
  geographicCoverage: string[];
  capabilities: string[];
  supplierRequirements: string[];
  distributionRequirements: string[];
  manufacturingRequirements: string[];
  partnershipRequirements: string[];
  currentNeeds: string[];
  currentOffers: string[];
  supplyChainRoles: string[];
}

export interface CompanyLocationNode {
  id: string;
  kind: 'hq' | 'branch' | 'factory' | 'warehouse' | 'showroom';
  label: string;
  address: string;
  city: string;
  coord: GeoCoord;
}

export interface CompanyRecord {
  id: string;
  slug: string;
  legalName: string;
  tradingName: string;
  taxCode: string;
  establishedYear: number;
  templateType: CompanyTemplateType;
  tagline: string;
  description: string;
  history: string;
  logoInitials: string;
  logoColor: string;
  coverImage: string;
  website: string;
  email: string;
  phone: string;
  representativeName: string;
  representativeTitle: string;
  city: string;
  region: string;
  productionCapacity?: string;
  exportMarkets: string[];
  certifications: string[];
  projects: { title: string; year: string; summary: string }[];
  news: { title: string; date: string; summary: string }[];
  jobs: { role: string; location: string; type: string }[];
  brochures: { title: string; format: string; sizeLabel: string }[];
  videoIntroTitle?: string;
  hasMarketplaceStorefront: boolean;
  storefrontRoute?: string;
  contactSphereIds: string[];
  productSphereIds: string[];
  powerTeamIds: string[];
  locations: CompanyLocationNode[];
  dna: BusinessDNA;
  provenance: DataProvenance;
  sourceUrl?: string;
  sourceDate: string;
  lastUpdated: string;
  dataOwner: string;
  verificationStatus: VerificationBadgeStatus;
  paidPlanTier: 'free' | 'growth' | 'enterprise';
  ownershipClaimStatus: 'unclaimed' | 'claimed' | 'disputed';
  moderationStatus: 'approved' | 'pending' | 'flagged';
  isDemo: boolean;
  imageRightsNote: string;
}

export interface ContactSphere {
  id: string;
  code: string; // CS001..CS020
  name: string;
  nameVi: string;
  sharedCustomerSegment: string;
  complementaryCategories: string[];
  capabilityGaps: string[];
  adminName: string;
  description: string;
}

export interface ProductSphere {
  id: string;
  name: string;
  nameVi: string;
  relatedIndustries: string[];
  rolesSupported: string[];
  description: string;
}

export interface PowerTeamTemplate {
  id: string;
  name: string;
  nameVi: string;
  targetScenario: string;
  sharedSegment: string;
  leaderCompanyId: string;
  optionalCategoryExclusivity: boolean;
  roles: { roleName: string; companyId?: string; status: 'filled' | 'open_gap' }[];
  solutionPackageSummary: string;
  estimatedLeadTimeNote: string;
}

export type TradeOpportunityType =
  | 'buying_lead'
  | 'selling_lead'
  | 'supplier_search'
  | 'distributor_recruitment'
  | 'dealer_recruitment'
  | 'oem'
  | 'odm'
  | 'private_label'
  | 'import'
  | 'export'
  | 'partnership'
  | 'private_tender'
  | 'rfq'
  | 'project_cooperation'
  | 'recurring_supply'
  | 'logistics_cooperation'
  | 'stock_clearance';

export type TradeLifecycleStatus =
  | 'draft'
  | 'published'
  | 'responses'
  | 'shortlist'
  | 'negotiation'
  | 'agreement'
  | 'closed';

export interface TradeOpportunity {
  id: string;
  title: string;
  type: TradeOpportunityType;
  companyId: string;
  companyName: string;
  budgetOrVolumeNote: string;
  location: string;
  deadline: string;
  status: TradeLifecycleStatus;
  summary: string;
  requirements: string[];
  responseCount: number;
  isDemo: boolean;
  contactProtected: boolean;
}

export interface TradeEventRecord {
  id: string;
  title: string;
  kind: 'trade_fair' | 'exhibition' | 'conference' | 'supplier_day' | 'factory_visit' | 'matching' | 'webinar' | 'networking';
  date: string;
  timeRange: string;
  location: string;
  coord: GeoCoord;
  organizer: string;
  capacity: number;
  registeredCount: number;
  summary: string;
  isDemoEvent: boolean;
}

export interface DigitalExhibition {
  id: string;
  title: string;
  theme: string;
  period: string;
  summary: string;
  booths: { companyId: string; boothCode: string; highlight: string; videoTitle?: string }[];
  isDemo: boolean;
}

export interface NetworkMember {
  id: string;
  fullName: string;
  title: string;
  companyIds: string[]; // One person can represent multiple authorized orgs
  primaryCompanyId: string;
  city: string;
  bio: string;
  avatarInitials: string;
  avatarColor: string;
  targetCustomers: string;
  idealReferrals: string;
  currentNeeds: string;
  meetingAvailability: string;
  contactPreferences: string;
  phoneMasked: string;
  emailMasked: string;
  sharePhonePublic: boolean;
  referralCode: string;
  clubIds: string[];
  isDemo: boolean;
}

export interface BusinessClub {
  id: string;
  name: string;
  type: 'geographic' | 'industry' | 'startup' | 'manufacturing' | 'export' | 'professional' | 'online' | 'international';
  city: string;
  schedule: string;
  leadership: string;
  categoryExclusivity: boolean;
  rulesSummary: string;
  memberCount: number;
  joined: boolean;
  isDemo: boolean;
}

export type ReferralMode = 'relationship' | 'commercial';
export type ReferralType =
  | 'customer'
  | 'supplier'
  | 'distributor'
  | 'dealer'
  | 'service'
  | 'project'
  | 'property'
  | 'recruitment'
  | 'manufacturing'
  | 'import_export'
  | 'strategic_partnership'
  | 'cross_industry';

export type ReferralStatus =
  | 'draft'
  | 'consent_confirmed'
  | 'submitted'
  | 'accepted'
  | 'contacted'
  | 'meeting'
  | 'quotation'
  | 'negotiation'
  | 'won'
  | 'lost'
  | 'closed';

export interface ReferralCompensationTerms {
  model: 'fixed_fee' | 'percentage' | 'qualified_lead' | 'recurring_limited';
  ratePercent: number;
  fixedFeeVnd: number;
  capVnd: number;
  platformFeePercent: number;
  refundAdjustmentVnd: number;
}

export interface ReferralRecord {
  id: string;
  mode: ReferralMode;
  type: ReferralType;
  fromMemberId: string;
  fromName: string;
  toCompanyId: string;
  toCompanyName: string;
  prospectLabel: string;
  prospectIndustry: string;
  description: string;
  consentConfirmed: boolean;
  consentNote: string;
  estimatedValueVnd: number;
  confirmedValueVnd: number;
  status: ReferralStatus;
  relatedRfqId?: string;
  compensation?: ReferralCompensationTerms;
  disputeNote?: string;
  createdAt: string;
  history: { status: ReferralStatus; at: string; note: string }[];
  isDemo: boolean;
}

export interface BusinessMeeting {
  id: string;
  title: string;
  kind: 'one_to_one' | 'weekly_club' | 'business_coffee' | 'online' | 'factory_tour' | 'guest_session';
  date: string;
  time: string;
  location: string;
  hostName: string;
  intro60sPitch: string;
  checkedIn: boolean;
  notes: string;
  followUpAction: string;
}

export interface CrmRecord {
  id: string;
  contactName: string;
  companyId?: string;
  companyName: string;
  relationship: 'prospect' | 'customer' | 'supplier' | 'partner';
  stage: 'new' | 'qualified' | 'proposal' | 'negotiating' | 'won' | 'retained';
  estimatedValueVnd: number;
  nextTask: string;
  dueDate: string;
  notes: string;
  isPrivate: boolean;
}

export interface CompanyOnboardingDraft {
  step: number; // 1..8
  legalName: string;
  tradingName: string;
  taxCode: string;
  templateType: CompanyTemplateType;
  city: string;
  industry: string;
  tagline: string;
  description: string;
  productsServices: string;
  idealCustomerProfile: string;
  idealReferralProfile: string;
  currentNeeds: string;
  contactSphereIds: string[];
  productSphereIds: string[];
  verificationDocRef: string;
  claimMode: 'new' | 'claim_existing';
  savedAt: string;
  status: 'draft' | 'submitted';
}
