import { useMemo, useState } from 'react';
import {
  Bell,
  Building2,
  ChevronDown,
  Compass,
  Heart,
  Home,
  LayoutGrid,
  Menu,
  Search,
  ShoppingCart,
  Sparkles,
  User,
  X,
  ClipboardList,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { LOCALE_OPTIONS } from '../lib/i18n';
import { PRODUCT_CATEGORIES, USER_ROLES } from '../data/seed';
import { runUniversalSearch } from '../lib/search';
import { slugify } from '../lib/router';
import type { NavSection } from '../data/types';

export function AppHeader() {
  const {
    t,
    locale,
    setLocale,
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
  } = useApp();

  const [notifOpen, setNotifOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);

  const unreadCount = notifications.filter((n) => !n.read).length;
  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0);

  const searchHits = useMemo(
    () =>
      runUniversalSearch(globalSearch, {
        ...catalog,
        rfqs,
      }).slice(0, 8),
    [globalSearch, catalog, rfqs]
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

  const secondaryDesktopLinks: { label: string; path: string }[] = [
    { label: 'Setup VP', path: '/setup' },
    { label: 'Công cụ', path: '/tools' },
    { label: 'Đối tác', path: '/partner' },
    { label: 'Quản trị', path: '/admin' },
  ];

  const go = (path: string) => {
    navigate(path);
    setMobileMenuOpen(false);
    setMegaOpen(false);
    setSearchFocused(false);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!globalSearch.trim()) return;
    addSearchHistory(globalSearch);
    setSearchFocused(false);
    navigate('/shopping');
  };

  return (
    <>
      {/* Slim DEMO_MODE disclosure banner */}
      <div className="bg-[#101828] text-white text-xs py-1.5 px-4">
        <div className="max-w-[1360px] mx-auto flex items-center justify-between gap-4">
          <p className="truncate">{t.demoBanner}</p>
          <div className="hidden sm:flex items-center gap-3 shrink-0">
            <span className="text-white/70">VND · Asia/Ho_Chi_Minh</span>
            <select
              aria-label="Language"
              value={locale}
              onChange={(e) => setLocale(e.target.value as typeof locale)}
              className="bg-transparent border border-white/25 rounded px-2 py-0.5 text-xs text-white focus:outline-none cursor-pointer"
            >
              {LOCALE_OPTIONS.map((opt) => (
                <option key={opt.code} value={opt.code} className="text-[#101828]">
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Main sticky enterprise header */}
      <header className="sticky top-0 z-40 bg-white border-b border-[#E4E7EC]">
        <div className="max-w-[1360px] mx-auto px-4 lg:px-6 h-16 flex items-center justify-between gap-4 lg:gap-6">
          {/* Wordmark */}
          <button
            type="button"
            onClick={() => go('/')}
            className="text-xl font-bold tracking-tight text-[#101828] whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-0.5"
            aria-label="BIZBOX Home"
          >
            <span>BIZ</span>
            <span className="text-[#155EEF]">BOX</span>
          </button>

          {/* Universal Search with live autocomplete dropdown */}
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
                className="w-full h-10 pl-9 pr-24 text-sm bg-[#F5F7FA] border border-[#D0D5DD] rounded-md text-[#101828] placeholder:text-[#667085] focus:bg-white focus:border-[#155EEF] focus:outline-none"
              />
              <button
                type="submit"
                className="absolute right-1.5 h-7 px-3 text-xs font-medium bg-[#155EEF] text-white rounded hover:bg-[#104BC4] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {t.searchCta}
              </button>
            </form>

            {searchFocused && (globalSearch.trim() || searchHistory.length > 0) && (
              <div className="absolute left-0 right-0 mt-1.5 bg-white border border-[#E4E7EC] rounded-lg shadow-lg z-50 overflow-hidden">
                {globalSearch.trim() ? (
                  searchHits.length === 0 ? (
                    <div className="px-4 py-3 text-xs text-[#667085]">
                      Không tìm thấy kết quả trực tiếp cho "{globalSearch}". Nhấn Enter để lọc trong sàn hoặc{' '}
                      <button type="button" onClick={() => go('/rfq')} className="text-[#155EEF] font-medium underline cursor-pointer">
                        gửi RFQ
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
                <Building2 className="w-3.5 h-3.5 text-[#155EEF]" />
                <span className="hidden lg:inline max-w-[116px] truncate">{activeRoleLabel}</span>
              </button>
              {accountOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white border border-[#E4E7EC] rounded-lg shadow-lg z-50 p-4 space-y-4">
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
                  <div className="pt-2 border-t border-[#E4E7EC] grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        go('/orders');
                        setAccountOpen(false);
                      }}
                      className="h-8 text-xs font-medium border border-[#D0D5DD] rounded hover:bg-[#F5F7FA] cursor-pointer"
                    >
                      Đơn hàng
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        go('/account');
                        setAccountOpen(false);
                      }}
                      className="h-8 text-xs font-medium bg-[#155EEF] text-white rounded hover:bg-[#104BC4] cursor-pointer"
                    >
                      Tài khoản & Dữ liệu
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

        {/* Desktop navigation strip with expandable Mega Category Menu */}
        <nav
          aria-label="Primary modules"
          className="hidden lg:block border-t border-[#E4E7EC] bg-white relative"
        >
          <div className="max-w-[1360px] mx-auto px-6 h-11 flex items-center justify-between gap-4">
            <div className="flex items-center gap-4 overflow-x-auto no-scrollbar">
              <button
                type="button"
                onClick={() => setMegaOpen((v) => !v)}
                className="h-8 px-2.5 text-xs font-semibold text-[#101828] bg-[#F5F7FA] border border-[#E4E7EC] rounded inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer hover:border-[#155EEF]"
              >
                <LayoutGrid className="w-3.5 h-3.5 text-[#155EEF]" />
                Danh mục
                <ChevronDown className="w-3 h-3" />
              </button>
              {primaryDesktopNav.map((item) => {
                const active = activeNav === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => go(item.path)}
                    className={`h-11 text-[13px] whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
                      active
                        ? 'border-[#155EEF] text-[#155EEF] font-semibold'
                        : 'border-transparent text-[#475467] hover:text-[#101828] font-medium'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
            <div className="flex items-center gap-4 shrink-0 border-l border-[#E4E7EC] pl-4">
              {secondaryDesktopLinks.map((item) => (
                <button
                  key={item.path}
                  type="button"
                  onClick={() => go(item.path)}
                  className="text-xs whitespace-nowrap shrink-0 text-[#667085] hover:text-[#101828] font-medium cursor-pointer"
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {megaOpen && (
            <div className="absolute left-0 right-0 bg-white border-b border-[#E4E7EC] shadow-lg z-40">
              <div className="max-w-[1360px] mx-auto px-6 py-6 grid grid-cols-12 gap-6">
                <div className="col-span-9">
                  <p className="text-xs font-bold text-[#101828] mb-3">25 danh mục sản phẩm doanh nghiệp</p>
                  <div className="grid grid-cols-3 lg:grid-cols-5 gap-2">
                    {PRODUCT_CATEGORIES.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => go(`/category/${slugify(cat)}`)}
                        className="text-left text-xs text-[#475467] hover:text-[#155EEF] py-1 cursor-pointer truncate"
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="col-span-3 border-l border-[#E4E7EC] pl-6 space-y-2 text-xs">
                  <p className="font-bold text-[#101828]">Lối tắt nhanh</p>
                  {[
                    { label: 'Cung ứng định kỳ & Mua chung', path: '/supply' },
                    { label: 'Sàn nhu cầu (Demand)', path: '/demand' },
                    { label: 'Office Setup Studio', path: '/setup' },
                    { label: 'Trung tâm Công cụ miễn phí', path: '/tools' },
                    { label: 'BIZBOX Journal', path: '/journal' },
                    { label: 'Bảng giá & Gói thuê bao', path: '/pricing' },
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
                type="submit"
                className="h-10 px-4 bg-[#155EEF] text-white text-xs font-medium rounded-md shrink-0"
              >
                {t.searchCta}
              </button>
            </form>
            <div className="grid grid-cols-2 gap-2">
              {[...primaryDesktopNav, ...secondaryDesktopLinks.map((s) => ({ id: 'home' as NavSection, label: s.label, path: s.path })), { id: 'home' as NavSection, label: 'Cung ứng định kỳ', path: '/supply' }, { id: 'home' as NavSection, label: 'Tài khoản', path: '/account' }].map((item) => (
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
