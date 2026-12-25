import { useState } from 'react';
import { Calendar, Check, Wrench, AlertTriangle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SERVICE_CATEGORIES } from '../data/seed';
import { formatVND } from '../lib/tokens';
import { SafeImage } from '../components/SafeImage';
import { V14ExpandedCatalogSection } from '../components/V14ExpandedCatalogSection';

const PRICING_MODE_LABEL: Record<string, string> = {
  fixed: 'Giá cố định',
  hourly: 'Theo giờ',
  per_visit: 'Theo lượt',
  per_sqm: 'Theo m²',
  per_unit: 'Theo thiết bị',
  subscription: 'Định kỳ tháng',
  survey_required: 'Cần khảo sát',
  quotation_required: 'Cần báo giá',
  custom_contract: 'Hợp đồng riêng',
};

export function ServicesView() {
  const { catalog, addServiceBooking, activeOrg, toast, navigate } = useApp();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [bundle, setBundle] = useState<{ id: string; name: string; providerId: string; providerName: string; priceVnd: number; qty: number }[]>([]);
  const [scheduledDate, setScheduledDate] = useState('2027-01-08');
  const [emergency, setEmergency] = useState(false);
  const [address, setAddress] = useState(activeOrg.branches[0]?.address ?? '');

  const visibleServices =
    selectedCategory === 'All'
      ? catalog.services
      : catalog.services.filter((s) => s.category === selectedCategory);

  const toggleServiceInBundle = (srv: typeof catalog.services[number]) => {
    setBundle((prev) => {
      const exists = prev.find((i) => i.id === srv.id);
      if (exists) return prev.filter((i) => i.id !== srv.id);
      // Enforce multi-service booking from same provider within one request
      if (prev.length > 0 && prev[0].providerId !== srv.providerId) {
        toast('Mỗi yêu cầu gộp nhiều dịch vụ áp dụng cho cùng 1 nhà cung cấp. Đã chuyển sang NCC mới.', 'info');
        return [{ id: srv.id, name: srv.name, providerId: srv.providerId, providerName: srv.providerName, priceVnd: srv.basePriceVnd || 0, qty: srv.pricingMode === 'per_sqm' ? 100 : 1 }];
      }
      return [...prev, { id: srv.id, name: srv.name, providerId: srv.providerId, providerName: srv.providerName, priceVnd: srv.basePriceVnd || 0, qty: srv.pricingMode === 'per_sqm' ? 100 : 1 }];
    });
  };

  const bundleTotal = bundle.reduce((sum, i) => sum + i.priceVnd * i.qty, 0);

  const handleBook = (e: React.FormEvent) => {
    e.preventDefault();
    if (bundle.length === 0) return;
    addServiceBooking({
      providerName: bundle[0].providerName,
      services: bundle.map((b) => ({ id: b.id, name: b.name, qty: b.qty, priceVnd: b.priceVnd })),
      scheduledDate,
      emergency,
      totalVnd: bundleTotal,
      address,
    });
    setBundle([]);
    setEmergency(false);
  };

  return (
    <div className="max-w-[1360px] mx-auto px-4 lg:px-6 py-8 space-y-6 pb-20">
      <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-2">
        <h1 className="text-2xl font-bold text-[#101828]">BIZBOX Services — Dịch vụ Vận hành Doanh nghiệp</h1>
        <p className="text-sm text-[#475467]">
          21 danh mục dịch vụ · 9 cơ chế định giá · Cho phép gộp nhiều dịch vụ từ cùng một đơn vị cung cấp trong một lần đặt lịch, kèm biên bản nghiệm thu và bảo hành.
        </p>
      </div>

      {/* Category strip covering all 21 */}
      <div className="flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() => setSelectedCategory('All')}
          className={`px-3 py-1.5 text-xs font-medium rounded border cursor-pointer ${
            selectedCategory === 'All' ? 'bg-[#155EEF] text-white border-[#155EEF]' : 'bg-white border-[#D0D5DD] text-[#475467]'
          }`}
        >
          Tất cả (21 nhóm)
        </button>
        {SERVICE_CATEGORIES.slice(0, 12).map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCategory(cat)}
            className={`px-3 py-1.5 text-xs font-medium rounded border cursor-pointer ${
              selectedCategory === cat ? 'bg-[#155EEF] text-white border-[#155EEF]' : 'bg-white border-[#D0D5DD] text-[#475467]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 space-y-4">
          {visibleServices.length === 0 ? (
            <div className="bg-white border border-[#E4E7EC] rounded-lg p-10 text-center text-xs text-[#667085]">
              Danh mục "{selectedCategory}" đang mở đăng ký báo giá theo khảo sát. Vui lòng chọn Tất cả hoặc gửi yêu cầu RFQ.
            </div>
          ) : (
            visibleServices.map((srv) => {
              const inBundle = bundle.some((b) => b.id === srv.id);
              return (
                <article
                  key={srv.id}
                  className={`bg-white border rounded-lg overflow-hidden grid sm:grid-cols-12 ${
                    inBundle ? 'border-[#155EEF]' : 'border-[#E4E7EC]'
                  }`}
                >
                  {srv.imageUrl && (
                    <div className="sm:col-span-4 aspect-[4/3] sm:aspect-auto bg-[#F5F7FA]">
                      <SafeImage src={srv.imageUrl} alt={srv.name} fallbackLabel={srv.name} />
                    </div>
                  )}
                  <div className={`${srv.imageUrl ? 'sm:col-span-8' : 'sm:col-span-12'} p-5 flex flex-col gap-3`}>
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="text-[11px] font-medium text-[#155EEF]">
                          {srv.category} · {PRICING_MODE_LABEL[srv.pricingMode]}
                        </p>
                        <h2 className="text-base font-bold text-[#101828] mt-0.5">{srv.name}</h2>
                        <p className="text-xs text-[#667085] mt-0.5">{srv.providerName} · Khu vực: {srv.serviceAreas.join(', ')}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-base font-bold font-mono tabular-nums text-[#101828]">
                          {srv.basePriceVnd > 0 ? formatVND(srv.basePriceVnd) : 'Liên hệ khảo sát'}
                        </p>
                        <p className="text-[11px] text-[#667085]">/{srv.unitLabel}</p>
                      </div>
                    </div>
                    <p className="text-xs text-[#475467] leading-relaxed">{srv.description}</p>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-[#667085]">
                      <span>SLA: {srv.slaNote}</span>
                      <span>·</span>
                      <span>Bảo hành: {srv.warrantyNote}</span>
                    </div>
                    <div className="flex items-center justify-between pt-2 border-t border-[#E4E7EC]">
                      <span className="text-[11px] text-[#667085]">
                        Công suất nhận: {srv.capacityPerDay} lịch/ngày
                        {srv.supportsEmergency ? ' · Hỗ trợ khẩn cấp' : ''}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => navigate(`/services/${srv.id}`)}
                          className="h-8 px-3 rounded border border-[#D0D5DD] text-[#101828] text-xs font-medium hover:border-[#155EEF] cursor-pointer"
                        >
                          Chi tiết
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleServiceInBundle(srv)}
                          className={`h-8 px-3.5 rounded text-xs font-semibold inline-flex items-center gap-1 cursor-pointer ${
                            inBundle
                              ? 'bg-[#067647] text-white'
                              : 'bg-[#155EEF] text-white hover:bg-[#104BC4]'
                          }`}
                        >
                          {inBundle ? (
                            <>
                              <Check className="w-3.5 h-3.5" /> Đã chọn
                            </>
                          ) : (
                            'Thêm vào yêu cầu'
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })
          )}
        </div>

        {/* Sticky Multi-service Booking Panel */}
        <aside className="lg:col-span-4">
          <form onSubmit={handleBook} className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-4 sticky top-32">
            <div className="flex items-center gap-2">
              <Wrench className="w-4 h-4 text-[#155EEF]" />
              <h2 className="text-sm font-bold text-[#101828]">Phiếu đặt dịch vụ hợp nhất</h2>
            </div>

            {bundle.length === 0 ? (
              <p className="text-xs text-[#667085] py-6 text-center bg-[#F5F7FA] rounded border border-dashed border-[#D0D5DD]">
                Chọn 1 hoặc nhiều dịch vụ từ cùng nhà cung cấp để lên lịch và nghiệm thu chung.
              </p>
            ) : (
              <>
                <p className="text-xs text-[#475467]">
                  Nhà cung cấp: <strong className="text-[#101828]">{bundle[0].providerName}</strong>
                </p>
                <div className="divide-y divide-[#E4E7EC] border-y border-[#E4E7EC]">
                  {bundle.map((item) => (
                    <div key={item.id} className="py-2.5 space-y-1 text-xs">
                      <div className="flex justify-between gap-2">
                        <span className="font-medium text-[#101828]">{item.name}</span>
                        <button
                          type="button"
                          onClick={() => setBundle((prev) => prev.filter((x) => x.id !== item.id))}
                          className="text-[#B42318] shrink-0 cursor-pointer"
                        >
                          Xóa
                        </button>
                      </div>
                      <div className="flex items-center justify-between">
                        <label className="text-[#667085]">
                          KL/SL:{' '}
                          <input
                            type="number"
                            min={1}
                            value={item.qty}
                            onChange={(e) =>
                              setBundle((prev) =>
                                prev.map((x) => (x.id === item.id ? { ...x, qty: Math.max(1, Number(e.target.value) || 1) } : x))
                              )
                            }
                            className="w-16 h-6 px-1.5 border border-[#D0D5DD] rounded font-mono text-xs ml-1"
                          />
                        </label>
                        <span className="font-mono tabular-nums font-medium">
                          {item.priceVnd > 0 ? formatVND(item.priceVnd * item.qty) : 'Khảo sát'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="space-y-3 text-xs">
                  <div>
                    <label className="block font-medium text-[#101828] mb-1">Ngày thực hiện dự kiến</label>
                    <div className="relative">
                      <Calendar className="w-3.5 h-3.5 text-[#667085] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="date"
                        value={scheduledDate}
                        onChange={(e) => setScheduledDate(e.target.value)}
                        className="w-full h-9 pl-8 pr-3 border border-[#D0D5DD] rounded-md"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block font-medium text-[#101828] mb-1">Địa điểm triển khai</label>
                    <input
                      type="text"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      className="w-full h-9 px-3 border border-[#D0D5DD] rounded-md"
                    />
                  </div>
                  <label className="flex items-center gap-2 cursor-pointer text-[#475467]">
                    <input
                      type="checkbox"
                      checked={emergency}
                      onChange={(e) => setEmergency(e.target.checked)}
                      className="rounded border-[#D0D5DD]"
                    />
                    <AlertTriangle className="w-3.5 h-3.5 text-[#FF7500]" />
                    <span>Yêu cầu xử lý khẩn cấp trong 4 giờ</span>
                  </label>
                </div>

                <div className="pt-2 border-t border-[#E4E7EC] flex justify-between text-sm font-bold">
                  <span>Ước tính</span>
                  <span className="font-mono tabular-nums text-[#101828]">
                    {bundleTotal > 0 ? formatVND(bundleTotal) : 'Chờ báo giá'}
                  </span>
                </div>

                <button
                  type="submit"
                  className="w-full h-10 bg-[#155EEF] text-white text-xs font-semibold rounded-md hover:bg-[#104BC4] cursor-pointer"
                >
                  Gửi yêu cầu đặt lịch (DEMO)
                </button>
              </>
            )}
          </form>
        </aside>
      </div>
      <V14ExpandedCatalogSection mode="services_and_businesses" />
    </div>
  );
}
