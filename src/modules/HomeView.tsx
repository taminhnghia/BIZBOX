import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Building2,
  CalendarCheck,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Factory,
  FileText,
  Layers,
  MapPin,
  Pause,
  Play,
  Repeat,
  Scale,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Users,
  Wrench,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { FAQ_ITEMS } from '../data/seed';
import { COMMERCIAL_MEMBERSHIP_REGISTRY } from '../lib/commercialMembership';
import { LOCAL_ASSET_PATHS, V23_HERO_ASSETS } from '../data/mediaRegistry';
import { PRODUCT_CATEGORIES_V4, ROAR_COFFEE_PREPARED_SLOT } from '../data/catalogV4';
import { JOURNAL_ARTICLES } from '../lib/search';
import { formatVND } from '../lib/tokens';
import { slugify } from '../lib/router';
import { SafeImage } from '../components/SafeImage';
import { INDUSTRY_SECTORS } from '../data/businessUniverseTaxonomies';
import { V122_TEXT } from '../lib/v122I18n';
import { getLocalizedProductCategoryName, getLocalizedSectorLabel } from '../lib/demoDataI18n';
import { DEMO_ROUTED_PRODUCTS, DEMO_ROUTED_SERVICES } from '../data/demoMarketplaceExpansion';

interface HeroSlide {
  id: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  assetKey: 'marketplaceOffice' | 'marketplaceWorkspace' | 'marketplaceFactory';
  primaryLabel: string;
  primaryPath: string;
  secondaryLabel: string;
  secondaryPath: string;
}

const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'slide-office',
    eyebrow: 'BIZBOX · Một nền tảng cho mọi nhu cầu doanh nghiệp',
    title: 'Một nền tảng cho mọi nhu cầu vận hành & mua sắm doanh nghiệp',
    subtitle:
      'Kết nối thương hiệu chính hãng, nhà máy sản xuất trực tiếp, dịch vụ văn phòng, mặt bằng và thuê thiết bị trên một giao diện gọn rõ.',
    assetKey: 'marketplaceOffice',
    primaryLabel: 'Khám phá mua sắm',
    primaryPath: '/shopping',
    secondaryLabel: 'Thử Một yêu cầu',
    secondaryPath: '/one-request',
  },
  {
    id: 'slide-space',
    eyebrow: 'Không gian làm việc & Bản đồ quanh bạn · OpenStreetMap miễn phí',
    title: 'Tìm văn phòng, phòng họp & nhà cung cấp quanh khu vực làm việc',
    subtitle:
      'So sánh tổng chi phí thuê thực tế, tách riêng tiền đặt cọc hoàn lại và lọc địa điểm theo bán kính trên bản đồ đường phố.',
    assetKey: 'marketplaceWorkspace',
    primaryLabel: 'Mở bản đồ quanh bạn',
    primaryPath: '/near-me',
    secondaryLabel: 'Xem mặt bằng',
    secondaryPath: '/office-space',
  },
  {
    id: 'slide-factory',
    eyebrow: 'Trực tiếp nhà máy & Thu mua thông minh',
    title: 'Mua sỉ trực tiếp từ nhà máy, minh bạch giá bậc & yêu cầu báo giá',
    subtitle:
      'Đặt mẫu thử, so sánh nhiều nhà bán trên cùng sản phẩm chuẩn, tối ưu chi phí thực tế và gom hóa đơn doanh nghiệp rõ ràng.',
    assetKey: 'marketplaceFactory',
    primaryLabel: 'Vào Trực tiếp nhà máy',
    primaryPath: '/factory',
    secondaryLabel: 'Gửi yêu cầu báo giá',
    secondaryPath: '/rfq',
  },
];

type ShowcaseTab = 'mall' | 'routed_products' | 'routed_services' | 'solutions';
type TradeTab = 'factory' | 'trading' | 'group_buy' | 'clearance';
type DirectoryTab = 'categories' | 'industries' | 'pillars';

export function HomeView() {
  const {
    t,
    locale,
    navigate,
    setGlobalSearch,
    catalog,
    addToCart,
    groupBuys,
    joinGroupBuy,
    toast,
  } = useApp();

  const v122 = V122_TEXT[locale];
  const [heroQuery, setHeroQuery] = useState('');
  const [slideIdx, setSlideIdx] = useState(0);
  const [autoplay, setAutoplay] = useState(true);
  const [pausedByHover, setPausedByHover] = useState(false);
  const [failedHeroKeys, setFailedHeroKeys] = useState<Record<string, boolean>>({});

  // Consolidated tabbed states — dramatically reduces vertical sprawl
  const [showcaseTab, setShowcaseTab] = useState<ShowcaseTab>('mall');
  const [tradeTab, setTradeTab] = useState<TradeTab>('factory');
  const [dirTab, setDirTab] = useState<DirectoryTab>('categories');
  const [catGroup, setCatGroup] = useState<string>('all');
  const [showAllCats, setShowAllCats] = useState(false);
  const [pricingAudience, setPricingAudience] = useState<'business' | 'supplier' | 'ai'>('business');
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useEffect(() => {
    if (!autoplay || pausedByHover) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const id = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6500);
    return () => window.clearInterval(id);
  }, [autoplay, pausedByHover]);

  const activeSlide = HERO_SLIDES[slideIdx];

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = heroQuery.trim();
    if (!q) {
      navigate('/shopping');
      return;
    }
    setGlobalSearch(q);
    const low = q.toLowerCase();
    if (low.includes('văn phòng') || low.includes('space') || low.includes('phòng họp')) {
      navigate('/office-space');
    } else if (low.includes('vệ sinh') || low.includes('bảo trì') || low.includes('dịch vụ')) {
      navigate('/services');
    } else if (low.includes('thuê')) {
      navigate('/rental');
    } else {
      navigate('/shopping');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Single unified 6-action bar (merges old duplicate primaryActions + V12.2 sixActions)
  const actionIcons = [ShoppingBag, FileText, CalendarCheck, Users, MapPin, Layers];
  const actionAccents = [
    'text-[#155EEF]',
    'text-[#101828]',
    'text-[#067647]',
    'text-[#FF7500]',
    'text-[#155EEF]',
    'text-[#101828]',
  ];
  const quickActions = v122.sixActions.map((act, idx) => ({
    ...act,
    icon: actionIcons[idx] ?? ShoppingBag,
    accent: actionAccents[idx] ?? 'text-[#155EEF]',
  }));

  const mallProducts = catalog.products.filter((p) => p.offers.some((o) => o.channel === 'mall'));
  const factoryProducts = catalog.products.filter((p) => p.offers.some((o) => o.channel === 'factory'));
  const frequentProducts = catalog.products.filter((p) => p.isFrequentlyBought);
  const clearanceProducts = catalog.products.filter((p) => p.offers.some((o) => o.channel === 'clearance'));
  const officialPlans = COMMERCIAL_MEMBERSHIP_REGISTRY;

  const filteredCategories =
    catGroup === 'all'
      ? PRODUCT_CATEGORIES_V4
      : PRODUCT_CATEGORIES_V4.filter((c) => c.group === catGroup);
  const visibleCategories = showAllCats ? filteredCategories : filteredCategories.slice(0, 10);

  const homeUi =
    locale === 'en'
      ? {
          showcaseTitle: 'Marketplace & Solutions',
          tabMall: 'Official Mall',
          tabRoutedProd: 'Routed Products (24)',
          tabRoutedSvc: 'Routed Services (18)',
          tabSolutions: 'Services & Space',
          viewAll: 'View all',
          tradeTitle: 'B2B Sourcing & Trade',
          tabFactory: 'Factory Direct',
          tabTrading: 'Recurring Supply',
          tabGroup: 'Group Buy',
          tabClearance: 'Clearance',
          dirTitle: 'Directory, Industries & Pillars',
          tabCats: '30 Categories',
          tabInds: '40 Industries & Data',
          tabPillars: '8 Pillars & Activity',
          expandCats: 'Show all',
          collapseCats: 'Collapse',
          oneReqTitle: 'One Request',
          oneReqDesc: 'Paste one brief to split space, furniture, services & rental.',
          oneReqBtn: 'Open',
          nearMeTitle: 'Near Me Map',
          nearMeDesc: 'Filter offices, services & suppliers around your area.',
          nearMeBtn: 'Open map',
          journalTitle: 'Procurement Journal & Free Tools',
          trustTitle: 'Platform Trust Standards',
        }
      : locale === 'zh'
      ? {
          showcaseTitle: '商城与解决方案',
          tabMall: '品牌官方商城',
          tabRoutedProd: '分流商品 (24)',
          tabRoutedSvc: '分流服务 (18)',
          tabSolutions: '服务与办公空间',
          viewAll: '查看全部',
          tradeTitle: 'B2B 采购与贸易',
          tabFactory: '工厂直供',
          tabTrading: '高频补货',
          tabGroup: '企业集采',
          tabClearance: '闲置清仓',
          dirTitle: '类目、行业与生态支柱',
          tabCats: '30 大采购类目',
          tabInds: '40 行业与数据',
          tabPillars: '8 大支柱与动态',
          expandCats: '展开全部',
          collapseCats: '收起',
          oneReqTitle: '一键发布需求',
          oneReqDesc: '输入一段描述，自动拆分办公、家具、服务与租赁。',
          oneReqBtn: '打开',
          nearMeTitle: '附近地图发现',
          nearMeDesc: '按距离筛选办公空间、会议室与本地供应商。',
          nearMeBtn: '打开地图',
          journalTitle: '采购知识与免费工具',
          trustTitle: '平台信任标准',
        }
      : locale === 'ja'
      ? {
          showcaseTitle: 'マーケット・ソリューション',
          tabMall: '公式モール',
          tabRoutedProd: 'チャネル商品 (24)',
          tabRoutedSvc: '業務サービス (18)',
          tabSolutions: 'サービス・拠点',
          viewAll: 'すべて見る',
          tradeTitle: '法人調達・取引ハブ',
          tabFactory: '工場直送',
          tabTrading: '定期調達',
          tabGroup: '共同購入',
          tabClearance: '余剰在庫',
          dirTitle: 'カテゴリ・業種・8本の柱',
          tabCats: '30 カテゴリ',
          tabInds: '40 業種・データ',
          tabPillars: '8本の柱・活動',
          expandCats: 'すべて表示',
          collapseCats: '閉じる',
          oneReqTitle: '一括リクエスト',
          oneReqDesc: '一つの文章から拠点・什器・保守・レンタルを自動分解。',
          oneReqBtn: '開く',
          nearMeTitle: '周辺マップ検索',
          nearMeDesc: 'エリア周辺のオフィス・会議室・取引先を検索。',
          nearMeBtn: '地図を開く',
          journalTitle: '調達ナレッジ・無料ツール',
          trustTitle: '信頼性・安全基準',
        }
      : locale === 'ko'
      ? {
          showcaseTitle: '거래 플랫폼 및 솔루션',
          tabMall: '공식 브랜드 몰',
          tabRoutedProd: '채널별 상품 (24)',
          tabRoutedSvc: '맞춤 서비스 (18)',
          tabSolutions: '서비스 및 공간',
          viewAll: '전체 보기',
          tradeTitle: '기업 조달 및 무역',
          tabFactory: '공장 직거래',
          tabTrading: '정기 구매',
          tabGroup: '공동 구매',
          tabClearance: '재고 정리',
          dirTitle: '카테고리, 업종 및 생태계',
          tabCats: '30개 핵심 카테고리',
          tabInds: '40개 업종 및 데이터',
          tabPillars: '8대 영역 및 활동',
          expandCats: '전체 펼치기',
          collapseCats: '접기',
          oneReqTitle: '통합 요청',
          oneReqDesc: '한 번의 입력으로 공간, 가구, 서비스 및 렌탈을 자동 분류합니다.',
          oneReqBtn: '열기',
          nearMeTitle: '주변 지도 검색',
          nearMeDesc: '반경 내 사무실, 회의실 및 공급업체를 확인하세요.',
          nearMeBtn: '지도 열기',
          journalTitle: '비즈니스 리포트 및 도구',
          trustTitle: '신뢰 및 안전 기준',
        }
      : {
          showcaseTitle: 'Chợ thương mại & Giải pháp',
          tabMall: 'Gian hàng chính hãng',
          tabRoutedProd: 'Sản phẩm phân luồng (24)',
          tabRoutedSvc: 'Dịch vụ phân luồng (18)',
          tabSolutions: 'Dịch vụ & Mặt bằng',
          viewAll: 'Xem tất cả',
          tradeTitle: 'Nguồn hàng & Giao thương',
          tabFactory: 'Trực tiếp nhà máy',
          tabTrading: 'Mua lặp lại',
          tabGroup: 'Mua chung',
          tabClearance: 'Thanh lý',
          dirTitle: 'Ngành hàng, Dữ liệu & Hệ sinh thái',
          tabCats: '30 ngành mua sắm',
          tabInds: '40 ngành & Dữ liệu',
          tabPillars: '8 trụ cột & Hoạt động',
          expandCats: 'Xem đủ',
          collapseCats: 'Thu gọn',
          oneReqTitle: 'Một yêu cầu',
          oneReqDesc: 'Nhập 1 câu để tự động tách mặt bằng, nội thất, dịch vụ & thuê thiết bị.',
          oneReqBtn: 'Mở',
          nearMeTitle: 'Bản đồ quanh bạn',
          nearMeDesc: 'Lọc văn phòng, phòng họp và nhà cung cấp theo bán kính.',
          nearMeBtn: 'Mở bản đồ',
          journalTitle: 'Tri thức thu mua & Công cụ',
          trustTitle: 'Tiêu chuẩn tin cậy',
        };

  return (
    <div className="bg-white pb-12">
      {/* 1. Compact Photographic Hero Carousel + Single Unified 6-Action Dock */}
      <section
        className="border-b border-[#E4E7EC] bg-white"
        aria-roledescription="carousel"
        aria-label="BIZBOX Marketplace highlights"
        onMouseEnter={() => setPausedByHover(true)}
        onMouseLeave={() => setPausedByHover(false)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') {
            setSlideIdx((p) => (p + 1) % HERO_SLIDES.length);
          } else if (e.key === 'ArrowLeft') {
            setSlideIdx((p) => (p - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
          }
        }}
      >
        <div className="max-w-[1360px] mx-auto px-4 lg:px-6 pt-5 pb-6 lg:py-7 grid lg:grid-cols-12 gap-6 items-stretch">
          {/* Left copy + search */}
          <div className="lg:col-span-6 flex flex-col justify-center space-y-4 biz-enter" key={activeSlide.id}>
            <p className="text-xs font-semibold text-[#155EEF] tracking-wide">
              {activeSlide.eyebrow}
            </p>
            <h1 className="text-2xl sm:text-3xl lg:text-[36px] font-bold text-[#101828] leading-[1.15] tracking-tight">
              {activeSlide.title}
            </h1>
            <p className="text-sm text-[#475467] leading-relaxed max-w-xl">
              {activeSlide.subtitle}
            </p>

            <form onSubmit={handleHeroSearch} className="max-w-xl">
              <div className="flex flex-col sm:flex-row gap-2">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-[#667085] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    value={heroQuery}
                    onChange={(e) => setHeroQuery(e.target.value)}
                    placeholder={t.searchPlaceholder}
                    className="w-full h-10 pl-10 pr-4 text-sm bg-[#F5F7FA] border border-[#D0D5DD] rounded-md text-[#101828] focus:bg-white focus:border-[#155EEF] focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="h-10 px-5 bg-[#155EEF] text-white text-xs font-semibold rounded-md hover:bg-[#104BC4] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {t.searchCta}
                </button>
              </div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1.5 text-[11px] text-[#667085]">
                {['Ghế công thái học', 'Văn phòng Quận 1', 'Vệ sinh định kỳ', 'Giấy A4'].map((kw) => (
                  <button
                    key={kw}
                    type="button"
                    onClick={() => {
                      setGlobalSearch(kw);
                      navigate(kw.includes('Văn phòng') ? '/office-space' : kw.includes('Vệ sinh') ? '/services' : '/shopping');
                    }}
                    className="text-[#475467] hover:text-[#155EEF] underline decoration-[#D0D5DD] underline-offset-4 cursor-pointer"
                  >
                    {kw}
                  </button>
                ))}
              </div>
            </form>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => navigate(activeSlide.primaryPath)}
                className="h-9 px-4 bg-[#101828] text-white text-xs font-semibold rounded-md hover:bg-[#1D2939] transition-colors inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                {activeSlide.primaryLabel}
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => navigate(activeSlide.secondaryPath)}
                className="h-9 px-4 bg-white border border-[#D0D5DD] text-[#101828] text-xs font-semibold rounded-md hover:border-[#155EEF] hover:text-[#155EEF] transition-colors whitespace-nowrap cursor-pointer"
              >
                {activeSlide.secondaryLabel}
              </button>
            </div>
          </div>

          {/* Right photographic frame — fixed 16:9 ratio prevents CLS */}
          <div className="lg:col-span-6 flex flex-col gap-2">
            <div className="relative rounded-lg overflow-hidden border border-[#E4E7EC] bg-[#EEF2F6] aspect-[16/9] w-full">
              {HERO_SLIDES.map((s, idx) => {
                const asset = V23_HERO_ASSETS[s.assetKey];
                const isActive = idx === slideIdx;
                const src = failedHeroKeys[s.assetKey] ? asset.rollbackPath : asset.path;
                return (
                  <img
                    key={s.id}
                    src={src}
                    alt={asset.alt[locale] ?? asset.alt.vi}
                    width={asset.width}
                    height={asset.height}
                    loading={idx === 0 ? 'eager' : 'lazy'}
                    fetchPriority={idx === 0 ? 'high' : 'low'}
                    decoding="async"
                    onError={() =>
                      setFailedHeroKeys((prev) => ({ ...prev, [s.assetKey]: true }))
                    }
                    className={`absolute inset-0 w-full h-full object-cover object-[center_25%] transition-opacity duration-500 motion-reduce:transition-none ${
                      isActive ? 'opacity-100 z-0' : 'opacity-0 pointer-events-none -z-10'
                    }`}
                  />
                );
              })}
              <div className="absolute inset-x-0 bottom-0 z-10 bg-[#101828]/80 text-white px-3.5 py-2 flex items-center justify-between gap-2 text-[11px]">
                <span className="truncate font-medium">{v122.demoNotice}</span>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => setSlideIdx((p) => (p - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)}
                    aria-label="Ảnh trước"
                    className="w-6 h-6 rounded bg-white/15 hover:bg-white/25 inline-flex items-center justify-center cursor-pointer"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setAutoplay((v) => !v)}
                    aria-label={autoplay ? 'Tạm dừng' : 'Phát'}
                    className="w-6 h-6 rounded bg-white/15 hover:bg-white/25 inline-flex items-center justify-center cursor-pointer"
                  >
                    {autoplay ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => setSlideIdx((p) => (p + 1) % HERO_SLIDES.length)}
                    aria-label="Ảnh tiếp theo"
                    className="w-6 h-6 rounded bg-white/15 hover:bg-white/25 inline-flex items-center justify-center cursor-pointer"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
            <div className="flex items-center justify-between px-0.5">
              <div className="flex items-center gap-1.5">
                {HERO_SLIDES.map((s, idx) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSlideIdx(idx)}
                    className={`h-1.5 rounded-full transition-all cursor-pointer ${
                      idx === slideIdx ? 'w-7 bg-[#155EEF]' : 'w-2 bg-[#D0D5DD] hover:bg-[#98A2B3]'
                    }`}
                    aria-label={`Slide ${idx + 1}`}
                  />
                ))}
              </div>
              <span className="text-[11px] text-[#667085] tabular-nums">
                {slideIdx + 1} / {HERO_SLIDES.length}
              </span>
            </div>
          </div>
        </div>

        {/* Unified Single 6-Action Bar */}
        <div className="border-t border-[#E4E7EC] bg-[#F5F7FA]">
          <div className="max-w-[1360px] mx-auto px-4 lg:px-6 py-3.5 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
            {quickActions.map((act) => {
              const Icon = act.icon;
              return (
                <button
                  key={act.path}
                  type="button"
                  onClick={() => navigate(act.path)}
                  className="text-left px-3 py-2.5 bg-white border border-[#E4E7EC] rounded-md biz-card-hover cursor-pointer group flex items-start gap-2.5 min-w-0"
                >
                  <Icon className={`w-4 h-4 ${act.accent} shrink-0 mt-0.5`} strokeWidth={1.75} />
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#101828] group-hover:text-[#155EEF] truncate">
                      {act.label}
                    </p>
                    <p className="text-[11px] text-[#667085] line-clamp-1 mt-0.5">{act.desc}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <div className="max-w-[1360px] mx-auto px-4 lg:px-6 space-y-8 pt-8">
        {/* 2. Consolidated Marketplace & Solutions Tabbed Showcase */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-bold text-[#101828]">{homeUi.showcaseTitle}</h2>
            <div className="flex flex-wrap items-center gap-1 p-1 bg-[#F5F7FA] border border-[#E4E7EC] rounded-md text-xs">
              {(
                [
                  { id: 'mall', label: homeUi.tabMall },
                  { id: 'routed_products', label: homeUi.tabRoutedProd },
                  { id: 'routed_services', label: homeUi.tabRoutedSvc },
                  { id: 'solutions', label: homeUi.tabSolutions },
                ] as { id: ShowcaseTab; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setShowcaseTab(tab.id)}
                  className={`px-3 py-1.5 rounded font-medium whitespace-nowrap cursor-pointer transition-colors ${
                    showcaseTab === tab.id ? 'bg-white text-[#101828] shadow-xs' : 'text-[#667085] hover:text-[#101828]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {showcaseTab === 'mall' && (
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {mallProducts.slice(0, 3).map((product) => {
                const offer = product.offers.find((o) => o.channel === 'mall') ?? product.offers[0];
                const brand = catalog.brands.find((b) => b.id === product.brandId);
                const seller = catalog.sellers.find((s) => s.id === offer.sellerId);
                return (
                  <article
                    key={product.id}
                    className="bg-white border border-[#E4E7EC] rounded-lg overflow-hidden flex flex-col biz-card-hover group"
                  >
                    <div
                      onClick={() => navigate(`/product/${product.slug}`)}
                      className="aspect-[4/3] bg-[#F5F7FA] border-b border-[#E4E7EC] overflow-hidden cursor-pointer"
                    >
                      <SafeImage
                        src={product.imageUrl}
                        alt={product.name}
                        fallbackLabel={product.name}
                        fallbackTone={product.visualTone}
                        className="w-full h-full object-cover biz-img-zoom"
                      />
                    </div>
                    <div className="p-3.5 flex flex-col flex-1">
                      <p className="text-[11px] text-[#667085] truncate">
                        {brand?.name} · {brand?.isOfficialVerified ? 'Đã ủy quyền (DEMO)' : 'Chờ thẩm định'}
                      </p>
                      <button
                        type="button"
                        onClick={() => navigate(`/product/${product.slug}`)}
                        className="text-left text-sm font-semibold text-[#101828] hover:text-[#155EEF] mt-1 line-clamp-2 leading-snug cursor-pointer"
                      >
                        {product.name}
                      </button>
                      <div className="mt-auto pt-3 flex items-center justify-between gap-2">
                        <div>
                          <p className="text-sm font-bold font-mono tabular-nums text-[#101828]">
                            {formatVND(offer.unitPriceVnd)}
                          </p>
                          <p className="text-[11px] text-[#667085]">MOQ {offer.moq}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            addToCart({
                              offerId: offer.id,
                              productId: product.id,
                              productName: product.name,
                              sellerId: offer.sellerId,
                              sellerName: seller?.name ?? 'Seller',
                              channel: offer.channel,
                              unitPriceVnd: offer.unitPriceVnd,
                              qty: offer.moq,
                              moq: offer.moq,
                              deliveryFeeVnd: offer.deliveryFeeVnd,
                              invoiceIssuer: offer.invoiceIssuer,
                              warrantyProvider: offer.warrantyProvider,
                            })
                          }
                          className="h-8 px-3 bg-[#155EEF] text-white text-xs font-semibold rounded hover:bg-[#104BC4] whitespace-nowrap cursor-pointer"
                        >
                          {t.actions.addToCart}
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}

              {/* Prepared ROAR Coffee Storefront Preview Slot */}
              <article className="bg-[#F5F7FA] border border-dashed border-[#D0D5DD] rounded-lg p-4 flex flex-col justify-between">
                <div className="space-y-2">
                  <p className="text-[11px] font-semibold text-[#B54708]">
                    Chờ ảnh chính thức
                  </p>
                  <h3 className="text-base font-bold text-[#101828]">
                    {ROAR_COFFEE_PREPARED_SLOT.brandName}
                  </h3>
                  <p className="text-xs text-[#475467] leading-relaxed line-clamp-3">
                    {ROAR_COFFEE_PREPARED_SLOT.description}
                  </p>
                  <p className="text-[11px] text-[#667085] line-clamp-2">
                    {ROAR_COFFEE_PREPARED_SLOT.assetReadinessNote}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate(ROAR_COFFEE_PREPARED_SLOT.targetRoute)}
                  className="mt-4 h-8 px-3 bg-white border border-[#D0D5DD] rounded text-xs font-semibold text-[#101828] hover:border-[#155EEF] hover:text-[#155EEF] inline-flex items-center justify-center gap-1 cursor-pointer"
                >
                  {ROAR_COFFEE_PREPARED_SLOT.contactActionLabel}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </article>
            </div>
          )}

          {showcaseTab === 'routed_products' && (
            <div className="space-y-3">
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {DEMO_ROUTED_PRODUCTS.slice(0, 8).map((prod) => (
                  <button
                    key={prod.id}
                    type="button"
                    onClick={() => navigate('/shopping')}
                    className="text-left p-3 rounded-md border border-[#E4E7EC] bg-[#F5F7FA] hover:bg-white hover:border-[#155EEF] transition-colors cursor-pointer space-y-1"
                  >
                    <p className="text-[10px] font-semibold text-[#155EEF]">
                      {v122.common.productChannels[prod.routingChannel]}
                    </p>
                    <p className="text-xs font-bold text-[#101828] line-clamp-1">{prod.name}</p>
                    <p className="text-[11px] text-[#475467] tabular-nums">
                      {formatVND(prod.unitPriceVnd)} / {prod.unit} · {prod.region}
                    </p>
                  </button>
                ))}
              </div>
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => navigate('/shopping')}
                  className="text-xs font-semibold text-[#155EEF] hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  {homeUi.viewAll} <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {showcaseTab === 'routed_services' && (
            <div className="space-y-3">
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {DEMO_ROUTED_SERVICES.slice(0, 9).map((svc) => (
                  <button
                    key={svc.id}
                    type="button"
                    onClick={() => navigate('/services')}
                    className="text-left p-3 rounded-md border border-[#E4E7EC] bg-[#F5F7FA] hover:bg-white hover:border-[#155EEF] transition-colors cursor-pointer space-y-1"
                  >
                    <p className="text-[10px] font-semibold text-[#FF7500]">
                      {v122.common.serviceLanes[svc.routingLane]}
                    </p>
                    <p className="text-xs font-bold text-[#101828] line-clamp-1">{svc.name}</p>
                    <p className="text-[11px] text-[#475467] tabular-nums">
                      {formatVND(svc.referencePriceVnd)} / {svc.unitLabel}
                    </p>
                  </button>
                ))}
              </div>
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => navigate('/services')}
                  className="text-xs font-semibold text-[#155EEF] hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  {homeUi.viewAll} <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {showcaseTab === 'solutions' && (
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                {
                  title: t.nav.services,
                  metric: `${catalog.services.length} gói mẫu`,
                  desc: 'Vệ sinh, bảo trì điều hòa, IT Support, kế toán thuế.',
                  img: LOCAL_ASSET_PATHS.officeCleaning,
                  path: '/services',
                },
                {
                  title: t.nav.officeSpace || v122.pillars.space,
                  metric: `${catalog.spaces.length} mặt bằng · OSM`,
                  desc: 'Văn phòng dịch vụ, truyền thống, phòng họp giờ và kho vận.',
                  img: LOCAL_ASSET_PATHS.coworkingSpace,
                  path: '/office-space',
                },
                {
                  title: t.nav.rental,
                  metric: `${catalog.rentals.length} nhóm thiết bị`,
                  desc: 'Máy photocopy A3, laptop, máy chiếu 4K & thiết bị sự kiện.',
                  img: LOCAL_ASSET_PATHS.rentalPrinter,
                  path: '/rental',
                },
                {
                  title: t.nav.setup,
                  metric: '10–200 nhân sự',
                  desc: 'Dự toán trọn gói nội thất, IT, mạng, máy lạnh và pantry.',
                  img: LOCAL_ASSET_PATHS.officeDesks,
                  path: '/setup',
                },
              ].map((card) => (
                <article
                  key={card.path}
                  className="bg-white border border-[#E4E7EC] rounded-lg overflow-hidden flex flex-col biz-card-hover group"
                >
                  <div
                    onClick={() => navigate(card.path)}
                    className="aspect-[16/10] bg-[#F5F7FA] border-b border-[#E4E7EC] overflow-hidden cursor-pointer"
                  >
                    <SafeImage
                      src={card.img}
                      alt={card.title}
                      fallbackLabel={card.title}
                      className="w-full h-full object-cover biz-img-zoom"
                    />
                  </div>
                  <div className="p-3.5 flex flex-col flex-1">
                    <p className="text-[11px] font-medium text-[#155EEF]">{card.metric}</p>
                    <h3 className="text-sm font-bold text-[#101828] mt-0.5">{card.title}</h3>
                    <p className="text-xs text-[#667085] mt-1 line-clamp-2 flex-1">{card.desc}</p>
                  </div>
                </article>
              ))}
            </div>
          )}

          {/* Slim 2-column entry bar for One Request & Near Me */}
          <div className="grid md:grid-cols-2 gap-3 pt-1">
            <div className="border border-[#E4E7EC] bg-[#F5F7FA] rounded-lg px-4 py-3 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-bold text-[#101828] inline-flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#155EEF]" /> {homeUi.oneReqTitle}
                </p>
                <p className="text-[11px] text-[#475467] truncate mt-0.5">{homeUi.oneReqDesc}</p>
              </div>
              <button
                type="button"
                onClick={() => navigate('/one-request')}
                className="h-8 px-3 bg-[#155EEF] text-white text-xs font-semibold rounded hover:bg-[#104BC4] whitespace-nowrap shrink-0 cursor-pointer"
              >
                {homeUi.oneReqBtn}
              </button>
            </div>
            <div className="border border-[#E4E7EC] bg-[#F5F7FA] rounded-lg px-4 py-3 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-bold text-[#101828] inline-flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#FF7500]" /> {homeUi.nearMeTitle}
                </p>
                <p className="text-[11px] text-[#475467] truncate mt-0.5">{homeUi.nearMeDesc}</p>
              </div>
              <button
                type="button"
                onClick={() => navigate('/near-me')}
                className="h-8 px-3 bg-[#101828] text-white text-xs font-semibold rounded hover:bg-[#1D2939] whitespace-nowrap shrink-0 cursor-pointer"
              >
                {homeUi.nearMeBtn}
              </button>
            </div>
          </div>
        </section>

        {/* 3. Consolidated B2B Sourcing & Trade Hub (replaces separate Factory/Trading + GroupBuy/Clearance blocks) */}
        <section className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-[#101828] flex items-center gap-2">
              {tradeTab === 'factory' ? (
                <Factory className="w-4 h-4 text-[#155EEF]" />
              ) : tradeTab === 'trading' ? (
                <Repeat className="w-4 h-4 text-[#FF7500]" />
              ) : (
                <Users className="w-4 h-4 text-[#155EEF]" />
              )}
              {homeUi.tradeTitle}
            </h2>
            <div className="flex flex-wrap items-center gap-1 p-1 bg-[#F5F7FA] border border-[#E4E7EC] rounded-md text-xs">
              {(
                [
                  { id: 'factory', label: homeUi.tabFactory },
                  { id: 'trading', label: homeUi.tabTrading },
                  { id: 'group_buy', label: homeUi.tabGroup },
                  { id: 'clearance', label: homeUi.tabClearance },
                ] as { id: TradeTab; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setTradeTab(tab.id)}
                  className={`px-3 py-1.5 rounded font-medium whitespace-nowrap cursor-pointer transition-colors ${
                    tradeTab === tab.id ? 'bg-white text-[#101828] shadow-xs' : 'text-[#667085] hover:text-[#101828]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {tradeTab === 'factory' && (
            <div className="divide-y divide-[#E4E7EC]">
              {factoryProducts.map((p) => {
                const offer = p.offers.find((o) => o.channel === 'factory') ?? p.offers[0];
                const bestTier = offer.tiers[offer.tiers.length - 1];
                return (
                  <div key={p.id} className="py-2.5 flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <button
                        type="button"
                        onClick={() => navigate(`/product/${p.slug}`)}
                        className="text-sm font-semibold text-[#101828] hover:text-[#155EEF] truncate block cursor-pointer"
                      >
                        {p.name}
                      </button>
                      <p className="text-xs text-[#667085]">MOQ {offer.moq} {p.unit} · OEM/ODM</p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-sm font-bold font-mono tabular-nums text-[#101828]">
                        {formatVND(bestTier?.unitPriceVnd ?? offer.unitPriceVnd)}
                      </p>
                      <button type="button" onClick={() => navigate('/rfq')} className="text-xs text-[#155EEF] hover:underline cursor-pointer">
                        {t.actions.requestQuote}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {tradeTab === 'trading' && (
            <div className="divide-y divide-[#E4E7EC]">
              {frequentProducts.slice(0, 4).map((p) => {
                const offer = p.offers[0];
                return (
                  <div key={p.id} className="py-2.5 flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <button
                        type="button"
                        onClick={() => navigate(`/product/${p.slug}`)}
                        className="text-sm font-semibold text-[#101828] hover:text-[#155EEF] truncate block cursor-pointer"
                      >
                        {p.name}
                      </button>
                      <p className="text-xs text-[#667085]">
                        {p.offers.length} nhà bán · {p.isRecurringEligible ? 'Hỗ trợ định kỳ' : 'Giao nhanh'}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-sm font-bold font-mono tabular-nums text-[#101828]">
                        {formatVND(offer.unitPriceVnd)}
                      </p>
                      <button
                        type="button"
                        onClick={() => navigate(`/product/${p.slug}`)}
                        className="text-xs text-[#155EEF] hover:underline cursor-pointer"
                      >
                        {t.actions.compareOffers}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {tradeTab === 'group_buy' && (
            <div className="grid md:grid-cols-2 gap-3">
              {groupBuys.map((gb) => {
                const pct = Math.min(100, Math.round((gb.currentUnits / gb.targetUnits) * 100));
                return (
                  <div key={gb.id} className="p-3.5 bg-[#F5F7FA] border border-[#E4E7EC] rounded-md space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[#101828] truncate">{gb.title}</p>
                        <p className="text-[11px] text-[#667085] truncate">{gb.building}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-xs font-bold font-mono tabular-nums text-[#FF7500]">
                          {formatVND(gb.unitPriceGroupVnd)}
                        </p>
                        <p className="text-[10px] text-[#667085] line-through tabular-nums">
                          {formatVND(gb.unitPriceNormalVnd)}
                        </p>
                      </div>
                    </div>
                    <div className="h-1.5 bg-[#E4E7EC] rounded overflow-hidden">
                      <div className="h-full bg-[#155EEF]" style={{ width: `${pct}%` }} />
                    </div>
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-[#475467] tabular-nums">
                        {gb.currentUnits}/{gb.targetUnits} ({pct}%) · {gb.deadline}
                      </span>
                      <button
                        type="button"
                        onClick={() => joinGroupBuy(gb.id, 5)}
                        className="h-7 px-2.5 bg-[#101828] text-white text-[11px] font-medium rounded hover:bg-[#1D2939] cursor-pointer"
                      >
                        +5
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {tradeTab === 'clearance' && (
            <div className="divide-y divide-[#E4E7EC]">
              {clearanceProducts.map((p) => {
                const offer = p.offers.find((o) => o.channel === 'clearance') ?? p.offers[0];
                return (
                  <div key={p.id} className="py-2.5 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <button
                        type="button"
                        onClick={() => navigate(`/product/${p.slug}`)}
                        className="text-left text-sm font-semibold text-[#101828] hover:text-[#155EEF] truncate block cursor-pointer"
                      >
                        {p.name}
                      </button>
                      <p className="text-xs text-[#667085]">
                        {offer.conditionGrade ?? 'Grade B'} · Tồn {offer.stockQty}
                      </p>
                    </div>
                    <p className="text-sm font-bold font-mono tabular-nums text-[#101828] shrink-0">
                      {formatVND(offer.unitPriceVnd)}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* 4. Consolidated Categories, 40 Industries & 8 Ecosystem Pillars */}
        <section className="bg-[#F5F7FA] border border-[#E4E7EC] rounded-lg p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-[#101828]">{homeUi.dirTitle}</h2>
            <div className="flex flex-wrap items-center gap-1 p-1 bg-white border border-[#E4E7EC] rounded-md text-xs">
              {(
                [
                  { id: 'categories', label: homeUi.tabCats },
                  { id: 'industries', label: homeUi.tabInds },
                  { id: 'pillars', label: homeUi.tabPillars },
                ] as { id: DirectoryTab; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setDirTab(tab.id)}
                  className={`px-3 py-1.5 rounded font-medium whitespace-nowrap cursor-pointer transition-colors ${
                    dirTab === tab.id ? 'bg-[#101828] text-white' : 'text-[#667085] hover:text-[#101828]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {dirTab === 'categories' && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { id: 'all', label: 'Tất cả (30)' },
                    { id: 'office_core', label: 'Văn phòng' },
                    { id: 'it_infra', label: 'Công nghệ' },
                    { id: 'facility_ops', label: 'Vận hành' },
                    { id: 'pantry_life', label: 'Khu bếp' },
                    { id: 'factory_industrial', label: 'Xưởng & Kho' },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setCatGroup(tab.id)}
                      className={`px-2.5 py-1 rounded border cursor-pointer transition-colors ${
                        catGroup === tab.id
                          ? 'bg-[#155EEF] border-[#155EEF] text-white font-medium'
                          : 'bg-white border-[#E4E7EC] text-[#475467] hover:border-[#155EEF]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
                {filteredCategories.length > 10 && (
                  <button
                    type="button"
                    onClick={() => setShowAllCats((v) => !v)}
                    className="text-xs font-semibold text-[#155EEF] hover:underline cursor-pointer"
                  >
                    {showAllCats ? homeUi.collapseCats : `${homeUi.expandCats} (${filteredCategories.length})`}
                  </button>
                )}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
                {visibleCategories.map((cat) => (
                  <button
                    key={cat.slug}
                    type="button"
                    onClick={() => navigate(`/category/${slugify(cat.nameEn)}`)}
                    className="text-left px-3 py-2.5 bg-white border border-[#E4E7EC] rounded-md hover:border-[#155EEF] transition-colors cursor-pointer group"
                  >
                    <p className="text-xs font-bold text-[#101828] group-hover:text-[#155EEF] truncate">
                      {getLocalizedProductCategoryName(cat.slug, locale, cat.name)}
                    </p>
                    <p className="text-[11px] text-[#667085] mt-0.5 line-clamp-1">
                      {cat.subcategories.slice(0, 2).join(' · ')}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {dirTab === 'industries' && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
                {INDUSTRY_SECTORS.slice(0, 8).map((sec) => (
                  <button
                    key={sec.code}
                    type="button"
                    onClick={() => navigate(`/industry/${sec.slug}`)}
                    className="text-left p-2.5 bg-white border border-[#E4E7EC] rounded-md hover:border-[#155EEF] transition-colors cursor-pointer group"
                  >
                    <p className="text-[10px] font-mono font-semibold text-[#155EEF]">{sec.code}</p>
                    <p className="text-xs font-bold text-[#101828] group-hover:text-[#155EEF] mt-0.5 line-clamp-2 leading-snug">
                      {getLocalizedSectorLabel(sec, locale)}
                    </p>
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs">
                {[
                  { label: 'Bản đồ 40 ngành', path: '/industries' },
                  { label: '40 miền dữ liệu', path: '/universe' },
                  { label: 'Thương hiệu', path: '/brands' },
                  { label: 'Địa lý & Khu công nghiệp', path: '/geography' },
                  { label: 'Nhà máy', path: '/factories' },
                  { label: 'Phân tích dữ liệu', path: '/insights' },
                ].map((lnk) => (
                  <button
                    key={lnk.path}
                    type="button"
                    onClick={() => navigate(lnk.path)}
                    className="px-2.5 py-1 bg-white border border-[#E4E7EC] rounded text-[#344054] font-medium hover:border-[#155EEF] hover:text-[#155EEF] cursor-pointer"
                  >
                    {lnk.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {dirTab === 'pillars' && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {[
                  { label: v122.pillars.marketplace, path: '/shopping' },
                  { label: v122.pillars.atlas, path: '/universe' },
                  { label: v122.pillars.network, path: '/network-growth' },
                  { label: v122.pillars.trade, path: '/commerce' },
                  { label: v122.pillars.space, path: '/office-space' },
                  { label: v122.pillars.trust, path: '/trust-v2' },
                  { label: v122.pillars.community, path: '/community-events' },
                  { label: v122.pillars.bi, path: '/revenue-fund' },
                ].map((p) => (
                  <button
                    key={p.path}
                    type="button"
                    onClick={() => navigate(p.path)}
                    className="px-3 py-2.5 rounded-md border border-[#E4E7EC] bg-white hover:border-[#155EEF] text-left text-xs font-bold text-[#101828] transition-colors cursor-pointer"
                  >
                    {p.label}
                  </button>
                ))}
              </div>
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-2.5 pt-2 border-t border-[#E4E7EC]">
                {v122.common.timelineItems.map((item) => (
                  <button
                    key={item.title}
                    type="button"
                    onClick={() => navigate(item.path)}
                    className="text-left p-2.5 rounded-md bg-white hover:text-[#155EEF] border border-[#E4E7EC] cursor-pointer space-y-0.5"
                  >
                    <p className="text-[10px] text-[#667085]">{item.time}</p>
                    <p className="text-xs font-bold text-[#101828] truncate">{item.title}</p>
                    <p className="text-[11px] text-[#475467] line-clamp-1">{item.detail}</p>
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* 5. Compact Journal & Pricing */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-[#101828]">{homeUi.journalTitle}</h2>
            <div className="flex items-center gap-4 text-xs font-semibold text-[#155EEF]">
              <button type="button" onClick={() => navigate('/tools')} className="hover:underline cursor-pointer">
                Công cụ miễn phí
              </button>
              <button type="button" onClick={() => navigate('/journal')} className="hover:underline cursor-pointer">
                Journal
              </button>
            </div>
          </div>
          <div className="grid md:grid-cols-3 gap-4">
            {JOURNAL_ARTICLES.map((art) => (
              <article key={art.slug} className="bg-white border border-[#E4E7EC] rounded-lg p-4 flex flex-col biz-card-hover">
                <p className="text-[11px] text-[#667085]">
                  {art.category} · {art.readTime}
                </p>
                <h3 className="text-sm font-bold text-[#101828] mt-1 leading-snug line-clamp-2">{art.title}</h3>
                <p className="text-xs text-[#475467] mt-1.5 line-clamp-2 flex-1">{art.summary}</p>
                <button
                  type="button"
                  onClick={() => navigate('/journal')}
                  className="mt-3 text-left text-xs font-semibold text-[#155EEF] hover:underline cursor-pointer"
                >
                  Đọc chi tiết
                </button>
              </article>
            ))}
          </div>
        </section>

        <section className="bg-[#F5F7FA] border border-[#E4E7EC] rounded-lg p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-[#101828]">{t.home.pricingTitle}</h2>
              <p className="text-xs text-[#667085] mt-0.5">
                {locale === 'en'
                  ? 'Official public tiers: 0 / 99k / 199k / 499k VND/month. Automated billing is locked; paid plans never auto-grant verification.'
                  : locale === 'zh'
                  ? '官方公开档位：0 / 99k / 199k / 499k 越盾/月。自动扣费保持锁定，付费套餐不自动授予认证。'
                  : locale === 'ja'
                  ? '公式公開プラン：0 / 99k / 199k / 499k VND/月。自動課金はロック中。有料プランで認証は自動付与されません。'
                  : locale === 'ko'
                  ? '공식 공개 요금제: 0 / 99k / 199k / 499k 동/월. 자동 결제는 잠겨 있으며 유료 플랜은 인증을 자동 부여하지 않습니다.'
                  : 'Cơ cấu giá chính thức: 0đ / 99k / 199k / 499k mỗi tháng. Chưa bật thu phí tự động; gói trả phí không tự động cấp huy hiệu xác thực.'}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => navigate('/gioi-thieu')}
                className="h-8 px-3 bg-white border border-[#D0D5DD] rounded-md text-xs font-semibold text-[#101828] hover:border-[#155EEF] cursor-pointer whitespace-nowrap"
              >
                {locale === 'en' ? 'About BIZBOX' : locale === 'zh' ? '产品介绍' : locale === 'ja' ? 'BIZBOX紹介' : locale === 'ko' ? 'BIZBOX 소개' : 'Giới thiệu BIZBOX'}
              </button>
              <button
                type="button"
                onClick={() => navigate('/pricing')}
                className="h-8 px-3 bg-[#101828] text-white rounded-md text-xs font-semibold hover:bg-[#1D2939] cursor-pointer whitespace-nowrap"
              >
                {locale === 'en' ? 'Full pricing' : locale === 'zh' ? '查看定价' : locale === 'ja' ? '料金詳細' : locale === 'ko' ? '전체 요금표' : 'Xem bảng giá'}
              </button>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {officialPlans.map((plan) => (
              <div
                key={plan.planId}
                className={`p-4 rounded-lg border flex flex-col bg-white ${
                  plan.recommended ? 'border-[#155EEF]' : 'border-[#E4E7EC]'
                }`}
              >
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="text-sm font-bold text-[#101828]">{plan.name[locale]}</h3>
                  {plan.recommended && (
                    <span className="text-[11px] font-semibold text-[#155EEF]">
                      {locale === 'en' ? 'Recommended' : locale === 'zh' ? '推荐' : locale === 'ja' ? '推奨' : locale === 'ko' ? '권장' : 'Khuyến nghị'}
                    </span>
                  )}
                </div>
                <p className="text-lg font-bold font-mono tabular-nums text-[#101828] mt-2">
                  {formatVND(plan.monthlyPriceVnd)}
                  <span className="text-xs font-sans font-normal text-[#667085]">
                    {locale === 'en' ? '/mo' : locale === 'zh' ? '/月' : locale === 'ja' ? '/月' : locale === 'ko' ? '/월' : '/tháng'}
                  </span>
                </p>
                <ul className="mt-3 space-y-1.5 text-xs text-[#475467] flex-1">
                  {plan.bullets[locale].slice(0, 3).map((lim) => (
                    <li key={lim} className="leading-snug">· {lim}</li>
                  ))}
                </ul>
                <button
                  type="button"
                  onClick={() => navigate(plan.planCode === 'free' ? '/register' : '/gioi-thieu')}
                  className={`mt-4 h-9 rounded text-xs font-semibold cursor-pointer ${
                    plan.recommended
                      ? 'bg-[#155EEF] text-white hover:bg-[#104BC4]'
                      : 'border border-[#D0D5DD] text-[#101828] hover:border-[#155EEF]'
                  }`}
                >
                  {plan.ctaLabel[locale]}
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* 6. Trust Standards & FAQ Side-by-Side */}
        <section className="grid lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 bg-white border border-[#E4E7EC] rounded-lg p-5">
            <h2 className="text-base font-bold text-[#101828] mb-3">{homeUi.trustTitle}</h2>
            <div className="divide-y divide-[#E4E7EC]">
              {[
                {
                  icon: ShieldCheck,
                  title: 'Xác thực độc lập Mall & Thương hiệu',
                  desc: 'Tách biệt gói thuê bao trả phí với tích xác thực độc lập.',
                },
                {
                  icon: Scale,
                  title: 'Minh bạch nguồn dữ liệu & giá',
                  desc: 'Phân biệt rõ dữ liệu tham khảo, giá mô phỏng và báo giá thực tế.',
                },
                {
                  icon: Building2,
                  title: 'Cô lập dữ liệu đa doanh nghiệp',
                  desc: 'Giỏ hàng, đơn hàng và RFQ tách biệt theo từng tổ chức.',
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className="py-3 first:pt-0 last:pb-0 flex items-start gap-3">
                    <Icon className="w-4 h-4 text-[#155EEF] shrink-0 mt-0.5" />
                    <div>
                      <h3 className="text-xs font-bold text-[#101828]">{item.title}</h3>
                      <p className="text-xs text-[#475467] mt-0.5 leading-relaxed">{item.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-7 bg-white border border-[#E4E7EC] rounded-lg p-5">
            <h2 className="text-base font-bold text-[#101828] mb-3">{t.home.faqTitle}</h2>
            <div className="divide-y divide-[#E4E7EC]">
              {FAQ_ITEMS.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={item.q} className="py-2.5 first:pt-0 last:pb-0">
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      className="w-full flex items-center justify-between gap-3 text-left cursor-pointer"
                    >
                      <span className="text-xs sm:text-sm font-semibold text-[#101828]">{item.q}</span>
                      {isOpen ? (
                        <ChevronUp className="w-4 h-4 text-[#667085] shrink-0" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-[#667085] shrink-0" />
                      )}
                    </button>
                    {isOpen && <p className="text-xs text-[#475467] mt-1.5 leading-relaxed">{item.a}</p>}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
