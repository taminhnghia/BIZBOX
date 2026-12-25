import { useEffect, useMemo, useState } from 'react';
import { Heart, ShieldCheck, Factory, Check, X, Search } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PRODUCT_CATEGORIES } from '../data/seed';
import type { CanonicalProduct, ChannelType } from '../data/types';
import { formatVND } from '../lib/tokens';
import { resolveUnitPrice } from '../lib/pricing';
import { slugify } from '../lib/router';
import { SafeImage } from '../components/SafeImage';
import { V14ExpandedCatalogSection } from '../components/V14ExpandedCatalogSection';

interface CatalogViewProps {
  mode: 'mall' | 'factory' | 'shopping' | 'clearance';
  categorySlug?: string;
}

export function CatalogView({ mode, categorySlug }: CatalogViewProps) {
  const {
    catalog,
    globalSearch,
    setGlobalSearch,
    addToCart,
    favorites,
    toggleFavorite,
    toast,
    setActiveNav,
    navigate,
    t,
  } = useApp();

  const [categoryFilter, setCategoryFilter] = useState('All');
  useEffect(() => {
    if (categorySlug) {
      const matched = PRODUCT_CATEGORIES.find((c) => slugify(c) === categorySlug);
      setCategoryFilter(matched || 'All');
    } else {
      setCategoryFilter('All');
    }
  }, [categorySlug]);
  const [selectedProduct, setSelectedProduct] = useState<CanonicalProduct | null>(null);
  const [offerQtyMap, setOfferQtyMap] = useState<Record<string, number>>({});
  const [sampleModalOpen, setSampleModalOpen] = useState<string | null>(null);
  const [visitNote, setVisitNote] = useState('');

  const pageMeta: Record<CatalogViewProps['mode'], { title: string; subtitle: string; channelFilter?: ChannelType }> = {
    mall: {
      title: 'BIZBOX Mall — Gian hàng Thương hiệu & Nhà phân phối ủy quyền',
      subtitle: 'Hiển thị rõ hồ sơ ủy quyền thương hiệu, phạm vi, thời hạn hiệu lực và đơn vị bảo hành. Gói thuê bao không tự động cấp xác thực.',
      channelFilter: 'mall',
    },
    factory: {
      title: 'Factory Direct — Đặt trực tiếp Nhà máy & OEM/ODM',
      subtitle: 'Giá xưởng theo bậc số lượng (MOQ), đặt mẫu thử, in/thêu thương hiệu riêng và gửi yêu cầu thăm nhà máy.',
      channelFilter: 'factory',
    },
    shopping: {
      title: 'Mua sắm hợp nhất & Trading Marketplace',
      subtitle: 'Tách biệt sản phẩm chuẩn (Canonical Product) và đề xuất nhà bán (Seller Offers) để so sánh công bằng giá, MOQ, VAT và bảo hành.',
    },
    clearance: {
      title: 'Chợ thanh lý & Kinh tế tuần hoàn (Circular Marketplace)',
      subtitle: 'Nội thất văn phòng, thiết bị IT đã qua kiểm định chất lượng (Grade A/B/C), hỗ trợ thu mua lô và đối tác tân trang.',
      channelFilter: 'clearance',
    },
  };

  const meta = pageMeta[mode];

  const filteredProducts = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    return catalog.products.filter((p) => {
      if (meta.channelFilter && !p.offers.some((o) => o.channel === meta.channelFilter)) {
        return false;
      }
      if (categoryFilter !== 'All' && p.category !== categoryFilter) {
        return false;
      }
      if (q) {
        const hit =
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.shortSpec.toLowerCase().includes(q) ||
          p.tags.some((tag) => tag.toLowerCase().includes(q));
        if (!hit) return false;
      }
      return true;
    });
  }, [catalog.products, categoryFilter, globalSearch, meta.channelFilter]);

  const activeCategories = useMemo(() => {
    const present = new Set(catalog.products.map((p) => p.category));
    return ['All', ...PRODUCT_CATEGORIES.filter((c) => present.has(c))];
  }, [catalog.products]);

  return (
    <div className="max-w-[1360px] mx-auto px-4 lg:px-6 py-8 space-y-6 pb-20">
      {/* Header */}
      <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1.5 max-w-3xl">
          <h1 className="text-2xl font-bold text-[#101828]">{meta.title}</h1>
          <p className="text-sm text-[#475467]">{meta.subtitle}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setActiveNav('rfq')}
            className="h-9 px-4 bg-[#101828] text-white text-xs font-semibold rounded-md hover:bg-[#1D2939] cursor-pointer"
          >
            {t.actions.submitRfq}
          </button>
          {mode === 'factory' && (
            <button
              type="button"
              onClick={() => setSampleModalOpen('Yêu cầu đặt mẫu / thăm nhà máy')}
              className="h-9 px-4 border border-[#155EEF] text-[#155EEF] text-xs font-semibold rounded-md hover:bg-[#155EEF]/5 cursor-pointer"
            >
              Đặt lịch thăm nhà máy
            </button>
          )}
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {activeCategories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1.5 text-xs font-medium rounded border cursor-pointer transition-colors ${
                categoryFilter === cat
                  ? 'bg-[#155EEF] text-white border-[#155EEF]'
                  : 'bg-white text-[#475467] border-[#D0D5DD] hover:border-[#155EEF]'
              }`}
            >
              {cat === 'All' ? 'Tất cả' : cat}
            </button>
          ))}
        </div>
        <div className="relative w-full md:w-72 shrink-0">
          <Search className="w-4 h-4 text-[#667085] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={globalSearch}
            onChange={(e) => setGlobalSearch(e.target.value)}
            placeholder="Lọc theo tên, SKU, danh mục..."
            className="w-full h-9 pl-9 pr-3 text-xs bg-white border border-[#D0D5DD] rounded-md"
          />
        </div>
      </div>

      {/* Factory manufacturers directory strip */}
      {mode === 'factory' && (
        <div className="grid md:grid-cols-3 gap-4">
          {catalog.manufacturers.map((m) => (
            <div key={m.id} className="bg-white border border-[#E4E7EC] rounded-lg p-4 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <h2 className="text-sm font-bold text-[#101828] flex items-center gap-1.5">
                  <Factory className="w-4 h-4 text-[#155EEF] shrink-0" />
                  <span>{m.name}</span>
                </h2>
              </div>
              <p className="text-xs text-[#475467]">
                {m.province} · Công suất: {m.capacityMonthly}
              </p>
              <p className="text-[11px] text-[#667085]">
                Chứng nhận: {m.certifications.join(' · ')}
              </p>
              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => navigate(`/factory/${slugify(m.name)}`)}
                  className="text-xs font-semibold text-[#155EEF] hover:underline cursor-pointer"
                >
                  Hồ sơ nhà máy
                </button>
                <span className="text-[#D0D5DD]">·</span>
                <button
                  type="button"
                  onClick={() => setSampleModalOpen(`Đặt thăm nhà máy: ${m.name}`)}
                  className="text-xs font-semibold text-[#475467] hover:underline cursor-pointer"
                >
                  Hẹn thăm
                </button>
                <span className="text-[#D0D5DD]">·</span>
                <button
                  type="button"
                  onClick={() => navigate('/rfq')}
                  className="text-xs font-semibold text-[#101828] hover:underline cursor-pointer"
                >
                  OEM/ODM
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Product Grid */}
      {filteredProducts.length === 0 ? (
        <div className="bg-white border border-[#E4E7EC] rounded-lg p-12 text-center space-y-3">
          <p className="text-sm font-semibold text-[#101828]">Không tìm thấy sản phẩm phù hợp</p>
          <p className="text-xs text-[#667085]">Hãy thử xóa bộ lọc hoặc gửi yêu cầu báo giá để tìm nhà cung cấp.</p>
          <button
            type="button"
            onClick={() => {
              setCategoryFilter('All');
              setGlobalSearch('');
            }}
            className="h-9 px-4 border border-[#D0D5DD] rounded text-xs font-medium cursor-pointer"
          >
            {t.actions.reset}
          </button>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {filteredProducts.map((product) => {
            const matchingOffers = meta.channelFilter
              ? product.offers.filter((o) => o.channel === meta.channelFilter)
              : product.offers;
            const bestOffer = [...matchingOffers].sort((a, b) => a.unitPriceVnd - b.unitPriceVnd)[0] ?? product.offers[0];
            const brand = catalog.brands.find((b) => b.id === product.brandId);
            const seller = catalog.sellers.find((s) => s.id === bestOffer.sellerId);
            const isFav = favorites.includes(product.id);

            return (
              <article
                key={product.id}
                className="bg-white border border-[#E4E7EC] rounded-lg overflow-hidden flex flex-col hover:border-[#155EEF] transition-colors"
              >
                <div className="relative aspect-[4/3] bg-[#F5F7FA] border-b border-[#E4E7EC] overflow-hidden">
                  <SafeImage
                    src={product.imageUrl}
                    alt={product.name}
                    fallbackLabel={product.name}
                    fallbackTone={product.visualTone}
                  />
                  <button
                    type="button"
                    onClick={() => toggleFavorite(product.id)}
                    aria-label="Toggle favorite"
                    className="absolute top-2.5 right-2.5 w-8 h-8 rounded bg-white border border-[#E4E7EC] flex items-center justify-center text-[#475467] hover:text-[#FF7500] cursor-pointer"
                  >
                    <Heart className={`w-4 h-4 ${isFav ? 'fill-[#FF7500] text-[#FF7500]' : ''}`} />
                  </button>
                </div>
                <div className="p-4 flex flex-col flex-1">
                  <p className="text-[11px] text-[#667085]">
                    {brand ? (
                      <button
                        type="button"
                        onClick={() => navigate(`/mall/${slugify(brand.name)}`)}
                        className="hover:text-[#155EEF] hover:underline cursor-pointer"
                      >
                        {brand.name}
                      </button>
                    ) : null}
                    {brand ? ' · ' : ''}
                    {product.category}
                  </p>
                  <button
                    type="button"
                    onClick={() => navigate(`/product/${product.slug}`)}
                    className="text-left text-sm font-semibold text-[#101828] hover:text-[#155EEF] mt-1 leading-snug line-clamp-2 cursor-pointer"
                  >
                    {product.name}
                  </button>
                  <p className="text-[11px] text-[#667085] mt-1 line-clamp-2">{product.shortSpec}</p>
                  <div className="mt-3 pt-3 border-t border-[#E4E7EC] space-y-1 text-[11px] text-[#475467]">
                    <p className="truncate">Nhà bán: <span className="font-medium text-[#101828]">{seller?.name}</span></p>
                    <p>MOQ {bestOffer.moq} {product.unit} · {product.offers.length} đề xuất bán</p>
                    {bestOffer.conditionGrade && (
                      <p className="font-semibold text-[#B54708]">Tình trạng: {bestOffer.conditionGrade}</p>
                    )}
                  </div>
                  <div className="mt-auto pt-3 flex items-center justify-between gap-2">
                    <span className="text-sm font-bold font-mono tabular-nums text-[#101828]">
                      {formatVND(bestOffer.unitPriceVnd)}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => navigate(`/product/${product.slug}`)}
                        className="h-8 px-2.5 border border-[#D0D5DD] text-[#101828] text-xs font-medium rounded hover:border-[#155EEF] whitespace-nowrap cursor-pointer"
                      >
                        Chi tiết
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedProduct(product)}
                        className="h-8 px-2.5 bg-[#155EEF] text-white text-xs font-medium rounded hover:bg-[#104BC4] whitespace-nowrap cursor-pointer"
                      >
                        {product.offers.length > 1 ? 'So sánh' : 'Chọn mua'}
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Canonical Product & Multi-Seller Offer Comparison Modal */}
      {selectedProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-[#101828]/50" onClick={() => setSelectedProduct(null)} />
          <div className="relative z-10 w-full max-w-4xl max-h-[90vh] bg-white rounded-lg border border-[#E4E7EC] flex flex-col overflow-hidden">
            <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-[#E4E7EC]">
              <div>
                <p className="text-xs text-[#667085]">
                  Sản phẩm chuẩn (Canonical Product) · {selectedProduct.category}
                </p>
                <h2 className="text-lg font-bold text-[#101828] mt-0.5">{selectedProduct.name}</h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedProduct(null)}
                className="w-8 h-8 flex items-center justify-center rounded hover:bg-[#F5F7FA] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {(() => {
                const brand = catalog.brands.find((b) => b.id === selectedProduct.brandId);
                const mfr = catalog.manufacturers.find((m) => m.id === selectedProduct.manufacturerId);
                return (
                  <div className="grid md:grid-cols-12 gap-5 pb-5 border-b border-[#E4E7EC]">
                    <div className="md:col-span-4 aspect-[4/3] bg-[#F5F7FA] border border-[#E4E7EC] rounded-lg overflow-hidden">
                      <SafeImage
                        src={selectedProduct.imageUrl}
                        alt={selectedProduct.name}
                        fallbackLabel={selectedProduct.name}
                        fallbackTone={selectedProduct.visualTone}
                      />
                    </div>
                    <div className="md:col-span-8 space-y-2 text-xs text-[#475467]">
                      <p className="text-sm text-[#101828] font-medium">{selectedProduct.shortSpec}</p>
                      <p>Thương hiệu: <strong className="text-[#101828]">{brand?.name}</strong> ({brand?.country})</p>
                      <p>Nhà sản xuất: <strong className="text-[#101828]">{mfr?.name}</strong></p>
                      {brand?.isOfficialVerified && (
                        <div className="p-3 bg-[#F5F7FA] border border-[#E4E7EC] rounded flex items-start gap-2">
                          <ShieldCheck className="w-4 h-4 text-[#067647] shrink-0 mt-0.5" />
                          <div>
                            <p className="font-semibold text-[#101828]">
                              Hồ sơ ủy quyền thương hiệu: {brand.docRef}
                            </p>
                            <p>Phạm vi: {brand.authorizationScope} · Hiệu lực đến: {brand.authorizationExpiry}</p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })()}

              <div className="space-y-3">
                <h3 className="text-sm font-bold text-[#101828]">
                  So sánh {selectedProduct.offers.length} đề xuất nhà bán (Seller Offers)
                </h3>
                {selectedProduct.offers.map((offer) => {
                  const seller = catalog.sellers.find((s) => s.id === offer.sellerId);
                  const qty = offerQtyMap[offer.id] ?? offer.moq;
                  const unitPrice = resolveUnitPrice(offer.unitPriceVnd, offer.tiers, qty, offer.contractPriceVnd);
                  return (
                    <div
                      key={offer.id}
                      className="p-4 border border-[#E4E7EC] rounded-lg space-y-3 bg-white"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="text-sm font-bold text-[#101828]">{seller?.name}</p>
                            <span className="text-[11px] font-medium text-[#155EEF]">
                              {offer.channel.toUpperCase()}
                            </span>
                            {seller?.verified && (
                              <span className="inline-flex items-center gap-0.5 text-[11px] text-[#067647]">
                                <Check className="w-3 h-3" /> Đã xác thực
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-[#667085] mt-0.5">
                            SKU: <span className="font-mono">{offer.sku}</span> · {seller?.sellerType} · {seller?.warehouseName}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-lg font-bold font-mono tabular-nums text-[#101828]">
                            {formatVND(unitPrice)}
                            <span className="text-xs font-sans font-normal text-[#667085]">/{selectedProduct.unit}</span>
                          </p>
                          <p className="text-[11px] text-[#667085]">
                            MOQ {offer.moq} · Tồn kho {offer.stockQty}
                          </p>
                        </div>
                      </div>

                      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-4 gap-y-1.5 text-[11px] text-[#475467] bg-[#F5F7FA] p-3 rounded">
                        <p>Thực hiện giao: <strong>{offer.fulfillmentParty}</strong></p>
                        <p>Xuất hóa đơn: <strong>{offer.invoiceIssuer}</strong></p>
                        <p>Bảo hành: <strong>{offer.warrantyProvider} ({offer.warrantyMonths} th)</strong></p>
                        <p>Phí giao: <strong>{offer.deliveryFeeVnd === 0 ? 'Miễn phí' : formatVND(offer.deliveryFeeVnd)}</strong></p>
                        <p>Dự kiến giao: <strong>{offer.estimatedDeliveryDays}</strong></p>
                        <p>Đổi trả: <strong>{offer.returnPolicy}</strong></p>
                      </div>

                      {offer.tiers.length > 1 && (
                        <div className="flex flex-wrap gap-3 text-[11px]">
                          <span className="text-[#667085] font-medium">Giá bậc số lượng:</span>
                          {offer.tiers.map((tier) => (
                            <span key={tier.minQty} className="font-mono tabular-nums text-[#101828]">
                              ≥{tier.minQty}: {formatVND(tier.unitPriceVnd)}
                            </span>
                          ))}
                        </div>
                      )}

                      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                        <div className="flex items-center gap-2 text-xs">
                          <label htmlFor={`qty-${offer.id}`} className="text-[#475467]">Số lượng:</label>
                          <input
                            id={`qty-${offer.id}`}
                            type="number"
                            min={offer.moq}
                            max={offer.stockQty}
                            value={qty}
                            onChange={(e) =>
                              setOfferQtyMap((prev) => ({
                                ...prev,
                                [offer.id]: Math.max(offer.moq, Number(e.target.value) || offer.moq),
                              }))
                            }
                            className="w-20 h-8 px-2 border border-[#D0D5DD] rounded font-mono tabular-nums"
                          />
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {offer.sampleAvailable && (
                            <button
                              type="button"
                              onClick={() => toast('Đã ghi nhận yêu cầu đặt mẫu thử OEM/ODM (DEMO)', 'info')}
                              className="h-8 px-3 border border-[#D0D5DD] rounded text-xs font-medium hover:border-[#155EEF] cursor-pointer"
                            >
                              Yêu cầu mẫu thử
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              addToCart({
                                offerId: offer.id,
                                productId: selectedProduct.id,
                                productName: selectedProduct.name,
                                sellerId: offer.sellerId,
                                sellerName: seller?.name ?? 'Seller',
                                channel: offer.channel,
                                unitPriceVnd: unitPrice,
                                qty,
                                moq: offer.moq,
                                deliveryFeeVnd: offer.deliveryFeeVnd,
                                invoiceIssuer: offer.invoiceIssuer,
                                warrantyProvider: offer.warrantyProvider,
                              });
                              setSelectedProduct(null);
                            }}
                            className="h-8 px-4 bg-[#155EEF] text-white text-xs font-semibold rounded hover:bg-[#104BC4] cursor-pointer"
                          >
                            {t.actions.addToCart}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Factory Visit Modal */}
      {sampleModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-[#101828]/50" onClick={() => setSampleModalOpen(null)} />
          <div className="relative z-10 w-full max-w-md bg-white rounded-lg border border-[#E4E7EC] p-6 space-y-4">
            <h3 className="text-base font-bold text-[#101828]">{sampleModalOpen}</h3>
            <p className="text-xs text-[#475467]">
              Gửi yêu cầu khảo sát năng lực sản xuất, kiểm tra mẫu OEM/ODM và đàm phán điều khoản đại lý vùng.
            </p>
            <textarea
              rows={3}
              value={visitNote}
              onChange={(e) => setVisitNote(e.target.value)}
              placeholder="Dự kiến ngày tham quan, số lượng đoàn và sản phẩm quan tâm..."
              className="w-full p-2.5 text-xs border border-[#D0D5DD] rounded-md"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setSampleModalOpen(null)}
                className="h-9 px-4 border border-[#D0D5DD] rounded text-xs font-medium cursor-pointer"
              >
                {t.actions.cancel}
              </button>
              <button
                type="button"
                onClick={() => {
                  toast('Đã gửi yêu cầu hẹn thăm nhà máy (DEMO)', 'success');
                  setVisitNote('');
                  setSampleModalOpen(null);
                }}
                className="h-9 px-4 bg-[#155EEF] text-white rounded text-xs font-semibold cursor-pointer"
              >
                Gửi yêu cầu
              </button>
            </div>
          </div>
        </div>
      )}
      <V14ExpandedCatalogSection
        mode="products"
        defaultChannel={
          mode === 'mall'
            ? 'mall'
            : mode === 'factory'
            ? 'factory_direct'
            : mode === 'clearance'
            ? 'clearance'
            : undefined
        }
      />
    </div>
  );
}
