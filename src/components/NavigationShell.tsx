import { useMemo, useRef, useState } from 'react';
import {
  Bell,
  Camera,
  ChevronDown,
  Compass,
  Heart,
  Home,
  LayoutGrid,
  MapPin,
  Menu,
  Mic,
  Search,
  ShoppingCart,
  Sparkles,
  Upload,
  User,
  X,
  ClipboardList,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { LOCALE_OPTIONS } from '../lib/i18n';
import { USER_ROLES } from '../data/seed';
import { PRODUCT_CATEGORIES_V4 } from '../data/catalogV4';
import { CITY_HUBS } from '../lib/geo';
import { runUniversalSearch } from '../lib/search';
import { slugify } from '../lib/router';
import { V122_TEXT } from '../lib/v122I18n';
import { I18N_MESSAGES } from '../lib/i18nEngine';
import { BRAND_ASSETS } from '../lib/brandAssets';
import type { NavSection } from '../data/types';

export function AppHeader() {
  const {
    t,
    locale,
    setLocale,
    displayCurrency,
    timeZone,
    activeNav,
    navigate,
    globalSearch,
    setGlobalSearch,
    searchHistory,
    addSearchHistory,
    cart,
    setCartOpen,
    notifications,
    markAllNotificationsRead,
    favorites,
    organizations,
    activeOrg,
    setActiveOrgId,
    activeRole,
    setActiveRole,
    activeRoleLabel,
    catalog,
    rfqs,
    toast,
  } = useApp();

  const [notifOpen, setNotifOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [openPillar, setOpenPillar] = useState<string | null>(null);
  const [searchFocused, setSearchFocused] = useState(false);
  const [selectedCityId, setSelectedCityId] = useState('hcmc');
  const [listening, setListening] = useState(false);
  const [imageSearchOpen, setImageSearchOpen] = useState(false);
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);
  const [imageMetaInfo, setImageMetaInfo] = useState<string | null>(null);
  const [imageMatches, setImageMatches] = useState<{ title: string; subtitle: string; path: string }[]>([]);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const unreadCount = notifications.filter((n) => !n.read).length;
  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0);

  const searchHits = useMemo(
    () =>
      runUniversalSearch(
        globalSearch,
        {
          ...catalog,
          rfqs,
        },
        locale
      ).slice(0, 8),
    [globalSearch, catalog, rfqs, locale]
  );

  const primaryDesktopNav: { id: NavSection; label: string; path: string }[] = [
    { id: 'home', label: t.nav.home, path: '/' },
    { id: 'mall', label: t.nav.mall, path: '/mall' },
    { id: 'factory', label: t.nav.factory, path: '/factory' },
    { id: 'shopping', label: t.nav.shopping, path: '/shopping' },
    { id: 'services', label: t.nav.services, path: '/services' },
    { id: 'space', label: t.nav.space, path: '/space' },
    { id: 'rental', label: t.nav.rental, path: '/rental' },
    { id: 'rfq', label: t.nav.rfq, path: '/rfq' },
    { id: 'clearance', label: t.nav.clearance, path: '/clearance' },
    { id: 'business', label: t.nav.business, path: '/business' },
  ];

  const v122 = V122_TEXT[locale];

  const compactPillars: Record<
    typeof locale,
    {
      categories: string;
      discover: string;
      marketplace: string;
      trade: string;
      network: string;
      community: string;
      workspace: string;
    }
  > = {
    vi: {
      categories: 'Danh mục',
      discover: 'Khám phá',
      marketplace: 'Mua sắm',
      trade: 'Giao thương',
      network: 'Mạng lưới',
      community: 'Cộng đồng',
      workspace: 'Quản trị',
    },
    en: {
      categories: 'Categories',
      discover: 'Explore',
      marketplace: 'Market',
      trade: 'Trade',
      network: 'Network',
      community: 'Community',
      workspace: 'Workspace',
    },
    zh: {
      categories: '分类',
      discover: '探索',
      marketplace: '商城',
      trade: '贸易',
      network: '人脉',
      community: '社区',
      workspace: '工作台',
    },
    ja: {
      categories: '分類',
      discover: '探索',
      marketplace: '市場',
      trade: '商談',
      network: '人脈',
      community: '社会',
      workspace: '管理',
    },
    ko: {
      categories: '분류',
      discover: '탐색',
      marketplace: '거래소',
      trade: '무역',
      network: '네트워크',
      community: '커뮤니티',
      workspace: '관리',
    },
  };
  const navShort = compactPillars[locale];

  const secondaryDesktopLinks: { label: string; path: string }[] = [
    { label: t.nav.officeSpace || v122.pillars.space, path: '/office-space' },
    { label: t.nav.trustV2 || v122.pillars.trust, path: '/trust-v2' },
    { label: t.nav.communityEvents || v122.pillars.community, path: '/community-events' },
    { label: t.nav.revenueFund || v122.pillars.bi, path: '/revenue-fund' },
  ];

  const v9Pillars: { id: string; label: string; path: string; alignRight?: boolean; items: { label: string; path: string }[] }[] = [
    {
      id: 'discover',
      label: navShort.discover,
      path: '/directory',
      items: [
        { label: 'Danh bạ Doanh nghiệp Số', path: '/directory' },
        { label: 'Industry Atlas (40 ngành / 320 phân ngành)', path: '/industries' },
        { label: 'Business Data Universe (MD01–MD40)', path: '/universe' },
        { label: 'Brand Encyclopedia (Thương hiệu)', path: '/brands' },
        { label: 'Danh bạ Doanh nhân (Consent)', path: '/entrepreneurs' },
        { label: 'Factory & Manufacturing Atlas', path: '/factories' },
        { label: 'Distribution & Trade Atlas', path: '/distribution-atlas' },
        { label: 'Vietnam Business Geography', path: '/geography' },
        { label: 'Business Atlas & Knowledge Graph', path: '/atlas' },
        { label: 'Near Me (Bản đồ OpenStreetMap)', path: '/near-me' },
        { label: 'Tìm kiếm hợp nhất V3', path: '/search' },
        { label: 'Đăng ký / Nhận quyền DN (8 bước)', path: '/company-onboarding' },
        { label: 'Company Studio', path: '/company-studio' },
      ],
    },
    {
      id: 'marketplace',
      label: navShort.marketplace,
      path: '/shopping',
      items: [
        { label: t.nav.shopping, path: '/shopping' },
        { label: t.nav.mall, path: '/mall' },
        { label: t.nav.factory, path: '/factory' },
        { label: t.nav.officeSpace || v122.pillars.space, path: '/office-space' },
        { label: t.nav.space, path: '/space' },
        { label: t.nav.services, path: '/services' },
        { label: t.nav.rental, path: '/rental' },
        { label: t.nav.clearance, path: '/clearance' },
        { label: t.nav.setup, path: '/setup' },
      ],
    },
    {
      id: 'trade',
      label: navShort.trade,
      path: '/trade',
      items: [
        { label: t.nav.commerce || v122.pillars.trade, path: '/commerce' },
        { label: 'Trade Center (17)', path: '/trade' },
        { label: t.nav.rfq, path: '/rfq' },
        { label: 'Demand', path: '/demand' },
        { label: 'Supply', path: '/supply' },
        { label: 'Referrals', path: '/referrals' },
        { label: 'Exhibitions', path: '/exhibitions' },
        { label: 'Solutions', path: '/solutions-marketplace' },
        { label: 'Matching', path: '/matching' },
      ],
    },
    {
      id: 'network',
      label: navShort.network,
      path: '/network',
      items: [
        { label: t.nav.networkGrowth || v122.pillars.network, path: '/network-growth' },
        { label: v122.pillars.trust, path: '/trust-v2' },
        { label: 'Network', path: '/network' },
        { label: 'Clubs', path: '/clubs' },
        { label: 'Contact Spheres', path: '/contact-spheres' },
        { label: 'Product Spheres', path: '/product-spheres' },
        { label: 'Power Teams', path: '/power-teams' },
        { label: 'Meetings', path: '/meetings' },
        { label: 'Trust Center', path: '/trust' },
        { label: 'Interlink', path: '/interlink' },
      ],
    },
    {
      id: 'events_community',
      label: navShort.community,
      path: '/community-events',
      alignRight: true,
      items: [
        { label: t.nav.communityEvents || v122.pillars.community, path: '/community-events' },
        { label: 'Events Hub', path: '/events' },
        { label: 'Calendar', path: '/events/calendar' },
        { label: 'Map', path: '/events/map' },
        { label: 'Organizer Studio', path: '/event-studio' },
        { label: 'Mega Day 2027', path: '/mega-day' },
        { label: 'Community Impact', path: '/community' },
        { label: 'Campaigns', path: '/campaigns' },
        { label: 'Volunteer', path: '/volunteer' },
        { label: 'Contributions', path: '/contributions' },
        { label: 'Impact Passport', path: '/impact-passport' },
        { label: 'Awards', path: '/awards' },
      ],
    },
    {
      id: 'workspace',
      label: navShort.workspace,
      path: '/command-center',
      alignRight: true,
      items: [
        { label: t.nav.revenueFund || v122.pillars.bi, path: '/revenue-fund' },
        { label: 'Command Center', path: '/command-center' },
        { label: 'Inbox', path: '/inbox' },
        { label: 'Approvals', path: '/approvals' },
        { label: t.nav.business, path: '/business' },
        { label: 'Buyer Studio', path: '/buyer' },
        { label: 'Seller Studio', path: '/seller' },
        { label: 'CRM', path: '/crm' },
        { label: 'Rewards Center', path: '/rewards' },
        { label: 'Fund Center', path: '/fund' },
        { label: 'Integrations', path: '/integrations' },
        { label: 'Entitlements', path: '/entitlements' },
        { label: 'Insights', path: '/insights' },
        { label: 'Templates', path: '/templates' },
        { label: t.nav.dataAcquisition || 'Data Acquisition', path: '/data-acquisition' },
        { label: 'Admin Data Studio', path: '/admin/data' },
        { label: t.nav.superId || 'Super ID', path: '/super-id' },
        { label: t.nav.readiness || 'Readiness', path: '/readiness' },
        { label: 'Governance', path: '/governance' },
        { label: t.nav.admin, path: '/admin' },
      ],
    },
  ];

  const go = (path: string) => {
    navigate(path);
    setMobileMenuOpen(false);
    setMegaOpen(false);
    setOpenPillar(null);
    setSearchFocused(false);
    setImageSearchOpen(false);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!globalSearch.trim()) return;
    addSearchHistory(globalSearch);
    setSearchFocused(false);
    navigate('/search');
  };

  const handleVoiceSearch = () => {
    const win = window as unknown as {
      SpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        onresult: (ev: { results: { 0: { 0: { transcript: string } } } }) => void;
        onerror: () => void;
        onend: () => void;
        start: () => void;
      };
      webkitSpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        onresult: (ev: { results: { 0: { 0: { transcript: string } } } }) => void;
        onerror: () => void;
        onend: () => void;
        start: () => void;
      };
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRec) {
      toast('Trình duyệt này chưa hỗ trợ tìm kiếm giọng nói. Bạn có thể gõ từ khóa trực tiếp.', 'warning');
      return;
    }
    try {
      const rec = new SpeechRec();
      rec.lang =
        locale === 'en'
          ? 'en-US'
          : locale === 'ja'
          ? 'ja-JP'
          : locale === 'zh'
          ? 'zh-CN'
          : locale === 'ko'
          ? 'ko-KR'
          : 'vi-VN';
      rec.interimResults = false;
      setListening(true);
      rec.onresult = (ev) => {
        const transcript = ev.results?.[0]?.[0]?.transcript || '';
        if (transcript) {
          setGlobalSearch(transcript);
          addSearchHistory(transcript);
          toast(`Đã nhận giọng nói: "${transcript}"`, 'success');
          navigate('/search');
        }
      };
      rec.onerror = () => {
        toast('Không thu được giọng nói. Vui lòng kiểm tra quyền micro.', 'warning');
      };
      rec.onend = () => {
        setListening(false);
      };
      rec.start();
    } catch {
      setListening(false);
      toast('Không thể khởi động micro trên thiết bị này.', 'warning');
    }
  };

  const handleImagePicked = (file: File | null) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast('Vui lòng chọn tệp hình ảnh (JPG, PNG, WEBP).', 'warning');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast('Tệp ảnh vượt quá giới hạn 5 MB.', 'warning');
      return;
    }
    if (imagePreviewUrl) URL.revokeObjectURL(imagePreviewUrl);
    const url = URL.createObjectURL(file);
    setImagePreviewUrl(url);

    // Heuristic local keyword match from filename (honest DEMO search, never fake AI vision)
    const rawTokens = file.name
      .replace(/\.[a-z0-9]+$/i, '')
      .split(/[-_\s.]+/)
      .map((s) => s.trim().toLowerCase())
      .filter((s) => s.length >= 2);

    setImageMetaInfo(`${file.name} · ${(file.size / 1024).toFixed(0)} KB · Gợi ý cục bộ theo tên tệp (DEMO)`);

    const matched: { title: string; subtitle: string; path: string }[] = [];
    for (const token of rawTokens) {
      const hits = runUniversalSearch(token, { ...catalog, rfqs }, locale);
      for (const h of hits) {
        if (!matched.some((m) => m.path === h.path && m.title === h.title)) {
          matched.push({ title: h.title, subtitle: h.subtitle, path: h.path });
        }
        if (matched.length >= 6) break;
      }
      if (matched.length >= 6) break;
    }
    if (matched.length === 0) {
      // Suggest top catalog categories cleanly
      catalog.products.slice(0, 4).forEach((p) => {
        matched.push({ title: p.name, subtitle: `${p.category} · Gợi ý danh mục tương tự`, path: `/product/${p.slug}` });
      });
    }
    setImageMatches(matched);
  };

  return (
    <>
      {/* Slim DEMO_MODE disclosure banner */}
      <div className="bg-[#101828] text-white text-xs py-1.5 px-4">
        <div className="max-w-[1360px] mx-auto flex items-center justify-between gap-4">
          <p className="truncate">{t.demoBanner}</p>
          <div className="hidden sm:flex items-center gap-3 shrink-0">
            <span className="text-white/70">{displayCurrency} · {timeZone}</span>
            <select
              aria-label="Language"
              value={locale}
              onChange={(e) => setLocale(e.target.value as typeof locale)}
              className="bg-transparent border border-white/25 rounded px-2 py-0.5 text-xs text-white focus:outline-none cursor-pointer"
            >
              {LOCALE_OPTIONS.map((opt) => (
                <option key={opt.code} value={opt.code} className="text-[#101828]">
                  {opt.flag} {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Main sticky marketplace header */}
      <header className="sticky top-0 z-40 bg-white border-b border-[#E4E7EC]">
        <div className="max-w-[1360px] mx-auto px-4 lg:px-6 h-16 flex items-center justify-between gap-3 lg:gap-5">
          {/* Brand Logo + Wordmark */}
          <button
            type="button"
            onClick={() => go('/')}
            className="text-xl font-bold tracking-tight text-[#101828] whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-2"
            aria-label="BIZBOX Home"
          >
            <img
              src={BRAND_ASSETS.logoMark}
              alt="BIZBOX"
              width={32}
              height={32}
              referrerPolicy="no-referrer"
              className="w-8 h-8 rounded-md object-contain bg-white border border-[#E4E7EC] shrink-0"
            />
            <span className="flex items-center gap-0">
              <span>BIZ</span>
              <span className="text-[#155EEF]">BOX</span>
            </span>
          </button>

          {/* Location selector (desktop) */}
          <div className="hidden xl:flex items-center gap-1 text-xs text-[#475467] shrink-0">
            <MapPin className="w-3.5 h-3.5 text-[#155EEF]" />
            <select
              aria-label="Chọn khu vực"
              value={selectedCityId}
              onChange={(e) => {
                setSelectedCityId(e.target.value);
                const hub = CITY_HUBS.find((c) => c.id === e.target.value);
                if (hub) toast(`Đã đặt khu vực ưu tiên: ${hub.label}`, 'info');
              }}
              className="bg-transparent font-medium text-[#101828] focus:outline-none cursor-pointer"
            >
              {CITY_HUBS.map((hub) => (
                <option key={hub.id} value={hub.id}>
                  {hub.shortLabel}
                </option>
              ))}
            </select>
          </div>

          {/* Universal Search with autocomplete, voice & image search */}
          <div className="hidden md:block flex-1 max-w-xl relative">
            <form onSubmit={handleSearchSubmit} className="relative w-full flex items-center">
              <Search className="w-4 h-4 text-[#667085] absolute left-3 pointer-events-none" />
              <input
                type="search"
                value={globalSearch}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => window.setTimeout(() => setSearchFocused(false), 180)}
                onChange={(e) => setGlobalSearch(e.target.value)}
                placeholder={t.searchPlaceholder}
                className="w-full h-10 pl-9 pr-36 text-sm bg-[#F5F7FA] border border-[#D0D5DD] rounded-md text-[#101828] placeholder:text-[#667085] focus:bg-white focus:border-[#155EEF] focus:outline-none"
              />
              <div className="absolute right-1.5 flex items-center gap-1">
                <button
                  type="button"
                  onClick={handleVoiceSearch}
                  title="Tìm kiếm bằng giọng nói"
                  aria-label="Tìm kiếm bằng giọng nói"
                  className={`w-7 h-7 rounded flex items-center justify-center cursor-pointer transition-colors ${
                    listening ? 'bg-[#FF7500] text-white' : 'text-[#475467] hover:bg-[#E4E7EC]'
                  }`}
                >
                  <Mic className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setImageSearchOpen(true)}
                  title="Tìm theo hình ảnh (DEMO cục bộ)"
                  aria-label="Tìm theo hình ảnh"
                  className="w-7 h-7 rounded flex items-center justify-center text-[#475467] hover:bg-[#E4E7EC] cursor-pointer transition-colors"
                >
                  <Camera className="w-3.5 h-3.5" />
                </button>
                <button
                  type="submit"
                  className="h-7 px-3 text-xs font-medium bg-[#155EEF] text-white rounded hover:bg-[#104BC4] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {t.searchCta}
                </button>
              </div>
            </form>

            {searchFocused && (globalSearch.trim() || searchHistory.length > 0) && (
              <div className="absolute left-0 right-0 mt-1.5 bg-white border border-[#E4E7EC] rounded-lg shadow-lg z-50 overflow-hidden">
                {globalSearch.trim() ? (
                  searchHits.length === 0 ? (
                    <div className="px-4 py-3 text-xs text-[#667085]">
                      Không tìm thấy kết quả trực tiếp cho "{globalSearch}". Nhấn Enter để lọc trong sàn hoặc{' '}
                      <button type="button" onClick={() => go('/one-request')} className="text-[#155EEF] font-medium underline cursor-pointer">
                        gửi One Request
                      </button>.
                    </div>
                  ) : (
                    <div className="divide-y divide-[#E4E7EC] max-h-80 overflow-y-auto">
                      {searchHits.map((hit) => (
                        <button
                          key={hit.type + hit.id}
                          type="button"
                          onMouseDown={(e) => {
                            e.preventDefault();
                            addSearchHistory(globalSearch);
                            go(hit.path);
                          }}
                          className="w-full text-left px-4 py-2.5 hover:bg-[#F5F7FA] flex items-center justify-between gap-3 cursor-pointer"
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-[#101828] truncate">{hit.title}</p>
                            <p className="text-[11px] text-[#667085] truncate">{hit.subtitle}</p>
                          </div>
                          <span className="text-[10px] font-medium text-[#155EEF] shrink-0">{hit.typeLabel}</span>
                        </button>
                      ))}
                    </div>
                  )
                ) : (
                  <div className="p-3 space-y-1.5">
                    <p className="text-[11px] font-medium text-[#667085] px-1">Tìm kiếm gần đây</p>
                    <div className="flex flex-wrap gap-1.5">
                      {searchHistory.map((h) => (
                        <button
                          key={h}
                          type="button"
                          onMouseDown={(e) => {
                            e.preventDefault();
                            setGlobalSearch(h);
                          }}
                          className="px-2.5 py-1 text-xs bg-[#F5F7FA] border border-[#E4E7EC] rounded hover:border-[#155EEF] cursor-pointer"
                        >
                          {h}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Header actions */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => go('/ai')}
              className="hidden sm:inline-flex items-center gap-1.5 h-9 px-3 text-xs font-medium text-[#155EEF] border border-[#155EEF]/30 rounded-md hover:bg-[#155EEF]/5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              {t.nav.ai}
            </button>

            <button
              type="button"
              onClick={() => go('/favorites')}
              className="hidden sm:inline-flex items-center justify-center w-9 h-9 text-[#475467] hover:text-[#101828] hover:bg-[#F5F7FA] rounded-md transition-colors relative cursor-pointer"
              title="Đã lưu & Xem gần đây"
              aria-label="Favorites"
            >
              <Heart className="w-4 h-4" />
              {favorites.length > 0 && (
                <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-[#FF7500]" />
              )}
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((v) => !v);
                  setAccountOpen(false);
                }}
                className="inline-flex items-center justify-center w-9 h-9 text-[#475467] hover:text-[#101828] hover:bg-[#F5F7FA] rounded-md transition-colors relative cursor-pointer"
                aria-label="Notifications"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 bg-[#FF7500] text-white text-[10px] font-semibold rounded flex items-center justify-center tabular-nums">
                    {unreadCount}
                  </span>
                )}
              </button>
              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white border border-[#E4E7EC] rounded-lg shadow-lg z-50">
                  <div className="flex items-center justify-between px-4 py-3 border-b border-[#E4E7EC]">
                    <span className="text-sm font-semibold text-[#101828]">Thông báo</span>
                    <button
                      type="button"
                      onClick={markAllNotificationsRead}
                      className="text-xs text-[#155EEF] hover:underline cursor-pointer"
                    >
                      Đánh dấu đã đọc
                    </button>
                  </div>
                  <div className="divide-y divide-[#E4E7EC] max-h-72 overflow-y-auto">
                    {notifications.map((n) => (
                      <div key={n.id} className={`px-4 py-3 text-xs ${n.read ? 'text-[#667085]' : 'text-[#101828] bg-[#F5F7FA]/60'}`}>
                        <p className="font-medium leading-snug">{n.title}</p>
                        <p className="text-[11px] text-[#667085] mt-1">{n.time}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="inline-flex items-center gap-1.5 h-9 px-3 bg-[#101828] text-white text-xs font-medium rounded-md hover:bg-[#1D2939] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              aria-label="Open Cart"
            >
              <ShoppingCart className="w-4 h-4" />
              <span className="hidden sm:inline">{t.actions.cart}</span>
              <span className="font-mono tabular-nums text-[#FF7500]">{cartCount}</span>
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setAccountOpen((v) => !v);
                  setNotifOpen(false);
                }}
                className="inline-flex items-center gap-1.5 h-9 px-2.5 border border-[#D0D5DD] rounded-md text-xs font-medium text-[#101828] hover:bg-[#F5F7FA] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                aria-label="Organization and Role Switcher"
              >
                <img
                  src={BRAND_ASSETS.avatar}
                  alt={activeOrg.name}
                  width={24}
                  height={24}
                  referrerPolicy="no-referrer"
                  className="w-6 h-6 rounded-full object-cover shrink-0 border border-[#E4E7EC]"
                />
                <span className="hidden lg:inline max-w-[116px] truncate">{activeRoleLabel}</span>
              </button>
              {accountOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white border border-[#E4E7EC] rounded-lg shadow-lg z-50 p-4 space-y-4">
                  <div className="flex items-center gap-3 pb-3 border-b border-[#E4E7EC]">
                    <img
                      src={BRAND_ASSETS.avatar}
                      alt={activeOrg.name}
                      width={40}
                      height={40}
                      referrerPolicy="no-referrer"
                      className="w-10 h-10 rounded-full object-cover shrink-0 border border-[#E4E7EC]"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#101828] truncate">{activeOrg.name}</p>
                      <p className="text-[11px] text-[#667085] truncate">{activeRoleLabel}</p>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#101828] mb-1.5">
                      Tổ chức / Doanh nghiệp (Multi-tenant)
                    </label>
                    <select
                      value={activeOrg.id}
                      onChange={(e) => setActiveOrgId(e.target.value)}
                      className="w-full h-9 px-2.5 text-xs border border-[#D0D5DD] rounded-md bg-white text-[#101828]"
                    >
                      {organizations.map((o) => (
                        <option key={o.id} value={o.id}>
                          {o.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#101828] mb-1.5">
                      {t.actions.switchRole} (25 vai trò · DEMO)
                    </label>
                    <select
                      value={activeRole}
                      onChange={(e) => setActiveRole(e.target.value as typeof activeRole)}
                      className="w-full h-9 px-2.5 text-xs border border-[#D0D5DD] rounded-md bg-white text-[#101828]"
                    >
                      {USER_ROLES.map((r) => (
                        <option key={r.id} value={r.id}>
                          [{r.group}] {r.label}
                        </option>
                      ))}
                    </select>
                    <p className="text-[11px] text-[#667085] mt-1">
                      Không cấp quyền thật trên server — chỉ phục vụ mô phỏng UX trong DEMO_MODE.
                    </p>
                  </div>
                  <div className="pt-2 border-t border-[#E4E7EC] space-y-2">
                    <p className="text-[11px] font-semibold text-[#667085]">Chuyển Workspace (1 nền tảng)</p>
                    <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                      {[
                        { label: v122.pillars.space, path: '/office-space' },
                        { label: v122.pillars.trust, path: '/trust-v2' },
                        { label: v122.pillars.community, path: '/community-events' },
                        { label: v122.pillars.bi, path: '/revenue-fund' },
                        { label: t.nav.commerce || v122.pillars.trade, path: '/commerce' },
                        { label: t.nav.networkGrowth || v122.pillars.network, path: '/network-growth' },
                        { label: t.nav.dataAcquisition || 'Data Acquisition', path: '/data-acquisition' },
                        { label: t.nav.superId || 'Super ID', path: '/super-id' },
                        { label: t.nav.readiness || 'Readiness', path: '/readiness' },
                        { label: 'Buyer Studio', path: '/buyer' },
                        { label: 'Seller Studio', path: '/seller' },
                        { label: 'Brand Center', path: '/brands' },
                        { label: 'Building Hub', path: '/building' },
                        { label: 'Project Room', path: '/project-room' },
                        { label: 'Affiliate', path: '/affiliate' },
                        { label: 'Ads Center', path: '/ads' },
                        { label: 'Admin Tower', path: '/admin' },
                      ].map((ws) => (
                        <button
                          key={ws.path}
                          type="button"
                          onClick={() => {
                            go(ws.path);
                            setAccountOpen(false);
                          }}
                          className="h-7 px-2 border border-[#E4E7EC] rounded text-left font-medium text-[#101828] hover:border-[#155EEF] truncate cursor-pointer"
                        >
                          {ws.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="pt-2 border-t border-[#E4E7EC] grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        go('/orders');
                        setAccountOpen(false);
                      }}
                      className="h-8 text-xs font-medium border border-[#D0D5DD] rounded hover:bg-[#F5F7FA] cursor-pointer"
                    >
                      {I18N_MESSAGES[locale].procurement.orders}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        go('/account');
                        setAccountOpen(false);
                      }}
                      className="h-8 text-xs font-medium bg-[#155EEF] text-white rounded hover:bg-[#104BC4] cursor-pointer"
                    >
                      {I18N_MESSAGES[locale].authentication.account}
                    </button>
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="lg:hidden inline-flex items-center justify-center w-9 h-9 text-[#101828] hover:bg-[#F5F7FA] rounded-md cursor-pointer"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Desktop navigation strip — clean, single-row, non-overflowing */}
        <nav
          aria-label="Primary modules"
          className="hidden lg:block border-t border-[#E4E7EC] bg-white relative"
          onMouseLeave={() => setOpenPillar(null)}
        >
          <div className="max-w-[1360px] mx-auto px-6 h-11 flex items-center justify-between gap-4">
            <div className="flex items-center gap-5 xl:gap-6 min-w-0">
              <button
                type="button"
                onClick={() => {
                  setMegaOpen((v) => !v);
                  setOpenPillar(null);
                }}
                className="h-8 px-2.5 text-xs font-semibold text-[#101828] bg-[#F5F7FA] border border-[#E4E7EC] rounded inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer hover:border-[#155EEF]"
              >
                <LayoutGrid className="w-3.5 h-3.5 text-[#155EEF]" />
                {navShort.categories}
                <ChevronDown className="w-3 h-3" />
              </button>

              <button
                type="button"
                onClick={() => go('/')}
                className={`h-11 text-[13px] whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
                  activeNav === 'home'
                    ? 'border-[#155EEF] text-[#155EEF] font-semibold'
                    : 'border-transparent text-[#475467] hover:text-[#101828] font-medium'
                }`}
              >
                {t.nav.home}
              </button>

              {v9Pillars.map((pillar) => {
                const isOpen = openPillar === pillar.id;
                return (
                  <div
                    key={pillar.id}
                    className="relative shrink-0"
                    onMouseEnter={() => {
                      setOpenPillar(pillar.id);
                      setMegaOpen(false);
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => go(pillar.path)}
                      className={`h-11 text-[13px] whitespace-nowrap shrink-0 inline-flex items-center gap-1 border-b-2 transition-colors cursor-pointer ${
                        isOpen
                          ? 'border-[#155EEF] text-[#155EEF] font-semibold'
                          : 'border-transparent text-[#475467] hover:text-[#101828] font-medium'
                      }`}
                    >
                      {pillar.label}
                      <ChevronDown className="w-3 h-3 opacity-70" />
                    </button>
                    {isOpen && (
                      <div
                        className={`absolute top-11 w-64 max-h-[70vh] overflow-y-auto bg-white border border-[#E4E7EC] rounded-b-lg shadow-lg py-1.5 z-50 ${
                          pillar.alignRight ? 'right-0' : 'left-0'
                        }`}
                      >
                        {pillar.items.map((sub) => (
                          <button
                            key={sub.path}
                            type="button"
                            onClick={() => go(sub.path)}
                            className="w-full text-left px-4 py-2 text-xs text-[#344054] hover:bg-[#F5F7FA] hover:text-[#155EEF] font-medium cursor-pointer"
                          >
                            {sub.label}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="hidden xl:flex items-center gap-4 shrink-0 border-l border-[#E4E7EC] pl-4">
              <button
                type="button"
                onClick={() => go('/vn-korea')}
                className="text-xs font-semibold text-[#FF7500] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                {locale === 'vi'
                  ? 'VN – Hàn Quốc'
                  : locale === 'zh'
                  ? '越韩对接'
                  : locale === 'ja'
                  ? '越韓連携'
                  : locale === 'ko'
                  ? '한·베 연결'
                  : 'VN–Korea'}
              </button>
              <button
                type="button"
                onClick={() => go('/one-request')}
                className="text-xs font-semibold text-[#155EEF] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                {locale === 'vi'
                  ? 'Gửi 1 yêu cầu'
                  : locale === 'zh'
                  ? '一键需求'
                  : locale === 'ja'
                  ? '一括依頼'
                  : locale === 'ko'
                  ? '통합 요청'
                  : 'One Request'}
              </button>
              <button
                type="button"
                onClick={() => go('/near-me')}
                className="text-xs font-medium text-[#475467] hover:text-[#101828] whitespace-nowrap shrink-0 cursor-pointer"
              >
                {locale === 'vi'
                  ? 'Gần bạn'
                  : locale === 'zh'
                  ? '附近发现'
                  : locale === 'ja'
                  ? '周辺検索'
                  : locale === 'ko'
                  ? '주변 검색'
                  : 'Near Me'}
              </button>
            </div>
          </div>

          {megaOpen && (
            <div className="absolute left-0 right-0 bg-white border-b border-[#E4E7EC] shadow-lg z-40">
              <div className="max-w-[1360px] mx-auto px-6 py-6 grid grid-cols-12 gap-6">
                <div className="col-span-9">
                  <p className="text-xs font-bold text-[#101828] mb-3">30 danh mục sản phẩm doanh nghiệp</p>
                  <div className="grid grid-cols-3 lg:grid-cols-5 gap-2">
                    {PRODUCT_CATEGORIES_V4.map((cat) => (
                      <button
                        key={cat.slug}
                        type="button"
                        onClick={() => go(`/category/${slugify(cat.nameEn)}`)}
                        className="text-left text-xs text-[#475467] hover:text-[#155EEF] py-1 cursor-pointer truncate"
                      >
                        {cat.name}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="col-span-3 border-l border-[#E4E7EC] pl-6 space-y-2 text-xs">
                  <div className="overflow-hidden rounded-md border border-[#E4E7EC] mb-2">
                    <img
                      src={BRAND_ASSETS.thumbnail}
                      alt="BIZBOX 360"
                      width={320}
                      height={168}
                      referrerPolicy="no-referrer"
                      className="w-full h-24 object-cover block"
                    />
                  </div>
                  <p className="font-bold text-[#101828]">BIZBOX 360</p>
                  {[
                    { label: t.nav.officeSpace || v122.pillars.space, path: '/office-space' },
                    { label: t.nav.trustV2 || v122.pillars.trust, path: '/trust-v2' },
                    { label: t.nav.communityEvents || v122.pillars.community, path: '/community-events' },
                    { label: t.nav.revenueFund || v122.pillars.bi, path: '/revenue-fund' },
                    { label: t.nav.commerce || v122.pillars.trade, path: '/commerce' },
                    { label: t.nav.dataAcquisition || 'Data Acquisition', path: '/data-acquisition' },
                    { label: t.nav.networkGrowth || v122.pillars.network, path: '/network-growth' },
                    { label: t.nav.superId || 'Super ID', path: '/super-id' },
                    { label: t.nav.readiness || 'Readiness', path: '/readiness' },
                    { label: 'Matching Hub & Landed Cost (V11)', path: '/matching' },
                    { label: 'Quản trị, RBAC & NEXO (V11)', path: '/governance' },
                    { label: 'Industry Atlas (40 ngành)', path: '/industries' },
                    { label: 'Data Universe (MD01–MD40)', path: '/universe' },
                    { label: 'Brand Encyclopedia', path: '/brands' },
                    { label: 'Vietnam Business Geography', path: '/geography' },
                    { label: 'Business Data Insights', path: '/insights' },
                    { label: 'Thư viện Mẫu (V10.1)', path: '/templates' },
                    { label: 'Admin Data Studio', path: '/admin/data' },
                    { label: 'Command Center (9 vai trò)', path: '/command-center' },
                    { label: 'Business Inbox & Phê duyệt', path: '/inbox' },
                    { label: 'Tìm kiếm hợp nhất V3', path: '/search' },
                    { label: 'Trust Center (BTI/ETI/CTI/SII)', path: '/trust' },
                    { label: 'Events Hub & Mega Day', path: '/events' },
                    { label: 'Community Impact Hub', path: '/community' },
                    { label: 'Admin Control Tower', path: '/admin' },
                  ].map((l) => (
                    <button
                      key={l.path}
                      type="button"
                      onClick={() => go(l.path)}
                      className="block text-left text-[#475467] hover:text-[#155EEF] cursor-pointer"
                    >
                      {l.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </nav>

        {/* Mobile slide-down drawer menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-[#E4E7EC] bg-white px-4 py-4 space-y-3 max-h-[75vh] overflow-y-auto">
            <form onSubmit={handleSearchSubmit} className="flex gap-2">
              <input
                type="search"
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                placeholder={t.searchPlaceholder}
                className="flex-1 h-10 px-3 text-sm bg-[#F5F7FA] border border-[#D0D5DD] rounded-md"
              />
              <button
                type="button"
                onClick={handleVoiceSearch}
                aria-label="Tìm giọng nói"
                className={`w-10 h-10 rounded-md border border-[#D0D5DD] inline-flex items-center justify-center shrink-0 ${
                  listening ? 'bg-[#FF7500] text-white border-[#FF7500]' : 'bg-white text-[#475467]'
                }`}
              >
                <Mic className="w-4 h-4" />
              </button>
              <button
                type="submit"
                className="h-10 px-4 bg-[#155EEF] text-white text-xs font-medium rounded-md shrink-0"
              >
                {t.searchCta}
              </button>
            </form>
            <div className="grid grid-cols-2 gap-2">
              {[
                { id: 'home' as NavSection, label: 'Command Center', path: '/command-center' },
                { id: 'home' as NavSection, label: 'Inbox & Duyệt', path: '/inbox' },
                { id: 'home' as NavSection, label: 'Tìm kiếm V3', path: '/search' },
                { id: 'home' as NavSection, label: 'Integrations (9)', path: '/integrations' },
                { id: 'home' as NavSection, label: 'Entitlements', path: '/entitlements' },
                { id: 'home' as NavSection, label: 'Trust Center', path: '/trust' },
                { id: 'home' as NavSection, label: 'Rewards Center', path: '/rewards' },
                { id: 'home' as NavSection, label: 'Fund Center (F01–08)', path: '/fund' },
                { id: 'home' as NavSection, label: 'Events Hub', path: '/events' },
                { id: 'home' as NavSection, label: 'Mega Day 2027', path: '/mega-day' },
                { id: 'home' as NavSection, label: 'Community Impact', path: '/community' },
                { id: 'home' as NavSection, label: 'Interlink Explorer', path: '/interlink' },
                { id: 'home' as NavSection, label: 'Danh bạ DN', path: '/directory' },
                { id: 'home' as NavSection, label: 'Business Atlas', path: '/atlas' },
                { id: 'home' as NavSection, label: 'Trade Center', path: '/trade' },
                { id: 'home' as NavSection, label: 'Referral Engine', path: '/referrals' },
                { id: 'home' as NavSection, label: 'Network & Cards', path: '/network' },
                { id: 'home' as NavSection, label: 'Contact Spheres', path: '/contact-spheres' },
                { id: 'home' as NavSection, label: 'Power Teams', path: '/power-teams' },
                { id: 'home' as NavSection, label: 'CLB Doanh nhân', path: '/clubs' },
                ...primaryDesktopNav,
                ...secondaryDesktopLinks.map((s) => ({ id: 'home' as NavSection, label: s.label, path: s.path })),
                { id: 'home' as NavSection, label: 'Industry Atlas (40)', path: '/industries' },
                { id: 'home' as NavSection, label: 'Data Universe (40)', path: '/universe' },
                { id: 'home' as NavSection, label: 'Brand Encyclopedia', path: '/brands' },
                { id: 'home' as NavSection, label: 'Doanh nhân', path: '/entrepreneurs' },
                { id: 'home' as NavSection, label: 'Factory Atlas', path: '/factories' },
                { id: 'home' as NavSection, label: 'Distribution Atlas', path: '/distribution-atlas' },
                { id: 'home' as NavSection, label: 'Geography VN', path: '/geography' },
                { id: 'home' as NavSection, label: 'Templates V10.1', path: '/templates' },
                { id: 'home' as NavSection, label: 'Data Insights', path: '/insights' },
                { id: 'home' as NavSection, label: t.nav.officeSpace || v122.pillars.space, path: '/office-space' },
                { id: 'home' as NavSection, label: t.nav.trustV2 || v122.pillars.trust, path: '/trust-v2' },
                { id: 'home' as NavSection, label: t.nav.communityEvents || v122.pillars.community, path: '/community-events' },
                { id: 'home' as NavSection, label: t.nav.revenueFund || v122.pillars.bi, path: '/revenue-fund' },
                { id: 'home' as NavSection, label: t.nav.commerce || v122.pillars.trade, path: '/commerce' },
                { id: 'home' as NavSection, label: t.nav.dataAcquisition || 'Data Acquisition', path: '/data-acquisition' },
                { id: 'home' as NavSection, label: t.nav.networkGrowth || v122.pillars.network, path: '/network-growth' },
                { id: 'home' as NavSection, label: 'Admin Data Studio', path: '/admin/data' },
                { id: 'home' as NavSection, label: t.nav.superId || 'Super ID', path: '/super-id' },
                { id: 'home' as NavSection, label: t.nav.readiness || 'Readiness', path: '/readiness' },
                { id: 'home' as NavSection, label: 'Matching Hub V11', path: '/matching' },
                { id: 'home' as NavSection, label: 'Governance V11', path: '/governance' },
                { id: 'home' as NavSection, label: 'Admin', path: '/admin' },
                { id: 'home' as NavSection, label: 'Tài khoản', path: '/account' },
              ].map((item) => (
                <button
                  key={item.path}
                  type="button"
                  onClick={() => go(item.path)}
                  className="h-10 px-3 text-left text-xs font-medium rounded-md border border-[#E4E7EC] text-[#101828]"
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </header>

      {/* Local heuristic Image Search modal */}
      {imageSearchOpen && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-[#101828]/50" onClick={() => setImageSearchOpen(false)} />
          <div className="relative z-10 w-full max-w-lg bg-white border border-[#E4E7EC] rounded-lg shadow-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-[#E4E7EC] flex items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-bold text-[#101828]">Tìm kiếm theo hình ảnh (DEMO cục bộ)</h2>
                <p className="text-[11px] text-[#667085] mt-0.5">
                  Ảnh được xử lý trực tiếp trên trình duyệt theo tên tệp để gợi ý sản phẩm — không tải lên máy chủ và không dùng AI nhận diện thương mại.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setImageSearchOpen(false)}
                className="text-[#667085] hover:text-[#101828] cursor-pointer"
                aria-label="Đóng"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="hidden"
                onChange={(e) => handleImagePicked(e.target.files?.[0] ?? null)}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full py-6 border-2 border-dashed border-[#D0D5DD] hover:border-[#155EEF] rounded-lg bg-[#F5F7FA] flex flex-col items-center justify-center gap-2 text-xs text-[#475467] cursor-pointer transition-colors"
              >
                <Upload className="w-5 h-5 text-[#155EEF]" />
                <span className="font-semibold text-[#101828]">Chọn tệp ảnh từ thiết bị (tối đa 5 MB)</span>
                <span>Ví dụ: ghe-cong-thai-hoc.jpg, giay-a4.png</span>
              </button>

              {imagePreviewUrl && (
                <div className="flex items-center gap-3 p-3 bg-[#F5F7FA] border border-[#E4E7EC] rounded-md">
                  <img
                    src={imagePreviewUrl}
                    alt="Ảnh đã chọn để gợi ý tìm kiếm"
                    className="w-16 h-16 rounded object-cover border border-[#E4E7EC] shrink-0"
                  />
                  <div className="min-w-0 text-xs">
                    <p className="font-semibold text-[#101828] truncate">Đã đọc thông tin tệp</p>
                    <p className="text-[11px] text-[#667085] mt-0.5 break-words">{imageMetaInfo}</p>
                  </div>
                </div>
              )}

              {imageMatches.length > 0 && (
                <div className="space-y-1.5">
                  <p className="text-xs font-semibold text-[#101828]">Gợi ý phù hợp trong danh mục:</p>
                  <div className="divide-y divide-[#E4E7EC] border border-[#E4E7EC] rounded-md max-h-52 overflow-y-auto">
                    {imageMatches.map((m) => (
                      <button
                        key={m.path + m.title}
                        type="button"
                        onClick={() => go(m.path)}
                        className="w-full text-left px-3 py-2.5 hover:bg-[#F5F7FA] cursor-pointer"
                      >
                        <p className="text-xs font-semibold text-[#101828]">{m.title}</p>
                        <p className="text-[11px] text-[#667085]">{m.subtitle}</p>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export function MobileBottomNav() {
  const { t, activeNav, navigate } = useApp();

  const items: { id: string; label: string; icon: typeof Home; path: string; active: boolean }[] = [
    { id: 'home', label: t.mobileNav.home, icon: Home, path: '/', active: activeNav === 'home' },
    { id: 'explore', label: t.mobileNav.explore, icon: Compass, path: '/shopping', active: ['mall', 'factory', 'shopping', 'services', 'space', 'rental', 'clearance'].includes(activeNav) },
    { id: 'ai', label: t.mobileNav.ai, icon: Sparkles, path: '/ai', active: activeNav === 'ai' },
    { id: 'activity', label: t.mobileNav.activity, icon: ClipboardList, path: '/orders', active: false },
    { id: 'account', label: t.mobileNav.account, icon: User, path: '/account', active: activeNav === 'business' },
  ];

  return (
    <nav
      aria-label="Mobile navigation"
      className="lg:hidden fixed bottom-0 inset-x-0 z-40 h-14 bg-white border-t border-[#E4E7EC] grid grid-cols-5"
    >
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => navigate(item.path)}
            className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium cursor-pointer ${
              item.active ? 'text-[#155EEF]' : 'text-[#667085]'
            }`}
          >
            <Icon className="w-4 h-4" />
            <span className="truncate">{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}

export function ModuleQuickIconStrip({ onSelect }: { onSelect: (nav: NavSection) => void }) {
  const { t, navigate } = useApp();
  const quick: { id: NavSection; label: string; desc: string; path: string }[] = [
    { id: 'mall', label: t.nav.mall, desc: 'Thương hiệu ủy quyền', path: '/mall' },
    { id: 'factory', label: t.nav.factory, desc: 'Giá xưởng & OEM/ODM', path: '/factory' },
    { id: 'services', label: t.nav.services, desc: '21 nhóm dịch vụ VP', path: '/services' },
    { id: 'space', label: t.nav.space, desc: 'Văn phòng & kho vận', path: '/space' },
    { id: 'rental', label: t.nav.rental, desc: 'Thuê máy in & laptop', path: '/rental' },
    { id: 'setup', label: t.nav.setup, desc: 'Setup VP trọn gói', path: '/setup' },
    { id: 'rfq', label: t.nav.rfq, desc: 'Mời thầu & báo giá', path: '/rfq' },
    { id: 'clearance', label: t.nav.clearance, desc: 'Thanh lý tuần hoàn', path: '/clearance' },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
      {quick.map((item) => (
        <button
          key={item.id}
          type="button"
          onClick={() => {
            onSelect(item.id);
            navigate(item.path);
          }}
          className="text-left p-3.5 bg-white border border-[#E4E7EC] rounded-lg hover:border-[#155EEF] transition-colors cursor-pointer group"
        >
          <LayoutGrid className="w-4 h-4 text-[#155EEF] mb-2" strokeWidth={1.75} />
          <div className="text-[13px] font-semibold text-[#101828] group-hover:text-[#155EEF] whitespace-nowrap truncate">
            {item.label}
          </div>
          <div className="text-[11px] text-[#667085] mt-0.5 truncate">{item.desc}</div>
        </button>
      ))}
    </div>
  );
}
