import { useState } from 'react';
import {
  Bell,
  Building2,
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
import { USER_ROLES } from '../data/seed';
import type { NavSection } from '../data/types';

export function AppHeader() {
  const {
    t,
    locale,
    setLocale,
    activeNav,
    setActiveNav,
    globalSearch,
    setGlobalSearch,
    cart,
    setCartOpen,
    setActivityOpen,
    notifications,
    markAllNotificationsRead,
    favorites,
    organizations,
    activeOrg,
    setActiveOrgId,
    activeRole,
    setActiveRole,
    activeRoleLabel,
  } = useApp();

  const [notifOpen, setNotifOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const unreadCount = notifications.filter((n) => !n.read).length;
  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0);

  const primaryDesktopNav: { id: NavSection; label: string }[] = [
    { id: 'home', label: t.nav.home },
    { id: 'mall', label: t.nav.mall },
    { id: 'factory', label: t.nav.factory },
    { id: 'shopping', label: t.nav.shopping },
    { id: 'services', label: t.nav.services },
    { id: 'space', label: t.nav.space },
    { id: 'rental', label: t.nav.rental },
    { id: 'rfq', label: t.nav.rfq },
    { id: 'clearance', label: t.nav.clearance },
    { id: 'business', label: t.nav.business },
  ];

  const secondaryDesktopLinks: { id: NavSection; label: string }[] = [
    { id: 'setup', label: t.nav.setup },
    { id: 'partner', label: t.nav.partner },
    { id: 'ai', label: t.nav.ai },
    { id: 'admin', label: t.nav.admin },
  ];

  const navigate = (nav: NavSection) => {
    setActiveNav(nav);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!globalSearch.trim()) return;
    navigate('shopping');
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
            onClick={() => navigate('home')}
            className="text-xl font-bold tracking-tight text-[#101828] whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1"
            aria-label="BIZBOX Home"
          >
            <span>BIZ</span>
            <span className="text-[#155EEF]">BOX</span>
          </button>

          {/* Global search */}
          <form onSubmit={handleSearchSubmit} className="hidden md:flex flex-1 max-w-xl items-center">
            <div className="relative w-full flex items-center">
              <Search className="w-4 h-4 text-[#667085] absolute left-3 pointer-events-none" />
              <input
                type="search"
                value={globalSearch}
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
            </div>
          </form>

          {/* Header actions */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => navigate('ai')}
              className="hidden sm:inline-flex items-center gap-1.5 h-9 px-3 text-xs font-medium text-[#155EEF] border border-[#155EEF]/30 rounded-md hover:bg-[#155EEF]/5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              {t.nav.ai}
            </button>

            <button
              type="button"
              onClick={() => setActivityOpen(true)}
              className="hidden sm:inline-flex items-center justify-center w-9 h-9 text-[#475467] hover:text-[#101828] hover:bg-[#F5F7FA] rounded-md transition-colors relative cursor-pointer"
              title="Yêu thích & Hoạt động"
              aria-label="Favorites and Activity"
            >
              <Heart className="w-4 h-4" />
              {favorites.length > 0 && (
                <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-[#FF7500]" />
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
                      Chuyển vai trò nhanh chỉ bật trong DEMO_MODE và bị vô hiệu hóa ở production.
                    </p>
                  </div>
                  <div className="pt-2 border-t border-[#E4E7EC] grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setActivityOpen(true);
                        setAccountOpen(false);
                      }}
                      className="h-8 text-xs font-medium border border-[#D0D5DD] rounded hover:bg-[#F5F7FA] cursor-pointer"
                    >
                      Đơn hàng & RFQ
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        navigate('admin');
                        setAccountOpen(false);
                      }}
                      className="h-8 text-xs font-medium bg-[#155EEF] text-white rounded hover:bg-[#104BC4] cursor-pointer"
                    >
                      Super Admin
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

        {/* Desktop clean module navigation bar */}
        <nav
          aria-label="Primary modules"
          className="hidden lg:block border-t border-[#E4E7EC] bg-white"
        >
          <div className="max-w-[1360px] mx-auto px-6 h-11 flex items-center justify-between gap-4">
            <div className="flex items-center gap-5 overflow-x-auto no-scrollbar">
              {primaryDesktopNav.map((item) => {
                const active = activeNav === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigate(item.id)}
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
              {secondaryDesktopLinks.map((item) => {
                const active = activeNav === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigate(item.id)}
                    className={`text-xs whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      active
                        ? 'text-[#155EEF] font-semibold'
                        : 'text-[#667085] hover:text-[#101828] font-medium'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>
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
              {[...primaryDesktopNav, ...secondaryDesktopLinks].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(item.id)}
                  className={`h-10 px-3 text-left text-xs font-medium rounded-md border ${
                    activeNav === item.id
                      ? 'border-[#155EEF] bg-[#155EEF]/5 text-[#155EEF]'
                      : 'border-[#E4E7EC] text-[#101828]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <div className="pt-2 border-t border-[#E4E7EC] flex items-center justify-between">
              <span className="text-xs text-[#667085]">Ngôn ngữ</span>
              <select
                value={locale}
                onChange={(e) => setLocale(e.target.value as typeof locale)}
                className="h-8 px-2 text-xs border border-[#D0D5DD] rounded bg-white"
              >
                {LOCALE_OPTIONS.map((opt) => (
                  <option key={opt.code} value={opt.code}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}
      </header>
    </>
  );
}

export function MobileBottomNav() {
  const { t, activeNav, setActiveNav, setActivityOpen } = useApp();

  const items: { id: string; label: string; icon: typeof Home; onClick: () => void; active: boolean }[] = [
    { id: 'home', label: t.mobileNav.home, icon: Home, onClick: () => setActiveNav('home'), active: activeNav === 'home' },
    { id: 'explore', label: t.mobileNav.explore, icon: Compass, onClick: () => setActiveNav('shopping'), active: ['mall', 'factory', 'shopping', 'services', 'space', 'rental', 'clearance'].includes(activeNav) },
    { id: 'ai', label: t.mobileNav.ai, icon: Sparkles, onClick: () => setActiveNav('ai'), active: activeNav === 'ai' },
    { id: 'activity', label: t.mobileNav.activity, icon: ClipboardList, onClick: () => setActivityOpen(true), active: false },
    { id: 'account', label: t.mobileNav.account, icon: User, onClick: () => setActiveNav('business'), active: ['business', 'partner', 'admin'].includes(activeNav) },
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
            onClick={() => {
              item.onClick();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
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
  const { t } = useApp();
  const quick: { id: NavSection; label: string; desc: string }[] = [
    { id: 'mall', label: t.nav.mall, desc: 'Thương hiệu ủy quyền' },
    { id: 'factory', label: t.nav.factory, desc: 'Giá xưởng & OEM/ODM' },
    { id: 'services', label: t.nav.services, desc: '21 nhóm dịch vụ VP' },
    { id: 'space', label: t.nav.space, desc: 'Văn phòng & kho vận' },
    { id: 'rental', label: t.nav.rental, desc: 'Thuê máy in & laptop' },
    { id: 'setup', label: t.nav.setup, desc: 'Setup VP trọn gói' },
    { id: 'rfq', label: t.nav.rfq, desc: 'Mời thầu & báo giá' },
    { id: 'clearance', label: t.nav.clearance, desc: 'Thanh lý tuần hoàn' },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
      {quick.map((item) => (
        <button
          key={item.id}
          type="button"
          onClick={() => onSelect(item.id)}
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
