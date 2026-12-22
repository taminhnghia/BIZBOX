import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import {
  SEED_ASSETS,
  SEED_AUDIT_LOGS,
  SEED_FEATURE_FLAGS,
  SEED_FINANCIAL_YEARS,
  SEED_GROUP_BUYS,
  SEED_ORGANIZATIONS,
  SEED_PRICING_POLICIES,
  SEED_PRODUCTS,
  SEED_RECURRING,
  SEED_RFQS,
  SEED_SELLERS,
  SEED_SERVICES,
  SEED_SPACES,
  SEED_RENTALS,
  SEED_SETUP_TEMPLATES,
  SEED_BRANDS,
  SEED_MANUFACTURERS,
  USER_ROLES,
} from '../data/seed';
import type {
  AssetItem,
  AuditLogEntry,
  CartItem,
  FeatureFlag,
  FinancialYearAssumption,
  GroupBuyCampaign,
  Locale,
  NavSection,
  Organization,
  ParentOrder,
  PartnerDraft,
  PricingPolicy,
  RecurringContract,
  RentalOrder,
  RfqRequest,
  ServiceBooking,
  SubOrder,
  UserRoleId,
  ViewingAppointment,
} from '../data/types';
import { TRANSLATIONS, type TranslationDict } from '../lib/i18n';
import { dbAdapter } from '../lib/db/adapter';
import { calculateCommission, resolveCommissionPolicy } from '../lib/pricing';
import { generateIdempotencyKey } from '../lib/tokens';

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

interface AppContextValue {
  locale: Locale;
  setLocale: (loc: Locale) => void;
  t: TranslationDict;
  activeNav: NavSection;
  setActiveNav: (nav: NavSection) => void;
  globalSearch: string;
  setGlobalSearch: (q: string) => void;
  organizations: Organization[];
  activeOrg: Organization;
  setActiveOrgId: (id: string) => void;
  activeRole: UserRoleId;
  setActiveRole: (role: UserRoleId) => void;
  activeRoleLabel: string;
  cart: CartItem[];
  addToCart: (item: CartItem) => void;
  updateCartQty: (offerId: string, qty: number) => void;
  removeFromCart: (offerId: string) => void;
  clearCart: () => void;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  activityOpen: boolean;
  setActivityOpen: (open: boolean) => void;
  favorites: string[];
  toggleFavorite: (id: string) => void;
  orders: ParentOrder[];
  createDemoOrder: (invoiceCompany: string, invoiceTaxCode: string, note: string) => Promise<ParentOrder | null>;
  transitionSubOrderStatus: (orderId: string, subOrderId: string, status: SubOrder['status']) => void;
  rfqs: RfqRequest[];
  addRfq: (rfq: Omit<RfqRequest, 'id' | 'quotes' | 'status'>) => void;
  awardRfq: (rfqId: string, quoteId: string) => void;
  bookings: ServiceBooking[];
  addServiceBooking: (booking: Omit<ServiceBooking, 'id' | 'status'>) => void;
  rentalOrders: RentalOrder[];
  addRentalOrder: (rental: Omit<RentalOrder, 'id' | 'status'>) => void;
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
  notifications: NotificationItem[];
  markAllNotificationsRead: () => void;
  verifyStatusMap: Record<string, 'verified' | 'pending' | 'rejected'>;
  setSellerVerifyStatus: (sellerId: string, status: 'verified' | 'pending' | 'rejected') => void;
  toast: (text: string, tone?: ToastMessage['tone']) => void;
  toasts: ToastMessage[];
  dismissToast: (id: string) => void;
  catalog: {
    products: typeof SEED_PRODUCTS;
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

export function AppProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(() => dbAdapter.get<Locale>('locale', 'vi'));
  const [activeNav, setActiveNav] = useState<NavSection>('home');
  const [globalSearch, setGlobalSearch] = useState('');
  const [organizations] = useState<Organization[]>(SEED_ORGANIZATIONS);
  const [activeOrgId, setActiveOrgId] = useState<string>(() =>
    dbAdapter.get<string>('orgId', SEED_ORGANIZATIONS[0].id)
  );
  const [activeRole, setActiveRoleState] = useState<UserRoleId>(() =>
    dbAdapter.get<UserRoleId>('role', 'procurement_officer')
  );
  const [cart, setCart] = useState<CartItem[]>(() => dbAdapter.get<CartItem[]>('cart', []));
  const [cartOpen, setCartOpen] = useState(false);
  const [activityOpen, setActivityOpen] = useState(false);
  const [favorites, setFavorites] = useState<string[]>(() => dbAdapter.get<string[]>('favs', ['prod-chair-e9']));
  const [orders, setOrders] = useState<ParentOrder[]>(() => dbAdapter.get<ParentOrder[]>('orders', []));
  const [rfqs, setRfqs] = useState<RfqRequest[]>(() => dbAdapter.get<RfqRequest[]>('rfqs', SEED_RFQS));
  const [bookings, setBookings] = useState<ServiceBooking[]>(() => dbAdapter.get<ServiceBooking[]>('bookings', []));
  const [rentalOrders, setRentalOrders] = useState<RentalOrder[]>(() => dbAdapter.get<RentalOrder[]>('rentals', []));
  const [viewings, setViewings] = useState<ViewingAppointment[]>(() =>
    dbAdapter.get<ViewingAppointment[]>('viewings', [])
  );
  const [groupBuys, setGroupBuys] = useState<GroupBuyCampaign[]>(() =>
    dbAdapter.get<GroupBuyCampaign[]>('groupBuys', SEED_GROUP_BUYS)
  );
  const [recurring, setRecurring] = useState<RecurringContract[]>(() =>
    dbAdapter.get<RecurringContract[]>('recurring', SEED_RECURRING)
  );
  const [assets, setAssets] = useState<AssetItem[]>(() => dbAdapter.get<AssetItem[]>('assets', SEED_ASSETS));
  const [pricingPolicies, setPricingPolicies] = useState<PricingPolicy[]>(() =>
    dbAdapter.get<PricingPolicy[]>('policies', SEED_PRICING_POLICIES)
  );
  const [financialYears] = useState<FinancialYearAssumption[]>(SEED_FINANCIAL_YEARS);
  const [featureFlags, setFeatureFlags] = useState<FeatureFlag[]>(() =>
    dbAdapter.get<FeatureFlag[]>('flags', SEED_FEATURE_FLAGS)
  );
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(() =>
    dbAdapter.get<AuditLogEntry[]>('audit', SEED_AUDIT_LOGS)
  );
  const [partnerDraft, setPartnerDraft] = useState<PartnerDraft>(() =>
    dbAdapter.get<PartnerDraft>('partnerDraft', DEFAULT_PARTNER_DRAFT)
  );
  const [verifyStatusMap, setVerifyStatusMap] = useState<Record<string, 'verified' | 'pending' | 'rejected'>>({
    'sel-ergo-official': 'verified',
    'sel-anphat-factory': 'verified',
    'sel-hanoi-trading': 'pending',
    'sel-saigon-dist': 'verified',
    'sel-circular': 'pending',
  });
  const [notifications, setNotifications] = useState<NotificationItem[]>([
    { id: 'n1', title: 'RFQ-2026-041 đã nhận 3 báo giá kín mới (DEMO)', time: '10 phút trước', read: false },
    { id: 'n2', title: 'Điều hòa Daikin #2 đến hạn bảo trì ngày 12/01/2027', time: '2 giờ trước', read: false },
    { id: 'n3', title: 'Mua chung Giấy A4 Quận 1 đạt 74% ngưỡng tối thiểu', time: 'Hôm nay', read: true },
  ]);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const toast = useCallback((text: string, tone: ToastMessage['tone'] = 'success') => {
    const id = `t-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, text, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3600);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const logAudit = useCallback(
    (action: string, target: string, detail: string) => {
      const entry: AuditLogEntry = {
        id: `aud-${Date.now()}`,
        timestamp: new Date().toISOString(),
        actor: 'Tài khoản Demo BIZBOX',
        role: activeRole,
        action,
        target,
        detail,
      };
      setAuditLogs((prev) => [entry, ...prev].slice(0, 60));
    },
    [activeRole]
  );

  // Sync key demo state to localStorage
  useEffect(() => { dbAdapter.set('locale', locale); }, [locale]);
  useEffect(() => { dbAdapter.set('orgId', activeOrgId); }, [activeOrgId]);
  useEffect(() => { dbAdapter.set('role', activeRole); }, [activeRole]);
  useEffect(() => { dbAdapter.set('cart', cart); }, [cart]);
  useEffect(() => { dbAdapter.set('favs', favorites); }, [favorites]);
  useEffect(() => { dbAdapter.set('orders', orders); }, [orders]);
  useEffect(() => { dbAdapter.set('rfqs', rfqs); }, [rfqs]);
  useEffect(() => { dbAdapter.set('bookings', bookings); }, [bookings]);
  useEffect(() => { dbAdapter.set('rentals', rentalOrders); }, [rentalOrders]);
  useEffect(() => { dbAdapter.set('viewings', viewings); }, [viewings]);
  useEffect(() => { dbAdapter.set('groupBuys', groupBuys); }, [groupBuys]);
  useEffect(() => { dbAdapter.set('recurring', recurring); }, [recurring]);
  useEffect(() => { dbAdapter.set('assets', assets); }, [assets]);
  useEffect(() => { dbAdapter.set('policies', pricingPolicies); }, [pricingPolicies]);
  useEffect(() => { dbAdapter.set('flags', featureFlags); }, [featureFlags]);
  useEffect(() => { dbAdapter.set('audit', auditLogs); }, [auditLogs]);
  useEffect(() => { dbAdapter.set('partnerDraft', partnerDraft); }, [partnerDraft]);

  const setLocale = (loc: Locale) => {
    setLocaleState(loc);
    document.documentElement.lang = loc;
  };

  const setActiveRole = (role: UserRoleId) => {
    setActiveRoleState(role);
    const label = USER_ROLES.find((r) => r.id === role)?.label ?? role;
    logAudit('ROLE_SWITCH_DEMO', role, `Chuyển vai trò trải nghiệm sang ${label}`);
    toast(`Đã chuyển vai trò DEMO: ${label}`, 'info');
  };

  const activeOrg = organizations.find((o) => o.id === activeOrgId) ?? organizations[0];
  const activeRoleLabel = USER_ROLES.find((r) => r.id === activeRole)?.label ?? activeRole;

  const addToCart = (item: CartItem) => {
    setCart((prev) => {
      const existing = prev.find((c) => c.offerId === item.offerId);
      if (existing) {
        return prev.map((c) =>
          c.offerId === item.offerId ? { ...c, qty: c.qty + Math.max(1, item.qty) } : c
        );
      }
      return [...prev, item];
    });
    toast(`Đã thêm "${item.productName}" vào giỏ hàng`);
  };

  const updateCartQty = (offerId: string, qty: number) => {
    setCart((prev) =>
      prev.map((c) => (c.offerId === offerId ? { ...c, qty: Math.max(c.moq, qty) } : c))
    );
  };

  const removeFromCart = (offerId: string) => {
    setCart((prev) => prev.filter((c) => c.offerId !== offerId));
  };

  const clearCart = () => setCart([]);

  const toggleFavorite = (id: string) => {
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const createDemoOrder = async (invoiceCompany: string, invoiceTaxCode: string, note: string) => {
    if (cart.length === 0) return null;
    const idempotencyKey = generateIdempotencyKey('BBX');

    // Group items by seller into sub-orders
    const bySeller = new Map<string, CartItem[]>();
    for (const item of cart) {
      const group = bySeller.get(item.sellerId) ?? [];
      group.push(item);
      bySeller.set(item.sellerId, group);
    }

    let totalGmvVnd = 0;
    let totalDeliveryVnd = 0;
    let totalCommissionVnd = 0;
    const subOrders: SubOrder[] = [];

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
        status: totalGmvVnd >= 20_000_000 ? 'pending_approval' : 'confirmed',
        items,
      });
    });

    const requiresApproval = totalGmvVnd >= 20_000_000;
    let serverOrderId = `BBX-${Date.now().toString().slice(-6)}`;
    try {
      const res = await fetch('/api/v1/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idempotencyKey, totalGmvVnd, subOrderCount: subOrders.length }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data?.orderId) serverOrderId = data.orderId;
      }
    } catch {
      // Offline / static SPA safe fallback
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
      note,
      subOrders,
      demoOnly: true,
    };

    setOrders((prev) => [parentOrder, ...prev]);
    setCart([]);
    logAudit(
      'DEMO_ORDER_CREATED',
      parentOrder.id,
      `Đơn mẫu tách ${subOrders.length} đơn con · GMV ${totalGmvVnd.toLocaleString('vi-VN')}đ (Không thanh toán thật)`
    );
    toast(`Đã tạo đơn hàng mẫu ${parentOrder.id} (DEMO_MODE)`, 'success');
    return parentOrder;
  };

  const transitionSubOrderStatus = (orderId: string, subOrderId: string, status: SubOrder['status']) => {
    setOrders((prev) =>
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

  const addRentalOrder = (rental: Omit<RentalOrder, 'id' | 'status'>) => {
    const created: RentalOrder = {
      ...rental,
      id: `RNT-${Date.now().toString().slice(-5)}`,
      status: 'requested',
    };
    setRentalOrders((prev) => [created, ...prev]);
    logAudit('RENTAL_REQUESTED', created.id, `${rental.equipmentName} (${rental.months} tháng)`);
    toast(`Đã tạo yêu cầu thuê thiết bị ${created.id} (DEMO)`);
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
        g.id === id
          ? { ...g, currentUnits: g.currentUnits + units, joinedUnits: g.joinedUnits + units }
          : g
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
    logAudit('FEATURE_FLAG_TOGGLED', key, 'Cập nhật cờ tính năng trong bảng quản trị DEMO');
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

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const setSellerVerifyStatus = (sellerId: string, status: 'verified' | 'pending' | 'rejected') => {
    setVerifyStatusMap((prev) => ({ ...prev, [sellerId]: status }));
    logAudit('SELLER_VERIFICATION_UPDATED', sellerId, `Trạng thái thẩm định: ${status}`);
    toast(`Đã cập nhật xác thực nhà bán: ${status}`);
  };

  return (
    <AppContext.Provider
      value={{
        locale,
        setLocale,
        t: TRANSLATIONS[locale],
        activeNav,
        setActiveNav,
        globalSearch,
        setGlobalSearch,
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
        clearCart,
        cartOpen,
        setCartOpen,
        activityOpen,
        setActivityOpen,
        favorites,
        toggleFavorite,
        orders,
        createDemoOrder,
        transitionSubOrderStatus,
        rfqs,
        addRfq,
        awardRfq,
        bookings,
        addServiceBooking,
        rentalOrders,
        addRentalOrder,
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
        notifications,
        markAllNotificationsRead,
        verifyStatusMap,
        setSellerVerifyStatus,
        toast,
        toasts,
        dismissToast,
        catalog: {
          products: SEED_PRODUCTS,
          brands: SEED_BRANDS,
          manufacturers: SEED_MANUFACTURERS,
          sellers: SEED_SELLERS,
          services: SEED_SERVICES,
          spaces: SEED_SPACES,
          rentals: SEED_RENTALS,
          setupTemplates: SEED_SETUP_TEMPLATES,
        },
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
