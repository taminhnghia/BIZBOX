import { useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Search,
  ShieldCheck,
  Building2,
  Factory,
  Repeat,
  FileText,
  Scale,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  FAQ_ITEMS,
  HERO_IMAGE,
  PRODUCT_CATEGORIES,
  SEED_SUBSCRIPTION_PLANS,
} from '../data/seed';
import { formatVND } from '../lib/tokens';
import { SafeImage } from '../components/SafeImage';
import { ModuleQuickIconStrip } from '../components/NavigationShell';

export function HomeView() {
  const {
    t,
    setActiveNav,
    navigate,
    setGlobalSearch,
    catalog,
    addToCart,
    groupBuys,
    joinGroupBuy,
    toast,
  } = useApp();

  const [heroQuery, setHeroQuery] = useState('');
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [pricingAudience, setPricingAudience] = useState<'business' | 'supplier' | 'ai'>('business');

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setGlobalSearch(heroQuery);
    if (heroQuery.toLowerCase().includes('văn phòng') || heroQuery.toLowerCase().includes('space')) {
      setActiveNav('space');
    } else if (heroQuery.toLowerCase().includes('vệ sinh') || heroQuery.toLowerCase().includes('bảo trì')) {
      setActiveNav('services');
    } else if (heroQuery.toLowerCase().includes('thuê')) {
      setActiveNav('rental');
    } else {
      setActiveNav('shopping');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const mallProducts = catalog.products.filter((p) => p.offers.some((o) => o.channel === 'mall'));
  const factoryProducts = catalog.products.filter((p) => p.offers.some((o) => o.channel === 'factory'));
  const frequentProducts = catalog.products.filter((p) => p.isFrequentlyBought);
  const clearanceProducts = catalog.products.filter((p) => p.offers.some((o) => o.channel === 'clearance'));
  const plans = SEED_SUBSCRIPTION_PLANS.filter((p) => p.audience === pricingAudience);

  return (
    <div className="space-y-12 pb-16">
      {/* Hero section — flat enterprise split, zero gradients */}
      <section className="bg-white border-b border-[#E4E7EC]">
        <div className="max-w-[1360px] mx-auto px-4 lg:px-6 py-8 lg:py-12 grid lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-center space-y-5">
            <p className="text-xs font-semibold text-[#155EEF] tracking-wide">
              BIZBOX · One Platform. Every Business Need.
            </p>
            <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-bold text-[#101828] leading-[1.15] tracking-tight">
              {t.home.heroTitle}
            </h1>
            <p className="text-sm sm:text-base text-[#475467] leading-relaxed max-w-2xl">
              {t.home.heroSub}
            </p>

            {/* Universal AI Search */}
            <form onSubmit={handleHeroSearch} className="max-w-2xl pt-1">
              <div className="flex flex-col sm:flex-row gap-2">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-[#667085] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    value={heroQuery}
                    onChange={(e) => setHeroQuery(e.target.value)}
                    placeholder={t.searchPlaceholder}
                    className="w-full h-12 pl-10 pr-4 text-sm bg-[#F5F7FA] border border-[#D0D5DD] rounded-md text-[#101828] focus:bg-white focus:border-[#155EEF] focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="h-12 px-6 bg-[#155EEF] text-white text-sm font-semibold rounded-md hover:bg-[#104BC4] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {t.searchCta}
                </button>
              </div>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 mt-2.5 text-xs text-[#667085]">
                <span>Gợi ý nhanh:</span>
                {['Ghế công thái học', 'Giấy A4', 'Văn phòng Quận 1', 'Vệ sinh định kỳ'].map((kw) => (
                  <button
                    key={kw}
                    type="button"
                    onClick={() => {
                      setGlobalSearch(kw);
                      setActiveNav(kw.includes('Văn phòng') ? 'space' : kw.includes('Vệ sinh') ? 'services' : 'shopping');
                    }}
                    className="text-[#475467] hover:text-[#155EEF] underline decoration-[#D0D5DD] underline-offset-4 cursor-pointer"
                  >
                    {kw}
                  </button>
                ))}
              </div>
            </form>

            {/* Primary CTAs */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setActiveNav('rfq')}
                className="h-10 px-4 bg-[#101828] text-white text-xs font-semibold rounded-md hover:bg-[#1D2939] transition-colors inline-flex items-center gap-1.5 cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5" />
                {t.actions.submitRfq}
              </button>
              <button
                type="button"
                onClick={() => setActiveNav('partner')}
                className="h-10 px-4 bg-white border border-[#D0D5DD] text-[#101828] text-xs font-semibold rounded-md hover:border-[#155EEF] hover:text-[#155EEF] transition-colors cursor-pointer"
              >
                {t.actions.becomeSupplier}
              </button>
              <button
                type="button"
                onClick={() => setActiveNav('business')}
                className="h-10 px-4 text-xs font-semibold text-[#155EEF] hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                {t.actions.registerBusiness}
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col">
            <div className="relative rounded-lg overflow-hidden border border-[#E4E7EC] aspect-[16/10] lg:aspect-auto lg:h-full min-h-[260px]">
              <SafeImage
                src={HERO_IMAGE}
                alt="Không gian văn phòng doanh nghiệp hiện đại tại TP.HCM"
                fallbackLabel="BIZBOX Enterprise Workspace"
              />
            </div>
          </div>
        </div>

        {/* Full-width structural metric row */}
        <div className="border-t border-[#E4E7EC] bg-[#F5F7FA]">
          <div className="max-w-[1360px] mx-auto px-4 lg:px-6 py-4 grid grid-cols-2 lg:grid-cols-4 gap-6 text-left">
            {[
              { label: 'Danh mục sản phẩm', value: '25 ngành hàng', note: 'Tách sản phẩm chuẩn & nhiều nhà bán' },
              { label: 'Dịch vụ doanh nghiệp', value: '21 nhóm dịch vụ', note: '9 cơ chế định giá & đặt nhiều hạng mục' },
              { label: 'Mô hình phân quyền', value: '25 vai trò', note: 'Đa công ty, đa chi nhánh trên 1 tài khoản' },
              { label: 'Môi trường hiện tại', value: 'DEMO_MODE', note: 'Dữ liệu mô phỏng · VND · Asia/Ho_Chi_Minh' },
            ].map((stat) => (
              <div key={stat.label}>
                <p className="text-[11px] font-medium text-[#667085]">{stat.label}</p>
                <p className="text-base font-bold text-[#101828] mt-0.5 tabular-nums">{stat.value}</p>
                <p className="text-[11px] text-[#667085] mt-0.5">{stat.note}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="max-w-[1360px] mx-auto px-4 lg:px-6 space-y-12">
        {/* Quick module navigation */}
        <section>
          <ModuleQuickIconStrip
            onSelect={(nav) => {
              setActiveNav(nav);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        </section>

        {/* Core 25 Categories */}
        <section className="bg-white border border-[#E4E7EC] rounded-lg p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <h2 className="text-lg font-bold text-[#101828]">{t.home.categoriesTitle}</h2>
            <button
              type="button"
              onClick={() => setActiveNav('shopping')}
              className="text-xs font-semibold text-[#155EEF] hover:underline inline-flex items-center gap-1 cursor-pointer"
            >
              Xem tất cả sản phẩm
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {PRODUCT_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => navigate(`/category/${cat.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')}`)}
                className="px-3 py-1.5 text-xs font-medium text-[#475467] bg-[#F5F7FA] border border-[#E4E7EC] rounded hover:border-[#155EEF] hover:text-[#155EEF] transition-colors cursor-pointer"
              >
                {cat}
              </button>
            ))}
          </div>
          <div className="mt-5 pt-4 border-t border-[#E4E7EC] flex flex-wrap items-center gap-3 text-xs">
            <span className="text-[#667085] font-medium">Lối tắt V2.0:</span>
            <button type="button" onClick={() => navigate('/tools')} className="text-[#155EEF] font-semibold hover:underline cursor-pointer">Trung tâm Công cụ miễn phí</button>
            <span className="text-[#D0D5DD]">·</span>
            <button type="button" onClick={() => navigate('/supply')} className="text-[#155EEF] font-semibold hover:underline cursor-pointer">Cung ứng định kỳ & Smart Reorder</button>
            <span className="text-[#D0D5DD]">·</span>
            <button type="button" onClick={() => navigate('/pricing')} className="text-[#155EEF] font-semibold hover:underline cursor-pointer">Bảng giá gói DN</button>
            <span className="text-[#D0D5DD]">·</span>
            <button type="button" onClick={() => navigate('/journal')} className="text-[#155EEF] font-semibold hover:underline cursor-pointer">BIZBOX Journal</button>
          </div>
        </section>

        {/* Official Mall Spotlight */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="text-xl font-bold text-[#101828]">{t.home.mallTitle}</h2>
              <p className="text-xs text-[#667085] mt-1">
                Thương hiệu chính hãng & nhà phân phối ủy quyền đã kiểm duyệt hồ sơ (mua gói trả phí không tự động cấp tích xác thực).
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveNav('mall')}
              className="text-xs font-semibold text-[#155EEF] hover:underline inline-flex items-center gap-1 cursor-pointer"
            >
              Vào BIZBOX Mall
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {mallProducts.slice(0, 4).map((product) => {
              const offer = product.offers.find((o) => o.channel === 'mall') ?? product.offers[0];
              const brand = catalog.brands.find((b) => b.id === product.brandId);
              const seller = catalog.sellers.find((s) => s.id === offer.sellerId);
              return (
                <article
                  key={product.id}
                  className="bg-white border border-[#E4E7EC] rounded-lg overflow-hidden flex flex-col hover:border-[#155EEF]/60 transition-colors"
                >
                  <div className="aspect-[4/3] bg-[#F5F7FA] border-b border-[#E4E7EC] overflow-hidden">
                    <SafeImage
                      src={product.imageUrl}
                      alt={product.name}
                      fallbackLabel={product.name}
                      fallbackTone={product.visualTone}
                    />
                  </div>
                  <div className="p-4 flex flex-col flex-1">
                    <p className="text-[11px] text-[#667085]">
                      {brand?.name} · {brand?.isOfficialVerified ? 'Đã ủy quyền' : 'Chờ thẩm định'}
                    </p>
                    <h3 className="text-sm font-semibold text-[#101828] mt-1 line-clamp-2 leading-snug">
                      {product.name}
                    </h3>
                    <p className="text-xs text-[#667085] mt-1 truncate">
                      Bán bởi: {seller?.name}
                    </p>
                    <div className="mt-auto pt-3 flex items-center justify-between gap-2">
                      <div>
                        <p className="text-sm font-bold font-mono tabular-nums text-[#101828]">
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
                        className="h-8 px-3 bg-[#155EEF] text-white text-xs font-medium rounded hover:bg-[#104BC4] whitespace-nowrap cursor-pointer"
                      >
                        {t.actions.addToCart}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Factory Direct & Trading side-by-side split */}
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
                onClick={() => setActiveNav('factory')}
                className="text-xs font-semibold text-[#155EEF] whitespace-nowrap hover:underline cursor-pointer"
              >
                Khám phá
              </button>
            </div>
            <div className="divide-y divide-[#E4E7EC]">
              {factoryProducts.map((p) => {
                const offer = p.offers.find((o) => o.channel === 'factory') ?? p.offers[0];
                const bestTier = offer.tiers[offer.tiers.length - 1];
                return (
                  <div key={p.id} className="py-3 flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#101828] truncate">{p.name}</p>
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
                        onClick={() => setActiveNav('factory')}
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
                onClick={() => setActiveNav('shopping')}
                className="text-xs font-semibold text-[#155EEF] whitespace-nowrap hover:underline cursor-pointer"
              >
                Vào sàn
              </button>
            </div>
            <div className="divide-y divide-[#E4E7EC]">
              {frequentProducts.slice(0, 3).map((p) => {
                const offer = p.offers[0];
                return (
                  <div key={p.id} className="py-3 flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#101828] truncate">{p.name}</p>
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
                        onClick={() => setActiveNav('shopping')}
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

        {/* Services, Space, Rental & Setup row */}
        <section className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            {
              title: t.home.servicesTitle,
              metric: `${catalog.services.length} gói mẫu · 21 danh mục`,
              desc: 'Vệ sinh, bảo trì điều hòa, IT Support, cải tạo nội thất, kế toán thuế.',
              img: catalog.services[0]?.imageUrl,
              nav: 'services' as const,
            },
            {
              title: t.home.spaceTitle,
              metric: `${catalog.spaces.length} mặt bằng · 13 loại hình`,
              desc: 'Văn phòng dịch vụ, truyền thống, phòng họp giờ, kho vận tiêu chuẩn.',
              img: catalog.spaces[0]?.imageUrl,
              nav: 'space' as const,
            },
            {
              title: t.home.rentalTitle,
              metric: `${catalog.rentals.length} nhóm thiết bị sẵn có`,
              desc: 'Máy photocopy, laptop doanh nghiệp, máy chiếu 4K & điều hòa sự kiện.',
              img: catalog.rentals[0]?.imageUrl,
              nav: 'rental' as const,
            },
            {
              title: t.home.setupTitle,
              metric: 'Cấu hình 10–200 nhân sự',
              desc: 'Tạo gói nội thất, IT, mạng, máy lạnh, pantry theo ngân sách & tiến độ.',
              img: catalog.products[1]?.imageUrl,
              nav: 'setup' as const,
            },
          ].map((card) => (
            <div
              key={card.nav}
              className="bg-white border border-[#E4E7EC] rounded-lg overflow-hidden flex flex-col hover:border-[#155EEF] transition-colors"
            >
              <div className="aspect-[16/10] bg-[#F5F7FA] border-b border-[#E4E7EC] overflow-hidden">
                <SafeImage src={card.img} alt={card.title} fallbackLabel={card.title} />
              </div>
              <div className="p-4 flex flex-col flex-1">
                <p className="text-[11px] font-medium text-[#155EEF]">{card.metric}</p>
                <h3 className="text-sm font-semibold text-[#101828] mt-1">{card.title}</h3>
                <p className="text-xs text-[#667085] mt-1.5 leading-relaxed flex-1">{card.desc}</p>
                <button
                  type="button"
                  onClick={() => setActiveNav(card.nav)}
                  className="mt-4 h-9 px-3 border border-[#D0D5DD] rounded text-xs font-semibold text-[#101828] hover:border-[#155EEF] hover:text-[#155EEF] transition-colors inline-flex items-center justify-center gap-1 cursor-pointer"
                >
                  Truy cập phân hệ
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </section>

        {/* Group Buying & Clearance */}
        <section className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-lg font-bold text-[#101828] flex items-center gap-2">
                <Users className="w-5 h-5 text-[#155EEF]" />
                {t.home.groupRecurringTitle}
              </h2>
              <button
                type="button"
                onClick={() => setActiveNav('business')}
                className="text-xs font-semibold text-[#155EEF] hover:underline cursor-pointer"
              >
                Quản lý hợp đồng
              </button>
            </div>
            <div className="space-y-4">
              {groupBuys.map((gb) => {
                const pct = Math.min(100, Math.round((gb.currentUnits / gb.targetUnits) * 100));
                return (
                  <div key={gb.id} className="p-4 bg-[#F5F7FA] border border-[#E4E7EC] rounded-lg space-y-2.5">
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
                onClick={() => setActiveNav('clearance')}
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
                      <p className="text-sm font-semibold text-[#101828]">{p.name}</p>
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
              onClick={() => {
                setActiveNav('clearance');
                toast('Đã mở Chợ thanh lý & Kinh tế tuần hoàn', 'info');
              }}
              className="w-full h-9 border border-[#D0D5DD] rounded text-xs font-semibold text-[#101828] hover:border-[#155EEF] hover:text-[#155EEF] cursor-pointer"
            >
              Gửi yêu cầu thu mua / thanh lý lô tài sản
            </button>
          </div>
        </section>

        {/* Pricing plans (Supplier / Business / AI) */}
        <section className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-[#101828]">{t.home.pricingTitle}</h2>
              <p className="text-xs text-[#667085] mt-1">
                Biểu phí mẫu có thể chỉnh sửa trực tiếp trong Super Admin. Mua gói không tự động cấp xác thực Mall.
              </p>
            </div>
            <div className="flex items-center gap-1 p-1 bg-[#F5F7FA] border border-[#E4E7EC] rounded-md">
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
                    pricingAudience === tab.id ? 'bg-white text-[#101828] shadow-xs' : 'text-[#667085] hover:text-[#101828]'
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
                className={`p-5 rounded-lg border flex flex-col ${
                  plan.recommended ? 'border-[#155EEF] bg-[#155EEF]/[0.02]' : 'border-[#E4E7EC] bg-white'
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

        {/* Trust & Verification Standards */}
        <section className="grid md:grid-cols-3 gap-5">
          {[
            {
              icon: ShieldCheck,
              title: 'Xác thực độc lập Mall & Thương hiệu',
              desc: 'Tách biệt hoàn toàn gói thuê bao trả phí với tích xác thực. Kiểm duyệt hồ sơ ủy quyền, phạm vi và thời hạn hiệu lực.',
            },
            {
              icon: Scale,
              title: 'Minh bạch GMV & Doanh thu nền tảng',
              desc: 'Luật thứ tự ưu tiên biểu phí (precedence) ngăn cộng dồn chồng chéo. Lưu vết đầy đủ phiên bản và kiểm toán.',
            },
            {
              icon: Building2,
              title: 'Đa doanh nghiệp & An toàn dữ liệu',
              desc: 'Tách biệt tenant, ẩn danh thông tin liên hệ trên RFQ cho đến khi duyệt mở khóa, không giữ tiền ký quỹ trái phép.',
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

        {/* FAQ */}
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
