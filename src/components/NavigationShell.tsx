import { useMemo, useRef, useState } from 'react';
import {
  Bell,
  Camera,
  ChevronDown,
  Compass,
  Heart,
  Home,
  LayoutGrid,
  LogOut,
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
import { useAuth, type WorkspaceKey } from '../context/AuthContext';
import { isDemoMode } from '../lib/runtimeMode';
import { LOCALE_OPTIONS } from '../lib/i18n';
import { USER_ROLES } from '../data/seed';
import { PRODUCT_CATEGORIES_V4 } from '../data/catalogV4';
import { CITY_HUBS } from '../lib/geo';
import { runUniversalSearch } from '../lib/search';
import { slugify } from '../lib/router';
import { V122_TEXT } from '../lib/v122I18n';
import { I18N_MESSAGES } from '../lib/i18nEngine';
import { BRAND_ASSETS } from '../lib/brandAssets';
import { NAV_SHELL_COPY } from '../lib/navI18n';
import { getRoleGroupLabel, getRoleLabel } from '../lib/statusLabels';
import { getLocalizedCityHubLabel, getLocalizedProductCategoryName } from '../lib/demoDataI18n';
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

  const auth = useAuth();
  const demo = isDemoMode();
  const isSignedIn = auth.isAuthenticated;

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

  const canSwitchDemoRole = demo && Boolean(auth.authConfig?.demoRoleSwitchAllowed && auth.mode === 'DEMO_MODE');
  const authCopy =
    locale === 'en'
      ? {
          signIn: 'Sign in',
          register: 'Register',
          signOut: 'Sign out',
          signedOutToast: 'Signed out successfully.',
          personalAccount: 'Personal account',
          unverifiedAccount: 'Verification failed',
          noNotifications: 'No notifications yet.',
          roleLocked: 'Role is managed by your verified membership.',
          stagingBar: 'Live Staging · Connected to Supabase (live payments locked)',
          prodBar: 'BIZBOX 360 V26.2 · Live Pilot · Sample items marked clearly (no real charge on sample data)',
        }
      : locale === 'zh'
      ? {
          signIn: '登录',
          register: '注册',
          signOut: '退出登录',
          signedOutToast: '已退出当前会话。',
          personalAccount: '个人账户',
          unverifiedAccount: '权限验证失败',
          noNotifications: '暂无通知。',
          roleLocked: '角色由已验证的企业成员身份决定。',
          stagingBar: '联调环境 · 已连接真实数据库（实盘支付已锁定）',
          prodBar: 'BIZBOX 360 V26.2 · 试点运行 · 示例数据已明确标注（不产生真实扣款）',
        }
      : locale === 'ja'
      ? {
          signIn: 'ログイン',
          register: '新規登録',
          signOut: 'ログアウト',
          signedOutToast: 'ログアウトしました。',
          personalAccount: '個人アカウント',
          unverifiedAccount: '権限検証失敗',
          noNotifications: '通知はありません。',
          roleLocked: '役割は認証済み組織メンバーシップで管理されます。',
          stagingBar: '検証環境 · 実データベース接続中（実決済ロック中）',
          prodBar: 'BIZBOX 360 V26.2 · パイロット運用 · サンプルデータは明記（実課金なし）',
        }
      : locale === 'ko'
      ? {
          signIn: '로그인',
          register: '회원가입',
          signOut: '로그아웃',
          signedOutToast: '로그아웃되었습니다.',
          personalAccount: '개인 계정',
          unverifiedAccount: '권한 검증 실패',
          noNotifications: '알림이 없습니다.',
          roleLocked: '역할은 인증된 조직 멤버십으로 관리됩니다.',
          stagingBar: '연동 스테이징 · 실제 DB 연결됨 (실결제 잠금)',
          prodBar: 'BIZBOX 360 V26.2 · 라이브 파일럿 · 샘플 데이터 명확 표시 (실결제 불가)',
        }
      : {
          signIn: 'Đăng nhập',
          register: 'Đăng ký',
          signOut: 'Đăng xuất',
          signedOutToast: 'Đã đăng xuất khỏi tài khoản.',
          personalAccount: 'Tài khoản cá nhân',
          unverifiedAccount: 'Chưa xác minh được quyền',
          noNotifications: 'Chưa có thông báo nào.',
          roleLocked: 'Vai trò được xác thực theo tư cách thành viên doanh nghiệp.',
          stagingBar: 'Môi trường kết nối · Đã kết nối cơ sở dữ liệu thật (đã khóa thanh toán thật)',
          prodBar: 'BIZBOX 360 V26.2 · Vận hành thử nghiệm thực tế · Dữ liệu mẫu được đánh dấu rõ (không thu phí thật)',
        };

  const userInitials = useMemo(() => {
    const src = (auth.displayName || auth.user?.email || '').trim();
    if (!src) return 'U';
    const parts = src.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
    return src.slice(0, 2).toUpperCase();
  }, [auth.displayName, auth.user?.email]);

  const handleHeaderSignOut = async () => {
    setAccountOpen(false);
    setMobileMenuOpen(false);
    setNotifOpen(false);
    await auth.signOut();
    toast(authCopy.signedOutToast, 'info');
    navigate('/');
  };

  const allowWorkspaceLink = (ws?: WorkspaceKey) => {
    if (demo) return true;
    if (!isSignedIn) return false;
    if (!ws) return true;
    return auth.canAccessWorkspace(ws);
  };

  const unreadCount = isSignedIn || demo ? notifications.filter((n) => !n.read).length : 0;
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
  const nc = NAV_SHELL_COPY[locale] ?? NAV_SHELL_COPY.vi;
  const localizedActiveRoleLabel = getRoleLabel(activeRole, locale) || activeRoleLabel;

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
        {
          label:
            locale === 'en' ? 'About BIZBOX 360' : locale === 'zh' ? '关于 BIZBOX 360' : locale === 'ja' ? 'BIZBOX 360 について' : locale === 'ko' ? 'BIZBOX 360 소개' : 'Giới thiệu BIZBOX 360',
          path: '/gioi-thieu',
        },
        {
          label:
            locale === 'en' ? 'Business Wiki & Help' : locale === 'zh' ? '企业百科与帮助' : locale === 'ja' ? 'ビジネスWiki・ヘルプ' : locale === 'ko' ? '비즈니스 위키 · 도움말' : 'Wiki & Hỗ trợ',
          path: '/wiki',
        },
        { label: nc.labels.directory, path: '/directory' },
        { label: nc.labels.industries, path: '/industries' },
        { label: nc.labels.universe, path: '/universe' },
        { label: nc.labels.brands, path: '/brands' },
        { label: nc.labels.entrepreneurs, path: '/entrepreneurs' },
        { label: nc.labels.factories, path: '/factories' },
        { label: nc.labels.distributionAtlas, path: '/distribution-atlas' },
        { label: nc.labels.geography, path: '/geography' },
        { label: nc.labels.atlas, path: '/atlas' },
        { label: nc.labels.nearMe, path: '/near-me' },
        { label: nc.labels.search, path: '/search' },
        ...(allowWorkspaceLink('company_studio')
          ? [
              { label: nc.labels.companyOnboarding, path: '/company-onboarding' },
              { label: nc.labels.companyStudio, path: '/company-studio' },
            ]
          : []),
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
        { label: nc.labels.trade, path: '/trade' },
        { label: t.nav.rfq, path: '/rfq' },
        { label: nc.labels.demand, path: '/demand' },
        { label: nc.labels.supply, path: '/supply' },
        { label: nc.labels.referrals, path: '/referrals' },
        { label: nc.labels.exhibitions, path: '/exhibitions' },
        { label: nc.labels.solutionsMarketplace, path: '/solutions-marketplace' },
        { label: nc.labels.matching, path: '/matching' },
      ],
    },
    {
      id: 'network',
      label: navShort.network,
      path: '/network',
      items: [
        { label: t.nav.networkGrowth || v122.pillars.network, path: '/network-growth' },
        { label: v122.pillars.trust, path: '/trust-v2' },
        { label: nc.labels.network, path: '/network' },
        { label: nc.labels.clubs, path: '/clubs' },
        { label: nc.labels.contactSpheres, path: '/contact-spheres' },
        { label: nc.labels.productSpheres, path: '/product-spheres' },
        { label: nc.labels.powerTeams, path: '/power-teams' },
        { label: nc.labels.meetings, path: '/meetings' },
        { label: nc.labels.trust, path: '/trust' },
        { label: nc.labels.interlink, path: '/interlink' },
      ],
    },
    {
      id: 'events_community',
      label: navShort.community,
      path: '/community-events',
      alignRight: true,
      items: [
        { label: t.nav.communityEvents || v122.pillars.community, path: '/community-events' },
        { label: nc.labels.events, path: '/events' },
        { label: nc.labels.eventsCalendar, path: '/events/calendar' },
        { label: nc.labels.eventsMap, path: '/events/map' },
        { label: nc.labels.eventStudio, path: '/event-studio' },
        { label: nc.labels.megaDay, path: '/mega-day' },
        { label: nc.labels.community, path: '/community' },
        { label: nc.labels.campaigns, path: '/campaigns' },
        { label: nc.labels.volunteer, path: '/volunteer' },
        { label: nc.labels.contributions, path: '/contributions' },
        { label: nc.labels.impactPassport, path: '/impact-passport' },
        { label: nc.labels.awards, path: '/awards' },
      ],
    },
    ...(demo || isSignedIn
      ? (() => {
          const wsItems: { label: string; path: string }[] = [];
          if (allowWorkspaceLink('revenue_fund')) wsItems.push({ label: t.nav.revenueFund || v122.pillars.bi, path: '/revenue-fund' });
          if (allowWorkspaceLink('command_center')) wsItems.push({ label: nc.labels.commandCenter, path: '/command-center' });
          if (allowWorkspaceLink('inbox')) wsItems.push({ label: nc.labels.inbox, path: '/inbox' });
          if (allowWorkspaceLink('buyer')) {
            wsItems.push({ label: nc.labels.approvals, path: '/approvals' });
            wsItems.push({ label: t.nav.business, path: '/business' });
            wsItems.push({ label: nc.labels.buyer, path: '/buyer' });
          }
          if (allowWorkspaceLink('seller')) wsItems.push({ label: nc.labels.seller, path: '/seller' });
          if (allowWorkspaceLink('crm')) wsItems.push({ label: nc.labels.crm, path: '/crm' });
          if (allowWorkspaceLink('account')) {
            wsItems.push({ label: nc.labels.rewards, path: '/rewards' });
            wsItems.push({ label: nc.labels.fund, path: '/fund' });
            wsItems.push({ label: nc.labels.insights, path: '/insights' });
            wsItems.push({ label: nc.labels.templates, path: '/templates' });
            wsItems.push({ label: t.nav.superId || I18N_MESSAGES[locale].authentication.superId, path: '/super-id' });
          }
          if (allowWorkspaceLink('integrations')) {
            wsItems.push({ label: nc.labels.integrations, path: '/integrations' });
            wsItems.push({
              label:
                locale === 'en'
                  ? 'Integration Control'
                  : locale === 'zh'
                  ? '集成控制中心'
                  : locale === 'ja'
                  ? '連携制御センター'
                  : locale === 'ko'
                  ? '연동 제어 센터'
                  : 'Kiểm soát tích hợp',
              path: '/integration-control',
            });
            wsItems.push({ label: nc.labels.entitlements, path: '/entitlements' });
          }
          if (allowWorkspaceLink('admin_data')) {
            wsItems.push({ label: t.nav.dataAcquisition || nc.labels.adminData, path: '/data-acquisition' });
            wsItems.push({ label: nc.labels.adminData, path: '/admin/data' });
          }
          if (allowWorkspaceLink('readiness')) {
            wsItems.push({ label: t.nav.readiness || I18N_MESSAGES[locale].administration.readiness, path: '/readiness' });
          }
          if (allowWorkspaceLink('governance')) {
            wsItems.push({ label: nc.labels.governance, path: '/governance' });
          }
          if (allowWorkspaceLink('admin')) {
            wsItems.push({ label: t.nav.admin, path: '/admin' });
          }
          return wsItems.length > 0
            ? [
                {
                  id: 'workspace',
                  label: navShort.workspace,
                  path: wsItems[0].path,
                  alignRight: true,
                  items: wsItems,
                },
              ]
            : [];
        })()
      : []),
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
      toast(nc.voice.unsupported, 'warning');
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
          toast(nc.voice.captured(transcript), 'success');
          navigate('/search');
        }
      };
      rec.onerror = () => {
        toast(nc.voice.noAudio, 'warning');
      };
      rec.onend = () => {
        setListening(false);
      };
      rec.start();
    } catch {
      setListening(false);
      toast(nc.voice.micFailed, 'warning');
    }
  };

  const handleImagePicked = (file: File | null) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast(nc.imageSearch.invalidType, 'warning');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast(nc.imageSearch.tooLarge, 'warning');
      return;
    }
    if (imagePreviewUrl) URL.revokeObjectURL(imagePreviewUrl);
    const url = URL.createObjectURL(file);
    setImagePreviewUrl(url);

    // Heuristic local keyword match from filename (honest local demo search, never fake AI vision)
    const rawTokens = file.name
      .replace(/\.[a-z0-9]+$/i, '')
      .split(/[-_\s.]+/)
      .map((s) => s.trim().toLowerCase())
      .filter((s) => s.length >= 2);

    setImageMetaInfo(nc.imageSearch.metaLine(file.name, (file.size / 1024).toFixed(0)));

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
      catalog.products.slice(0, 4).forEach((p) => {
        matched.push({
          title: p.name,
          subtitle: nc.imageSearch.fallbackSubtitle(getLocalizedProductCategoryName(p.category, locale, p.category)),
          path: `/product/${p.slug}`,
        });
      });
    }
    setImageMatches(matched);
  };

  return (
    <>
      {/* Slim runtime / disclosure banner */}
      <div className="bg-[#101828] text-white text-xs py-1.5 px-4">
        <div className="max-w-[1360px] mx-auto flex items-center justify-between gap-4">
          <p className="truncate">
            {auth.mode === 'DEMO_MODE'
              ? t.demoBanner
              : auth.mode === 'CONNECTED_STAGING'
              ? authCopy.stagingBar
              : authCopy.prodBar}
          </p>
          <div className="hidden sm:flex items-center gap-3 shrink-0">
            <span className="text-white/70">{displayCurrency} · {timeZone}</span>
            <select
              aria-label={nc.aria.language}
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
            aria-label={nc.aria.brandHome}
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
              aria-label={nc.aria.selectRegion}
              value={selectedCityId}
              onChange={(e) => {
                setSelectedCityId(e.target.value);
                const hub = CITY_HUBS.find((c) => c.id === e.target.value);
                if (hub) toast(nc.regionSetToast(getLocalizedCityHubLabel(hub.id, locale, hub.label)), 'info');
              }}
              className="bg-transparent font-medium text-[#101828] focus:outline-none cursor-pointer"
            >
              {CITY_HUBS.map((hub) => (
                <option key={hub.id} value={hub.id}>
                  {getLocalizedCityHubLabel(hub.id, locale, hub.shortLabel)}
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
                  title={nc.tooltips.voiceSearch}
                  aria-label={nc.aria.voiceSearch}
                  className={`w-7 h-7 rounded flex items-center justify-center cursor-pointer transition-colors ${
                    listening ? 'bg-[#FF7500] text-white' : 'text-[#475467] hover:bg-[#E4E7EC]'
                  }`}
                >
                  <Mic className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setImageSearchOpen(true)}
                  title={nc.tooltips.imageSearch}
                  aria-label={nc.aria.imageSearch}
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
                      {nc.searchDropdown.noMatchPrefix} &ldquo;{globalSearch}&rdquo; —{' '}
                      <button type="button" onClick={() => go('/one-request')} className="text-[#155EEF] font-medium underline cursor-pointer">
                        {nc.searchDropdown.noMatchLink}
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
                    <p className="text-[11px] font-medium text-[#667085] px-1">{nc.searchDropdown.recentHeading}</p>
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

          {/* Header actions — Strict V20 Auth visibility */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => go('/ai')}
              className="hidden sm:inline-flex items-center gap-1.5 h-9 px-3 text-xs font-medium text-[#155EEF] border border-[#155EEF]/30 rounded-md hover:bg-[#155EEF]/5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              {t.nav.ai}
            </button>

            {isSignedIn && (
              <>
                <button
                  type="button"
                  onClick={() => go('/favorites')}
                  className="hidden sm:inline-flex items-center justify-center w-9 h-9 text-[#475467] hover:text-[#101828] hover:bg-[#F5F7FA] rounded-md transition-colors relative cursor-pointer"
                  title={nc.tooltips.favorites}
                  aria-label={nc.aria.favorites}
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
                    aria-label={nc.aria.notifications}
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
                        <span className="text-sm font-semibold text-[#101828]">{nc.notifications.title}</span>
                        {notifications.length > 0 && (
                          <button
                            type="button"
                            onClick={markAllNotificationsRead}
                            className="text-xs text-[#155EEF] hover:underline cursor-pointer"
                          >
                            {nc.notifications.markRead}
                          </button>
                        )}
                      </div>
                      <div className="divide-y divide-[#E4E7EC] max-h-72 overflow-y-auto">
                        {notifications.length === 0 ? (
                          <div className="px-4 py-6 text-center text-xs text-[#667085]">
                            {authCopy.noNotifications}
                          </div>
                        ) : (
                          notifications.map((n) => (
                            <div key={n.id} className={`px-4 py-3 text-xs ${n.read ? 'text-[#667085]' : 'text-[#101828] bg-[#F5F7FA]/60'}`}>
                              <p className="font-medium leading-snug">{n.title}</p>
                              <p className="text-[11px] text-[#667085] mt-1">{n.time}</p>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </>
            )}

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="inline-flex items-center gap-1.5 h-9 px-3 bg-[#101828] text-white text-xs font-medium rounded-md hover:bg-[#1D2939] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              aria-label={nc.aria.openCart}
            >
              <ShoppingCart className="w-4 h-4" />
              <span className="hidden sm:inline">{t.actions.cart}</span>
              <span className="font-mono tabular-nums text-[#FF7500]">{cartCount}</span>
            </button>

            {!isSignedIn ? (
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => go('/login')}
                  className="h-9 px-2.5 text-xs font-medium text-[#101828] border border-[#D0D5DD] rounded-md hover:bg-[#F5F7FA] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {authCopy.signIn}
                </button>
                <button
                  type="button"
                  onClick={() => go('/register')}
                  className="h-9 px-2.5 text-xs font-semibold bg-[#155EEF] text-white rounded-md hover:bg-[#104BC4] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {authCopy.register}
                </button>
              </div>
            ) : (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setAccountOpen((v) => !v);
                    setNotifOpen(false);
                  }}
                  className="inline-flex items-center gap-1.5 h-9 px-2.5 border border-[#D0D5DD] rounded-md text-xs font-medium text-[#101828] hover:bg-[#F5F7FA] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  aria-label={nc.aria.orgSwitcher}
                >
                  <span className="w-6 h-6 rounded-full bg-[#155EEF] text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                    {userInitials}
                  </span>
                  <span className="hidden lg:inline max-w-[128px] truncate">
                    {auth.displayName || auth.user?.email}
                  </span>
                </button>
                {accountOpen && (
                  <div className="absolute right-0 mt-2 w-80 bg-white border border-[#E4E7EC] rounded-lg shadow-lg z-50 p-4 space-y-4">
                    <div className="flex items-center gap-3 pb-3 border-b border-[#E4E7EC]">
                      <span className="w-10 h-10 rounded-full bg-[#155EEF] text-white text-sm font-bold flex items-center justify-center shrink-0">
                        {userInitials}
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[#101828] truncate">
                          {auth.displayName || auth.user?.email}
                        </p>
                        {auth.user?.email && auth.displayName && (
                          <p className="text-[11px] text-[#667085] truncate">{auth.user.email}</p>
                        )}
                        <p className={`text-[11px] font-medium truncate ${!demo && auth.authVerificationError ? 'text-[#B42318]' : 'text-[#155EEF]'}`}>
                          {!demo && auth.authVerificationError
                            ? authCopy.unverifiedAccount
                            : auth.activeMembership?.organization?.trading_name ||
                              auth.activeMembership?.organization?.legal_name ||
                              authCopy.personalAccount}
                          {!demo && auth.activeMembership
                            ? ` · ${locale === 'vi' ? auth.activeMembership.role_name_vi || auth.activeMembership.role_code : auth.activeMembership.role_name_en || auth.activeMembership.role_code}${auth.isPlatformAdmin ? (auth.mfaVerifiedAal2 ? ' · AAL2' : ' · AAL1') : ''}`
                            : demo && localizedActiveRoleLabel
                            ? ` · ${localizedActiveRoleLabel}`
                            : ''}
                        </p>
                      </div>
                    </div>

                    {demo ? (
                      organizations.length > 0 && (
                        <div>
                          <label className="block text-xs font-semibold text-[#101828] mb-1.5">
                            {nc.account.orgLabel}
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
                      )
                    ) : (
                      auth.memberships.length > 0 && (
                        <div>
                          <label className="block text-xs font-semibold text-[#101828] mb-1.5">
                            {nc.account.orgLabel}
                          </label>
                          <select
                            value={auth.activeOrgId || ''}
                            onChange={(e) => auth.setActiveOrgId(e.target.value)}
                            className="w-full h-9 px-2.5 text-xs border border-[#D0D5DD] rounded-md bg-white text-[#101828]"
                          >
                            {auth.memberships.map((m) => (
                              <option key={m.id} value={m.org_id}>
                                {m.organization?.trading_name || m.organization?.legal_name || m.org_id}
                              </option>
                            ))}
                          </select>
                        </div>
                      )
                    )}

                    {canSwitchDemoRole ? (
                      <div>
                        <label className="block text-xs font-semibold text-[#101828] mb-1.5">
                          {nc.account.roleLabel(USER_ROLES.length)}
                        </label>
                        <select
                          value={activeRole}
                          onChange={(e) => setActiveRole(e.target.value as typeof activeRole)}
                          className="w-full h-9 px-2.5 text-xs border border-[#D0D5DD] rounded-md bg-white text-[#101828]"
                        >
                          {USER_ROLES.map((r) => (
                            <option key={r.id} value={r.id}>
                              [{getRoleGroupLabel(r.group, locale)}] {getRoleLabel(r.id, locale)}
                            </option>
                          ))}
                        </select>
                        <p className="text-[11px] text-[#667085] mt-1">{nc.account.roleNote}</p>
                      </div>
                    ) : (
                      <div className="p-2.5 rounded-md bg-[#F5F7FA] border border-[#E4E7EC] text-[11px] text-[#475467]">
                        {authCopy.roleLocked}
                      </div>
                    )}

                    <div className="pt-2 border-t border-[#E4E7EC] space-y-2">
                      <p className="text-[11px] font-semibold text-[#667085]">{nc.account.switchWorkspace}</p>
                      <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                        {[
                          { label: nc.labels.commandCenter, path: '/command-center', ws: 'command_center' as WorkspaceKey },
                          { label: nc.labels.buyer, path: '/buyer', ws: 'buyer' as WorkspaceKey },
                          { label: nc.labels.seller, path: '/seller', ws: 'seller' as WorkspaceKey },
                          { label: nc.labels.affiliate, path: '/affiliate', ws: 'affiliate' as WorkspaceKey },
                          { label: nc.labels.ads, path: '/ads', ws: 'ads' as WorkspaceKey },
                          { label: t.nav.revenueFund || v122.pillars.bi, path: '/revenue-fund', ws: 'revenue_fund' as WorkspaceKey },
                          { label: t.nav.dataAcquisition || nc.labels.adminData, path: '/data-acquisition', ws: 'admin_data' as WorkspaceKey },
                          { label: t.nav.readiness || I18N_MESSAGES[locale].administration.readiness, path: '/readiness', ws: 'readiness' as WorkspaceKey },
                          { label: nc.labels.adminTower, path: '/admin', ws: 'admin' as WorkspaceKey },
                        ]
                          .filter((ws) => allowWorkspaceLink(ws.ws))
                          .map((ws) => (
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

                    <div className="pt-2 border-t border-[#E4E7EC] grid grid-cols-3 gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          go('/orders');
                          setAccountOpen(false);
                        }}
                        className="h-8 text-xs font-medium border border-[#D0D5DD] rounded hover:bg-[#F5F7FA] cursor-pointer"
                      >
                        {nc.account.orders}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          go('/account');
                          setAccountOpen(false);
                        }}
                        className="h-8 text-xs font-medium bg-[#155EEF] text-white rounded hover:bg-[#104BC4] cursor-pointer"
                      >
                        {nc.account.account}
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleHeaderSignOut()}
                        className="h-8 text-xs font-medium border border-[#FECACA] text-[#B42318] rounded hover:bg-[#FEF2F2] inline-flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <LogOut className="w-3 h-3" />
                        {authCopy.signOut}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="lg:hidden inline-flex items-center justify-center w-9 h-9 text-[#101828] hover:bg-[#F5F7FA] rounded-md cursor-pointer"
              aria-label={nc.aria.toggleMenu}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Desktop navigation strip — clean, single-row, non-overflowing */}
        <nav
          aria-label={nc.aria.primaryNav}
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
                onClick={() => go('/gioi-thieu')}
                className="text-xs font-semibold text-[#101828] hover:text-[#155EEF] whitespace-nowrap shrink-0 cursor-pointer"
              >
                {locale === 'en' ? 'About' : locale === 'zh' ? '介绍' : locale === 'ja' ? '紹介' : locale === 'ko' ? '소개' : 'Giới thiệu'}
              </button>
              <button
                type="button"
                onClick={() => go('/wiki')}
                className="text-xs font-medium text-[#475467] hover:text-[#155EEF] whitespace-nowrap shrink-0 cursor-pointer"
              >
                {locale === 'en' ? 'Wiki / Help' : locale === 'zh' ? '百科/帮助' : locale === 'ja' ? 'Wiki' : locale === 'ko' ? '위키/도움말' : 'Wiki'}
              </button>
              <button
                type="button"
                onClick={() => go('/vn-korea')}
                className="text-xs font-semibold text-[#FF7500] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                {nc.topShortcuts.vnKorea}
              </button>
              <button
                type="button"
                onClick={() => go('/one-request')}
                className="text-xs font-semibold text-[#155EEF] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                {nc.topShortcuts.oneRequest}
              </button>
              <button
                type="button"
                onClick={() => go('/near-me')}
                className="text-xs font-medium text-[#475467] hover:text-[#101828] whitespace-nowrap shrink-0 cursor-pointer"
              >
                {nc.topShortcuts.nearMe}
              </button>
            </div>
          </div>

          {megaOpen && (
            <div className="absolute left-0 right-0 bg-white border-b border-[#E4E7EC] shadow-lg z-40">
              <div className="max-w-[1360px] mx-auto px-6 py-6 grid grid-cols-12 gap-6">
                <div className="col-span-9">
                  <p className="text-xs font-bold text-[#101828] mb-3">{nc.megaMenu.categoriesHeading}</p>
                  <div className="grid grid-cols-3 lg:grid-cols-5 gap-2">
                    {PRODUCT_CATEGORIES_V4.map((cat) => (
                      <button
                        key={cat.slug}
                        type="button"
                        onClick={() => go(`/category/${slugify(cat.nameEn)}`)}
                        className="text-left text-xs text-[#475467] hover:text-[#155EEF] py-1 cursor-pointer truncate"
                      >
                        {getLocalizedProductCategoryName(cat.slug, locale, cat.name)}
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
                  <p className="font-bold text-[#101828]">{nc.megaMenu.ecosystemHeading}</p>
                  {[
                    { label: t.nav.officeSpace || v122.pillars.space, path: '/office-space' },
                    { label: t.nav.trustV2 || v122.pillars.trust, path: '/trust-v2' },
                    { label: t.nav.communityEvents || v122.pillars.community, path: '/community-events' },
                    ...(allowWorkspaceLink('revenue_fund') ? [{ label: t.nav.revenueFund || v122.pillars.bi, path: '/revenue-fund' }] : []),
                    { label: t.nav.commerce || v122.pillars.trade, path: '/commerce' },
                    ...(allowWorkspaceLink('admin_data') ? [{ label: t.nav.dataAcquisition || nc.labels.adminData, path: '/data-acquisition' }] : []),
                    { label: t.nav.networkGrowth || v122.pillars.network, path: '/network-growth' },
                    ...(allowWorkspaceLink('account') ? [{ label: t.nav.superId || I18N_MESSAGES[locale].authentication.superId, path: '/super-id' }] : []),
                    ...(allowWorkspaceLink('readiness') ? [{ label: t.nav.readiness || I18N_MESSAGES[locale].administration.readiness, path: '/readiness' }] : []),
                    ...(allowWorkspaceLink('integrations')
                      ? [
                          {
                            label:
                              locale === 'en'
                                ? 'Integration Control'
                                : locale === 'zh'
                                ? '集成控制中心'
                                : locale === 'ja'
                                ? '連携制御センター'
                                : locale === 'ko'
                                ? '연동 제어 센터'
                                : 'Kiểm soát tích hợp',
                            path: '/integration-control',
                          },
                        ]
                      : []),
                    { label: nc.labels.matching, path: '/matching' },
                    ...(allowWorkspaceLink('governance') ? [{ label: nc.labels.governance, path: '/governance' }] : []),
                    { label: nc.labels.industries, path: '/industries' },
                    { label: nc.labels.universe, path: '/universe' },
                    { label: nc.labels.brands, path: '/brands' },
                    { label: nc.labels.geography, path: '/geography' },
                    { label: nc.labels.insights, path: '/insights' },
                    { label: nc.labels.templates, path: '/templates' },
                    ...(allowWorkspaceLink('admin_data') ? [{ label: nc.labels.adminData, path: '/admin/data' }] : []),
                    ...(allowWorkspaceLink('command_center') ? [{ label: nc.labels.commandCenter, path: '/command-center' }] : []),
                    ...(allowWorkspaceLink('inbox') ? [{ label: nc.labels.inbox, path: '/inbox' }] : []),
                    { label: nc.labels.search, path: '/search' },
                    { label: nc.labels.trust, path: '/trust' },
                    { label: nc.labels.events, path: '/events' },
                    { label: nc.labels.community, path: '/community' },
                    ...(allowWorkspaceLink('admin') ? [{ label: nc.labels.adminTower, path: '/admin' }] : []),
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
                aria-label={nc.aria.voiceSearch}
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
            {!isSignedIn ? (
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => go('/login')}
                  className="h-10 px-3 text-xs font-semibold rounded-md border border-[#D0D5DD] text-[#101828]"
                >
                  {authCopy.signIn}
                </button>
                <button
                  type="button"
                  onClick={() => go('/register')}
                  className="h-10 px-3 text-xs font-semibold rounded-md bg-[#155EEF] text-white"
                >
                  {authCopy.register}
                </button>
              </div>
            ) : (
              <div className="p-3 rounded-lg bg-[#F5F7FA] border border-[#E4E7EC] flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#101828] truncate">
                    {auth.displayName || auth.user?.email}
                  </p>
                  <p className={`text-[11px] truncate ${!demo && auth.authVerificationError ? 'text-[#B42318] font-medium' : 'text-[#667085]'}`}>
                    {!demo && auth.authVerificationError
                      ? authCopy.unverifiedAccount
                      : auth.activeMembership?.organization?.trading_name ||
                        auth.activeMembership?.organization?.legal_name ||
                        authCopy.personalAccount}
                    {!demo && auth.activeMembership && auth.isPlatformAdmin
                      ? ` · ${auth.effectiveRoleCode}${auth.mfaVerifiedAal2 ? ' · AAL2' : ' · AAL1'}`
                      : ''}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void handleHeaderSignOut()}
                  className="h-8 px-2.5 text-xs font-medium border border-[#FECACA] text-[#B42318] bg-white rounded inline-flex items-center gap-1 shrink-0"
                >
                  <LogOut className="w-3 h-3" />
                  {authCopy.signOut}
                </button>
              </div>
            )}

            <div className="grid grid-cols-2 gap-2">
              {[
                {
                  id: 'home' as NavSection,
                  label: locale === 'en' ? 'About BIZBOX 360' : locale === 'zh' ? '平台介绍' : locale === 'ja' ? 'ご紹介' : locale === 'ko' ? '소개' : 'Giới thiệu',
                  path: '/gioi-thieu',
                },
                {
                  id: 'home' as NavSection,
                  label: locale === 'en' ? 'Wiki & Help' : locale === 'zh' ? '百科与帮助' : locale === 'ja' ? 'Wiki・ヘルプ' : locale === 'ko' ? '위키 · 도움말' : 'Wiki & Hỗ trợ',
                  path: '/wiki',
                },
                ...(allowWorkspaceLink('command_center') ? [{ id: 'home' as NavSection, label: nc.labels.commandCenter, path: '/command-center' }] : []),
                ...(allowWorkspaceLink('inbox') ? [{ id: 'home' as NavSection, label: nc.labels.inbox, path: '/inbox' }] : []),
                { id: 'home' as NavSection, label: nc.labels.search, path: '/search' },
                ...(allowWorkspaceLink('integrations') ? [{ id: 'home' as NavSection, label: nc.labels.integrations, path: '/integrations' }] : []),
                ...(allowWorkspaceLink('integrations') ? [{ id: 'home' as NavSection, label: nc.labels.entitlements, path: '/entitlements' }] : []),
                { id: 'home' as NavSection, label: nc.labels.trust, path: '/trust' },
                ...(allowWorkspaceLink('account') ? [{ id: 'home' as NavSection, label: nc.labels.rewards, path: '/rewards' }] : []),
                ...(allowWorkspaceLink('account') ? [{ id: 'home' as NavSection, label: nc.labels.fund, path: '/fund' }] : []),
                { id: 'home' as NavSection, label: nc.labels.events, path: '/events' },
                { id: 'home' as NavSection, label: nc.labels.megaDay, path: '/mega-day' },
                { id: 'home' as NavSection, label: nc.labels.community, path: '/community' },
                { id: 'home' as NavSection, label: nc.labels.interlink, path: '/interlink' },
                { id: 'home' as NavSection, label: nc.labels.directory, path: '/directory' },
                { id: 'home' as NavSection, label: nc.labels.atlas, path: '/atlas' },
                { id: 'home' as NavSection, label: nc.labels.trade, path: '/trade' },
                { id: 'home' as NavSection, label: nc.labels.referrals, path: '/referrals' },
                { id: 'home' as NavSection, label: nc.labels.network, path: '/network' },
                { id: 'home' as NavSection, label: nc.labels.contactSpheres, path: '/contact-spheres' },
                { id: 'home' as NavSection, label: nc.labels.powerTeams, path: '/power-teams' },
                { id: 'home' as NavSection, label: nc.labels.clubs, path: '/clubs' },
                ...primaryDesktopNav.filter((p) => p.id !== 'business' || allowWorkspaceLink('buyer')),
                ...secondaryDesktopLinks
                  .filter((s) => s.path !== '/revenue-fund' || allowWorkspaceLink('revenue_fund'))
                  .map((s) => ({ id: 'home' as NavSection, label: s.label, path: s.path })),
                { id: 'home' as NavSection, label: nc.labels.industries, path: '/industries' },
                { id: 'home' as NavSection, label: nc.labels.universe, path: '/universe' },
                { id: 'home' as NavSection, label: nc.labels.brands, path: '/brands' },
                { id: 'home' as NavSection, label: nc.labels.entrepreneurs, path: '/entrepreneurs' },
                { id: 'home' as NavSection, label: nc.labels.factories, path: '/factories' },
                { id: 'home' as NavSection, label: nc.labels.distributionAtlas, path: '/distribution-atlas' },
                { id: 'home' as NavSection, label: nc.labels.geography, path: '/geography' },
                { id: 'home' as NavSection, label: nc.labels.templates, path: '/templates' },
                { id: 'home' as NavSection, label: nc.labels.insights, path: '/insights' },
                { id: 'home' as NavSection, label: t.nav.commerce || v122.pillars.trade, path: '/commerce' },
                ...(allowWorkspaceLink('admin_data') ? [{ id: 'home' as NavSection, label: t.nav.dataAcquisition || nc.labels.adminData, path: '/data-acquisition' }] : []),
                { id: 'home' as NavSection, label: t.nav.networkGrowth || v122.pillars.network, path: '/network-growth' },
                ...(allowWorkspaceLink('admin_data') ? [{ id: 'home' as NavSection, label: nc.labels.adminData, path: '/admin/data' }] : []),
                ...(allowWorkspaceLink('account') ? [{ id: 'home' as NavSection, label: t.nav.superId || I18N_MESSAGES[locale].authentication.superId, path: '/super-id' }] : []),
                ...(allowWorkspaceLink('readiness') ? [{ id: 'home' as NavSection, label: t.nav.readiness || I18N_MESSAGES[locale].administration.readiness, path: '/readiness' }] : []),
                ...(allowWorkspaceLink('integrations')
                  ? [
                      {
                        id: 'home' as NavSection,
                        label:
                          locale === 'en'
                            ? 'Integration Control'
                            : locale === 'zh'
                            ? '集成控制中心'
                            : locale === 'ja'
                            ? '連携制御センター'
                            : locale === 'ko'
                            ? '연동 제어 센터'
                            : 'Kiểm soát tích hợp',
                        path: '/integration-control',
                      },
                    ]
                  : []),
                { id: 'home' as NavSection, label: nc.labels.matching, path: '/matching' },
                ...(allowWorkspaceLink('governance') ? [{ id: 'home' as NavSection, label: nc.labels.governance, path: '/governance' }] : []),
                ...(allowWorkspaceLink('admin') ? [{ id: 'home' as NavSection, label: t.nav.admin, path: '/admin' }] : []),
                ...(allowWorkspaceLink('account') ? [{ id: 'home' as NavSection, label: nc.labels.account, path: '/account' }] : []),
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
                <h2 className="text-sm font-bold text-[#101828]">{nc.imageSearch.title}</h2>
                <p className="text-[11px] text-[#667085] mt-0.5">{nc.imageSearch.subtitle}</p>
              </div>
              <button
                type="button"
                onClick={() => setImageSearchOpen(false)}
                className="text-[#667085] hover:text-[#101828] cursor-pointer"
                aria-label={nc.aria.close}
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
                <span className="font-semibold text-[#101828]">{nc.imageSearch.pickBtn}</span>
                <span>{nc.imageSearch.exampleHint}</span>
              </button>

              {imagePreviewUrl && (
                <div className="flex items-center gap-3 p-3 bg-[#F5F7FA] border border-[#E4E7EC] rounded-md">
                  <img
                    src={imagePreviewUrl}
                    alt={nc.imageSearch.previewAlt}
                    className="w-16 h-16 rounded object-cover border border-[#E4E7EC] shrink-0"
                  />
                  <div className="min-w-0 text-xs">
                    <p className="font-semibold text-[#101828] truncate">{nc.imageSearch.loadedLabel}</p>
                    <p className="text-[11px] text-[#667085] mt-0.5 break-words">{imageMetaInfo}</p>
                  </div>
                </div>
              )}

              {imageMatches.length > 0 && (
                <div className="space-y-1.5">
                  <p className="text-xs font-semibold text-[#101828]">{nc.imageSearch.suggestionsHeading}</p>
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
  const { t, locale, activeNav, navigate } = useApp();
  const auth = useAuth();
  const nc = NAV_SHELL_COPY[locale] ?? NAV_SHELL_COPY.vi;
  const allowAccount = isDemoMode() || auth.isAuthenticated;

  const items: { id: string; label: string; icon: typeof Home; path: string; active: boolean }[] = [
    { id: 'home', label: t.mobileNav.home, icon: Home, path: '/', active: activeNav === 'home' },
    { id: 'explore', label: t.mobileNav.explore, icon: Compass, path: '/shopping', active: ['mall', 'factory', 'shopping', 'services', 'space', 'rental', 'clearance'].includes(activeNav) },
    { id: 'ai', label: t.mobileNav.ai, icon: Sparkles, path: '/ai', active: activeNav === 'ai' },
    { id: 'activity', label: t.mobileNav.activity, icon: ClipboardList, path: allowAccount ? '/orders' : '/login', active: false },
    { id: 'account', label: t.mobileNav.account, icon: User, path: allowAccount ? '/account' : '/login', active: activeNav === 'business' },
  ];

  return (
    <nav
      aria-label={nc.aria.mobileNav}
      className="lg:hidden fixed bottom-0 inset-x-0 z-40 h-14 pb-safe bg-white border-t border-[#E4E7EC] grid grid-cols-5"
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
  const { t, locale, navigate } = useApp();
  const nc = NAV_SHELL_COPY[locale] ?? NAV_SHELL_COPY.vi;
  const quick: { id: NavSection; label: string; desc: string; path: string }[] = [
    { id: 'mall', label: t.nav.mall, desc: nc.quickDesc.mall, path: '/mall' },
    { id: 'factory', label: t.nav.factory, desc: nc.quickDesc.factory, path: '/factory' },
    { id: 'services', label: t.nav.services, desc: nc.quickDesc.services, path: '/services' },
    { id: 'space', label: t.nav.space, desc: nc.quickDesc.space, path: '/space' },
    { id: 'rental', label: t.nav.rental, desc: nc.quickDesc.rental, path: '/rental' },
    { id: 'setup', label: t.nav.setup, desc: nc.quickDesc.setup, path: '/setup' },
    { id: 'rfq', label: t.nav.rfq, desc: nc.quickDesc.rfq, path: '/rfq' },
    { id: 'clearance', label: t.nav.clearance, desc: nc.quickDesc.clearance, path: '/clearance' },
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
