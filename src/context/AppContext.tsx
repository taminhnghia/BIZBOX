import { createContext, useContext, useState, useEffect, useCallback, useMemo, type ReactNode } from 'react';
import {
  SEED_ASSETS,
  SEED_AUDIT_LOGS,
  SEED_BRANDS,
  SEED_FEATURE_FLAGS,
  SEED_FINANCIAL_YEARS,
  SEED_GROUP_BUYS,
  SEED_MANUFACTURERS,
  SEED_ORGANIZATIONS,
  SEED_PRICING_POLICIES,
  SEED_PRODUCTS,
  SEED_RECURRING,
  SEED_RENTALS,
  SEED_RFQS,
  SEED_SELLERS,
  SEED_SERVICES,
  SEED_SETUP_TEMPLATES,
  SEED_SPACES,
  USER_ROLES,
} from '../data/seed';
import {
  DEFAULT_SELLER_ONBOARDING,
  SEED_AD_CAMPAIGNS,
  SEED_AFFILIATE_RECORDS,
  SEED_BUILDING_NOTICES,
  SEED_DISTRIBUTION_OPPS,
  SEED_PROCUREMENT_REQUESTS,
  SEED_PROJECT_ROOMS,
  SEED_SAVED_PURCHASE_LISTS,
  SEED_STOREFRONTS,
} from '../data/seedV3';
import type {
  AdCampaign,
  AffiliateRecord,
  AssetItem,
  AuditLogEntry,
  BuildingNotice,
  CanonicalProduct,
  CartItem,
  DisplayCurrencyCode,
  DistributionOpportunity,
  FeatureFlag,
  FinancialYearAssumption,
  GroupBuyCampaign,
  Locale,
  NavSection,
  Organization,
  ParentOrder,
  PartnerDraft,
  PricingPolicy,
  ProcurementRequest,
  ProcurementStatus,
  ProjectRoom,
  RecurringContract,
  RentalOrder,
  RfqRequest,
  SavedPurchaseList,
  SellerOffer,
  SellerOnboardingDraft,
  ServiceBooking,
  ServiceOffering,
  StorefrontConfig,
  SubOrder,
  UserRoleId,
  ViewingAppointment,
} from '../data/types';
import { TRANSLATIONS, type TranslationDict } from '../lib/i18n';
import { LOCALE_METADATA, isSupportedLocale } from '../lib/i18nEngine';
import { CATALOG_VERSION, dbAdapter, supabaseRepo, type SnapshotImportResult } from '../lib/db/adapter';
import { isDemoMode, isPilotSampleCatalogEnabled } from '../lib/runtimeMode';
import { useAuth } from './AuthContext';
import {
  attachOfferToProduct,
  bulkSetProductStatus,
  type CatalogApprovalStatus,
  type DynamicCatalogState,
} from '../lib/catalogRepository';
import { calculateCommission, resolveCommissionPolicy } from '../lib/pricing';
import { generateIdempotencyKey } from '../lib/tokens';
import { applyDocumentMetadata, parseRoute, type ParsedRoute } from '../lib/router';

interface ToastMessage {
  id: string;
  text: string;
  tone: 'info' | 'success' | 'warning';
}

interface NotificationItem {
  id: string;
  title: string;
  time: string;
  read: boolean;
}

const DEFAULT_PARTNER_DRAFT: PartnerDraft = {
  companyName: '',
  taxCode: '',
  supplierType: 'Authorized Distributor',
  categories: ['Office Furniture'],
  serviceAreas: 'TP.HCM, Bình Dương',
  invoicePolicy: 'Xuất hóa đơn GTGT đầy đủ (VAT 8%/10%)',
  warrantyPolicy: 'Bảo hành chính hãng 12–36 tháng theo SKU',
  brandAuthRef: '',
  status: 'draft',
  savedAt: new Date().toISOString(),
};

const EMPTY_ORGANIZATION: Organization = {
  id: '',
  name: '',
  taxCode: '',
  city: '',
  type: 'SME',
  branches: [],
  departments: [],
  monthlyBudgetVnd: 0,
  usedBudgetVnd: 0,
  planId: '',
};

const EMPTY_PARTNER_DRAFT: PartnerDraft = {
  companyName: '',
  taxCode: '',
  supplierType: 'Authorized Distributor',
  categories: [],
  serviceAreas: '',
  invoicePolicy: '',
  warrantyPolicy: '',
  brandAuthRef: '',
  status: 'draft',
  savedAt: '',
};

const EMPTY_SELLER_ONBOARDING: SellerOnboardingDraft = {
  ...DEFAULT_SELLER_ONBOARDING,
  companyName: '',
  taxCode: '',
  contactName: '',
  phone: '',
  email: '',
  address: '',
  description: '',
  activities: [],
  categories: [],
  serviceAreas: '',
  verificationDocRef: '',
  brandAuthRef: '',
  storeName: '',
  storeTagline: '',
  deliveryPolicy: '',
  warrantyPolicy: '',
  status: 'draft',
  savedAt: '',
};

const INITIAL_DYNAMIC_CATALOG: DynamicCatalogState = {
  version: CATALOG_VERSION,
  updatedAt: new Date().toISOString(),
  brands: SEED_BRANDS,
  manufacturers: SEED_MANUFACTURERS,
  sellers: SEED_SELLERS,
  products: SEED_PRODUCTS.map((p) => ({ ...p, status: 'approved' as CatalogApprovalStatus })),
  services: SEED_SERVICES.map((s) => ({ ...s, status: 'approved' as CatalogApprovalStatus })),
  spaces: SEED_SPACES.map((s) => ({ ...s, status: 'approved' as CatalogApprovalStatus })),
  rentals: SEED_RENTALS.map((r) => ({ ...r, status: 'approved' as CatalogApprovalStatus })),
};

const EMPTY_DYNAMIC_CATALOG: DynamicCatalogState = {
  version: CATALOG_VERSION,
  updatedAt: '',
  brands: [],
  manufacturers: [],
  sellers: [],
  products: [],
  services: [],
  spaces: [],
  rentals: [],
};

function mapOrgType(raw?: string | null): Organization['type'] {
  if (raw === 'manufacturer') return 'Manufacturer';
  if (raw === 'enterprise') return 'Enterprise';
  if (raw === 'startup') return 'Startup';
  if (raw === 'operator') return 'Operator';
  return 'SME';
}

function mapRoleCodeToUiRole(roleCode: string): UserRoleId {
  switch (roleCode) {
    case 'platform_admin':
      return 'platform_admin';
    case 'super_admin':
      return 'super_admin';
    case 'business_owner':
    case 'org_admin':
      return 'business_owner';
    case 'procurement_employee':
    case 'business_buyer':
      return 'procurement_officer';
    case 'manufacturer':
      return 'manufacturer';
    case 'distributor':
      return 'authorized_distributor';
    case 'service_provider':
      return 'service_provider';
    case 'property_owner':
      return 'property_owner';
    case 'broker':
      return 'property_broker';
    case 'supplier':
      return 'trading_company';
    default:
      return 'individual_customer';
  }
}

const DEMO_NOTIFICATIONS: NotificationItem[] = [
  { id: 'n1', title: 'RFQ-2026-041 đã nhận 3 báo giá kín mới (DEMO)', time: '10 phút trước', read: false },
  { id: 'n2', title: 'Điều hòa Daikin #2 đến hạn bảo trì ngày 12/01/2027', time: '2 giờ trước', read: false },
  { id: 'n3', title: 'Mua chung Giấy A4 Quận 1 đạt 74% ngưỡng tối thiểu', time: 'Hôm nay', read: true },
];

const DEMO_VERIFY_STATUS_MAP: Record<string, 'verified' | 'pending' | 'rejected'> = {
  'sel-ergo-official': 'verified',
  'sel-anphat-factory': 'verified',
  'sel-hanoi-trading': 'pending',
  'sel-saigon-dist': 'verified',
  'sel-circular': 'pending',
};

const NAV_TO_PATH: Record<NavSection, string> = {
  home: '/',
  mall: '/mall',
  factory: '/factory',
  shopping: '/shopping',
  services: '/services',
  space: '/space',
  rental: '/rental',
  rfq: '/rfq',
  demand: '/demand',
  clearance: '/clearance',
  business: '/business',
  setup: '/setup',
  partner: '/partner',
  seller: '/seller',
  buyer: '/buyer',
  ai: '/ai',
  admin: '/admin',
};

function routeToNav(r: ParsedRoute): NavSection {
  if (r.name === 'mall' || r.name === 'mall_brand' || r.name === 'brands') return 'mall';
  if (r.name === 'factory' || r.name === 'factory_supplier' || r.name === 'distribution') return 'factory';
  if (r.name === 'services' || r.name === 'service_detail') return 'services';
  if (r.name === 'space' || r.name === 'space_detail' || r.name === 'building') return 'space';
  if (r.name === 'rental' || r.name === 'rental_detail') return 'rental';
  if (r.name === 'clearance') return 'clearance';
  if (r.name === 'rfq') return 'rfq';
  if (r.name === 'demand') return 'demand';
  if (r.name === 'setup' || r.name === 'project_room') return 'setup';
  if (r.name === 'partner' || r.name === 'founding_partner') return 'partner';
  if (r.name === 'seller') return 'seller';
  if (r.name === 'buyer') return 'buyer';
  if (r.name === 'business' || r.name === 'supply' || r.name === 'account' || r.name === 'affiliate') return 'business';
  if (r.name === 'ai') return 'ai';
  if (r.name === 'admin' || r.name === 'ads') return 'admin';
  if (r.name === 'shopping' || r.name === 'category' || r.name === 'product' || r.name === 'supplier') return 'shopping';
  return 'home';
}

interface AppContextValue {
  locale: Locale;
  setLocale: (loc: Locale) => void;
  displayCurrency: DisplayCurrencyCode;
  setDisplayCurrency: (cur: DisplayCurrencyCode) => void;
  countryCode: string;
  setCountryCode: (code: string) => void;
  timeZone: string;
  setTimeZone: (tz: string) => void;
  t: TranslationDict;
  route: ParsedRoute;
  navigate: (path: string) => void;
  activeNav: NavSection;
  setActiveNav: (nav: NavSection) => void;
  globalSearch: string;
  setGlobalSearch: (q: string) => void;
  searchHistory: string[];
  addSearchHistory: (q: string) => void;
  recentlyViewed: string[];
  markViewed: (productId: string) => void;
  organizations: Organization[];
  activeOrg: Organization;
  setActiveOrgId: (id: string) => void;
  activeRole: UserRoleId;
  setActiveRole: (role: UserRoleId) => void;
  activeRoleLabel: string;
  // Org-isolated cart
  cart: CartItem[];
  addToCart: (item: CartItem) => void;
  updateCartQty: (offerId: string, qty: number) => void;
  removeFromCart: (offerId: string) => void;
  replaceCartWithItems: (items: CartItem[]) => void;
  clearCart: () => void;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  activityOpen: boolean;
  setActivityOpen: (open: boolean) => void;
  favorites: string[];
  toggleFavorite: (id: string) => void;
  // Org-isolated orders
  orders: ParentOrder[];
  allOrdersCount: number;
  createDemoOrder: (invoiceCompany: string, invoiceTaxCode: string, note: string) => Promise<ParentOrder | null>;
  transitionSubOrderStatus: (orderId: string, subOrderId: string, status: SubOrder['status']) => void;
  rfqs: RfqRequest[];
  addRfq: (rfq: Omit<RfqRequest, 'id' | 'quotes' | 'status'>) => void;
  awardRfq: (rfqId: string, quoteId: string) => void;
  bookings: ServiceBooking[];
  addServiceBooking: (booking: Omit<ServiceBooking, 'id' | 'status'>) => void;
  rentalOrders: RentalOrder[];
  addRentalOrder: (rental: Omit<RentalOrder, 'id' | 'status'>) => boolean;
  checkRentalConflict: (equipmentId: string, startDate: string, months: number, qty: number) => { conflict: boolean; reason?: string };
  viewings: ViewingAppointment[];
  addViewing: (v: Omit<ViewingAppointment, 'id' | 'status'>) => void;
  groupBuys: GroupBuyCampaign[];
  joinGroupBuy: (id: string, units: number) => void;
  recurring: RecurringContract[];
  toggleRecurringStatus: (id: string) => void;
  adjustRecurringQty: (id: string, delta: number) => void;
  assets: AssetItem[];
  addAsset: (asset: Omit<AssetItem, 'id'>) => void;
  pricingPolicies: PricingPolicy[];
  updatePricingPolicyRate: (id: string, newRate: number) => void;
  financialYears: FinancialYearAssumption[];
  featureFlags: FeatureFlag[];
  toggleFeatureFlag: (key: string) => void;
  auditLogs: AuditLogEntry[];
  logAudit: (action: string, target: string, detail: string) => void;
  partnerDraft: PartnerDraft;
  savePartnerDraft: (draft: PartnerDraft) => void;
  // V3 Seller Studio & Dynamic Catalog
  sellerOnboarding: SellerOnboardingDraft;
  saveSellerOnboarding: (draft: SellerOnboardingDraft) => void;
  storefrontConfigs: StorefrontConfig[];
  saveStorefrontConfig: (cfg: StorefrontConfig) => void;
  dynamicCatalog: DynamicCatalogState;
  addCatalogProduct: (product: CanonicalProduct, status?: CatalogApprovalStatus) => void;
  attachOfferToExistingProduct: (productId: string, offer: SellerOffer) => void;
  setCatalogProductStatus: (productId: string, status: CatalogApprovalStatus) => void;
  bulkUpdateProductStatus: (ids: string[], status: CatalogApprovalStatus) => void;
  addCatalogService: (service: ServiceOffering, status?: CatalogApprovalStatus) => void;
  // V3 Buyer & Procurement State Machine (org-isolated)
  procurementRequests: ProcurementRequest[];
  addProcurementRequest: (req: Omit<ProcurementRequest, 'id' | 'orgId' | 'createdAt' | 'status' | 'history' | 'notes'>) => void;
  transitionProcurementStatus: (id: string, status: ProcurementStatus, note?: string) => void;
  savedPurchaseLists: SavedPurchaseList[];
  addSavedPurchaseList: (name: string, items: SavedPurchaseList['items']) => void;
  // V3 Project Rooms, Distribution, Affiliate, Ads, Building
  projectRooms: ProjectRoom[];
  addProjectRoom: (room: Omit<ProjectRoom, 'id' | 'orgId'>) => void;
  toggleProjectMilestone: (roomId: string, milestoneId: string) => void;
  distributionOpps: DistributionOpportunity[];
  applyDistributionOpp: (id: string) => void;
  affiliateRecords: AffiliateRecord[];
  addAffiliateReferral: (rec: Omit<AffiliateRecord, 'id' | 'orgId' | 'createdAt' | 'commissionVnd' | 'status'>) => void;
  adCampaigns: AdCampaign[];
  addAdCampaign: (camp: Omit<AdCampaign, 'id' | 'spendVnd' | 'impressions' | 'clicks' | 'leads'>) => void;
  toggleAdCampaignStatus: (id: string) => void;
  buildingNotices: BuildingNotice[];
  notifications: NotificationItem[];
  markAllNotificationsRead: () => void;
  verifyStatusMap: Record<string, 'verified' | 'pending' | 'rejected'>;
  setSellerVerifyStatus: (sellerId: string, status: 'verified' | 'pending' | 'rejected') => void;
  exportDemoData: () => string;
  importDemoData: (jsonText: string) => SnapshotImportResult;
  resetDemoData: () => void;
  toast: (text: string, tone?: ToastMessage['tone']) => void;
  toasts: ToastMessage[];
  dismissToast: (id: string) => void;
  catalog: {
    products: CanonicalProduct[];
    brands: typeof SEED_BRANDS;
    manufacturers: typeof SEED_MANUFACTURERS;
    sellers: typeof SEED_SELLERS;
    services: typeof SEED_SERVICES;
    spaces: typeof SEED_SPACES;
    rentals: typeof SEED_RENTALS;
    setupTemplates: typeof SEED_SETUP_TEMPLATES;
  };
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const auth = useAuth();
  const demo = isDemoMode();
  const pilotCatalog = isPilotSampleCatalogEnabled();

  const [route, setRoute] = useState<ParsedRoute>(() => parseRoute(window.location.pathname));
  const [locale, setLocaleState] = useState<Locale>(() => {
    const initial = parseRoute(window.location.pathname);
    if (initial.urlLocale && isSupportedLocale(initial.urlLocale)) return initial.urlLocale;
    const saved = dbAdapter.get<string>('locale', 'vi');
    return isSupportedLocale(saved) ? saved : 'vi';
  });
  const [displayCurrency, setDisplayCurrencyState] = useState<DisplayCurrencyCode>(() =>
    dbAdapter.get<DisplayCurrencyCode>('displayCurrency', 'VND')
  );
  const [countryCode, setCountryCodeState] = useState<string>(() =>
    dbAdapter.get<string>('countryCode', 'VN')
  );
  const [timeZone, setTimeZoneState] = useState<string>(() =>
    dbAdapter.get<string>('timeZone', 'Asia/Ho_Chi_Minh')
  );
  const [globalSearch, setGlobalSearch] = useState('');
  const [searchHistory, setSearchHistory] = useState<string[]>(() =>
    demo ? dbAdapter.get<string[]>('searchHistory', []) : []
  );
  const [recentlyViewed, setRecentlyViewed] = useState<string[]>(() =>
    demo ? dbAdapter.get<string[]>('recentlyViewed', ['prod-chair-e9']) : []
  );
  const [demoOrganizations] = useState<Organization[]>(() => (demo ? SEED_ORGANIZATIONS : []));
  const [demoActiveOrgId, setDemoActiveOrgIdState] = useState<string>(() =>
    demo ? dbAdapter.get<string>('orgId', SEED_ORGANIZATIONS[0].id) : ''
  );
  const [demoActiveRole, setDemoActiveRoleState] = useState<UserRoleId>(() =>
    demo ? dbAdapter.get<UserRoleId>('role', 'procurement_officer') : 'individual_customer'
  );

  // Organization-isolated carts map
  const [cartsByOrg, setCartsByOrg] = useState<Record<string, CartItem[]>>(() => {
    if (!demo) return {};
    const savedMap = dbAdapter.get<Record<string, CartItem[]> | null>('cartsByOrg', null);
    if (savedMap && typeof savedMap === 'object') return savedMap;
    const legacyCart = dbAdapter.get<CartItem[]>('cart', []);
    return { [SEED_ORGANIZATIONS[0].id]: legacyCart };
  });

  const [cartOpen, setCartOpen] = useState(false);
  const [activityOpen, setActivityOpen] = useState(false);
  const [favorites, setFavorites] = useState<string[]>(() =>
    demo ? dbAdapter.get<string[]>('favs', ['prod-chair-e9']) : []
  );
  const [allOrders, setAllOrders] = useState<ParentOrder[]>(() =>
    demo ? dbAdapter.get<ParentOrder[]>('orders', []) : []
  );
  const [rfqs, setRfqs] = useState<RfqRequest[]>(() =>
    demo ? dbAdapter.get<RfqRequest[]>('rfqs', SEED_RFQS) : []
  );
  const [bookings, setBookings] = useState<ServiceBooking[]>(() =>
    demo ? dbAdapter.get<ServiceBooking[]>('bookings', []) : []
  );
  const [rentalOrders, setRentalOrders] = useState<RentalOrder[]>(() =>
    demo ? dbAdapter.get<RentalOrder[]>('rentals', []) : []
  );
  const [viewings, setViewings] = useState<ViewingAppointment[]>(() =>
    demo ? dbAdapter.get<ViewingAppointment[]>('viewings', []) : []
  );
  const [groupBuys, setGroupBuys] = useState<GroupBuyCampaign[]>(() =>
    demo ? dbAdapter.get<GroupBuyCampaign[]>('groupBuys', SEED_GROUP_BUYS) : []
  );
  const [recurring, setRecurring] = useState<RecurringContract[]>(() =>
    demo ? dbAdapter.get<RecurringContract[]>('recurring', SEED_RECURRING) : []
  );
  const [assets, setAssets] = useState<AssetItem[]>(() =>
    demo ? dbAdapter.get<AssetItem[]>('assets', SEED_ASSETS) : []
  );
  const [pricingPolicies, setPricingPolicies] = useState<PricingPolicy[]>(() =>
    demo ? dbAdapter.get<PricingPolicy[]>('policies', SEED_PRICING_POLICIES) : []
  );
  const [financialYears] = useState<FinancialYearAssumption[]>(() => (demo ? SEED_FINANCIAL_YEARS : []));
  const [featureFlags, setFeatureFlags] = useState<FeatureFlag[]>(() =>
    demo ? dbAdapter.get<FeatureFlag[]>('flags', SEED_FEATURE_FLAGS) : []
  );
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(() =>
    demo ? dbAdapter.get<AuditLogEntry[]>('audit', SEED_AUDIT_LOGS) : []
  );
  const [partnerDraft, setPartnerDraft] = useState<PartnerDraft>(() =>
    demo ? dbAdapter.get<PartnerDraft>('partnerDraft', DEFAULT_PARTNER_DRAFT) : EMPTY_PARTNER_DRAFT
  );

  // V3 State
  const [sellerOnboarding, setSellerOnboarding] = useState<SellerOnboardingDraft>(() =>
    demo ? dbAdapter.get<SellerOnboardingDraft>('sellerOnboarding', DEFAULT_SELLER_ONBOARDING) : EMPTY_SELLER_ONBOARDING
  );
  const [storefrontConfigs, setStorefrontConfigs] = useState<StorefrontConfig[]>(() =>
    demo ? dbAdapter.get<StorefrontConfig[]>('storefrontConfigs', SEED_STOREFRONTS) : pilotCatalog ? SEED_STOREFRONTS : []
  );
  const [dynamicCatalog, setDynamicCatalog] = useState<DynamicCatalogState>(() =>
    demo
      ? dbAdapter.get<DynamicCatalogState>('dynamicCatalog', INITIAL_DYNAMIC_CATALOG)
      : pilotCatalog
      ? INITIAL_DYNAMIC_CATALOG
      : EMPTY_DYNAMIC_CATALOG
  );
  const [allProcurementRequests, setAllProcurementRequests] = useState<ProcurementRequest[]>(() =>
    demo ? dbAdapter.get<ProcurementRequest[]>('procurementRequests', SEED_PROCUREMENT_REQUESTS) : []
  );
  const [allSavedPurchaseLists, setAllSavedPurchaseLists] = useState<SavedPurchaseList[]>(() =>
    demo ? dbAdapter.get<SavedPurchaseList[]>('savedPurchaseLists', SEED_SAVED_PURCHASE_LISTS) : []
  );
  const [allProjectRooms, setAllProjectRooms] = useState<ProjectRoom[]>(() =>
    demo ? dbAdapter.get<ProjectRoom[]>('projectRooms', SEED_PROJECT_ROOMS) : []
  );
  const [distributionOpps, setDistributionOpps] = useState<DistributionOpportunity[]>(() =>
    demo ? dbAdapter.get<DistributionOpportunity[]>('distributionOpps', SEED_DISTRIBUTION_OPPS) : pilotCatalog ? SEED_DISTRIBUTION_OPPS : []
  );
  const [allAffiliateRecords, setAllAffiliateRecords] = useState<AffiliateRecord[]>(() =>
    demo ? dbAdapter.get<AffiliateRecord[]>('affiliateRecords', SEED_AFFILIATE_RECORDS) : []
  );
  const [adCampaigns, setAdCampaigns] = useState<AdCampaign[]>(() =>
    demo ? dbAdapter.get<AdCampaign[]>('adCampaigns', SEED_AD_CAMPAIGNS) : []
  );
  const [buildingNotices] = useState<BuildingNotice[]>(() => (demo || pilotCatalog ? SEED_BUILDING_NOTICES : []));

  const [verifyStatusMap, setVerifyStatusMap] = useState<Record<string, 'verified' | 'pending' | 'rejected'>>(() =>
    demo ? DEMO_VERIFY_STATUS_MAP : {}
  );
  const [notifications, setNotifications] = useState<NotificationItem[]>(() =>
    demo ? DEMO_NOTIFICATIONS : []
  );
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // History API sync
  useEffect(() => {
    const onPopState = () => {
      const next = parseRoute(window.location.pathname);
      setRoute(next);
      if (next.urlLocale && isSupportedLocale(next.urlLocale)) {
        setLocaleState(next.urlLocale);
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Keep document title, lang, og:locale, canonical and hreflang in sync
  useEffect(() => {
    applyDocumentMetadata(route, locale);
  }, [route, locale]);

  const navigate = useCallback((path: string) => {
    const targetPath = path.startsWith('/') ? path : `/${path}`;
    if (window.location.pathname !== targetPath) {
      window.history.pushState({}, '', targetPath);
    }
    const next = parseRoute(targetPath);
    setRoute(next);
    if (next.urlLocale && isSupportedLocale(next.urlLocale)) {
      setLocaleState(next.urlLocale);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const setActiveNav = useCallback(
    (nav: NavSection) => navigate(NAV_TO_PATH[nav] || '/'),
    [navigate]
  );
  const activeNav = routeToNav(route);

  const toast = useCallback((text: string, tone: ToastMessage['tone'] = 'success') => {
    const id = `t-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, text, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3800);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  // Derived orgs & active role strictly from Supabase Auth memberships outside DEMO_MODE
  const organizations = useMemo<Organization[]>(() => {
    if (demo) return demoOrganizations;
    return auth.memberships.map((m) => ({
      id: m.org_id,
      name: m.organization?.trading_name || m.organization?.legal_name || m.org_id,
      taxCode: m.organization?.tax_id || '',
      city: m.organization?.country_code || '',
      type: mapOrgType(m.organization?.org_type),
      branches: [],
      departments: [],
      monthlyBudgetVnd: 0,
      usedBudgetVnd: 0,
      planId: '',
    }));
  }, [demo, demoOrganizations, auth.memberships]);

  const activeOrgId = demo ? demoActiveOrgId : (auth.activeOrgId ?? '');
  const activeRole: UserRoleId = demo ? demoActiveRole : mapRoleCodeToUiRole(auth.effectiveRoleCode);

  const logAudit = useCallback(
    (action: string, target: string, detail: string) => {
      const actor = demo ? 'Tài khoản Demo BIZBOX' : auth.displayName || auth.user?.email || 'Authenticated User';
      const entry: AuditLogEntry = {
        id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        timestamp: new Date().toISOString(),
        actor,
        role: activeRole,
        action,
        target,
        detail,
      };
      setAuditLogs((prev) => [entry, ...prev].slice(0, 120));
    },
    [demo, auth.displayName, auth.user?.email, activeRole]
  );

  // Sync UI preferences always; persist business keys ONLY in DEMO_MODE
  useEffect(() => { dbAdapter.set('locale', locale); }, [locale]);
  useEffect(() => { dbAdapter.set('displayCurrency', displayCurrency); }, [displayCurrency]);
  useEffect(() => { dbAdapter.set('countryCode', countryCode); }, [countryCode]);
  useEffect(() => { dbAdapter.set('timeZone', timeZone); }, [timeZone]);
  useEffect(() => { if (demo) dbAdapter.set('orgId', demoActiveOrgId); }, [demo, demoActiveOrgId]);
  useEffect(() => { if (demo) dbAdapter.set('role', demoActiveRole); }, [demo, demoActiveRole]);
  useEffect(() => { if (demo) dbAdapter.set('cartsByOrg', cartsByOrg); }, [demo, cartsByOrg]);
  useEffect(() => { if (demo) dbAdapter.set('favs', favorites); }, [demo, favorites]);
  useEffect(() => { if (demo) dbAdapter.set('orders', allOrders); }, [demo, allOrders]);
  useEffect(() => { if (demo) dbAdapter.set('rfqs', rfqs); }, [demo, rfqs]);
  useEffect(() => { if (demo) dbAdapter.set('bookings', bookings); }, [demo, bookings]);
  useEffect(() => { if (demo) dbAdapter.set('rentals', rentalOrders); }, [demo, rentalOrders]);
  useEffect(() => { if (demo) dbAdapter.set('viewings', viewings); }, [demo, viewings]);
  useEffect(() => { if (demo) dbAdapter.set('groupBuys', groupBuys); }, [demo, groupBuys]);
  useEffect(() => { if (demo) dbAdapter.set('recurring', recurring); }, [demo, recurring]);
  useEffect(() => { if (demo) dbAdapter.set('assets', assets); }, [demo, assets]);
  useEffect(() => { if (demo) dbAdapter.set('policies', pricingPolicies); }, [demo, pricingPolicies]);
  useEffect(() => { if (demo) dbAdapter.set('flags', featureFlags); }, [demo, featureFlags]);
  useEffect(() => { if (demo) dbAdapter.set('audit', auditLogs); }, [demo, auditLogs]);
  useEffect(() => { if (demo) dbAdapter.set('partnerDraft', partnerDraft); }, [demo, partnerDraft]);
  useEffect(() => { if (demo) dbAdapter.set('sellerOnboarding', sellerOnboarding); }, [demo, sellerOnboarding]);
  useEffect(() => { if (demo) dbAdapter.set('storefrontConfigs', storefrontConfigs); }, [demo, storefrontConfigs]);
  useEffect(() => { if (demo) dbAdapter.set('dynamicCatalog', dynamicCatalog); }, [demo, dynamicCatalog]);
  useEffect(() => { if (demo) dbAdapter.set('procurementRequests', allProcurementRequests); }, [demo, allProcurementRequests]);
  useEffect(() => { if (demo) dbAdapter.set('savedPurchaseLists', allSavedPurchaseLists); }, [demo, allSavedPurchaseLists]);
  useEffect(() => { if (demo) dbAdapter.set('projectRooms', allProjectRooms); }, [demo, allProjectRooms]);
  useEffect(() => { if (demo) dbAdapter.set('distributionOpps', distributionOpps); }, [demo, distributionOpps]);
  useEffect(() => { if (demo) dbAdapter.set('affiliateRecords', allAffiliateRecords); }, [demo, allAffiliateRecords]);
  useEffect(() => { if (demo) dbAdapter.set('adCampaigns', adCampaigns); }, [demo, adCampaigns]);
  useEffect(() => { if (demo) dbAdapter.set('recentlyViewed', recentlyViewed); }, [demo, recentlyViewed]);
  useEffect(() => { if (demo) dbAdapter.set('searchHistory', searchHistory); }, [demo, searchHistory]);

  // Clear all in-memory business/org data immediately on logout in CONNECTED_STAGING / PRODUCTION_MODE
  useEffect(() => {
    if (demo || auth.loading) return;
    if (!auth.isAuthenticated) {
      setCartsByOrg({});
      setAllOrders([]);
      setNotifications([]);
      setAllProcurementRequests([]);
      setAllSavedPurchaseLists([]);
      setAllProjectRooms([]);
      setAllAffiliateRecords([]);
      setBookings([]);
      setRentalOrders([]);
      setViewings([]);
      setFavorites([]);
      setRecentlyViewed([]);
      setSearchHistory([]);
      setAuditLogs([]);
      setPartnerDraft(EMPTY_PARTNER_DRAFT);
      setSellerOnboarding(EMPTY_SELLER_ONBOARDING);
    }
  }, [demo, auth.loading, auth.isAuthenticated]);

  // Load real RLS-enforced public catalog from Supabase when outside DEMO_MODE
  const authToken = auth.getAccessToken();
  const authIsAuthenticated = auth.isAuthenticated;
  useEffect(() => {
    if (demo || !supabaseRepo.isConfigured()) return;
    let cancelled = false;
    const loadPublicCatalog = async () => {
      const [prodRes, svcRes, officeRes] = await Promise.all([
        supabaseRepo.listApprovedProducts(authToken),
        supabaseRepo.listApprovedServices(authToken),
        supabaseRepo.listAvailableOffices(authToken),
      ]);
      if (cancelled) return;
      const mappedProducts = (prodRes.data ?? []).map((p) => ({
        id: p.id,
        slug: p.slug || p.id,
        name: p.title_i18n?.[locale] || p.title_i18n?.vi || p.title_i18n?.en || p.sku,
        category: p.category_id || 'General',
        brandId: p.org_id,
        manufacturerId: p.org_id,
        unit: 'unit',
        shortSpec: p.description_i18n?.[locale] || p.description_i18n?.vi || '',
        imageUrl: Array.isArray(p.image_paths) && p.image_paths[0] ? p.image_paths[0] : undefined,
        visualTone: 'bg-[#F2F4F7]',
        tags: [p.channel],
        status: 'approved' as CatalogApprovalStatus,
        offers: [
          {
            id: `off-${p.id}`,
            productId: p.id,
            sellerId: p.supplier_id || p.org_id,
            channel: (['mall', 'factory', 'trading', 'clearance'].includes(p.channel) ? p.channel : 'mall') as CanonicalProduct['offers'][number]['channel'],
            sku: p.sku,
            unitPriceVnd: Number(p.base_price_vnd || 0),
            tiers: [],
            moq: Math.max(1, Number(p.moq || 1)),
            stockQty: 0,
            fulfillmentParty: '',
            invoiceIssuer: '',
            warrantyProvider: '',
            warrantyMonths: 0,
            deliveryFeeVnd: 0,
            estimatedDeliveryDays: '',
            returnPolicy: '',
          },
        ],
      }));
      const mappedServices = (svcRes.data ?? []).map((s) => ({
        id: s.id,
        name: s.title_i18n?.[locale] || s.title_i18n?.vi || s.title_i18n?.en || s.slug,
        category: s.category_id || 'Services',
        providerId: s.org_id,
        providerName: '',
        pricingMode: 'quotation_required' as const,
        basePriceVnd: Number(s.base_price_vnd || 0),
        unitLabel: '',
        serviceAreas: Array.isArray(s.service_areas) ? s.service_areas : [],
        slaNote: '',
        warrantyNote: '',
        supportsEmergency: false,
        capacityPerDay: 0,
        description: '',
        status: 'approved' as CatalogApprovalStatus,
      }));
      const mappedSpaces = (officeRes.data ?? []).map((o) => ({
        id: o.id,
        title: o.title,
        type: 'Traditional Office' as const,
        district: '',
        city: o.city || '',
        address: '',
        areaM2: 0,
        capacityPeople: 0,
        rentPerM2Vnd: 0,
        monthlyRentVnd: Number(o.monthly_rent_vnd || 0),
        managementFeeVnd: 0,
        depositMonths: 0,
        utilitiesNote: '',
        parkingFeeVnd: 0,
        minLeaseMonths: 0,
        fitOutCondition: '',
        availableDate: '',
        instantBooking: false,
        amenities: [],
        listingOwner: o.org_id,
        contractingParty: o.org_id,
        brokerAuthorized: false,
        duplicateCheckStatus: 'Unique' as const,
        mapX: 50,
        mapY: 50,
        status: 'approved' as CatalogApprovalStatus,
      }));
      const realProductSlugs = new Set(mappedProducts.map((p) => p.slug));
      const realServiceIds = new Set(mappedServices.map((s) => s.id));
      const realSpaceIds = new Set(mappedSpaces.map((o) => o.id));
      setDynamicCatalog({
        version: CATALOG_VERSION,
        updatedAt: new Date().toISOString(),
        brands: pilotCatalog ? SEED_BRANDS : [],
        manufacturers: pilotCatalog ? SEED_MANUFACTURERS : [],
        sellers: pilotCatalog ? SEED_SELLERS : [],
        products: pilotCatalog
          ? [...mappedProducts, ...INITIAL_DYNAMIC_CATALOG.products.filter((p) => !realProductSlugs.has(p.slug))]
          : mappedProducts,
        services: pilotCatalog
          ? [...mappedServices, ...INITIAL_DYNAMIC_CATALOG.services.filter((s) => !realServiceIds.has(s.id))]
          : mappedServices,
        spaces: pilotCatalog
          ? [...mappedSpaces, ...INITIAL_DYNAMIC_CATALOG.spaces.filter((o) => !realSpaceIds.has(o.id))]
          : mappedSpaces,
        rentals: pilotCatalog ? INITIAL_DYNAMIC_CATALOG.rentals : [],
      });
    };
    void loadPublicCatalog();
    return () => {
      cancelled = true;
    };
  }, [demo, pilotCatalog, authToken, locale]);

  // Load authenticated user notifications, org orders & procurement requests via RLS
  useEffect(() => {
    if (demo || !authIsAuthenticated || !authToken || !supabaseRepo.isConfigured()) return;
    let cancelled = false;
    const loadPrivateData = async () => {
      const notifRes = await supabaseRepo.listMyNotifications(authToken);
      if (!cancelled && notifRes.ok && Array.isArray(notifRes.data)) {
        setNotifications(
          notifRes.data.map((n) => ({
            id: n.id,
            title: n.title,
            time: n.created_at,
            read: Boolean(n.read_at),
          }))
        );
      }
      if (activeOrgId) {
        const [ordRes, prRes] = await Promise.all([
          supabaseRepo.listOrgOrders(activeOrgId, authToken),
          supabaseRepo.listOrgProcurementRequests(activeOrgId, authToken),
        ]);
        if (!cancelled && ordRes.ok && Array.isArray(ordRes.data)) {
          setAllOrders(
            ordRes.data.map((o) => ({
              id: o.id,
              idempotencyKey: o.id,
              orgId: o.buyer_org_id,
              createdAt: o.created_at,
              totalGmvVnd: Number(o.total_vnd || 0),
              totalDeliveryVnd: 0,
              totalCommissionVnd: 0,
              requiresApproval: o.status === 'pending_approval',
              approvalStatus: o.status === 'pending_approval' ? 'pending' : 'not_required',
              invoiceCompany: '',
              invoiceTaxCode: '',
              note: '',
              subOrders: [],
              demoOnly: true,
            }))
          );
        }
        if (!cancelled && prRes.ok && Array.isArray(prRes.data)) {
          setAllProcurementRequests(
            prRes.data.map((r) => ({
              id: String(r.id || ''),
              orgId: String(r.org_id || activeOrgId),
              branchId: String(r.branch_id || ''),
              department: String(r.department || ''),
              costCenter: String(r.cost_center || ''),
              title: String(r.title || ''),
              totalEstimatedVnd: Number(r.total_estimated_vnd || 0),
              budgetLimitVnd: Number(r.budget_limit_vnd || 0),
              itemsSummary: String(r.items_summary || ''),
              status: String(r.status || 'draft') as ProcurementStatus,
              emergency: Boolean(r.emergency),
              createdBy: String(r.created_by || ''),
              createdAt: String(r.created_at || ''),
              notes: [],
              history: [],
            }))
          );
        }
      }
    };
    void loadPrivateData();
    return () => {
      cancelled = true;
    };
  }, [demo, authIsAuthenticated, authToken, activeOrgId]);

  const activeOrg = useMemo<Organization>(() => {
    if (organizations.length === 0) return EMPTY_ORGANIZATION;
    return organizations.find((o) => o.id === activeOrgId) ?? organizations[0];
  }, [organizations, activeOrgId]);

  const activeRoleLabel = useMemo(() => {
    if (!demo && !auth.isAuthenticated) return '';
    return USER_ROLES.find((r) => r.id === activeRole)?.label ?? activeRole;
  }, [demo, auth.isAuthenticated, activeRole]);

  const setActiveOrgId = (id: string) => {
    if (!demo) {
      auth.setActiveOrgId(id || null);
      return;
    }
    setDemoActiveOrgIdState(id);
    const org = organizations.find((o) => o.id === id);
    logAudit('ORG_SWITCH_DEMO', id, `Chuyển tổ chức DEMO sang ${org?.name ?? id} (cô lập giỏ hàng/đơn hàng/PR/dự án phía client)`);
    toast(`Đã chuyển sang tổ chức: ${org?.name ?? id} (dữ liệu đã cô lập theo tổ chức)`, 'info');
  };

  // Org-scoped projections (client-side isolation in DEMO, RLS-backed in production)
  const cart = useMemo(() => (activeOrg.id ? (cartsByOrg[activeOrg.id] ?? []) : (cartsByOrg.__personal__ ?? [])), [cartsByOrg, activeOrg.id]);
  const orders = useMemo(() => (activeOrg.id ? allOrders.filter((o) => o.orgId === activeOrg.id) : allOrders), [allOrders, activeOrg.id]);
  const procurementRequests = useMemo(
    () => (activeOrg.id ? allProcurementRequests.filter((p) => p.orgId === activeOrg.id) : []),
    [allProcurementRequests, activeOrg.id]
  );
  const savedPurchaseLists = useMemo(
    () => (activeOrg.id ? allSavedPurchaseLists.filter((l) => l.orgId === activeOrg.id) : []),
    [allSavedPurchaseLists, activeOrg.id]
  );
  const projectRooms = useMemo(
    () => (activeOrg.id ? allProjectRooms.filter((r) => r.orgId === activeOrg.id) : []),
    [allProjectRooms, activeOrg.id]
  );
  const affiliateRecords = useMemo(
    () => (activeOrg.id ? allAffiliateRecords.filter((a) => a.orgId === activeOrg.id) : []),
    [allAffiliateRecords, activeOrg.id]
  );

  // Public approved catalog view (only approved items appear in marketplace!)
  const approvedCatalog = useMemo(
    () => ({
      products: dynamicCatalog.products.filter((p) => !p.status || p.status === 'approved'),
      brands: dynamicCatalog.brands,
      manufacturers: dynamicCatalog.manufacturers,
      sellers: dynamicCatalog.sellers,
      services: dynamicCatalog.services.filter((s) => !s.status || s.status === 'approved'),
      spaces: dynamicCatalog.spaces.filter((s) => !s.status || s.status === 'approved'),
      rentals: dynamicCatalog.rentals.filter((r) => !r.status || r.status === 'approved'),
      setupTemplates: demo ? SEED_SETUP_TEMPLATES : [],
    }),
    [dynamicCatalog, demo]
  );

  const setLocale = (loc: Locale) => {
    setLocaleState(loc);
    const meta = LOCALE_METADATA[loc] ?? LOCALE_METADATA.vi;
    document.documentElement.lang = meta.bcp47;
    document.documentElement.dir = meta.dir;
  };
  const setDisplayCurrency = (cur: DisplayCurrencyCode) => setDisplayCurrencyState(cur);
  const setCountryCode = (code: string) => setCountryCodeState(code);
  const setTimeZone = (tz: string) => setTimeZoneState(tz);

  const addSearchHistory = (q: string) => {
    const clean = q.trim();
    if (!clean) return;
    setSearchHistory((prev) => [clean, ...prev.filter((x) => x !== clean)].slice(0, 6));
  };

  const markViewed = useCallback((productId: string) => {
    setRecentlyViewed((prev) => [productId, ...prev.filter((x) => x !== productId)].slice(0, 8));
  }, []);

  const setActiveRole = (role: UserRoleId) => {
    if (!demo) {
      toast('Không thể tự thay đổi vai trò trong môi trường PRODUCTION / STAGING.', 'warning');
      return;
    }
    setDemoActiveRoleState(role);
    const label = USER_ROLES.find((r) => r.id === role)?.label ?? role;
    logAudit('ROLE_SWITCH_DEMO', role, `Chuyển vai trò trải nghiệm sang ${label}`);
    toast(`Đã chuyển vai trò DEMO: ${label}`, 'info');
  };

  const updateCurrentOrgCart = (updater: (prev: CartItem[]) => CartItem[]) => {
    const key = activeOrg.id || '__personal__';
    setCartsByOrg((prev) => ({
      ...prev,
      [key]: updater(prev[key] ?? []),
    }));
  };

  const addToCart = (item: CartItem) => {
    updateCurrentOrgCart((prev) => {
      const existing = prev.find((c) => c.offerId === item.offerId);
      if (existing) {
        return prev.map((c) =>
          c.offerId === item.offerId ? { ...c, qty: c.qty + Math.max(1, item.qty) } : c
        );
      }
      return [...prev, item];
    });
    toast(`Đã thêm "${item.productName}" vào giỏ của ${activeOrg.name}`);
  };

  const updateCartQty = (offerId: string, qty: number) => {
    updateCurrentOrgCart((prev) =>
      prev.map((c) => (c.offerId === offerId ? { ...c, qty: Math.max(c.moq, qty) } : c))
    );
  };

  const removeFromCart = (offerId: string) => {
    updateCurrentOrgCart((prev) => prev.filter((c) => c.offerId !== offerId));
  };

  const replaceCartWithItems = (items: CartItem[]) => {
    updateCurrentOrgCart(() => items);
    toast('Đã áp dụng tối ưu hóa Smart Basket V2 vào giỏ hàng', 'success');
  };

  const clearCart = () => updateCurrentOrgCart(() => []);

  const toggleFavorite = (id: string) => {
    setFavorites((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const createDemoOrder = async (invoiceCompany: string, invoiceTaxCode: string, note: string) => {
    if (cart.length === 0) return null;
    const idempotencyKey = generateIdempotencyKey('BBX');

    // Local baseline calculation
    const bySeller = new Map<string, CartItem[]>();
    for (const item of cart) {
      const group = bySeller.get(item.sellerId) ?? [];
      group.push(item);
      bySeller.set(item.sellerId, group);
    }

    let totalGmvVnd = 0;
    let totalDeliveryVnd = 0;
    let totalCommissionVnd = 0;
    let subOrders: SubOrder[] = [];

    bySeller.forEach((items, sellerId) => {
      const first = items[0];
      const subtotalVnd = items.reduce((s, i) => s + i.unitPriceVnd * i.qty, 0);
      const deliveryFeeVnd = Math.max(...items.map((i) => i.deliveryFeeVnd));
      const { ratePercent } = resolveCommissionPolicy(pricingPolicies, first.channel);
      const commissionVnd = calculateCommission(subtotalVnd, ratePercent);
      totalGmvVnd += subtotalVnd;
      totalDeliveryVnd += deliveryFeeVnd;
      totalCommissionVnd += commissionVnd;
      subOrders.push({
        id: `SUB-${Math.random().toString(36).slice(2, 7).toUpperCase()}`,
        sellerId,
        sellerName: first.sellerName,
        channel: first.channel,
        subtotalVnd,
        deliveryFeeVnd,
        commissionRate: ratePercent,
        commissionVnd,
        status: 'confirmed',
        items,
      });
    });

    let requiresApproval = totalGmvVnd >= 20_000_000;
    if (requiresApproval) {
      subOrders = subOrders.map((s) => ({ ...s, status: 'pending_approval' }));
    }

    let serverOrderId = `BBX-LOCAL-${Date.now().toString().slice(-6)}`;
    let localSyntheticMode = false;

    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      const accessToken = auth.getAccessToken();
      if (accessToken) {
        headers.Authorization = `Bearer ${accessToken}`;
      }
      const res = await fetch('/api/v1/orders', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          idempotencyKey,
          currency: 'VND',
          items: cart.map((c) => ({ offerId: c.offerId, qty: c.qty })),
        }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data?.orderId) serverOrderId = data.orderId;
        if (typeof data?.totalGmvVnd === 'number') totalGmvVnd = data.totalGmvVnd;
        if (typeof data?.totalDeliveryVnd === 'number') totalDeliveryVnd = data.totalDeliveryVnd;
        if (typeof data?.totalCommissionVnd === 'number') totalCommissionVnd = data.totalCommissionVnd;
        if (typeof data?.requiresApproval === 'boolean') requiresApproval = data.requiresApproval;
      } else {
        const err = await res.json().catch(() => ({}));
        if (demo && res.status === 404 && err.code === 'OFFER_NOT_FOUND' && cart.some((c) => c.offerId.startsWith('off-local-'))) {
          localSyntheticMode = true;
          toast('Chào bán vừa tạo tại không gian nhà cung cấp chưa đồng bộ máy chủ — đã xử lý bằng mô phỏng cục bộ.', 'info');
        } else {
          toast(err.error || 'Đơn hàng không hợp lệ theo kiểm tra máy chủ.', 'warning');
          return null;
        }
      }
    } catch {
      if (!demo) {
        toast('Không kết nối được máy chủ. Không cho phép tạo đơn hàng cục bộ trong môi trường production.', 'warning');
        return null;
      }
      localSyntheticMode = true;
      toast('Không kết nối được máy chủ — đang mô phỏng đơn hàng cục bộ.', 'info');
    }

    const parentOrder: ParentOrder = {
      id: serverOrderId,
      idempotencyKey,
      orgId: activeOrg.id,
      createdAt: new Date().toISOString(),
      totalGmvVnd,
      totalDeliveryVnd,
      totalCommissionVnd,
      requiresApproval,
      approvalStatus: requiresApproval ? 'pending' : 'not_required',
      invoiceCompany: invoiceCompany || activeOrg.name,
      invoiceTaxCode: invoiceTaxCode || activeOrg.taxCode,
      note: localSyntheticMode ? `${note} [Mô phỏng cục bộ]`.trim() : note,
      subOrders,
      demoOnly: true,
    };

    setAllOrders((prev) => [parentOrder, ...prev]);
    clearCart();
    logAudit(
      localSyntheticMode ? 'DEMO_LOCAL_ORDER_CREATED' : 'DEMO_ORDER_CREATED',
      parentOrder.id,
      `Org ${activeOrg.id} · ${subOrders.length} đơn con · GMV ${totalGmvVnd.toLocaleString('vi-VN')}đ`
    );
    toast(`Đã tạo đơn hàng mẫu ${parentOrder.id}`, 'success');
    return parentOrder;
  };

  const transitionSubOrderStatus = (orderId: string, subOrderId: string, status: SubOrder['status']) => {
    setAllOrders((prev) =>
      prev.map((o) =>
        o.id !== orderId
          ? o
          : {
              ...o,
              approvalStatus: status === 'confirmed' ? 'approved' : o.approvalStatus,
              subOrders: o.subOrders.map((s) => (s.id === subOrderId ? { ...s, status } : s)),
            }
      )
    );
    logAudit('SUBORDER_TRANSITION', `${orderId}/${subOrderId}`, `Chuyển trạng thái sang ${status}`);
    toast(`Đã cập nhật trạng thái đơn con: ${status}`, 'info');
  };

  const addRfq = (rfq: Omit<RfqRequest, 'id' | 'quotes' | 'status'>) => {
    const newRfq: RfqRequest = {
      ...rfq,
      id: `RFQ-2026-${Math.floor(100 + Math.random() * 899)}`,
      status: 'open',
      quotes: [],
    };
    setRfqs((prev) => [newRfq, ...prev]);
    logAudit('RFQ_CREATED', newRfq.id, newRfq.title);
    toast(`Đã gửi yêu cầu báo giá ${newRfq.id} (DEMO)`);
  };

  const awardRfq = (rfqId: string, quoteId: string) => {
    setRfqs((prev) => prev.map((r) => (r.id === rfqId ? { ...r, status: 'awarded' } : r)));
    logAudit('RFQ_AWARDED', rfqId, `Chọn báo giá ${quoteId} trong môi trường DEMO`);
    toast(`Đã chọn báo giá ${quoteId} cho ${rfqId}`, 'success');
  };

  const addServiceBooking = (booking: Omit<ServiceBooking, 'id' | 'status'>) => {
    const created: ServiceBooking = {
      ...booking,
      id: `SRV-${Date.now().toString().slice(-5)}`,
      status: 'requested',
    };
    setBookings((prev) => [created, ...prev]);
    logAudit('SERVICE_BOOKED', created.id, `${booking.providerName} · ${booking.services.length} hạng mục`);
    toast(`Đã gửi yêu cầu đặt dịch vụ ${created.id} (DEMO)`);
  };

  const checkRentalConflict = (equipmentId: string, startDate: string, months: number, qty: number) => {
    const item = dynamicCatalog.rentals.find((r) => r.id === equipmentId);
    if (!item) return { conflict: true, reason: 'Không tìm thấy thiết bị thuê.' };
    const startMs = Date.parse(startDate);
    if (!Number.isFinite(startMs)) return { conflict: false };
    const endMs = startMs + months * 30 * 86_400_000;

    const overlappingQty = rentalOrders
      .filter((r) => r.equipmentId === equipmentId && r.status !== 'returned_inspected')
      .filter((r) => {
        const rs = Date.parse(r.startDate);
        const re = rs + r.months * 30 * 86_400_000;
        return rs < endMs && startMs < re;
      })
      .reduce((sum, r) => sum + r.qty, 0);

    if (overlappingQty + qty > item.availableQty) {
      return {
        conflict: true,
        reason: `Xung đột lịch thuê: đã đặt ${overlappingQty}/${item.availableQty} bộ trong khoảng thời gian này.`,
      };
    }
    return { conflict: false };
  };

  const addRentalOrder = (rental: Omit<RentalOrder, 'id' | 'status'>) => {
    const conflictCheck = checkRentalConflict(rental.equipmentId, rental.startDate, rental.months, rental.qty);
    if (conflictCheck.conflict) {
      toast(conflictCheck.reason || 'Xung đột lịch thuê thiết bị.', 'warning');
      return false;
    }
    const created: RentalOrder = {
      ...rental,
      id: `RNT-${Date.now().toString().slice(-5)}`,
      status: 'requested',
    };
    setRentalOrders((prev) => [created, ...prev]);
    logAudit('RENTAL_REQUESTED', created.id, `${rental.equipmentName} (${rental.qty} bộ, ${rental.months} tháng)`);
    toast(`Đã tạo yêu cầu thuê thiết bị ${created.id} (DEMO)`);
    return true;
  };

  const addViewing = (v: Omit<ViewingAppointment, 'id' | 'status'>) => {
    const created: ViewingAppointment = {
      ...v,
      id: `VW-${Date.now().toString().slice(-5)}`,
      status: 'requested',
    };
    setViewings((prev) => [created, ...prev]);
    logAudit('SPACE_VIEWING_REQUESTED', created.id, v.listingTitle);
    toast(`Đã gửi lịch xem mặt bằng ${created.id} (DEMO)`);
  };

  const joinGroupBuy = (id: string, units: number) => {
    setGroupBuys((prev) =>
      prev.map((g) =>
        g.id === id ? { ...g, currentUnits: g.currentUnits + units, joinedUnits: g.joinedUnits + units } : g
      )
    );
    logAudit('GROUP_BUY_JOINED', id, `Đăng ký thêm ${units} đơn vị (DEMO)`);
    toast(`Đã đăng ký tham gia mua chung (+${units} đơn vị)`);
  };

  const toggleRecurringStatus = (id: string) => {
    setRecurring((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status: r.status === 'active' ? 'paused' : 'active' } : r))
    );
    logAudit('RECURRING_TOGGLED', id, 'Đổi trạng thái hợp đồng cung ứng định kỳ');
    toast('Đã cập nhật trạng thái hợp đồng định kỳ', 'info');
  };

  const adjustRecurringQty = (id: string, delta: number) => {
    setRecurring((prev) =>
      prev.map((r) => {
        if (r.id !== id) return r;
        const nextMult = Math.max(0.5, Number((r.qtyMultiplier + delta).toFixed(1)));
        const base = r.estimatedVnd / r.qtyMultiplier;
        return { ...r, qtyMultiplier: nextMult, estimatedVnd: Math.round(base * nextMult) };
      })
    );
  };

  const addAsset = (asset: Omit<AssetItem, 'id'>) => {
    const created: AssetItem = { ...asset, id: `ast-${Date.now()}` };
    setAssets((prev) => [created, ...prev]);
    logAudit('ASSET_REGISTERED', created.code, created.name);
    toast(`Đã đăng ký tài sản ${created.code}`);
  };

  const updatePricingPolicyRate = (id: string, newRate: number) => {
    setPricingPolicies((prev) =>
      prev.map((p) =>
        p.id === id ? { ...p, ratePercent: Math.max(0, Math.min(30, newRate)), version: p.version + 1 } : p
      )
    );
    logAudit('POLICY_UPDATED', id, `Cập nhật tỷ lệ hoa hồng mô phỏng thành ${newRate}%`);
    toast(`Đã lưu biểu phí mới (${newRate}%)`);
  };

  const toggleFeatureFlag = (key: string) => {
    setFeatureFlags((prev) =>
      prev.map((f) => (f.key === key ? { ...f, enabled: !f.enabled } : f))
    );
    logAudit('FEATURE_FLAG_TOGGLED', key, 'Cập nhật cờ tính năng trong trung tâm quản trị (mô phỏng)');
  };

  const savePartnerDraft = (draft: PartnerDraft) => {
    setPartnerDraft({ ...draft, savedAt: new Date().toISOString() });
    logAudit(
      draft.status === 'submitted' ? 'PARTNER_SUBMITTED' : 'PARTNER_DRAFT_SAVED',
      draft.companyName || 'New Supplier',
      `Trạng thái hồ sơ: ${draft.status}`
    );
    toast(draft.status === 'submitted' ? 'Đã nộp hồ sơ đối tác chờ thẩm định (DEMO)' : 'Đã lưu nháp hồ sơ đối tác');
  };

  // V3 Seller Studio & Dynamic Catalog mutations
  const saveSellerOnboarding = (draft: SellerOnboardingDraft) => {
    setSellerOnboarding({ ...draft, savedAt: new Date().toISOString() });
    if (draft.status === 'submitted' || draft.status === 'pending_review') {
      logAudit('SELLER_ONBOARDING_SUBMITTED', draft.companyName || 'New Seller', `Gửi duyệt 9 bước · ${draft.activities.length} hoạt động`);
      toast('Đã gửi hồ sơ Onboarding nhà bán chờ duyệt (DEMO)', 'success');
    }
  };

  const saveStorefrontConfig = (cfg: StorefrontConfig) => {
    setStorefrontConfigs((prev) => {
      const idx = prev.findIndex((s) => s.id === cfg.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...cfg, updatedAt: new Date().toISOString() };
        return next;
      }
      return [{ ...cfg, updatedAt: new Date().toISOString() }, ...prev];
    });
    logAudit('STOREFRONT_UPDATED', cfg.storeName, `Trạng thái: ${cfg.publicationStatus}`);
    toast(`Đã lưu cấu hình gian hàng "${cfg.storeName}" (${cfg.publicationStatus})`, 'success');
  };

  const addCatalogProduct = (product: CanonicalProduct, status: CatalogApprovalStatus = 'pending_review') => {
    setDynamicCatalog((prev) => ({
      ...prev,
      updatedAt: new Date().toISOString(),
      products: [{ ...product, status, ownerOrgId: activeOrg.id }, ...prev.products],
    }));
    logAudit('CATALOG_PRODUCT_ADDED', product.name, `Trạng thái: ${status}`);
    toast(`Đã thêm sản phẩm "${product.name}" (${status})`, 'success');
  };

  const attachOfferToExistingProduct = (productId: string, offer: SellerOffer) => {
    setDynamicCatalog((prev) => ({
      ...prev,
      updatedAt: new Date().toISOString(),
      products: attachOfferToProduct(prev.products, productId, offer),
    }));
    logAudit('OFFER_ATTACHED', productId, `SKU ${offer.sku} · ${offer.unitPriceVnd.toLocaleString('vi-VN')}đ`);
    toast(`Đã gắn chào bán ${offer.sku} vào sản phẩm chuẩn`, 'success');
  };

  const setCatalogProductStatus = (productId: string, status: CatalogApprovalStatus) => {
    setDynamicCatalog((prev) => ({
      ...prev,
      updatedAt: new Date().toISOString(),
      products: prev.products.map((p) => (p.id === productId ? { ...p, status } : p)),
    }));
    logAudit('CATALOG_MODERATION', productId, `Trạng thái chuyển sang ${status}`);
    toast(`Đã cập nhật trạng thái sản phẩm: ${status}`, 'info');
  };

  const bulkUpdateProductStatus = (ids: string[], status: CatalogApprovalStatus) => {
    setDynamicCatalog((prev) => ({
      ...prev,
      updatedAt: new Date().toISOString(),
      products: bulkSetProductStatus(prev.products, new Set(ids), status),
    }));
    logAudit('CATALOG_BULK_UPDATE', `${ids.length} products`, `Chuyển trạng thái hàng loạt sang ${status}`);
    toast(`Đã cập nhật ${ids.length} sản phẩm sang trạng thái: ${status}`, 'info');
  };

  const addCatalogService = (service: ServiceOffering, status: CatalogApprovalStatus = 'pending_review') => {
    setDynamicCatalog((prev) => ({
      ...prev,
      updatedAt: new Date().toISOString(),
      services: [{ ...service, status, ownerOrgId: activeOrg.id }, ...prev.services],
    }));
    logAudit('CATALOG_SERVICE_ADDED', service.name, `Trạng thái: ${status}`);
    toast(`Đã tạo gói dịch vụ "${service.name}" (${status})`, 'success');
  };

  // V3 Buyer Procurement State Machine
  const addProcurementRequest = (
    req: Omit<ProcurementRequest, 'id' | 'orgId' | 'createdAt' | 'status' | 'history' | 'notes'>
  ) => {
    const id = `PR-2026-${Math.floor(100 + Math.random() * 899)}`;
    const now = new Date().toISOString();
    const withinBudget = req.totalEstimatedVnd <= req.budgetLimitVnd;
    const created: ProcurementRequest = {
      ...req,
      id,
      orgId: activeOrg.id,
      createdAt: now,
      status: withinBudget ? 'budget_checked' : 'pending_approval',
      notes: [
        withinBudget
          ? `Ngân sách hợp lệ (${req.totalEstimatedVnd.toLocaleString('vi-VN')}đ ≤ ${req.budgetLimitVnd.toLocaleString('vi-VN')}đ).`
          : `Vượt hạn mức phòng ban — cần phê duyệt đặc biệt.`,
      ],
      history: [
        { status: 'draft', at: now, actor: req.createdBy },
        { status: withinBudget ? 'budget_checked' : 'pending_approval', at: now, actor: 'Kiểm tra ngân sách tự động (DEMO)' },
      ],
    };
    setAllProcurementRequests((prev) => [created, ...prev]);
    logAudit('PROCUREMENT_PR_CREATED', id, `${req.title} · Org ${activeOrg.id}`);
    toast(`Đã tạo yêu cầu thu mua ${id}`, 'success');
  };

  const transitionProcurementStatus = (id: string, status: ProcurementStatus, note?: string) => {
    const now = new Date().toISOString();
    setAllProcurementRequests((prev) =>
      prev.map((pr) =>
        pr.id !== id
          ? pr
          : {
              ...pr,
              status,
              notes: note ? [note, ...pr.notes] : pr.notes,
              history: [...pr.history, { status, at: now, actor: activeRoleLabel, note }],
            }
      )
    );
    logAudit('PROCUREMENT_TRANSITION', id, `Chuyển trạng thái sang ${status}`);
    toast(`Đã chuyển ${id} → ${status}`, 'info');
  };

  const addSavedPurchaseList = (name: string, items: SavedPurchaseList['items']) => {
    const created: SavedPurchaseList = {
      id: `list-${Date.now()}`,
      orgId: activeOrg.id,
      name,
      items,
      createdAt: new Date().toISOString(),
    };
    setAllSavedPurchaseLists((prev) => [created, ...prev]);
    toast(`Đã lưu danh sách mua "${name}" (${items.length} dòng)`, 'success');
  };

  // V3 Project Room, Distribution, Affiliate, Ads
  const addProjectRoom = (room: Omit<ProjectRoom, 'id' | 'orgId'>) => {
    const created: ProjectRoom = { ...room, id: `proj-${Date.now()}`, orgId: activeOrg.id };
    setAllProjectRooms((prev) => [created, ...prev]);
    logAudit('PROJECT_ROOM_CREATED', created.id, created.title);
    toast(`Đã tạo không gian dự án "${created.title}"`, 'success');
  };

  const toggleProjectMilestone = (roomId: string, milestoneId: string) => {
    setAllProjectRooms((prev) =>
      prev.map((r) =>
        r.id !== roomId
          ? r
          : {
              ...r,
              milestones: r.milestones.map((m) =>
                m.id !== milestoneId
                  ? m
                  : { ...m, status: m.status === 'done' ? 'todo' : m.status === 'todo' ? 'in_progress' : 'done' }
              ),
            }
      )
    );
  };

  const applyDistributionOpp = (id: string) => {
    setDistributionOpps((prev) => prev.map((d) => (d.id === id ? { ...d, status: 'applied' } : d)));
    logAudit('DISTRIBUTION_APPLIED', id, 'Đăng ký cơ hội đại lý / OEM (DEMO)');
    toast('Đã gửi hồ sơ đăng ký cơ hội phân phối (DEMO)', 'success');
  };

  const addAffiliateReferral = (
    rec: Omit<AffiliateRecord, 'id' | 'orgId' | 'createdAt' | 'commissionVnd' | 'status'>
  ) => {
    const commissionVnd = Math.round((rec.attributedGmvVnd * rec.commissionRatePercent) / 100);
    const created: AffiliateRecord = {
      ...rec,
      id: `aff-${Date.now()}`,
      orgId: activeOrg.id,
      commissionVnd,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };
    setAllAffiliateRecords((prev) => [created, ...prev]);
    toast(`Đã ghi nhận mã giới thiệu ${rec.referralCode} (DEMO — không chi trả thật)`, 'success');
  };

  const addAdCampaign = (camp: Omit<AdCampaign, 'id' | 'spendVnd' | 'impressions' | 'clicks' | 'leads'>) => {
    const created: AdCampaign = {
      ...camp,
      id: `ad-${Date.now()}`,
      spendVnd: 0,
      impressions: 0,
      clicks: 0,
      leads: 0,
    };
    setAdCampaigns((prev) => [created, ...prev]);
    logAudit('AD_CAMPAIGN_CREATED', created.title, 'Chiến dịch tài trợ (DEMO — không ảnh hưởng xác thực)');
    toast(`Đã tạo chiến dịch "${created.title}" (DEMO)`, 'success');
  };

  const toggleAdCampaignStatus = (id: string) => {
    setAdCampaigns((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status: a.status === 'active' ? 'paused' : 'active' } : a))
    );
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const setSellerVerifyStatus = (sellerId: string, status: 'verified' | 'pending' | 'rejected') => {
    setVerifyStatusMap((prev) => ({ ...prev, [sellerId]: status }));
    logAudit('SELLER_VERIFICATION_UPDATED', sellerId, `Trạng thái thẩm định: ${status}`);
    toast(`Đã cập nhật xác thực nhà bán: ${status}`);
  };

  const exportDemoData = () => {
    if (!demo) {
      return JSON.stringify({ ok: false, code: 'DEMO_DISABLED_IN_PRODUCTION' });
    }
    return dbAdapter.exportSnapshot();
  };

  const importDemoData = (jsonText: string) => {
    if (!demo) {
      const msg: Record<Locale, string> = {
        vi: 'Nhập dữ liệu snapshot mẫu bị khóa trong môi trường Production.',
        en: 'Importing sample snapshots is disabled in Production mode.',
        zh: '生产模式下已禁用导入示例快照。',
        ja: '本番モードではサンプルスナップショットのインポートは無効です。',
        ko: '프로덕션 모드에서는 샘플 스냅샷 가져오기가 비활성화됩니다.',
      };
      toast(msg[locale] || msg.vi, 'warning');
      return { ok: false, importedKeys: 0, rejectedKeys: [], failedWrites: [], error: 'DEMO_DISABLED_IN_PRODUCTION' };
    }
    const res = dbAdapter.importSnapshot(jsonText);
    if (res.ok) {
      toast(`Đã nhập thành công ${res.importedKeys} nhóm dữ liệu v3. Tải lại trang để đồng bộ toàn bộ.`, 'success');
    } else {
      toast(res.error || 'Không thể nhập dữ liệu snapshot.', 'warning');
    }
    return res;
  };

  const resetDemoData = () => {
    if (!demo) {
      const msg: Record<Locale, string> = {
        vi: 'Tính năng đặt lại dữ liệu mẫu chỉ khả dụng trong môi trường trình diễn.',
        en: 'Resetting sample data is only available in preview mode.',
        zh: '重置示例数据仅在演示环境中可用。',
        ja: 'サンプルデータのリセットはデモ環境でのみ利用可能です。',
        ko: '샘플 데이터 초기화는 데모 환경에서만 사용할 수 있습니다.',
      };
      toast(msg[locale] || msg.vi, 'warning');
      return;
    }
    dbAdapter.resetAllDemoData();
    setCartsByOrg({});
    setAllOrders([]);
    setRfqs(SEED_RFQS);
    setBookings([]);
    setRentalOrders([]);
    setViewings([]);
    setGroupBuys(SEED_GROUP_BUYS);
    setRecurring(SEED_RECURRING);
    setAssets(SEED_ASSETS);
    setPricingPolicies(SEED_PRICING_POLICIES);
    setFeatureFlags(SEED_FEATURE_FLAGS);
    setAuditLogs(SEED_AUDIT_LOGS);
    setPartnerDraft(DEFAULT_PARTNER_DRAFT);
    setSellerOnboarding(DEFAULT_SELLER_ONBOARDING);
    setStorefrontConfigs(SEED_STOREFRONTS);
    setDynamicCatalog(INITIAL_DYNAMIC_CATALOG);
    setAllProcurementRequests(SEED_PROCUREMENT_REQUESTS);
    setAllSavedPurchaseLists(SEED_SAVED_PURCHASE_LISTS);
    setAllProjectRooms(SEED_PROJECT_ROOMS);
    setDistributionOpps(SEED_DISTRIBUTION_OPPS);
    setAllAffiliateRecords(SEED_AFFILIATE_RECORDS);
    setAdCampaigns(SEED_AD_CAMPAIGNS);
    setFavorites(['prod-chair-e9']);
    setRecentlyViewed(['prod-chair-e9']);
    setSearchHistory([]);
    toast('Đã đặt lại toàn bộ dữ liệu DEMO v3 về mặc định.', 'info');
  };

  return (
    <AppContext.Provider
      value={{
        locale,
        setLocale,
        displayCurrency,
        setDisplayCurrency,
        countryCode,
        setCountryCode,
        timeZone,
        setTimeZone,
        t: TRANSLATIONS[locale],
        route,
        navigate,
        activeNav,
        setActiveNav,
        globalSearch,
        setGlobalSearch,
        searchHistory,
        addSearchHistory,
        recentlyViewed,
        markViewed,
        organizations,
        activeOrg,
        setActiveOrgId,
        activeRole,
        setActiveRole,
        activeRoleLabel,
        cart,
        addToCart,
        updateCartQty,
        removeFromCart,
        replaceCartWithItems,
        clearCart,
        cartOpen,
        setCartOpen,
        activityOpen,
        setActivityOpen,
        favorites,
        toggleFavorite,
        orders,
        allOrdersCount: allOrders.length,
        createDemoOrder,
        transitionSubOrderStatus,
        rfqs,
        addRfq,
        awardRfq,
        bookings,
        addServiceBooking,
        rentalOrders,
        addRentalOrder,
        checkRentalConflict,
        viewings,
        addViewing,
        groupBuys,
        joinGroupBuy,
        recurring,
        toggleRecurringStatus,
        adjustRecurringQty,
        assets,
        addAsset,
        pricingPolicies,
        updatePricingPolicyRate,
        financialYears,
        featureFlags,
        toggleFeatureFlag,
        auditLogs,
        logAudit,
        partnerDraft,
        savePartnerDraft,
        sellerOnboarding,
        saveSellerOnboarding,
        storefrontConfigs,
        saveStorefrontConfig,
        dynamicCatalog,
        addCatalogProduct,
        attachOfferToExistingProduct,
        setCatalogProductStatus,
        bulkUpdateProductStatus,
        addCatalogService,
        procurementRequests,
        addProcurementRequest,
        transitionProcurementStatus,
        savedPurchaseLists,
        addSavedPurchaseList,
        projectRooms,
        addProjectRoom,
        toggleProjectMilestone,
        distributionOpps,
        applyDistributionOpp,
        affiliateRecords,
        addAffiliateReferral,
        adCampaigns,
        addAdCampaign,
        toggleAdCampaignStatus,
        buildingNotices,
        notifications,
        markAllNotificationsRead,
        verifyStatusMap,
        setSellerVerifyStatus,
        exportDemoData,
        importDemoData,
        resetDemoData,
        toast,
        toasts,
        dismissToast,
        catalog: approvedCatalog,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
