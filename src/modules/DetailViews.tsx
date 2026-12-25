import { lazy, Suspense, useEffect, useState } from 'react';
import { ShieldCheck, Factory, Check, ArrowLeft, Calculator, Calendar, Maximize2, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { slugify } from '../lib/router';
import { formatVND } from '../lib/tokens';
import { resolveUnitPrice } from '../lib/pricing';
import { getSourceMeta, ROAR_COFFEE_PREPARED_SLOT } from '../data/catalogV4';
import { getMediaFallbackForCategory, LOCAL_ASSET_PATHS } from '../data/mediaRegistry';
import { getDemoSpaceCoord } from '../lib/geo';
import { SafeImage } from '../components/SafeImage';

const BizboxMap = lazy(() =>
  import('../components/BizboxMap').then((m) => ({ default: m.BizboxMap }))
);

export function ProductDetailView({ slug }: { slug: string }) {
  const { catalog, addToCart, markViewed, navigate } = useApp();
  const product = catalog.products.find((p) => p.slug === slug) ?? catalog.products[0];
  const [sortBy, setSortBy] = useState<'landed' | 'warranty' | 'speed'>('landed');
  const [qty, setQty] = useState<number>(product?.offers[0]?.moq ?? 1);
  const [activePhotoIdx, setActivePhotoIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  useEffect(() => {
    if (product) {
      markViewed(product.id);
      setActivePhotoIdx(0);
    }
  }, [product, markViewed]);

  if (!product) {
    return (
      <div className="max-w-[1360px] mx-auto px-4 py-12 text-center">
        <p className="text-sm font-semibold">Không tìm thấy sản phẩm.</p>
      </div>
    );
  }

  const brand = catalog.brands.find((b) => b.id === product.brandId);
  const mfr = catalog.manufacturers.find((m) => m.id === product.manufacturerId);
  const sourceMeta = getSourceMeta(product.id);
  const fallbackAsset = getMediaFallbackForCategory(product.category);
  const gallery = [
    { src: product.imageUrl || fallbackAsset.path, label: 'Ảnh đại diện sản phẩm (minh họa)' },
    { src: fallbackAsset.path, label: 'Bối cảnh sử dụng trong văn phòng' },
    { src: LOCAL_ASSET_PATHS.heroOffice, label: 'Phối cảnh không gian doanh nghiệp' },
  ];
  const currentPhoto = gallery[activePhotoIdx] ?? gallery[0];

  const sortedOffers = [...product.offers].sort((a, b) => {
    const qtyA = Math.max(qty, a.moq);
    const qtyB = Math.max(qty, b.moq);
    const landedA = resolveUnitPrice(a.unitPriceVnd, a.tiers, qtyA, a.contractPriceVnd) * qtyA + a.deliveryFeeVnd;
    const landedB = resolveUnitPrice(b.unitPriceVnd, b.tiers, qtyB, b.contractPriceVnd) * qtyB + b.deliveryFeeVnd;
    if (sortBy === 'warranty') return b.warrantyMonths - a.warrantyMonths;
    if (sortBy === 'speed') return a.estimatedDeliveryDays.localeCompare(b.estimatedDeliveryDays);
    return landedA - landedB;
  });

  return (
    <div className="max-w-[1360px] mx-auto px-4 lg:px-6 py-8 space-y-6 pb-20">
      <button
        type="button"
        onClick={() => navigate('/shopping')}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#475467] hover:text-[#155EEF] cursor-pointer"
      >
        <ArrowLeft className="w-3.5 h-3.5" /> Quay lại danh mục sản phẩm
      </button>

      <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 grid lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 space-y-3">
          <div className="relative aspect-[4/3] bg-[#F5F7FA] border border-[#E4E7EC] rounded-lg overflow-hidden group">
            <SafeImage src={currentPhoto.src} alt={product.name} fallbackLabel={product.name} fallbackTone={product.visualTone} />
            <button
              type="button"
              onClick={() => setLightboxOpen(true)}
              aria-label="Phóng to ảnh sản phẩm"
              className="absolute right-2.5 bottom-2.5 h-8 px-2.5 bg-[#101828]/80 text-white text-[11px] font-medium rounded inline-flex items-center gap-1 cursor-pointer hover:bg-[#101828]"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              Phóng to
            </button>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {gallery.map((item, idx) => (
              <button
                key={item.label}
                type="button"
                onClick={() => setActivePhotoIdx(idx)}
                className={`aspect-[4/3] rounded overflow-hidden border-2 cursor-pointer ${
                  activePhotoIdx === idx ? 'border-[#155EEF]' : 'border-[#E4E7EC] opacity-80 hover:opacity-100'
                }`}
              >
                <SafeImage src={item.src} alt={item.label} fallbackLabel={item.label} />
              </button>
            ))}
          </div>
          <p className="text-[11px] text-[#667085]">
            {sourceMeta.priceDisclaimer} · Mã tham chiếu: <span className="font-mono">{sourceMeta.modelReference}</span>
          </p>
        </div>
        <div className="lg:col-span-7 space-y-4">
          <p className="text-xs text-[#667085]">
            Sản phẩm chuẩn (Canonical) ·{' '}
            <button type="button" onClick={() => navigate(`/category/${slugify(product.category)}`)} className="text-[#155EEF] hover:underline cursor-pointer">
              {product.category}
            </button>
            {' · '}
            Nguồn: {sourceMeta.sourceType}
          </p>
          <h1 className="text-2xl font-bold text-[#101828]">{product.name}</h1>
          <p className="text-sm text-[#475467] leading-relaxed">{product.shortSpec}</p>
          <div className="grid sm:grid-cols-2 gap-3 bg-[#F5F7FA] p-4 rounded-lg border border-[#E4E7EC] text-xs">
            <p>
              Thương hiệu:{' '}
              <button
                type="button"
                onClick={() => brand && navigate(`/mall/${slugify(brand.name)}`)}
                className="font-semibold text-[#155EEF] hover:underline cursor-pointer"
              >
                {brand?.name}
              </button>{' '}
              ({brand?.country})
            </p>
            <p>
              Nhà sản xuất:{' '}
              <button
                type="button"
                onClick={() => mfr && navigate(`/factory/${slugify(mfr.name)}`)}
                className="font-semibold text-[#155EEF] hover:underline cursor-pointer"
              >
                {mfr?.name}
              </button>
            </p>
            <p>Đơn vị tính: <strong className="text-[#101828]">{product.unit}</strong></p>
            <p>Số đề xuất bán: <strong className="text-[#101828]">{product.offers.length} nhà bán (DEMO)</strong></p>
          </div>
          {brand?.isOfficialVerified && (
            <div className="flex items-start gap-2 text-xs text-[#067647]">
              <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
              <span>Ủy quyền thương hiệu: {brand.docRef} · Phạm vi: {brand.authorizationScope} · Hết hạn: {brand.authorizationExpiry}</span>
            </div>
          )}
          <div className="flex flex-wrap items-center gap-3 pt-2 text-xs">
            <label className="text-[#475467] font-medium">Số lượng tính giá bậc:</label>
            <input
              type="number"
              min={1}
              value={qty}
              onChange={(e) => setQty(Math.max(1, Number(e.target.value) || 1))}
              className="w-24 h-9 px-3 border border-[#D0D5DD] rounded font-mono tabular-nums"
            />
          </div>
        </div>
      </div>

      {/* Multi-seller offer comparison table */}
      <section className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-[#101828]">So sánh đề xuất nhà bán (Seller Offers)</h2>
          <div className="flex items-center gap-1 p-1 bg-[#F5F7FA] border border-[#E4E7EC] rounded-md text-xs">
            {[
              { id: 'landed', label: 'Tổng chi phí thực tế' },
              { id: 'warranty', label: 'Bảo hành tốt nhất' },
              { id: 'speed', label: 'Giao nhanh' },
            ].map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setSortBy(s.id as typeof sortBy)}
                className={`px-3 py-1 rounded font-medium cursor-pointer ${
                  sortBy === s.id ? 'bg-white text-[#101828] shadow-xs' : 'text-[#667085]'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          {sortedOffers.map((offer) => {
            const seller = catalog.sellers.find((s) => s.id === offer.sellerId);
            const effectiveQty = Math.max(qty, offer.moq);
            const unitPrice = resolveUnitPrice(offer.unitPriceVnd, offer.tiers, effectiveQty, offer.contractPriceVnd);
            const landedCost = unitPrice * effectiveQty + offer.deliveryFeeVnd;
            return (
              <div key={offer.id} className="p-4 border border-[#E4E7EC] rounded-lg space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <button
                      type="button"
                      onClick={() => seller && navigate(`/supplier/${slugify(seller.name)}`)}
                      className="text-sm font-bold text-[#101828] hover:text-[#155EEF] cursor-pointer"
                    >
                      {seller?.name}
                    </button>
                    <p className="text-xs text-[#667085] mt-0.5">
                      {offer.channel.toUpperCase()} · SKU <span className="font-mono">{offer.sku}</span> ·{' '}
                      {seller?.verified ? 'Đã xác thực' : 'Chưa xác thực'}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold font-mono tabular-nums text-[#101828]">
                      {formatVND(unitPrice)}<span className="text-xs font-sans font-normal text-[#667085]">/{product.unit}</span>
                    </p>
                    <p className="text-[11px] font-mono tabular-nums text-[#155EEF]">
                      Landed ({effectiveQty} {product.unit}): {formatVND(landedCost)}
                    </p>
                  </div>
                </div>
                <div className="grid sm:grid-cols-3 gap-2 text-[11px] text-[#475467] bg-[#F5F7FA] p-3 rounded">
                  <p>MOQ: <strong>{offer.moq}</strong> · Tồn kho: <strong>{offer.stockQty}</strong></p>
                  <p>Giao hàng: <strong>{offer.estimatedDeliveryDays} ({offer.deliveryFeeVnd === 0 ? 'Miễn phí' : formatVND(offer.deliveryFeeVnd)})</strong></p>
                  <p>Bảo hành: <strong>{offer.warrantyMonths} tháng · {offer.warrantyProvider}</strong></p>
                  <p>Hóa đơn: <strong>{offer.invoiceIssuer}</strong></p>
                  <p>Đổi trả: <strong>{offer.returnPolicy}</strong></p>
                  <p>Fulfillment: <strong>{offer.fulfillmentParty}</strong></p>
                </div>
                <div className="flex justify-end">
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
                        unitPriceVnd: unitPrice,
                        qty: effectiveQty,
                        moq: offer.moq,
                        deliveryFeeVnd: offer.deliveryFeeVnd,
                        invoiceIssuer: offer.invoiceIssuer,
                        warrantyProvider: offer.warrantyProvider,
                      })
                    }
                    className="h-9 px-4 bg-[#155EEF] text-white text-xs font-semibold rounded-md hover:bg-[#104BC4] cursor-pointer"
                  >
                    Thêm vào giỏ ({effectiveQty} {product.unit})
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Lightbox fullscreen preview */}
      {lightboxOpen && (
        <div className="fixed inset-0 z-[75] flex items-center justify-center p-4 bg-[#101828]/85" onClick={() => setLightboxOpen(false)}>
          <div className="relative max-w-4xl w-full bg-white rounded-lg overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between px-4 py-3 border-b border-[#E4E7EC]">
              <p className="text-xs font-semibold text-[#101828] truncate">{product.name} — {currentPhoto.label}</p>
              <button type="button" onClick={() => setLightboxOpen(false)} className="text-[#475467] hover:text-[#101828] cursor-pointer" aria-label="Đóng ảnh">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="aspect-[16/10] bg-[#F5F7FA]">
              <SafeImage src={currentPhoto.src} alt={product.name} fallbackLabel={product.name} className="w-full h-full object-contain" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function BrandStorefrontView({ brandSlug }: { brandSlug: string }) {
  const { catalog, navigate, toast } = useApp();
  const brand = catalog.brands.find((b) => slugify(b.name) === brandSlug) ?? catalog.brands[0];
  const products = catalog.products.filter((p) => p.brandId === brand.id);

  return (
    <div className="max-w-[1360px] mx-auto px-4 lg:px-6 py-8 space-y-6 pb-20">
      <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs text-[#155EEF] font-medium">Gian hàng chính hãng · Thương hiệu</p>
            <h1 className="text-2xl font-bold text-[#101828] mt-0.5">{brand.name}</h1>
            <p className="text-xs text-[#475467] mt-1">
              Xuất xứ: {brand.country} ·{' '}
              {brand.isOfficialVerified ? `Đã xác thực ủy quyền (${brand.docRef})` : 'Đang chờ thẩm định hồ sơ'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => toast('Đã gửi yêu cầu liên hệ phân phối chính hãng (mô phỏng)', 'info')}
            className="h-9 px-4 bg-[#101828] text-white text-xs font-semibold rounded-md cursor-pointer"
          >
            Đăng ký làm đại lý phân phối
          </button>
        </div>
        {brand.authorizationScope && (
          <p className="text-xs text-[#475467] bg-[#F5F7FA] p-3 rounded border border-[#E4E7EC]">
            Phạm vi ủy quyền: {brand.authorizationScope}
            {brand.authorizationExpiry ? ` · Hết hạn: ${brand.authorizationExpiry}` : ''}
          </p>
        )}
        {(brandSlug === ROAR_COFFEE_PREPARED_SLOT.slug || brand.id === 'br-roar') && (
          <div className="p-3.5 bg-[#FFF4E5] border border-[#FDB022] rounded text-xs text-[#7A2E0E]">
            <strong>Ghi chú sẵn sàng tài nguyên (ROAR Coffee):</strong> {ROAR_COFFEE_PREPARED_SLOT.assetReadinessNote}
          </div>
        )}
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {products.map((p) => (
          <article key={p.id} className="bg-white border border-[#E4E7EC] rounded-lg overflow-hidden flex flex-col">
            <div className="aspect-[4/3] bg-[#F5F7FA]">
              <SafeImage src={p.imageUrl} alt={p.name} fallbackLabel={p.name} fallbackTone={p.visualTone} />
            </div>
            <div className="p-4 flex flex-col flex-1 gap-2">
              <h2 className="text-sm font-semibold text-[#101828]">{p.name}</h2>
              <p className="text-sm font-bold font-mono tabular-nums mt-auto">{formatVND(p.offers[0].unitPriceVnd)}</p>
              <button
                type="button"
                onClick={() => navigate(`/product/${p.slug}`)}
                className="h-8 bg-[#155EEF] text-white text-xs font-medium rounded cursor-pointer"
              >
                Xem & So sánh
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

export function FactorySupplierStorefrontView({ supplierSlug }: { supplierSlug: string }) {
  const { catalog, navigate, toast } = useApp();
  const mfr =
    catalog.manufacturers.find((m) => slugify(m.name) === supplierSlug) ?? catalog.manufacturers[0];
  const products = catalog.products.filter((p) => p.manufacturerId === mfr.id);

  return (
    <div className="max-w-[1360px] mx-auto px-4 lg:px-6 py-8 space-y-6 pb-20">
      <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-[#155EEF] flex items-center gap-1">
            <Factory className="w-3.5 h-3.5" /> Trực tiếp nhà máy · Hồ sơ nhà sản xuất
          </p>
          <h1 className="text-2xl font-bold text-[#101828]">{mfr.name}</h1>
          <p className="text-xs text-[#475467]">
            {mfr.province} · Công suất: {mfr.capacityMonthly} · Chứng nhận: {mfr.certifications.join(' · ')}
          </p>
          <div className="flex flex-wrap gap-3 text-xs text-[#067647] pt-1">
            {mfr.oemSupported && <span className="inline-flex items-center gap-1"><Check className="w-3.5 h-3.5" /> Hỗ trợ OEM</span>}
            {mfr.odmSupported && <span className="inline-flex items-center gap-1"><Check className="w-3.5 h-3.5" /> Hỗ trợ ODM</span>}
            {mfr.acceptsFactoryVisit && <span className="inline-flex items-center gap-1"><Check className="w-3.5 h-3.5" /> Nhận hẹn thăm nhà máy</span>}
          </div>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => toast('Đã gửi yêu cầu hẹn thăm nhà máy (DEMO)', 'success')}
            className="h-9 px-4 border border-[#D0D5DD] text-xs font-semibold rounded-md cursor-pointer"
          >
            Hẹn thăm nhà máy
          </button>
          <button
            type="button"
            onClick={() => navigate('/rfq')}
            className="h-9 px-4 bg-[#155EEF] text-white text-xs font-semibold rounded-md cursor-pointer"
          >
            Yêu cầu báo giá sỉ
          </button>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {products.map((p) => (
          <div key={p.id} className="bg-white border border-[#E4E7EC] rounded-lg p-4 space-y-2">
            <h2 className="text-sm font-bold text-[#101828]">{p.name}</h2>
            <p className="text-xs text-[#667085]">{p.shortSpec}</p>
            <p className="text-sm font-bold font-mono tabular-nums">{formatVND(p.offers[0].unitPriceVnd)}</p>
            <button
              type="button"
              onClick={() => navigate(`/product/${p.slug}`)}
              className="h-8 px-3 bg-[#101828] text-white text-xs font-medium rounded cursor-pointer"
            >
              Xem bảng giá bậc (MOQ)
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export function GeneralSupplierStorefrontView({ supplierSlug }: { supplierSlug: string }) {
  const { catalog, navigate } = useApp();
  const seller = catalog.sellers.find((s) => slugify(s.name) === supplierSlug) ?? catalog.sellers[0];
  const products = catalog.products.filter((p) => p.offers.some((o) => o.sellerId === seller.id));

  return (
    <div className="max-w-[1360px] mx-auto px-4 lg:px-6 py-8 space-y-6 pb-20">
      <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-2">
        <p className="text-xs font-medium text-[#155EEF]">{seller.sellerType} · {seller.city}</p>
        <h1 className="text-2xl font-bold text-[#101828]">{seller.name}</h1>
        <p className="text-xs text-[#475467]">
          Kho vận: {seller.warehouseName} · Phản hồi: {seller.responseTime} ·{' '}
          {seller.verified ? 'Đã xác thực' : 'Chưa xác thực'}
        </p>
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {products.map((p) => (
          <div key={p.id} className="bg-white border border-[#E4E7EC] rounded-lg p-4 space-y-2">
            <h2 className="text-sm font-semibold text-[#101828]">{p.name}</h2>
            <p className="text-xs text-[#667085]">{p.category}</p>
            <button
              type="button"
              onClick={() => navigate(`/product/${p.slug}`)}
              className="h-8 px-3 border border-[#D0D5DD] rounded text-xs font-medium hover:border-[#155EEF] cursor-pointer"
            >
              Xem chi tiết
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ServiceDetailView({ slug }: { slug: string }) {
  const { catalog, addServiceBooking, activeOrg, navigate } = useApp();
  const srv = catalog.services.find((s) => s.id === slug) ?? catalog.services[0];
  const [date, setDate] = useState('2027-01-12');
  const [qty, setQty] = useState(srv.pricingMode === 'per_sqm' ? 120 : 1);

  return (
    <div className="max-w-[1000px] mx-auto px-4 lg:px-6 py-8 space-y-6 pb-20">
      <button type="button" onClick={() => navigate('/services')} className="inline-flex items-center gap-1 text-xs text-[#475467] hover:text-[#155EEF] cursor-pointer">
        <ArrowLeft className="w-3.5 h-3.5" /> Quay lại danh sách dịch vụ
      </button>
      <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-4">
        <p className="text-xs font-medium text-[#155EEF]">{srv.category} · {srv.providerName}</p>
        <h1 className="text-2xl font-bold text-[#101828]">{srv.name}</h1>
        <p className="text-sm text-[#475467]">{srv.description}</p>
        <div className="grid sm:grid-cols-2 gap-3 text-xs bg-[#F5F7FA] p-4 rounded border border-[#E4E7EC]">
          <p>Đơn giá tham khảo: <strong className="font-mono">{srv.basePriceVnd > 0 ? `${formatVND(srv.basePriceVnd)}/${srv.unitLabel}` : 'Khảo sát báo giá'}</strong></p>
          <p>Khu vực: <strong>{srv.serviceAreas.join(', ')}</strong></p>
          <p>SLA: <strong>{srv.slaNote}</strong></p>
          <p>Bảo hành: <strong>{srv.warrantyNote}</strong></p>
        </div>
        <div className="flex flex-wrap items-end gap-3 pt-2 text-xs">
          <label className="space-y-1">
            <span className="block font-medium">Ngày dự kiến</span>
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="h-9 px-3 border border-[#D0D5DD] rounded" />
          </label>
          <label className="space-y-1">
            <span className="block font-medium">Khối lượng / SL</span>
            <input type="number" min={1} value={qty} onChange={(e) => setQty(Math.max(1, Number(e.target.value) || 1))} className="h-9 w-24 px-3 border border-[#D0D5DD] rounded font-mono" />
          </label>
          <button
            type="button"
            onClick={() =>
              addServiceBooking({
                providerName: srv.providerName,
                services: [{ id: srv.id, name: srv.name, qty, priceVnd: srv.basePriceVnd }],
                scheduledDate: date,
                emergency: false,
                totalVnd: srv.basePriceVnd * qty,
                address: activeOrg.branches[0]?.address ?? 'TP.HCM',
              })
            }
            className="h-9 px-5 bg-[#155EEF] text-white font-semibold rounded hover:bg-[#104BC4] cursor-pointer"
          >
            Đặt dịch vụ này (DEMO)
          </button>
        </div>
      </div>
    </div>
  );
}

export function SpaceDetailView({ slug }: { slug: string }) {
  const { catalog, addViewing, navigate } = useApp();
  const sp = catalog.spaces.find((s) => s.id === slug) ?? catalog.spaces[0];
  const [utilities, setUtilities] = useState(8_000_000);
  const [internetCleaning, setInternetCleaning] = useState(6_500_000);
  const [pantry, setPantry] = useState(4_000_000);
  const [setupMonthlyAmortized, setSetupMonthlyAmortized] = useState(0);
  const [viewingDate, setViewingDate] = useState('2027-01-15');

  const parkingTotal = sp.parkingFeeVnd * Math.min(15, sp.capacityPeople);
  const monthlyOperating = sp.monthlyRentVnd + sp.managementFeeVnd + utilities + parkingTotal + internetCleaning + pantry + setupMonthlyAmortized;
  const refundableDeposit = sp.monthlyRentVnd * sp.depositMonths;
  const costPerEmployee = monthlyOperating / Math.max(1, sp.capacityPeople);

  return (
    <div className="max-w-[1200px] mx-auto px-4 lg:px-6 py-8 space-y-6 pb-20">
      <button type="button" onClick={() => navigate('/space')} className="inline-flex items-center gap-1 text-xs text-[#475467] hover:text-[#155EEF] cursor-pointer">
        <ArrowLeft className="w-3.5 h-3.5" /> Quay lại danh sách mặt bằng
      </button>

      <div className="bg-white border border-[#E4E7EC] rounded-lg overflow-hidden grid lg:grid-cols-12">
        <div className="lg:col-span-5 aspect-[4/3] lg:aspect-auto bg-[#F5F7FA]">
          <SafeImage src={sp.imageUrl} alt={sp.title} fallbackLabel={sp.title} />
        </div>
        <div className="lg:col-span-7 p-6 space-y-3">
          <p className="text-xs font-medium text-[#155EEF]">{sp.type} · {sp.district} · Kiểm trùng: {sp.duplicateCheckStatus}</p>
          <h1 className="text-2xl font-bold text-[#101828]">{sp.title}</h1>
          <p className="text-xs text-[#475467]">{sp.address}</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 bg-[#F5F7FA] p-4 rounded border border-[#E4E7EC] text-xs">
            <p>Diện tích: <strong className="font-mono">{sp.areaM2} m²</strong></p>
            <p>Sức chứa: <strong className="font-mono">{sp.capacityPeople} người</strong></p>
            <p>Tiền thuê: <strong className="font-mono">{formatVND(sp.monthlyRentVnd)}</strong></p>
            <p>Phí QL: <strong className="font-mono">{formatVND(sp.managementFeeVnd)}</strong></p>
            <p>Đặt cọc: <strong className="font-mono">{sp.depositMonths} tháng</strong></p>
            <p>Kỳ hạn tối thiểu: <strong className="font-mono">{sp.minLeaseMonths} tháng</strong></p>
          </div>
          <div className="flex flex-wrap items-center gap-3 pt-2 text-xs">
            <input type="date" value={viewingDate} onChange={(e) => setViewingDate(e.target.value)} className="h-9 px-3 border border-[#D0D5DD] rounded" />
            <button
              type="button"
              onClick={() =>
                addViewing({
                  listingId: sp.id,
                  listingTitle: sp.title,
                  date: viewingDate,
                  contactName: 'Người đại diện doanh nghiệp',
                  brokerName: sp.brokerName,
                })
              }
              className="h-9 px-4 bg-[#155EEF] text-white font-semibold rounded inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Calendar className="w-3.5 h-3.5" />
              {sp.instantBooking ? 'Đặt phòng họp ngay' : 'Đặt lịch xem mặt bằng'}
            </button>
          </div>
        </div>
      </div>

      {/* Office Cost Calculator — separating refundable deposit from operating expenses */}
      <section className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-4">
        <h2 className="text-base font-bold text-[#101828] flex items-center gap-2">
          <Calculator className="w-4 h-4 text-[#155EEF]" />
          Office Cost Calculator (Tách biệt chi phí vận hành & tiền cọc hoàn lại)
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <label className="space-y-1">
            <span className="text-[#475467]">Điện nước ước tính/tháng</span>
            <input type="number" value={utilities} onChange={(e) => setUtilities(Number(e.target.value) || 0)} className="w-full h-9 px-2.5 border border-[#D0D5DD] rounded font-mono" />
          </label>
          <label className="space-y-1">
            <span className="text-[#475467]">Internet & vệ sinh/tháng</span>
            <input type="number" value={internetCleaning} onChange={(e) => setInternetCleaning(Number(e.target.value) || 0)} className="w-full h-9 px-2.5 border border-[#D0D5DD] rounded font-mono" />
          </label>
          <label className="space-y-1">
            <span className="text-[#475467]">Pantry & bảo trì/tháng</span>
            <input type="number" value={pantry} onChange={(e) => setPantry(Number(e.target.value) || 0)} className="w-full h-9 px-2.5 border border-[#D0D5DD] rounded font-mono" />
          </label>
          <label className="space-y-1">
            <span className="text-[#475467]">Phân bổ setup/tháng</span>
            <input type="number" value={setupMonthlyAmortized} onChange={(e) => setSetupMonthlyAmortized(Number(e.target.value) || 0)} className="w-full h-9 px-2.5 border border-[#D0D5DD] rounded font-mono" />
          </label>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
          <div className="p-4 bg-[#F5F7FA] border border-[#E4E7EC] rounded">
            <p className="text-[11px] text-[#667085]">Tổng chi phí vận hành/tháng</p>
            <p className="text-lg font-bold font-mono tabular-nums text-[#101828] mt-1">{formatVND(monthlyOperating)}</p>
          </div>
          <div className="p-4 bg-[#F5F7FA] border border-[#E4E7EC] rounded">
            <p className="text-[11px] text-[#667085]">Chi phí / nhân sự / tháng</p>
            <p className="text-lg font-bold font-mono tabular-nums text-[#155EEF] mt-1">{formatVND(costPerEmployee)}</p>
          </div>
          <div className="p-4 bg-[#F5F7FA] border border-[#E4E7EC] rounded">
            <p className="text-[11px] text-[#667085]">Chi phí vận hành năm (12 tháng)</p>
            <p className="text-lg font-bold font-mono tabular-nums text-[#101828] mt-1">{formatVND(monthlyOperating * 12)}</p>
          </div>
          <div className="p-4 bg-white border border-[#FDB022] rounded">
            <p className="text-[11px] text-[#B54708]">Tiền đặt cọc (Hoàn lại — không phải chi phí)</p>
            <p className="text-lg font-bold font-mono tabular-nums text-[#7A2E0E] mt-1">{formatVND(refundableDeposit)}</p>
          </div>
        </div>
      </section>

      {/* Street Map Location Preview */}
      <section className="space-y-2">
        <h2 className="text-base font-bold text-[#101828]">Vị trí khu vực trên bản đồ OpenStreetMap (tọa độ DEMO)</h2>
        <Suspense fallback={<div className="h-[340px] bg-white border border-[#E4E7EC] rounded-lg biz-skeleton" />}>
          <BizboxMap
            markers={[
              {
                id: sp.id,
                title: sp.title,
                subtitle: `${sp.district} · ${sp.address}`,
                priceLabel: sp.type === 'Meeting Room' ? `${Math.round(sp.monthlyRentVnd / 1000)}k/h` : `${(sp.monthlyRentVnd / 1_000_000).toFixed(1)}tr/th`,
                category: sp.instantBooking ? 'instant' : 'space',
                coord: getDemoSpaceCoord(sp.id, 0),
                isDemoCoord: true,
              },
            ]}
            center={getDemoSpaceCoord(sp.id, 0)}
            zoom={14}
            heightClass="h-[340px]"
          />
        </Suspense>
      </section>
    </div>
  );
}

export function RentalDetailView({ slug }: { slug: string }) {
  const { catalog, addRentalOrder, navigate } = useApp();
  const item = catalog.rentals.find((r) => r.id === slug) ?? catalog.rentals[0];
  const [months, setMonths] = useState(3);
  const [qty, setQty] = useState(1);

  return (
    <div className="max-w-[1000px] mx-auto px-4 lg:px-6 py-8 space-y-6 pb-20">
      <button type="button" onClick={() => navigate('/rental')} className="inline-flex items-center gap-1 text-xs text-[#475467] hover:text-[#155EEF] cursor-pointer">
        <ArrowLeft className="w-3.5 h-3.5" /> Quay lại danh sách thiết bị thuê
      </button>
      <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-4">
        <p className="text-xs font-medium text-[#155EEF]">{item.category} · {item.providerName}</p>
        <h1 className="text-2xl font-bold text-[#101828]">{item.name}</h1>
        <p className="text-sm text-[#475467]">{item.specs}</p>
        <div className="grid sm:grid-cols-2 gap-3 bg-[#F5F7FA] p-4 rounded border border-[#E4E7EC] text-xs">
          <p>Giá thuê tháng: <strong className="font-mono">{formatVND(item.monthlyRateVnd)}</strong></p>
          <p>Đặt cọc hoàn lại: <strong className="font-mono">{formatVND(item.depositVnd)}/bộ</strong></p>
          <p>Sẵn sàng: <strong>{item.availableQty} bộ</strong></p>
          <p>Bảo trì: <strong>{item.maintenanceIncluded ? 'Bao gồm bảo trì định kỳ' : 'Tự bảo trì'}</strong></p>
        </div>
        <div className="flex flex-wrap items-end gap-3 text-xs">
          <label className="space-y-1">
            <span className="block font-medium">Số lượng</span>
            <input type="number" min={1} max={item.availableQty} value={qty} onChange={(e) => setQty(Math.max(1, Number(e.target.value) || 1))} className="h-9 w-24 px-2 border border-[#D0D5DD] rounded font-mono" />
          </label>
          <label className="space-y-1">
            <span className="block font-medium">Số tháng thuê</span>
            <input type="number" min={1} value={months} onChange={(e) => setMonths(Math.max(1, Number(e.target.value) || 1))} className="h-9 w-24 px-2 border border-[#D0D5DD] rounded font-mono" />
          </label>
          <button
            type="button"
            onClick={() =>
              addRentalOrder({
                equipmentId: item.id,
                equipmentName: item.name,
                qty,
                months,
                monthlyTotalVnd: item.monthlyRateVnd * qty,
                depositVnd: item.depositVnd * qty,
                startDate: '2027-01-10',
              })
            }
            className="h-9 px-5 bg-[#155EEF] text-white font-semibold rounded cursor-pointer"
          >
            Tạo yêu cầu thuê (DEMO)
          </button>
        </div>
      </div>
    </div>
  );
}
