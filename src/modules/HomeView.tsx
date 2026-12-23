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
import {
  FAQ_ITEMS,
  SEED_SUBSCRIPTION_PLANS,
} from '../data/seed';
import { LOCAL_ASSET_PATHS } from '../data/mediaRegistry';
import { PRODUCT_CATEGORIES_V4, ROAR_COFFEE_PREPARED_SLOT } from '../data/catalogV4';
import { JOURNAL_ARTICLES } from '../lib/search';
import { formatVND } from '../lib/tokens';
import { slugify } from '../lib/router';
import { SafeImage } from '../components/SafeImage';
import { INDUSTRY_SECTORS } from '../data/businessUniverseTaxonomies';
import { V122_TEXT } from '../lib/v122I18n';
import { DEMO_ROUTED_PRODUCTS, DEMO_ROUTED_SERVICES } from '../data/demoMarketplaceExpansion';

interface HeroSlide {
  id: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  image: string;
  imageAlt: string;
  primaryLabel: string;
  primaryPath: string;
  secondaryLabel: string;
  secondaryPath: string;
}

const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'slide-office',
    eyebrow: 'BIZBOX V4.0 · One Platform. Every Business Need.',
    title: 'Một nền tảng cho mọi nhu cầu vận hành & mua sắm doanh nghiệp',
    subtitle:
      'Kết nối thương hiệu chính hãng, nhà máy sản xuất trực tiếp, dịch vụ văn phòng, mặt bằng làm việc và thuê thiết bị trên cùng một trải nghiệm sáng rõ.',
    image: LOCAL_ASSET_PATHS.heroOffice,
    imageAlt: 'Không gian văn phòng doanh nghiệp hiện đại nhiều ánh sáng (ảnh minh họa)',
    primaryLabel: 'Khám phá mua sắm',
    primaryPath: '/shopping',
    secondaryLabel: 'Thử One Request',
    secondaryPath: '/one-request',
  },
  {
    id: 'slide-space',
    eyebrow: 'BIZBOX Space & Near Me · OpenStreetMap miễn phí',
    title: 'Tìm văn phòng, phòng họp & nhà cung cấp quanh khu vực làm việc',
    subtitle:
      'So sánh Tổng chi phí thuê thực tế (Total Occupancy Cost), tách riêng tiền đặt cọc hoàn lại và lọc địa điểm theo bán kính trên bản đồ đường phố.',
    image: LOCAL_ASSET_PATHS.coworkingSpace,
    imageAlt: 'Không gian văn phòng dịch vụ và phòng họp kính (ảnh minh họa)',
    primaryLabel: 'Mở bản đồ Near Me',
    primaryPath: '/near-me',
    secondaryLabel: 'Xem danh sách mặt bằng',
    secondaryPath: '/space',
  },
  {
    id: 'slide-factory',
    eyebrow: 'Factory Direct & Smart Procurement',
    title: 'Mua sỉ trực tiếp từ nhà máy, minh bạch giá bậc & báo giá RFQ',
    subtitle:
      'Đặt mẫu thử, so sánh nhiều nhà bán trên cùng sản phẩm chuẩn, tối ưu chi phí thực tế (Landed Cost) và gom hóa đơn doanh nghiệp rõ ràng.',
    image: LOCAL_ASSET_PATHS.officeDesks,
    imageAlt: 'Hệ bàn làm việc module sản xuất từ nhà máy (ảnh minh họa)',
    primaryLabel: 'Vào Factory Direct',
    primaryPath: '/factory',
    secondaryLabel: 'Gửi yêu cầu RFQ',
    secondaryPath: '/rfq',
  },
];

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
  const [catGroup, setCatGroup] = useState<string>('all');
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [pricingAudience, setPricingAudience] = useState<'business' | 'supplier' | 'ai'>('business');
  const [routedTab, setRoutedTab] = useState<'products' | 'services'>('products');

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
      navigate('/space');
    } else if (low.includes('vệ sinh') || low.includes('bảo trì') || low.includes('dịch vụ')) {
      navigate('/services');
    } else if (low.includes('thuê')) {
      navigate('/rental');
    } else {
      navigate('/shopping');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const primaryActions = [
    {
      label: 'Mua ngay',
      desc: 'Mall chính hãng & so sánh giá',
      icon: ShoppingBag,
      path: '/shopping',
      accent: 'text-[#155EEF]',
    },
    {
      label: 'Gửi báo giá RFQ',
      desc: 'Bóc tách nhu cầu & đấu thầu kín',
      icon: FileText,
      path: '/rfq',
      accent: 'text-[#101828]',
    },
    {
      label: 'Đặt dịch vụ VP',
      desc: 'Vệ sinh, điều hòa, IT Support',
      icon: CalendarCheck,
      path: '/services',
      accent: 'text-[#067647]',
    },
    {
      label: 'Thuê thiết bị',
      desc: 'Photocopy, laptop, máy chiếu',
      icon: Wrench,
      path: '/rental',
      accent: 'text-[#FF7500]',
    },
    {
      label: 'Tìm văn phòng',
      desc: 'Bản đồ đường phố Near Me',
      icon: MapPin,
      path: '/near-me',
      accent: 'text-[#155EEF]',
    },
    {
      label: 'Setup văn phòng',
      desc: 'Dự toán trọn gói 10–200 chỗ',
      icon: Layers,
      path: '/setup',
      accent: 'text-[#101828]',
    },
  ];

  const mallProducts = catalog.products.filter((p) => p.offers.some((o) => o.channel === 'mall'));
  const factoryProducts = catalog.products.filter((p) => p.offers.some((o) => o.channel === 'factory'));
  const frequentProducts = catalog.products.filter((p) => p.isFrequentlyBought);
  const clearanceProducts = catalog.products.filter((p) => p.offers.some((o) => o.channel === 'clearance'));
  const plans = SEED_SUBSCRIPTION_PLANS.filter((p) => p.audience === pricingAudience);

  const visibleCategories =
    catGroup === 'all'
      ? PRODUCT_CATEGORIES_V4
      : PRODUCT_CATEGORIES_V4.filter((c) => c.group === catGroup);

  return (
    <div className="bg-white pb-16">
      {/* 1. Photographic Hero Carousel + Universal Search (Zero gradients) */}
      <section
        className="border-b border-[#E4E7EC] bg-white"
        onMouseEnter={() => setPausedByHover(true)}
        onMouseLeave={() => setPausedByHover(false)}
      >
        <div className="max-w-[1360px] mx-auto px-4 lg:px-6 pt-6 pb-8 lg:py-10 grid lg:grid-cols-12 gap-8 items-stretch">
          {/* Left copy + search */}
          <div className="lg:col-span-6 flex flex-col justify-center space-y-5 biz-enter" key={activeSlide.id}>
            <p className="text-xs font-semibold text-[#155EEF] tracking-wide">
              {activeSlide.eyebrow}
            </p>
            <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-bold text-[#101828] leading-[1.14] tracking-tight">
              {activeSlide.title}
            </h1>
            <p className="text-sm sm:text-base text-[#475467] leading-relaxed max-w-xl">
              {activeSlide.subtitle}
            </p>

            {/* Search bar */}
            <form onSubmit={handleHeroSearch} className="max-w-xl">
              <div className="flex flex-col sm:flex-row gap-2">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-[#667085] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    value={heroQuery}
                    onChange={(e) => setHeroQuery(e.target.value)}
                    placeholder="Tìm ghế công thái học, giấy A4, văn phòng Q.1, vệ sinh..."
                    className="w-full h-11 pl-10 pr-4 text-sm bg-[#F5F7FA] border border-[#D0D5DD] rounded-md text-[#101828] focus:bg-white focus:border-[#155EEF] focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="h-11 px-5 bg-[#155EEF] text-white text-sm font-semibold rounded-md hover:bg-[#104BC4] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {t.searchCta}
                </button>
              </div>
              <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1 mt-2 text-xs text-[#667085]">
                <span>Phổ biến:</span>
                {['Ghế công thái học', 'Văn phòng Quận 1', 'Vệ sinh định kỳ', 'Giấy A4'].map((kw) => (
                  <button
                    key={kw}
                    type="button"
                    onClick={() => {
                      setGlobalSearch(kw);
                      navigate(kw.includes('Văn phòng') ? '/space' : kw.includes('Vệ sinh') ? '/services' : '/shopping');
                    }}
                    className="text-[#475467] hover:text-[#155EEF] underline decoration-[#D0D5DD] underline-offset-4 cursor-pointer"
                  >
                    {kw}
                  </button>
                ))}
              </div>
            </form>

            {/* Primary & secondary CTA */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => navigate(activeSlide.primaryPath)}
                className="h-10 px-5 bg-[#101828] text-white text-xs font-semibold rounded-md hover:bg-[#1D2939] transition-colors inline-flex items-center gap-1.5 cursor-pointer"
              >
                {activeSlide.primaryLabel}
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => navigate(activeSlide.secondaryPath)}
                className="h-10 px-4 bg-white border border-[#D0D5DD] text-[#101828] text-xs font-semibold rounded-md hover:border-[#155EEF] hover:text-[#155EEF] transition-colors cursor-pointer"
              >
                {activeSlide.secondaryLabel}
              </button>
            </div>
          </div>

          {/* Right photographic frame with clean carousel controls */}
          <div className="lg:col-span-6 flex flex-col gap-2.5">
            <div className="relative rounded-lg overflow-hidden border border-[#E4E7EC] bg-[#F5F7FA] aspect-[16/10] lg:aspect-auto lg:flex-1 min-h-[260px]">
              <SafeImage
                src={activeSlide.image}
                alt={activeSlide.imageAlt}
                fallbackLabel={activeSlide.title}
                className="w-full h-full object-cover"
              />
              {/* Bottom caption scrim for WCAG contrast */}
              <div className="absolute inset-x-0 bottom-0 bg-[#101828]/80 text-white px-4 py-2.5 flex items-center justify-between gap-3 text-xs">
                <span className="truncate font-medium">Ảnh minh họa DEMO · Không phải ảnh thương mại thực tế</span>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setSlideIdx((p) => (p - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)}
                    aria-label="Ảnh trước"
                    className="w-7 h-7 rounded bg-white/15 hover:bg-white/25 inline-flex items-center justify-center cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setAutoplay((v) => !v)}
                    aria-label={autoplay ? 'Tạm dừng chuyển ảnh' : 'Tiếp tục chuyển ảnh'}
                    className="w-7 h-7 rounded bg-white/15 hover:bg-white/25 inline-flex items-center justify-center cursor-pointer"
                  >
                    {autoplay ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => setSlideIdx((p) => (p + 1) % HERO_SLIDES.length)}
                    aria-label="Ảnh tiếp theo"
                    className="w-7 h-7 rounded bg-white/15 hover:bg-white/25 inline-flex items-center justify-center cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Slide indicators */}
            <div className="flex items-center justify-between px-1">
              <div className="flex items-center gap-2">
                {HERO_SLIDES.map((s, idx) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSlideIdx(idx)}
                    className={`h-1.5 rounded-full transition-all cursor-pointer ${
                      idx === slideIdx ? 'w-8 bg-[#155EEF]' : 'w-2.5 bg-[#D0D5DD] hover:bg-[#98A2B3]'
                    }`}
                    aria-label={`Chuyển đến slide ${idx + 1}`}
                  />
                ))}
              </div>
              <span className="text-[11px] text-[#667085] tabular-nums">
                {slideIdx + 1} / {HERO_SLIDES.length}
              </span>
            </div>
          </div>
        </div>

        {/* 2. 6 Primary Customer Actions — effortless entry */}
        <div className="border-t border-[#E4E7EC] bg-[#F5F7FA]">
          <div className="max-w-[1360px] mx-auto px-4 lg:px-6 py-5 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {primaryActions.map((act) => {
              const Icon = act.icon;
              return (
                <button
                  key={act.path}
                  type="button"
                  onClick={() => navigate(act.path)}
                  className="text-left p-3.5 bg-white border border-[#E4E7EC] rounded-lg biz-card-hover cursor-pointer group"
                >
                  <Icon className={`w-5 h-5 ${act.accent} mb-2`} strokeWidth={1.75} />
                  <p className="text-sm font-bold text-[#101828] group-hover:text-[#155EEF] whitespace-nowrap truncate">
                    {act.label}
                  </p>
                  <p className="text-[11px] text-[#667085] mt-0.5 line-clamp-1">{act.desc}</p>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <div className="max-w-[1360px] mx-auto px-4 lg:px-6 space-y-14 pt-12">
        {/* 3. Signature Differentiator Bar: One Request & Near Me */}
        <section className="grid md:grid-cols-2 gap-5">
          <div className="border border-[#E4E7EC] bg-[#F5F7FA] rounded-lg p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-[#155EEF] inline-flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" /> BIZBOX One Request
              </p>
              <h2 className="text-lg font-bold text-[#101828]">Một mô tả nhu cầu — tách sẵn mọi hạng mục</h2>
              <p className="text-xs text-[#475467]">
                Nhập 1 câu về mở văn phòng hoặc mua sắm định kỳ để tự động tách mặt bằng, nội thất, dịch vụ và thuê thiết bị.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/one-request')}
              className="h-10 px-4 bg-[#155EEF] text-white text-xs font-semibold rounded-md hover:bg-[#104BC4] whitespace-nowrap shrink-0 cursor-pointer"
            >
              Mở One Request
            </button>
          </div>

          <div className="border border-[#E4E7EC] bg-[#F5F7FA] rounded-lg p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-[#FF7500] inline-flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5" /> BIZBOX Near Me
              </p>
              <h2 className="text-lg font-bold text-[#101828]">Khám phá quanh bạn trên bản đồ OpenStreetMap</h2>
              <p className="text-xs text-[#475467]">
                Lọc văn phòng, phòng họp đặt ngay, dịch vụ VP và nhà cung cấp theo bán kính đường chim bay.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/near-me')}
              className="h-10 px-4 bg-[#101828] text-white text-xs font-semibold rounded-md hover:bg-[#1D2939] whitespace-nowrap shrink-0 cursor-pointer"
            >
              Mở bản đồ
            </button>
          </div>
        </section>

        {/* 4. Official Mall Spotlight + Prepared ROAR Coffee Storefront Slot */}
        <section className="space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-[#155EEF]">BIZBOX Mall · Gian hàng thương hiệu</p>
              <h2 className="text-2xl font-bold text-[#101828] mt-0.5">Sản phẩm chính hãng & đối tác nổi bật</h2>
              <p className="text-xs text-[#667085] mt-1">
                Hồ sơ ủy quyền được thẩm định độc lập (gói trả phí không tự động cấp tích xác thực).
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/mall')}
              className="text-xs font-semibold text-[#155EEF] hover:underline inline-flex items-center gap-1 cursor-pointer"
            >
              Xem toàn bộ Mall
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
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
                  <div className="p-4 flex flex-col flex-1">
                    <p className="text-[11px] text-[#667085]">
                      {brand?.name} · {brand?.isOfficialVerified ? 'Đã ủy quyền (DEMO)' : 'Chờ thẩm định'}
                    </p>
                    <button
                      type="button"
                      onClick={() => navigate(`/product/${product.slug}`)}
                      className="text-left text-sm font-semibold text-[#101828] hover:text-[#155EEF] mt-1 line-clamp-2 leading-snug cursor-pointer"
                    >
                      {product.name}
                    </button>
                    <p className="text-xs text-[#667085] mt-1 truncate">
                      {seller?.name}
                    </p>
                    <div className="mt-auto pt-4 flex items-center justify-between gap-2">
                      <div>
                        <p className="text-base font-bold font-mono tabular-nums text-[#101828]">
                          {formatVND(offer.unitPriceVnd)}
                        </p>
                        <p className="text-[11px] text-[#667085]">
                          MOQ {offer.moq} · BH {offer.warrantyMonths} th
                        </p>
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
                        className="h-9 px-3.5 bg-[#155EEF] text-white text-xs font-semibold rounded hover:bg-[#104BC4] whitespace-nowrap cursor-pointer"
                      >
                        {t.actions.addToCart}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}

            {/* Prepared ROAR Coffee Storefront Preview Slot (Honest asset readiness disclosure) */}
            <article className="bg-[#F5F7FA] border border-dashed border-[#D0D5DD] rounded-lg p-5 flex flex-col justify-between">
              <div className="space-y-2.5">
                <p className="text-[11px] font-semibold text-[#B54708]">
                  Gian hàng đối tác chuẩn bị sẵn · Chờ ảnh chính thức
                </p>
                <h3 className="text-lg font-bold text-[#101828]">
                  {ROAR_COFFEE_PREPARED_SLOT.brandName}
                </h3>
                <p className="text-xs text-[#475467] leading-relaxed">
                  {ROAR_COFFEE_PREPARED_SLOT.description}
                </p>
                <p className="text-[11px] text-[#667085] pt-1">
                  {ROAR_COFFEE_PREPARED_SLOT.assetReadinessNote}
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate(ROAR_COFFEE_PREPARED_SLOT.targetRoute)}
                className="mt-5 h-9 px-3.5 bg-white border border-[#D0D5DD] rounded text-xs font-semibold text-[#101828] hover:border-[#155EEF] hover:text-[#155EEF] inline-flex items-center justify-center gap-1 cursor-pointer"
              >
                {ROAR_COFFEE_PREPARED_SLOT.contactActionLabel}
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </article>
          </div>
        </section>

        {/* 5. Expanded 30-Category Marketplace Taxonomy */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-2xl font-bold text-[#101828]">30 ngành hàng doanh nghiệp</h2>
              <p className="text-xs text-[#667085] mt-1">
                Phân loại rõ ràng cho mua sắm hàng ngày, hạ tầng IT, vận hành tòa nhà, pantry và nguồn xưởng.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-1 p-1 bg-[#F5F7FA] border border-[#E4E7EC] rounded-md text-xs">
              {[
                { id: 'all', label: 'Tất cả (30)' },
                { id: 'office_core', label: 'Văn phòng' },
                { id: 'it_infra', label: 'IT & Thiết bị' },
                { id: 'facility_ops', label: 'Vận hành' },
                { id: 'pantry_life', label: 'Pantry' },
                { id: 'factory_industrial', label: 'Xưởng & Kho' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setCatGroup(tab.id)}
                  className={`px-3 py-1.5 rounded font-medium cursor-pointer transition-colors ${
                    catGroup === tab.id ? 'bg-white text-[#101828] shadow-xs' : 'text-[#667085] hover:text-[#101828]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {visibleCategories.map((cat) => (
              <button
                key={cat.slug}
                type="button"
                onClick={() => navigate(`/category/${slugify(cat.nameEn)}`)}
                className="text-left p-3.5 bg-white border border-[#E4E7EC] rounded-lg hover:border-[#155EEF] transition-colors cursor-pointer group"
              >
                <p className="text-xs font-bold text-[#101828] group-hover:text-[#155EEF] truncate">
                  {cat.name}
                </p>
                <p className="text-[11px] text-[#667085] mt-1 line-clamp-1">
                  {cat.subcategories.slice(0, 2).join(' · ')}
                </p>
              </button>
            ))}
          </div>
        </section>

        {/* 5b. V10.1 Industry Atlas & Business Data Universe Discovery Preview */}
        <section className="border border-[#E4E7EC] bg-[#F5F7FA] rounded-lg p-6 space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-[#155EEF]">BIZBOX 360 V10.1 · Business Data Universe</p>
              <h2 className="text-2xl font-bold text-[#101828] mt-0.5">
                Khám phá 40 ngành kinh tế & 40 miền dữ liệu doanh nghiệp
              </h2>
              <p className="text-xs text-[#475467] mt-1 max-w-2xl">
                Cấu trúc chuẩn hóa 320 phân ngành đa ngôn ngữ (vi/en/zh/ja), bách khoa thương hiệu, bản đồ KCN Việt Nam, thư viện mẫu hệ sinh thái và bảng đo độ phủ dữ liệu minh bạch.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => navigate('/industries')}
                className="h-9 px-4 bg-[#155EEF] text-white text-xs font-semibold rounded-md hover:bg-[#104BC4] inline-flex items-center gap-1.5 cursor-pointer"
              >
                Mở Industry Atlas
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => navigate('/universe')}
                className="h-9 px-3.5 bg-white border border-[#D0D5DD] text-[#101828] text-xs font-semibold rounded-md hover:border-[#155EEF] cursor-pointer"
              >
                40 miền dữ liệu
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
            {INDUSTRY_SECTORS.slice(0, 8).map((sec) => (
              <button
                key={sec.code}
                type="button"
                onClick={() => navigate(`/industry/${sec.slug}`)}
                className="text-left p-3 bg-white border border-[#E4E7EC] rounded-lg hover:border-[#155EEF] transition-colors cursor-pointer group"
              >
                <p className="text-[10px] font-mono font-semibold text-[#155EEF]">{sec.code}</p>
                <p className="text-xs font-bold text-[#101828] group-hover:text-[#155EEF] mt-1 line-clamp-2 leading-snug">
                  {sec.labels.vi}
                </p>
                <p className="text-[10px] text-[#667085] mt-1">{sec.subcategories.length} phân ngành</p>
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
            {[
              { label: 'Bách khoa Thương hiệu', path: '/brands' },
              { label: 'Bản đồ Địa lý & KCN VN', path: '/geography' },
              { label: 'Danh bạ Nhà máy', path: '/factories' },
              { label: 'Thư viện Mẫu Hệ sinh thái', path: '/templates' },
              { label: 'Business Data Insights', path: '/insights' },
              { label: 'Admin Data Studio', path: '/admin/data' },
            ].map((lnk) => (
              <button
                key={lnk.path}
                type="button"
                onClick={() => navigate(lnk.path)}
                className="px-3 py-1.5 bg-white border border-[#E4E7EC] rounded text-[#344054] font-medium hover:border-[#155EEF] hover:text-[#155EEF] cursor-pointer"
              >
                {lnk.label}
              </button>
            ))}
          </div>
        </section>

        {/* 5c. V12.2 Unified Ecosystem: 8 Pillars, 6 Primary Actions, 24+18 Routed DEMO Catalog & Unified Timeline */}
        <section className="bg-white border border-[#155EEF]/30 rounded-lg p-6 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1.5 max-w-2xl">
              <p className="text-xs font-semibold text-[#155EEF] inline-flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5" />
                BIZBOX 360 V12.2 · {v122.eightPillarsTitle}
              </p>
              <h2 className="text-xl font-bold text-[#101828]">
                {v122.sixActionsTitle}
              </h2>
              <p className="text-xs text-[#475467] leading-relaxed">
                {v122.demoNotice}
              </p>
            </div>
            <div className="flex flex-wrap gap-2 shrink-0">
              <button
                type="button"
                onClick={() => navigate('/office-space')}
                className="h-9 px-3.5 bg-[#155EEF] text-white text-xs font-semibold rounded-md hover:bg-[#104BC4] inline-flex items-center gap-1.5 cursor-pointer"
              >
                {v122.pillars.space}
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => navigate('/trust-v2')}
                className="h-9 px-3.5 bg-[#101828] text-white text-xs font-semibold rounded-md hover:bg-[#1D2939] cursor-pointer"
              >
                {v122.pillars.trust}
              </button>
              <button
                type="button"
                onClick={() => navigate('/community-events')}
                className="h-9 px-3.5 bg-[#FF7500] text-white text-xs font-semibold rounded-md hover:bg-[#E06600] cursor-pointer"
              >
                {v122.pillars.community}
              </button>
              <button
                type="button"
                onClick={() => navigate('/revenue-fund')}
                className="h-9 px-3 bg-white border border-[#D0D5DD] text-[#101828] text-xs font-semibold rounded-md hover:border-[#155EEF] hover:text-[#155EEF] cursor-pointer"
              >
                {v122.pillars.bi}
              </button>
            </div>
          </div>

          {/* 8 Pillars */}
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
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
                className="p-2.5 rounded-md border border-[#E4E7EC] bg-[#F5F7FA] hover:border-[#155EEF] hover:bg-white text-left text-[11px] font-bold text-[#101828] transition-colors cursor-pointer"
              >
                {p.label}
              </button>
            ))}
          </div>

          {/* 6 Primary Actions */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {v122.sixActions.map((act, idx) => (
              <button
                key={act.path}
                type="button"
                onClick={() => navigate(act.path)}
                className="text-left p-3.5 rounded-md border border-[#E4E7EC] bg-[#F5F7FA] hover:border-[#155EEF] hover:bg-white transition-colors cursor-pointer"
              >
                <p className="text-xs font-bold text-[#101828]">{idx + 1}. {act.label}</p>
                <p className="text-[11px] text-[#475467] mt-1 leading-snug">{act.desc}</p>
              </button>
            ))}
          </div>

          {/* Expanded Routed DEMO Products (24) & Services (18) Showcase */}
          <div className="border-t border-[#E4E7EC] pt-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-[#101828]">{v122.common.routedShowcaseTitle}</h3>
                <p className="text-[11px] text-[#667085]">{v122.common.routedShowcaseSub}</p>
              </div>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => setRoutedTab('products')}
                  className={`h-8 px-3 rounded text-xs font-semibold cursor-pointer ${
                    routedTab === 'products' ? 'bg-[#155EEF] text-white' : 'bg-[#F5F7FA] border border-[#D0D5DD] text-[#344054]'
                  }`}
                >
                  {v122.common.routedProductsTab}
                </button>
                <button
                  type="button"
                  onClick={() => setRoutedTab('services')}
                  className={`h-8 px-3 rounded text-xs font-semibold cursor-pointer ${
                    routedTab === 'services' ? 'bg-[#155EEF] text-white' : 'bg-[#F5F7FA] border border-[#D0D5DD] text-[#344054]'
                  }`}
                >
                  {v122.common.routedServicesTab}
                </button>
              </div>
            </div>

            {routedTab === 'products' ? (
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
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
            ) : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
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
            )}
          </div>

          {/* Unified Business Activity Timeline */}
          <div className="border-t border-[#E4E7EC] pt-5 space-y-3">
            <h3 className="text-sm font-bold text-[#101828]">{v122.timelineTitle}</h3>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {v122.common.timelineItems.map((item) => (
                <button
                  key={item.title}
                  type="button"
                  onClick={() => navigate(item.path)}
                  className="text-left p-3 rounded-md border border-[#E4E7EC] bg-white hover:border-[#155EEF] cursor-pointer space-y-1"
                >
                  <p className="text-[10px] font-semibold text-[#667085]">{item.time}</p>
                  <p className="text-xs font-bold text-[#101828]">{item.title}</p>
                  <p className="text-[11px] text-[#475467] leading-snug">{item.detail}</p>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* 6. Services, Space, Rental & Setup photographic showcase */}
        <section className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            {
              title: 'Dịch vụ doanh nghiệp',
              metric: `${catalog.services.length} gói mẫu · 21 danh mục`,
              desc: 'Vệ sinh, bảo trì điều hòa, IT Support, cải tạo nội thất, kế toán thuế.',
              img: LOCAL_ASSET_PATHS.officeCleaning,
              path: '/services',
            },
            {
              title: 'Văn phòng & Phòng họp',
              metric: `${catalog.spaces.length} mặt bằng · Bản đồ OSM`,
              desc: 'Văn phòng dịch vụ, truyền thống, phòng họp giờ và kho vận tiêu chuẩn.',
              img: LOCAL_ASSET_PATHS.coworkingSpace,
              path: '/space',
            },
            {
              title: 'Thuê thiết bị văn phòng',
              metric: `${catalog.rentals.length} nhóm thiết bị sẵn có`,
              desc: 'Máy photocopy A3, laptop doanh nghiệp, máy chiếu 4K & điều hòa sự kiện.',
              img: LOCAL_ASSET_PATHS.rentalPrinter,
              path: '/rental',
            },
            {
              title: 'Office Setup Studio',
              metric: 'Cấu hình 10–200 nhân sự',
              desc: 'Dự toán trọn gói nội thất, IT, mạng, máy lạnh, pantry theo tiến độ.',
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
                  alt={`${card.title} (ảnh minh họa)`}
                  fallbackLabel={card.title}
                  className="w-full h-full object-cover biz-img-zoom"
                />
              </div>
              <div className="p-4 flex flex-col flex-1">
                <p className="text-[11px] font-medium text-[#155EEF]">{card.metric}</p>
                <h3 className="text-base font-bold text-[#101828] mt-1">{card.title}</h3>
                <p className="text-xs text-[#667085] mt-1.5 leading-relaxed flex-1">{card.desc}</p>
                <button
                  type="button"
                  onClick={() => navigate(card.path)}
                  className="mt-4 h-9 px-3 border border-[#D0D5DD] rounded text-xs font-semibold text-[#101828] hover:border-[#155EEF] hover:text-[#155EEF] transition-colors inline-flex items-center justify-center gap-1 cursor-pointer"
                >
                  Khám phá ngay
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </article>
          ))}
        </section>

        {/* 7. Factory Direct & Trading side-by-side */}
        <section className="grid lg:grid-cols-2 gap-6">
          <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-[#101828] flex items-center gap-2">
                  <Factory className="w-5 h-5 text-[#155EEF]" />
                  {t.home.factoryTitle}
                </h2>
                <p className="text-xs text-[#667085] mt-1">
                  Giá xưởng theo bậc số lượng (MOQ), đặt mẫu thử, in logo thương hiệu riêng & hẹn thăm nhà máy.
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate('/factory')}
                className="text-xs font-semibold text-[#155EEF] whitespace-nowrap hover:underline cursor-pointer"
              >
                Vào Factory
              </button>
            </div>
            <div className="divide-y divide-[#E4E7EC]">
              {factoryProducts.map((p) => {
                const offer = p.offers.find((o) => o.channel === 'factory') ?? p.offers[0];
                const bestTier = offer.tiers[offer.tiers.length - 1];
                return (
                  <div key={p.id} className="py-3 flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <button
                        type="button"
                        onClick={() => navigate(`/product/${p.slug}`)}
                        className="text-sm font-semibold text-[#101828] hover:text-[#155EEF] truncate block cursor-pointer"
                      >
                        {p.name}
                      </button>
                      <p className="text-xs text-[#667085]">
                        MOQ {offer.moq} {p.unit} · OEM/ODM · Làm mẫu thử
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-sm font-bold font-mono tabular-nums text-[#101828]">
                        Từ {formatVND(bestTier?.unitPriceVnd ?? offer.unitPriceVnd)}
                      </p>
                      <button
                        type="button"
                        onClick={() => navigate('/rfq')}
                        className="text-xs text-[#155EEF] hover:underline cursor-pointer"
                      >
                        Báo giá sỉ
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-[#101828] flex items-center gap-2">
                  <Repeat className="w-5 h-5 text-[#FF7500]" />
                  {t.home.tradingTitle}
                </h2>
                <p className="text-xs text-[#667085] mt-1">
                  Gộp đơn đa thương hiệu, giá hợp đồng khung, giao hàng hợp nhất & cung ứng lặp lại định kỳ.
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate('/shopping')}
                className="text-xs font-semibold text-[#155EEF] whitespace-nowrap hover:underline cursor-pointer"
              >
                So sánh giá
              </button>
            </div>
            <div className="divide-y divide-[#E4E7EC]">
              {frequentProducts.slice(0, 3).map((p) => {
                const offer = p.offers[0];
                return (
                  <div key={p.id} className="py-3 flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <button
                        type="button"
                        onClick={() => navigate(`/product/${p.slug}`)}
                        className="text-sm font-semibold text-[#101828] hover:text-[#155EEF] truncate block cursor-pointer"
                      >
                        {p.name}
                      </button>
                      <p className="text-xs text-[#667085]">
                        {p.offers.length} nhà bán cạnh tranh · {p.isRecurringEligible ? 'Hỗ trợ định kỳ' : 'Giao nhanh'}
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
          </div>
        </section>

        {/* 8. Group Buying & Circular Clearance */}
        <section className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-[#F5F7FA] border border-[#E4E7EC] rounded-lg p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-lg font-bold text-[#101828] flex items-center gap-2">
                <Users className="w-5 h-5 text-[#155EEF]" />
                {t.home.groupRecurringTitle}
              </h2>
              <button
                type="button"
                onClick={() => navigate('/supply')}
                className="text-xs font-semibold text-[#155EEF] hover:underline cursor-pointer"
              >
                Cung ứng định kỳ
              </button>
            </div>
            <div className="space-y-4">
              {groupBuys.map((gb) => {
                const pct = Math.min(100, Math.round((gb.currentUnits / gb.targetUnits) * 100));
                return (
                  <div key={gb.id} className="p-4 bg-white border border-[#E4E7EC] rounded-lg space-y-2.5">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold text-[#101828]">{gb.title}</p>
                        <p className="text-xs text-[#667085]">
                          {gb.building} · Xuất hóa đơn VAT riêng từng doanh nghiệp
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-bold font-mono tabular-nums text-[#FF7500]">
                          {formatVND(gb.unitPriceGroupVnd)}
                        </p>
                        <p className="text-[11px] text-[#667085] line-through tabular-nums">
                          {formatVND(gb.unitPriceNormalVnd)}
                        </p>
                      </div>
                    </div>
                    <div className="h-2 bg-[#E4E7EC] rounded overflow-hidden">
                      <div className="h-full bg-[#155EEF]" style={{ width: `${pct}%` }} />
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[#475467] tabular-nums">
                        Đã gom {gb.currentUnits}/{gb.targetUnits} đơn vị ({pct}%) · Hạn {gb.deadline}
                      </span>
                      <button
                        type="button"
                        onClick={() => joinGroupBuy(gb.id, 5)}
                        className="h-7 px-3 bg-[#101828] text-white text-xs font-medium rounded hover:bg-[#1D2939] cursor-pointer"
                      >
                        Đăng ký +5 đơn vị
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-5 bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-lg font-bold text-[#101828]">{t.home.clearanceTitle}</h2>
              <button
                type="button"
                onClick={() => navigate('/clearance')}
                className="text-xs font-semibold text-[#155EEF] hover:underline cursor-pointer"
              >
                Xem chợ
              </button>
            </div>
            <div className="divide-y divide-[#E4E7EC]">
              {clearanceProducts.map((p) => {
                const offer = p.offers.find((o) => o.channel === 'clearance') ?? p.offers[0];
                return (
                  <div key={p.id} className="py-3 flex items-start justify-between gap-3">
                    <div>
                      <button
                        type="button"
                        onClick={() => navigate(`/product/${p.slug}`)}
                        className="text-left text-sm font-semibold text-[#101828] hover:text-[#155EEF] cursor-pointer"
                      >
                        {p.name}
                      </button>
                      <p className="text-xs text-[#667085] mt-0.5">
                        Phân loại: {offer.conditionGrade ?? 'Grade B'} · Tồn {offer.stockQty}
                      </p>
                    </div>
                    <p className="text-sm font-bold font-mono tabular-nums text-[#101828] shrink-0">
                      {formatVND(offer.unitPriceVnd)}
                    </p>
                  </div>
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => navigate('/clearance')}
              className="w-full h-9 border border-[#D0D5DD] rounded text-xs font-semibold text-[#101828] hover:border-[#155EEF] hover:text-[#155EEF] cursor-pointer"
            >
              Gửi yêu cầu thu mua / thanh lý lô tài sản
            </button>
          </div>
        </section>

        {/* 9. Knowledge Journal & Free Tools Strip */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-2xl font-bold text-[#101828]">Tri thức thu mua & công cụ miễn phí</h2>
              <p className="text-xs text-[#667085] mt-1">
                Cẩm nang vận hành văn phòng, tính toán chi phí thuê và biểu mẫu tải về.
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs font-semibold text-[#155EEF]">
              <button type="button" onClick={() => navigate('/tools')} className="hover:underline cursor-pointer">
                Trung tâm công cụ
              </button>
              <button type="button" onClick={() => navigate('/journal')} className="hover:underline cursor-pointer">
                Đọc BIZBOX Journal
              </button>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-5">
            {JOURNAL_ARTICLES.map((art) => (
              <article key={art.slug} className="bg-white border border-[#E4E7EC] rounded-lg p-5 flex flex-col biz-card-hover">
                <p className="text-[11px] font-medium text-[#667085]">
                  {art.category} · {art.readTime}
                </p>
                <h3 className="text-sm font-bold text-[#101828] mt-1.5 leading-snug">{art.title}</h3>
                <p className="text-xs text-[#475467] mt-2 leading-relaxed flex-1">{art.summary}</p>
                <button
                  type="button"
                  onClick={() => navigate('/journal')}
                  className="mt-4 text-left text-xs font-semibold text-[#155EEF] hover:underline cursor-pointer"
                >
                  Đọc chi tiết
                </button>
              </article>
            ))}
          </div>
        </section>

        {/* 10. Pricing plans (Supplier / Business / AI) */}
        <section className="bg-[#F5F7FA] border border-[#E4E7EC] rounded-lg p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-[#101828]">{t.home.pricingTitle}</h2>
              <p className="text-xs text-[#667085] mt-1">
                Biểu phí mẫu (DEMO). Mua gói trả phí không tự động cấp tích xác thực Mall.
              </p>
            </div>
            <div className="flex items-center gap-1 p-1 bg-white border border-[#E4E7EC] rounded-md">
              {[
                { id: 'business', label: 'Doanh nghiệp' },
                { id: 'supplier', label: 'Nhà cung cấp' },
                { id: 'ai', label: 'Gói AI' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setPricingAudience(tab.id as typeof pricingAudience)}
                  className={`px-3 py-1.5 text-xs font-medium rounded cursor-pointer transition-colors ${
                    pricingAudience === tab.id ? 'bg-[#101828] text-white' : 'text-[#667085] hover:text-[#101828]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className={`grid sm:grid-cols-2 ${plans.length === 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3'} gap-4`}>
            {plans.map((plan) => (
              <div
                key={plan.id}
                className={`p-5 rounded-lg border flex flex-col bg-white ${
                  plan.recommended ? 'border-[#155EEF]' : 'border-[#E4E7EC]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-[#101828]">{plan.name}</h3>
                  {plan.recommended && (
                    <span className="text-[11px] font-semibold text-[#155EEF]">Đề xuất</span>
                  )}
                </div>
                <p className="text-xl font-bold font-mono tabular-nums text-[#101828] mt-3">
                  {plan.fromPrice ? 'Từ ' : ''}
                  {formatVND(plan.monthlyPriceVnd)}
                  <span className="text-xs font-sans font-normal text-[#667085]">/tháng</span>
                </p>
                <ul className="mt-4 space-y-2 text-xs text-[#475467] flex-1">
                  {plan.limits.map((lim) => (
                    <li key={lim} className="leading-snug">· {lim}</li>
                  ))}
                </ul>
                <button
                  type="button"
                  onClick={() => toast(`Đã ghi nhận quan tâm gói ${plan.name} (DEMO — không thu phí)`, 'info')}
                  className={`mt-5 h-9 rounded text-xs font-semibold cursor-pointer ${
                    plan.recommended
                      ? 'bg-[#155EEF] text-white hover:bg-[#104BC4]'
                      : 'border border-[#D0D5DD] text-[#101828] hover:border-[#155EEF]'
                  }`}
                >
                  Chọn gói mô phỏng
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* 11. Trust Standards & Partner CTA */}
        <section className="grid md:grid-cols-3 gap-5">
          {[
            {
              icon: ShieldCheck,
              title: 'Xác thực độc lập Mall & Thương hiệu',
              desc: 'Tách biệt hoàn toàn gói thuê bao trả phí với tích xác thực. Kiểm duyệt hồ sơ ủy quyền, phạm vi và thời hạn hiệu lực.',
            },
            {
              icon: Scale,
              title: 'Minh bạch nguồn dữ liệu & giá',
              desc: 'Phân biệt rõ dữ liệu tham khảo, giá mô phỏng DEMO và báo giá thương mại thực tế khi phát hành.',
            },
            {
              icon: Building2,
              title: 'Cô lập dữ liệu đa doanh nghiệp',
              desc: 'Giỏ hàng, đơn hàng và RFQ tách biệt theo từng tổ chức đang chọn; không giữ tiền ký quỹ trái phép.',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-2">
                <Icon className="w-5 h-5 text-[#155EEF]" />
                <h3 className="text-sm font-bold text-[#101828]">{item.title}</h3>
                <p className="text-xs text-[#475467] leading-relaxed">{item.desc}</p>
              </div>
            );
          })}
        </section>

        {/* 12. FAQ */}
        <section className="bg-white border border-[#E4E7EC] rounded-lg p-6">
          <h2 className="text-xl font-bold text-[#101828] mb-4">{t.home.faqTitle}</h2>
          <div className="divide-y divide-[#E4E7EC]">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q} className="py-3.5">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full flex items-center justify-between gap-4 text-left cursor-pointer"
                  >
                    <span className="text-sm font-semibold text-[#101828]">{item.q}</span>
                    {isOpen ? (
                      <ChevronUp className="w-4 h-4 text-[#667085] shrink-0" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-[#667085] shrink-0" />
                    )}
                  </button>
                  {isOpen && <p className="text-xs text-[#475467] mt-2 leading-relaxed max-w-3xl">{item.a}</p>}
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
