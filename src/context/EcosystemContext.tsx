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
  SEED_BUSINESS_CLUBS,
  SEED_COMPANIES,
  SEED_CONTACT_SPHERES,
  SEED_CRM_RECORDS,
  SEED_DIGITAL_EXHIBITIONS,
  SEED_MEETINGS,
  SEED_NETWORK_MEMBERS,
  SEED_POWER_TEAMS,
  SEED_PRODUCT_SPHERES,
  SEED_REFERRALS,
  SEED_TRADE_EVENTS,
  SEED_TRADE_OPPORTUNITIES,
} from '../data/ecosystemSeed';
import { LOCAL_ASSET_PATHS } from '../data/mediaRegistry';
import type {
  BusinessClub,
  BusinessMeeting,
  CompanyOnboardingDraft,
  CompanyRecord,
  ContactSphere,
  CrmRecord,
  DigitalExhibition,
  NetworkMember,
  PowerTeamTemplate,
  ProductSphere,
  ReferralCompensationTerms,
  ReferralMode,
  ReferralRecord,
  ReferralStatus,
  ReferralType,
  TradeEventRecord,
  TradeLifecycleStatus,
  TradeOpportunity,
  TradeOpportunityType,
  VerificationBadgeStatus,
} from '../data/ecosystemTypes';
import { detectDuplicateReferral } from '../lib/ecosystemEngine';
import { slugify } from '../lib/router';
import { isDemoMode, isPilotSampleCatalogEnabled } from '../lib/runtimeMode';

const STORAGE_KEY = 'bizbox_v7_ecosystem_v1';

interface EcosystemState {
  companies: CompanyRecord[];
  contactSpheres: ContactSphere[];
  productSpheres: ProductSphere[];
  powerTeams: PowerTeamTemplate[];
  opportunities: TradeOpportunity[];
  events: TradeEventRecord[];
  exhibitions: DigitalExhibition[];
  members: NetworkMember[];
  clubs: BusinessClub[];
  referrals: ReferralRecord[];
  meetings: BusinessMeeting[];
  crmRecords: CrmRecord[];
  onboardingDraft: CompanyOnboardingDraft;
  followedCompanyIds: string[];
  savedCompanyIds: string[];
  comparedCompanyIds: string[];
  registeredEventIds: string[];
}

const DEFAULT_DRAFT: CompanyOnboardingDraft = {
  step: 1,
  legalName: '',
  tradingName: '',
  taxCode: '',
  templateType: 'service_provider',
  city: 'TP. Hồ Chí Minh',
  industry: 'Dịch vụ doanh nghiệp',
  tagline: '',
  description: '',
  productsServices: '',
  idealCustomerProfile: '',
  idealReferralProfile: '',
  currentNeeds: '',
  contactSphereIds: ['cs-001'],
  productSphereIds: ['ps-office'],
  verificationDocRef: '',
  claimMode: 'new',
  savedAt: new Date().toISOString(),
  status: 'draft',
};

function buildEmptyState(): EcosystemState {
  return {
    companies: [],
    contactSpheres: [],
    productSpheres: [],
    powerTeams: [],
    opportunities: [],
    events: [],
    exhibitions: [],
    members: [],
    clubs: [],
    referrals: [],
    meetings: [],
    crmRecords: [],
    onboardingDraft: {
      ...DEFAULT_DRAFT,
      city: '',
      industry: '',
      contactSphereIds: [],
      productSphereIds: [],
      savedAt: '',
    },
    followedCompanyIds: [],
    savedCompanyIds: [],
    comparedCompanyIds: [],
    registeredEventIds: [],
  };
}

function buildInitialState(): EcosystemState {
  if (!isPilotSampleCatalogEnabled()) return buildEmptyState();
  return {
    companies: SEED_COMPANIES,
    contactSpheres: SEED_CONTACT_SPHERES,
    productSpheres: SEED_PRODUCT_SPHERES,
    powerTeams: SEED_POWER_TEAMS,
    opportunities: SEED_TRADE_OPPORTUNITIES,
    events: SEED_TRADE_EVENTS,
    exhibitions: SEED_DIGITAL_EXHIBITIONS,
    members: SEED_NETWORK_MEMBERS,
    clubs: SEED_BUSINESS_CLUBS,
    referrals: SEED_REFERRALS,
    meetings: SEED_MEETINGS,
    crmRecords: SEED_CRM_RECORDS,
    onboardingDraft: DEFAULT_DRAFT,
    followedCompanyIds: isDemoMode() ? ['co-ergoviet'] : [],
    savedCompanyIds: isDemoMode() ? ['co-ergoviet', 'co-anphat'] : [],
    comparedCompanyIds: [],
    registeredEventIds: [],
  };
}

function loadState(): EcosystemState {
  if (!isDemoMode()) return buildInitialState();
  if (typeof window === 'undefined') return buildInitialState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return buildInitialState();
    const parsed = JSON.parse(raw) as Partial<EcosystemState>;
    const init = buildInitialState();
    return {
      companies: Array.isArray(parsed.companies) && parsed.companies.length > 0 ? parsed.companies : init.companies,
      contactSpheres: Array.isArray(parsed.contactSpheres) && parsed.contactSpheres.length > 0 ? parsed.contactSpheres : init.contactSpheres,
      productSpheres: Array.isArray(parsed.productSpheres) && parsed.productSpheres.length > 0 ? parsed.productSpheres : init.productSpheres,
      powerTeams: Array.isArray(parsed.powerTeams) && parsed.powerTeams.length > 0 ? parsed.powerTeams : init.powerTeams,
      opportunities: Array.isArray(parsed.opportunities) ? parsed.opportunities : init.opportunities,
      events: Array.isArray(parsed.events) ? parsed.events : init.events,
      exhibitions: Array.isArray(parsed.exhibitions) ? parsed.exhibitions : init.exhibitions,
      members: Array.isArray(parsed.members) ? parsed.members : init.members,
      clubs: Array.isArray(parsed.clubs) ? parsed.clubs : init.clubs,
      referrals: Array.isArray(parsed.referrals) ? parsed.referrals : init.referrals,
      meetings: Array.isArray(parsed.meetings) ? parsed.meetings : init.meetings,
      crmRecords: Array.isArray(parsed.crmRecords) ? parsed.crmRecords : init.crmRecords,
      onboardingDraft: parsed.onboardingDraft ? { ...DEFAULT_DRAFT, ...parsed.onboardingDraft } : init.onboardingDraft,
      followedCompanyIds: Array.isArray(parsed.followedCompanyIds) ? parsed.followedCompanyIds : init.followedCompanyIds,
      savedCompanyIds: Array.isArray(parsed.savedCompanyIds) ? parsed.savedCompanyIds : init.savedCompanyIds,
      comparedCompanyIds: Array.isArray(parsed.comparedCompanyIds) ? parsed.comparedCompanyIds : init.comparedCompanyIds,
      registeredEventIds: Array.isArray(parsed.registeredEventIds) ? parsed.registeredEventIds : init.registeredEventIds,
    };
  } catch {
    return buildInitialState();
  }
}

export interface AddReferralInput {
  mode: ReferralMode;
  type: ReferralType;
  fromMemberId: string;
  toCompanyId: string;
  prospectLabel: string;
  prospectIndustry: string;
  description: string;
  consentConfirmed: boolean;
  consentNote: string;
  estimatedValueVnd: number;
  compensation?: ReferralCompensationTerms;
}

export interface AddOpportunityInput {
  title: string;
  type: TradeOpportunityType;
  companyId: string;
  budgetOrVolumeNote: string;
  location: string;
  deadline: string;
  summary: string;
  requirements: string[];
}

export interface AddCrmInput {
  contactName: string;
  companyId?: string;
  companyName: string;
  relationship: CrmRecord['relationship'];
  stage: CrmRecord['stage'];
  estimatedValueVnd: number;
  nextTask: string;
  dueDate: string;
  notes: string;
}

interface EcosystemContextValue extends EcosystemState {
  followCompany: (companyId: string) => void;
  toggleSaveCompany: (companyId: string) => void;
  toggleCompareCompany: (companyId: string) => void;
  updateOnboardingDraft: (patch: Partial<CompanyOnboardingDraft>) => void;
  submitOnboardingDraft: () => { ok: boolean; company?: CompanyRecord; error?: string };
  updateCompanyProfile: (companyId: string, patch: Partial<CompanyRecord>) => void;
  addOpportunity: (input: AddOpportunityInput) => TradeOpportunity;
  applyOpportunity: (oppId: string) => void;
  advanceOpportunityStatus: (oppId: string, next: TradeLifecycleStatus) => void;
  registerEvent: (eventId: string) => void;
  toggleClubJoin: (clubId: string) => void;
  toggleMemberPhonePrivacy: (memberId: string) => void;
  addReferral: (input: AddReferralInput) => { ok: boolean; referral?: ReferralRecord; error?: string };
  advanceReferralStatus: (referralId: string, next: ReferralStatus, confirmedValueVnd?: number, note?: string) => void;
  updateReferralRefund: (referralId: string, refundVnd: number) => void;
  toggleMeetingCheckIn: (meetingId: string) => void;
  updateMeetingNotes: (meetingId: string, notes: string, followUpAction: string) => void;
  addCrmRecord: (input: AddCrmInput) => CrmRecord;
  updateCrmStage: (recordId: string, stage: CrmRecord['stage']) => void;
  toggleCompanySphereMembership: (companyId: string, sphereId: string) => void;
  approveCompanyModeration: (companyId: string, status: CompanyRecord['moderationStatus']) => void;
  verifyCompanyDemo: (companyId: string, status: VerificationBadgeStatus) => void;
  resetEcosystemDemo: () => void;
}

const EcosystemContext = createContext<EcosystemContextValue | null>(null);

export function EcosystemProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<EcosystemState>(() => loadState());

  useEffect(() => {
    if (!isDemoMode()) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota issues in demo environment
    }
  }, [state]);

  const followCompany = useCallback((companyId: string) => {
    setState((prev) => {
      const exists = prev.followedCompanyIds.includes(companyId);
      return {
        ...prev,
        followedCompanyIds: exists
          ? prev.followedCompanyIds.filter((id) => id !== companyId)
          : [...prev.followedCompanyIds, companyId],
      };
    });
  }, []);

  const toggleSaveCompany = useCallback((companyId: string) => {
    setState((prev) => {
      const exists = prev.savedCompanyIds.includes(companyId);
      return {
        ...prev,
        savedCompanyIds: exists
          ? prev.savedCompanyIds.filter((id) => id !== companyId)
          : [...prev.savedCompanyIds, companyId],
      };
    });
  }, []);

  const toggleCompareCompany = useCallback((companyId: string) => {
    setState((prev) => {
      const exists = prev.comparedCompanyIds.includes(companyId);
      if (exists) {
        return { ...prev, comparedCompanyIds: prev.comparedCompanyIds.filter((id) => id !== companyId) };
      }
      const next = [...prev.comparedCompanyIds, companyId].slice(-4);
      return { ...prev, comparedCompanyIds: next };
    });
  }, []);

  const updateOnboardingDraft = useCallback((patch: Partial<CompanyOnboardingDraft>) => {
    setState((prev) => ({
      ...prev,
      onboardingDraft: {
        ...prev.onboardingDraft,
        ...patch,
        savedAt: new Date().toISOString(),
      },
    }));
  }, []);

  const submitOnboardingDraft = useCallback(() => {
    let result: { ok: boolean; company?: CompanyRecord; error?: string } = { ok: false };
    setState((prev) => {
      const d = prev.onboardingDraft;
      if (!d.legalName.trim() || !d.tradingName.trim()) {
        result = { ok: false, error: 'Vui lòng nhập đầy đủ tên pháp lý và tên thương mại trước khi gửi hồ sơ.' };
        return prev;
      }
      const normName = d.tradingName.trim().toLowerCase();
      const duplicate = prev.companies.find(
        (c) => c.tradingName.trim().toLowerCase() === normName || (d.taxCode.trim() && c.taxCode.toLowerCase() === d.taxCode.trim().toLowerCase())
      );
      if (duplicate && d.claimMode === 'new') {
        result = { ok: false, error: `Phát hiện doanh nghiệp trùng lặp (${duplicate.tradingName}). Vui lòng chọn chế độ "Nhận quyền quản lý hồ sơ".` };
        return prev;
      }
      if (duplicate && d.claimMode === 'claim_existing') {
        const updated = prev.companies.map((c) =>
          c.id === duplicate.id ? { ...c, ownershipClaimStatus: 'claimed' as const, verificationStatus: 'pending_review' as const, lastUpdated: new Date().toISOString().slice(0, 10) } : c
        );
        result = { ok: true, company: updated.find((c) => c.id === duplicate.id) };
        return { ...prev, companies: updated, onboardingDraft: { ...d, status: 'submitted', savedAt: new Date().toISOString() } };
      }

      const id = `co-${Date.now()}`;
      const baseSlug = slugify(d.tradingName) || id;
      const slug = prev.companies.some((c) => c.slug === baseSlug) ? `${baseSlug}-${String(Date.now()).slice(-4)}` : baseSlug;
      const initials = d.tradingName
        .split(/\s+/)
        .slice(0, 2)
        .map((w) => w[0]?.toUpperCase() || '')
        .join('') || 'BZ';
      const today = new Date().toISOString().slice(0, 10);
      const region = d.city.includes('Hà Nội') || d.city.includes('Bắc') ? 'Miền Bắc' : d.city.includes('Đà Nẵng') ? 'Miền Trung' : 'Miền Nam';
      const newCompany: CompanyRecord = {
        id,
        slug,
        legalName: `${d.legalName.trim()} (DEMO)`,
        tradingName: d.tradingName.trim(),
        taxCode: d.taxCode.trim() || 'Chờ xác minh',
        establishedYear: 2026,
        templateType: d.templateType,
        tagline: d.tagline.trim() || `${d.industry} tại ${d.city}`,
        description: d.description.trim() || 'Hồ sơ doanh nghiệp mới tạo qua quy trình 8 bước DEMO_MODE.',
        history: 'Hồ sơ tự kê khai bởi doanh nghiệp (DEMO).',
        logoInitials: initials,
        logoColor: '#155EEF',
        coverImage: LOCAL_ASSET_PATHS.coworkingSpace,
        website: '',
        email: 'onboarding-demo@bizbox.invalid',
        phone: 'Liên hệ qua BIZBOX',
        representativeName: 'Đại diện doanh nghiệp (DEMO)',
        representativeTitle: 'Owner / Representative',
        city: d.city,
        region,
        exportMarkets: ['Việt Nam'],
        certifications: d.verificationDocRef.trim() ? [`Tài liệu tự khai: ${d.verificationDocRef.trim()} (chờ kiểm duyệt)`] : [],
        projects: [],
        news: [],
        jobs: [],
        brochures: [],
        hasMarketplaceStorefront: false,
        contactSphereIds: d.contactSphereIds.length > 0 ? d.contactSphereIds : ['cs-001'],
        productSphereIds: d.productSphereIds,
        powerTeamIds: [],
        locations: [
          {
            id: `loc-${id}`,
            kind: 'hq',
            label: `Trụ sở ${d.city}`,
            address: `${d.city} (tọa độ khu vực DEMO)`,
            city: d.city,
            coord: region === 'Miền Bắc' ? { lat: 21.0285, lng: 105.8542 } : region === 'Miền Trung' ? { lat: 16.0544, lng: 108.2022 } : { lat: 10.7769, lng: 106.7009 },
          },
        ],
        dna: {
          industries: [d.industry],
          productsServices: d.productsServices.split(',').map((s) => s.trim()).filter(Boolean),
          targetSegments: ['SME & Doanh nghiệp B2B'],
          idealCustomerProfile: d.idealCustomerProfile.trim() || 'Đang cập nhật',
          idealReferralProfile: d.idealReferralProfile.trim() || 'Đang cập nhật',
          customerIndustries: [d.industry],
          geographicCoverage: [d.city],
          capabilities: ['Hồ sơ tự khai DEMO'],
          supplierRequirements: [],
          distributionRequirements: [],
          manufacturingRequirements: [],
          partnershipRequirements: [],
          currentNeeds: d.currentNeeds.split(',').map((s) => s.trim()).filter(Boolean),
          currentOffers: [],
          supplyChainRoles: [d.templateType],
        },
        provenance: 'company_declared',
        sourceDate: today,
        lastUpdated: today,
        dataOwner: d.tradingName.trim(),
        verificationStatus: 'pending_review',
        paidPlanTier: 'free',
        ownershipClaimStatus: 'claimed',
        moderationStatus: 'pending',
        isDemo: true,
        imageRightsNote: 'Ảnh bìa tạm minh họa nội bộ DEMO_MODE.',
      };
      result = { ok: true, company: newCompany };
      return {
        ...prev,
        companies: [newCompany, ...prev.companies],
        onboardingDraft: { ...d, status: 'submitted', savedAt: new Date().toISOString() },
      };
    });
    return result;
  }, []);

  const updateCompanyProfile = useCallback((companyId: string, patch: Partial<CompanyRecord>) => {
    setState((prev) => ({
      ...prev,
      companies: prev.companies.map((c) =>
        c.id === companyId ? { ...c, ...patch, lastUpdated: new Date().toISOString().slice(0, 10) } : c
      ),
    }));
  }, []);

  const addOpportunity = useCallback((input: AddOpportunityInput) => {
    const company = state.companies.find((c) => c.id === input.companyId);
    const created: TradeOpportunity = {
      id: `opp-${Date.now()}`,
      title: input.title.trim(),
      type: input.type,
      companyId: input.companyId,
      companyName: company?.tradingName || 'Doanh nghiệp DEMO',
      budgetOrVolumeNote: input.budgetOrVolumeNote.trim() || 'Thỏa thuận theo báo giá',
      location: input.location.trim() || 'TP. Hồ Chí Minh',
      deadline: input.deadline || new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10),
      status: 'published',
      summary: input.summary.trim(),
      requirements: input.requirements.filter(Boolean),
      responseCount: 0,
      isDemo: true,
      contactProtected: true,
    };
    setState((prev) => ({ ...prev, opportunities: [created, ...prev.opportunities] }));
    return created;
  }, [state.companies]);

  const applyOpportunity = useCallback((oppId: string) => {
    setState((prev) => ({
      ...prev,
      opportunities: prev.opportunities.map((o) =>
        o.id === oppId
          ? {
              ...o,
              responseCount: o.responseCount + 1,
              status: o.status === 'published' ? 'responses' : o.status,
            }
          : o
      ),
    }));
  }, []);

  const advanceOpportunityStatus = useCallback((oppId: string, next: TradeLifecycleStatus) => {
    setState((prev) => ({
      ...prev,
      opportunities: prev.opportunities.map((o) => (o.id === oppId ? { ...o, status: next } : o)),
    }));
  }, []);

  const registerEvent = useCallback((eventId: string) => {
    setState((prev) => {
      const registered = prev.registeredEventIds.includes(eventId);
      return {
        ...prev,
        registeredEventIds: registered
          ? prev.registeredEventIds.filter((id) => id !== eventId)
          : [...prev.registeredEventIds, eventId],
        events: prev.events.map((e) =>
          e.id === eventId ? { ...e, registeredCount: Math.max(0, e.registeredCount + (registered ? -1 : 1)) } : e
        ),
      };
    });
  }, []);

  const toggleClubJoin = useCallback((clubId: string) => {
    setState((prev) => ({
      ...prev,
      clubs: prev.clubs.map((cl) =>
        cl.id === clubId
          ? { ...cl, joined: !cl.joined, memberCount: Math.max(0, cl.memberCount + (cl.joined ? -1 : 1)) }
          : cl
      ),
    }));
  }, []);

  const toggleMemberPhonePrivacy = useCallback((memberId: string) => {
    setState((prev) => ({
      ...prev,
      members: prev.members.map((m) => (m.id === memberId ? { ...m, sharePhonePublic: !m.sharePhonePublic } : m)),
    }));
  }, []);

  const addReferral = useCallback((input: AddReferralInput) => {
    if (!input.consentConfirmed) {
      return { ok: false, error: 'Cần xác nhận đã có sự đồng ý (consent) của khách hàng/đối tác trước khi gửi giới thiệu.' };
    }
    if (!input.prospectLabel.trim()) {
      return { ok: false, error: 'Vui lòng nhập tên/nhãn khách hàng hoặc cơ hội cần giới thiệu.' };
    }
    const dup = detectDuplicateReferral(state.referrals, {
      fromMemberId: input.fromMemberId,
      toCompanyId: input.toCompanyId,
      prospectLabel: input.prospectLabel,
    });
    if (dup) {
      return {
        ok: false,
        error: `Phát hiện giới thiệu trùng lặp (${dup.id}: "${dup.prospectLabel}" → ${dup.toCompanyName}). Đã chặn để tránh ghi nhận trùng hoa hồng.`,
      };
    }

    const fromMem = state.members.find((m) => m.id === input.fromMemberId);
    const toCo = state.companies.find((c) => c.id === input.toCompanyId);
    const today = new Date().toISOString().slice(0, 10);
    const created: ReferralRecord = {
      id: `ref-${String(Date.now()).slice(-5)}`,
      mode: input.mode,
      type: input.type,
      fromMemberId: input.fromMemberId,
      fromName: fromMem?.fullName || 'Thành viên DEMO',
      toCompanyId: input.toCompanyId,
      toCompanyName: toCo?.tradingName || 'Doanh nghiệp DEMO',
      prospectLabel: input.prospectLabel.trim(),
      prospectIndustry: input.prospectIndustry.trim() || 'B2B',
      description: input.description.trim(),
      consentConfirmed: true,
      consentNote: input.consentNote.trim() || 'Đã xác nhận đồng ý trước khi chia sẻ thông tin (DEMO).',
      estimatedValueVnd: Math.max(0, Math.round(input.estimatedValueVnd || 0)),
      confirmedValueVnd: 0,
      status: 'submitted',
      compensation: input.mode === 'commercial' ? input.compensation : undefined,
      createdAt: today,
      history: [
        { status: 'consent_confirmed', at: today, note: 'Đã xác nhận đồng ý của bên được giới thiệu.' },
        { status: 'submitted', at: today, note: `Gửi lời giới thiệu chế độ ${input.mode}.` },
      ],
      isDemo: true,
    };
    setState((prev) => ({ ...prev, referrals: [created, ...prev.referrals] }));
    return { ok: true, referral: created };
  }, [state.referrals, state.members, state.companies]);

  const advanceReferralStatus = useCallback(
    (referralId: string, next: ReferralStatus, confirmedValueVnd?: number, note?: string) => {
      const today = new Date().toISOString().slice(0, 10);
      setState((prev) => ({
        ...prev,
        referrals: prev.referrals.map((r) =>
          r.id === referralId
            ? {
                ...r,
                status: next,
                confirmedValueVnd: typeof confirmedValueVnd === 'number' ? Math.max(0, Math.round(confirmedValueVnd)) : r.confirmedValueVnd,
                history: [...r.history, { status: next, at: today, note: note || `Chuyển trạng thái sang ${next}` }],
              }
            : r
        ),
      }));
    },
    []
  );

  const updateReferralRefund = useCallback((referralId: string, refundVnd: number) => {
    setState((prev) => ({
      ...prev,
      referrals: prev.referrals.map((r) =>
        r.id === referralId && r.compensation
          ? {
              ...r,
              compensation: {
                ...r.compensation,
                refundAdjustmentVnd: Math.max(0, Math.round(refundVnd)),
              },
            }
          : r
      ),
    }));
  }, []);

  const toggleMeetingCheckIn = useCallback((meetingId: string) => {
    setState((prev) => ({
      ...prev,
      meetings: prev.meetings.map((m) => (m.id === meetingId ? { ...m, checkedIn: !m.checkedIn } : m)),
    }));
  }, []);

  const updateMeetingNotes = useCallback((meetingId: string, notes: string, followUpAction: string) => {
    setState((prev) => ({
      ...prev,
      meetings: prev.meetings.map((m) => (m.id === meetingId ? { ...m, notes, followUpAction } : m)),
    }));
  }, []);

  const addCrmRecord = useCallback((input: AddCrmInput) => {
    const created: CrmRecord = {
      id: `crm-${String(Date.now()).slice(-5)}`,
      contactName: input.contactName.trim(),
      companyId: input.companyId,
      companyName: input.companyName.trim(),
      relationship: input.relationship,
      stage: input.stage,
      estimatedValueVnd: Math.max(0, Math.round(input.estimatedValueVnd || 0)),
      nextTask: input.nextTask.trim(),
      dueDate: input.dueDate || new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
      notes: input.notes.trim(),
      isPrivate: true,
    };
    setState((prev) => ({ ...prev, crmRecords: [created, ...prev.crmRecords] }));
    return created;
  }, []);

  const updateCrmStage = useCallback((recordId: string, stage: CrmRecord['stage']) => {
    setState((prev) => ({
      ...prev,
      crmRecords: prev.crmRecords.map((r) => (r.id === recordId ? { ...r, stage } : r)),
    }));
  }, []);

  const toggleCompanySphereMembership = useCallback((companyId: string, sphereId: string) => {
    setState((prev) => ({
      ...prev,
      companies: prev.companies.map((c) => {
        if (c.id !== companyId) return c;
        const exists = c.contactSphereIds.includes(sphereId);
        return {
          ...c,
          contactSphereIds: exists
            ? c.contactSphereIds.filter((id) => id !== sphereId)
            : [...c.contactSphereIds, sphereId],
          lastUpdated: new Date().toISOString().slice(0, 10),
        };
      }),
    }));
  }, []);

  const approveCompanyModeration = useCallback((companyId: string, status: CompanyRecord['moderationStatus']) => {
    setState((prev) => ({
      ...prev,
      companies: prev.companies.map((c) => (c.id === companyId ? { ...c, moderationStatus: status } : c)),
    }));
  }, []);

  const verifyCompanyDemo = useCallback((companyId: string, status: VerificationBadgeStatus) => {
    setState((prev) => ({
      ...prev,
      companies: prev.companies.map((c) => (c.id === companyId ? { ...c, verificationStatus: status } : c)),
    }));
  }, []);

  const resetEcosystemDemo = useCallback(() => {
    if (!isDemoMode()) return;
    const init = buildInitialState();
    setState(init);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
  }, []);

  const value = useMemo<EcosystemContextValue>(
    () => ({
      ...state,
      followCompany,
      toggleSaveCompany,
      toggleCompareCompany,
      updateOnboardingDraft,
      submitOnboardingDraft,
      updateCompanyProfile,
      addOpportunity,
      applyOpportunity,
      advanceOpportunityStatus,
      registerEvent,
      toggleClubJoin,
      toggleMemberPhonePrivacy,
      addReferral,
      advanceReferralStatus,
      updateReferralRefund,
      toggleMeetingCheckIn,
      updateMeetingNotes,
      addCrmRecord,
      updateCrmStage,
      toggleCompanySphereMembership,
      approveCompanyModeration,
      verifyCompanyDemo,
      resetEcosystemDemo,
    }),
    [
      state,
      followCompany,
      toggleSaveCompany,
      toggleCompareCompany,
      updateOnboardingDraft,
      submitOnboardingDraft,
      updateCompanyProfile,
      addOpportunity,
      applyOpportunity,
      advanceOpportunityStatus,
      registerEvent,
      toggleClubJoin,
      toggleMemberPhonePrivacy,
      addReferral,
      advanceReferralStatus,
      updateReferralRefund,
      toggleMeetingCheckIn,
      updateMeetingNotes,
      addCrmRecord,
      updateCrmStage,
      toggleCompanySphereMembership,
      approveCompanyModeration,
      verifyCompanyDemo,
      resetEcosystemDemo,
    ]
  );

  return <EcosystemContext.Provider value={value}>{children}</EcosystemContext.Provider>;
}

export function useEcosystem() {
  const ctx = useContext(EcosystemContext);
  if (!ctx) throw new Error('useEcosystem must be used inside EcosystemProvider');
  return ctx;
}
