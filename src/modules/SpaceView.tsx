import { lazy, Suspense, useMemo, useState } from 'react';
import { Building2, MapPin, Calendar, X, Navigation } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { OfficeSpaceListing } from '../data/types';
import { formatVND } from '../lib/tokens';
import { SafeImage } from '../components/SafeImage';
import { CITY_HUBS, getDemoSpaceCoord } from '../lib/geo';
import type { MapBounds, MapMarkerItem } from '../components/BizboxMap';

const BizboxMap = lazy(() =>
  import('../components/BizboxMap').then((m) => ({ default: m.BizboxMap }))
);

export function SpaceView() {
  const { catalog, addViewing, toast, navigate } = useApp();
  const [typeFilter, setTypeFilter] = useState('All');
  const [activeId, setActiveId] = useState<string | null>(null);
  const [boundsOnly, setBoundsOnly] = useState(false);
  const [mapBounds, setMapBounds] = useState<MapBounds | null>(null);
  const [compareIds, setCompareIds] = useState<string[]>(
    catalog.spaces.slice(0, 2).map((s) => s.id)
  );
  const [selected, setSelected] = useState<OfficeSpaceListing | null>(null);
  const [viewingDate, setViewingDate] = useState('2027-01-12');
  const [contactName, setContactName] = useState('Nguyễn Minh Tuấn');

  const types = ['All', 'Traditional Office', 'Serviced Office', 'Meeting Room', 'Warehouse'];
  const baseFiltered = typeFilter === 'All' ? catalog.spaces : catalog.spaces.filter((s) => s.type === typeFilter);

  const mapMarkers = useMemo<MapMarkerItem[]>(() => {
    return baseFiltered.map((sp, idx) => ({
      id: sp.id,
      title: sp.title,
      subtitle: `${sp.type} · ${sp.district} · ${sp.areaM2} m²`,
      priceLabel:
        sp.type === 'Meeting Room'
          ? `${Math.round(sp.monthlyRentVnd / 1000)}k/h`
          : `${(sp.monthlyRentVnd / 1_000_000).toFixed(1)}tr/th`,
      category: sp.instantBooking ? 'instant' : 'space',
      coord: getDemoSpaceCoord(sp.id, idx),
      isDemoCoord: true,
      href: `/space/${sp.id}`,
    }));
  }, [baseFiltered]);

  const filtered = useMemo(() => {
    if (!boundsOnly || !mapBounds) return baseFiltered;
    return baseFiltered.filter((sp, idx) => {
      const c = getDemoSpaceCoord(sp.id, idx);
      return (
        c.lat <= mapBounds.north &&
        c.lat >= mapBounds.south &&
        c.lng <= mapBounds.east &&
        c.lng >= mapBounds.west
      );
    });
  }, [baseFiltered, boundsOnly, mapBounds]);

  const compared = catalog.spaces.filter((s) => compareIds.includes(s.id));

  const toggleCompare = (id: string) => {
    setCompareIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev.slice(-2), id]
    );
  };

  const totalOccupancyMonthly = (sp: OfficeSpaceListing) =>
    sp.monthlyRentVnd + sp.managementFeeVnd + sp.parkingFeeVnd * Math.min(10, sp.capacityPeople);

  return (
    <div className="max-w-[1360px] mx-auto px-4 lg:px-6 py-8 space-y-6 pb-20">
      <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#101828]">BIZBOX Space — Văn phòng, Phòng họp & Kho vận</h1>
          <p className="text-sm text-[#475467] mt-1">
            Bản đồ đường phố OpenStreetMap miễn phí, so sánh Tổng chi phí thuê thực tế (Total Occupancy Cost), kiểm tra trùng lặp tin đăng và ghi nhận môi giới ủy quyền.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => navigate('/near-me')}
            className="h-9 px-3.5 bg-white border border-[#D0D5DD] text-[#101828] hover:border-[#155EEF] text-xs font-semibold rounded-md inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Navigation className="w-3.5 h-3.5 text-[#155EEF]" />
            Khám phá gần tôi
          </button>
          <button
            type="button"
            onClick={() => toast('Đã mở biểu mẫu khảo sát nhu cầu thuê văn phòng (DEMO)', 'info')}
            className="h-9 px-4 bg-[#101828] text-white text-xs font-semibold rounded-md cursor-pointer"
          >
            Gửi yêu cầu tìm văn phòng
          </button>
        </div>
      </div>

      {/* Type filter + map bounds sync */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {types.map((tp) => (
            <button
              key={tp}
              type="button"
              onClick={() => setTypeFilter(tp)}
              className={`px-3 py-1.5 text-xs font-medium rounded border cursor-pointer ${
                typeFilter === tp ? 'bg-[#155EEF] text-white border-[#155EEF]' : 'bg-white border-[#D0D5DD] text-[#475467]'
              }`}
            >
              {tp === 'All' ? 'Tất cả loại hình' : tp}
            </button>
          ))}
        </div>
        <label className="inline-flex items-center gap-2 text-xs text-[#475467] cursor-pointer">
          <input
            type="checkbox"
            checked={boundsOnly}
            onChange={(e) => setBoundsOnly(e.target.checked)}
          />
          Lọc theo khung bản đồ hiện tại
        </label>
      </div>

      {/* Real Leaflet + OpenStreetMap street map + synchronized listings */}
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 lg:sticky lg:top-28 space-y-2">
          <Suspense
            fallback={<div className="h-[460px] bg-white border border-[#E4E7EC] rounded-lg biz-skeleton" />}
          >
            <BizboxMap
              markers={mapMarkers}
              center={CITY_HUBS[0].center}
              zoom={11}
              heightClass="h-[420px] lg:h-[480px]"
              activeId={activeId}
              onSelect={(m) => {
                const match = catalog.spaces.find((s) => s.id === m.id);
                if (match) setSelected(match);
              }}
              onHover={setActiveId}
              onBoundsChange={setMapBounds}
            />
          </Suspense>
          <p className="text-[11px] text-[#667085] px-1">
            Chú thích: Xanh dương = Đặt lịch xem / báo giá thuê · Cam = Đặt phòng họp tức thì · Tọa độ hiển thị là vị trí khu vực minh họa (DEMO).
          </p>
        </div>

        <div className="lg:col-span-7 space-y-4">
          {filtered.length === 0 && (
            <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 text-center text-xs text-[#667085]">
              Không có mặt bằng nằm trong khung bản đồ hiện tại. Bỏ chọn "Lọc theo khung bản đồ" để xem tất cả.
            </div>
          )}
          {filtered.map((sp) => {
            const isCompared = compareIds.includes(sp.id);
            const isHovered = activeId === sp.id;
            return (
              <article
                key={sp.id}
                onMouseEnter={() => setActiveId(sp.id)}
                onMouseLeave={() => setActiveId(null)}
                className={`bg-white border rounded-lg overflow-hidden grid sm:grid-cols-12 transition-colors ${
                  isHovered ? 'border-[#155EEF]' : 'border-[#E4E7EC]'
                }`}
              >
                <div className="sm:col-span-4 aspect-[4/3] sm:aspect-auto bg-[#F5F7FA]">
                  <SafeImage src={sp.imageUrl} alt={sp.title} fallbackLabel={sp.title} />
                </div>
                <div className="sm:col-span-8 p-4 flex flex-col gap-2">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="text-[11px] text-[#155EEF] font-medium">
                        {sp.type} · {sp.district} · Kiểm trùng: {sp.duplicateCheckStatus}
                      </p>
                      <h3 className="text-sm font-bold text-[#101828] mt-0.5">{sp.title}</h3>
                      <p className="text-xs text-[#667085] flex items-center gap-1 mt-0.5">
                        <MapPin className="w-3.5 h-3.5 shrink-0" />
                        <span>{sp.address}</span>
                      </p>
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-2 py-2 border-y border-[#E4E7EC] text-xs">
                    <div>
                      <span className="text-[#667085] block text-[11px]">Diện tích</span>
                      <strong className="font-mono tabular-nums">{sp.areaM2} m²</strong>
                    </div>
                    <div>
                      <span className="text-[#667085] block text-[11px]">Sức chứa</span>
                      <strong className="font-mono tabular-nums">{sp.capacityPeople} người</strong>
                    </div>
                    <div>
                      <span className="text-[#667085] block text-[11px]">Giá thuê</span>
                      <strong className="font-mono tabular-nums text-[#155EEF]">
                        {formatVND(sp.monthlyRentVnd)}
                        {sp.type === 'Meeting Room' ? '/giờ' : '/th'}
                      </strong>
                    </div>
                  </div>
                  <p className="text-[11px] text-[#667085]">
                    Chủ thể ký HĐ: {sp.contractingParty} {sp.brokerName ? `· Môi giới: ${sp.brokerName}` : ''}
                  </p>
                  <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-1">
                    <label className="inline-flex items-center gap-1.5 text-xs text-[#475467] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={isCompared}
                        onChange={() => toggleCompare(sp.id)}
                      />
                      So sánh chi phí
                    </label>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => navigate(`/space/${sp.id}`)}
                        className="h-8 px-3 border border-[#D0D5DD] text-[#101828] text-xs font-medium rounded hover:border-[#155EEF] cursor-pointer"
                      >
                        Tính chi phí
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelected(sp)}
                        className="h-8 px-3.5 bg-[#155EEF] text-white text-xs font-semibold rounded hover:bg-[#104BC4] cursor-pointer"
                      >
                        {sp.instantBooking ? 'Đặt phòng họp ngay' : 'Chi tiết & Hẹn xem'}
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Total Occupancy Cost Comparison Table */}
      {compared.length > 0 && (
        <section className="bg-white border border-[#E4E7EC] rounded-lg p-6 overflow-x-auto">
          <h2 className="text-base font-bold text-[#101828] mb-3 flex items-center gap-2">
            <Building2 className="w-4 h-4 text-[#155EEF]" />
            Bảng so sánh Tổng chi phí thuê thực tế hàng tháng (Total Occupancy Cost)
          </h2>
          <table className="w-full text-xs text-left min-w-[640px]">
            <thead className="border-b border-[#E4E7EC] text-[#667085]">
              <tr>
                <th className="py-2 pr-4 font-medium">Mặt bằng</th>
                <th className="py-2 px-3 text-right font-medium">Diện tích</th>
                <th className="py-2 px-3 text-right font-medium">Tiền thuê</th>
                <th className="py-2 px-3 text-right font-medium">Phí quản lý</th>
                <th className="py-2 px-3 text-right font-medium">Gửi xe (ước tính)</th>
                <th className="py-2 pl-3 text-right font-semibold text-[#101828]">Tổng/tháng</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4E7EC]">
              {compared.map((sp) => (
                <tr key={sp.id}>
                  <td className="py-3 pr-4 font-medium text-[#101828]">{sp.title}</td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums">{sp.areaM2} m²</td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums">{formatVND(sp.monthlyRentVnd)}</td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums">{formatVND(sp.managementFeeVnd)}</td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums">
                    {formatVND(sp.parkingFeeVnd * Math.min(10, sp.capacityPeople))}
                  </td>
                  <td className="py-3 pl-3 text-right font-mono tabular-nums font-bold text-[#155EEF]">
                    {formatVND(totalOccupancyMonthly(sp))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      {/* Detail & Viewing Appointment Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-[#101828]/50" onClick={() => setSelected(null)} />
          <div className="relative z-10 w-full max-w-2xl max-h-[90vh] bg-white rounded-lg border border-[#E4E7EC] flex flex-col overflow-hidden">
            <div className="px-6 py-4 border-b border-[#E4E7EC] flex items-start justify-between">
              <div>
                <p className="text-xs text-[#155EEF] font-medium">{selected.type} · {selected.district}</p>
                <h3 className="text-lg font-bold text-[#101828]">{selected.title}</h3>
              </div>
              <button type="button" onClick={() => setSelected(null)} className="cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-6 space-y-4 text-xs text-[#475467]">
              <div className="grid sm:grid-cols-2 gap-3 bg-[#F5F7FA] p-4 rounded-lg border border-[#E4E7EC]">
                <p>Chủ sở hữu niêm yết: <strong className="text-[#101828]">{selected.listingOwner}</strong></p>
                <p>Bên ký hợp đồng: <strong className="text-[#101828]">{selected.contractingParty}</strong></p>
                <p>Đặt cọc: <strong className="text-[#101828]">{selected.depositMonths} tháng</strong></p>
                <p>Kỳ hạn tối thiểu: <strong className="text-[#101828]">{selected.minLeaseMonths} tháng</strong></p>
                <p>Bàn giao: <strong className="text-[#101828]">{selected.fitOutCondition}</strong></p>
                <p>Tiện ích: <strong className="text-[#101828]">{selected.amenities.join(', ')}</strong></p>
              </div>
              <p>{selected.utilitiesNote}</p>
              <div className="border-t border-[#E4E7EC] pt-4 space-y-3">
                <p className="font-semibold text-[#101828] flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-[#155EEF]" />
                  {selected.instantBooking ? 'Đặt phòng họp nhanh (DEMO)' : 'Đặt lịch xem mặt bằng / Yêu cầu báo giá thuê'}
                </p>
                <div className="grid sm:grid-cols-2 gap-3">
                  <input
                    type="date"
                    value={viewingDate}
                    onChange={(e) => setViewingDate(e.target.value)}
                    className="h-9 px-3 border border-[#D0D5DD] rounded-md"
                  />
                  <input
                    type="text"
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    placeholder="Họ tên người liên hệ"
                    className="h-9 px-3 border border-[#D0D5DD] rounded-md"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => {
                    addViewing({
                      listingId: selected.id,
                      listingTitle: selected.title,
                      date: viewingDate,
                      contactName,
                      brokerName: selected.brokerName,
                    });
                    setSelected(null);
                  }}
                  className="h-10 px-5 bg-[#155EEF] text-white text-xs font-semibold rounded-md cursor-pointer"
                >
                  Xác nhận gửi yêu cầu (DEMO)
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
