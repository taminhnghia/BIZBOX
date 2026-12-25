import { lazy, Suspense, useMemo, useState } from 'react';
import { MapPin, Navigation, ArrowRight, Filter } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  CITY_HUBS,
  DEMO_ENTITY_COORDS,
  formatStraightLineKm,
  getDemoSpaceCoord,
  haversineDistanceKm,
  type GeoCoord,
} from '../lib/geo';
import { formatVND } from '../lib/tokens';
import type { MapBounds, MapMarkerItem } from '../components/BizboxMap';
import { slugify } from '../lib/router';

const BizboxMap = lazy(() =>
  import('../components/BizboxMap').then((m) => ({ default: m.BizboxMap }))
);

type NearMeFilter = 'all' | 'space' | 'service' | 'supplier' | 'rental';

interface DiscoveryRow extends MapMarkerItem {
  areaLabel: string;
  detailLabel: string;
  distanceKm: number;
}

export function NearMeView() {
  const { catalog, navigate } = useApp();
  const [cityId, setCityId] = useState<string>('hcmc');
  const [userCoord, setUserCoord] = useState<GeoCoord | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<NearMeFilter>('all');
  const [radiusKm, setRadiusKm] = useState<number>(15);
  const [restrictToBounds, setRestrictToBounds] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [mapBounds, setMapBounds] = useState<MapBounds | null>(null);

  const selectedCity = CITY_HUBS.find((c) => c.id === cityId) ?? CITY_HUBS[0];
  const referenceCenter = userCoord ?? selectedCity.center;

  const allItems = useMemo<DiscoveryRow[]>(() => {
    const rows: DiscoveryRow[] = [];

    catalog.spaces.forEach((sp, idx) => {
      const coord = getDemoSpaceCoord(sp.id, idx);
      rows.push({
        id: sp.id,
        title: sp.title,
        subtitle: `${sp.type} · ${sp.district} · ${sp.areaM2} m²`,
        priceLabel: sp.type === 'Meeting Room' ? `${Math.round(sp.monthlyRentVnd / 1000)}k/h` : `${(sp.monthlyRentVnd / 1_000_000).toFixed(1)}tr/th`,
        category: sp.instantBooking ? 'instant' : 'space',
        coord,
        isDemoCoord: true,
        href: `/space/${sp.id}`,
        areaLabel: sp.district,
        detailLabel: `${sp.capacityPeople} người · ${sp.areaM2} m²`,
        distanceKm: haversineDistanceKm(referenceCenter, coord),
      });
    });

    catalog.services.forEach((srv, idx) => {
      const coord = DEMO_ENTITY_COORDS[srv.id] ?? {
        lat: 10.778 + idx * 0.009,
        lng: 106.695 + (idx % 3) * 0.011,
      };
      rows.push({
        id: srv.id,
        title: srv.name,
        subtitle: `${srv.category} · ${srv.providerName}`,
        priceLabel: srv.basePriceVnd > 0 ? formatVND(srv.basePriceVnd) : 'Khảo sát',
        category: 'service',
        coord,
        isDemoCoord: true,
        href: `/services/${srv.id}`,
        areaLabel: srv.serviceAreas.slice(0, 2).join(', '),
        detailLabel: srv.slaNote,
        distanceKm: haversineDistanceKm(referenceCenter, coord),
      });
    });

    catalog.sellers.forEach((sel, idx) => {
      const coord = DEMO_ENTITY_COORDS[sel.id] ?? {
        lat: 10.752 + idx * 0.014,
        lng: 106.692 + idx * 0.008,
      };
      rows.push({
        id: sel.id,
        title: sel.name,
        subtitle: `${sel.sellerType} · ${sel.warehouseName}`,
        priceLabel: sel.verified ? 'Đã xác thực' : 'Chưa xác thực',
        category: 'supplier',
        coord,
        isDemoCoord: true,
        href: `/supplier/${slugify(sel.name)}`,
        areaLabel: sel.city,
        detailLabel: `Phản hồi ${sel.responseTime}`,
        distanceKm: haversineDistanceKm(referenceCenter, coord),
      });
    });

    catalog.rentals.slice(0, 2).forEach((r, idx) => {
      const coord = DEMO_ENTITY_COORDS[r.id] ?? {
        lat: 10.764 + idx * 0.011,
        lng: 106.688 + idx * 0.013,
      };
      rows.push({
        id: r.id,
        title: r.name,
        subtitle: `${r.category} · ${r.providerName}`,
        priceLabel: `${(r.monthlyRateVnd / 1_000_000).toFixed(2)}tr/th`,
        category: 'rental',
        coord,
        isDemoCoord: true,
        href: `/rental/${r.id}`,
        areaLabel: 'TP.HCM',
        detailLabel: `Sẵn ${r.availableQty} thiết bị`,
        distanceKm: haversineDistanceKm(referenceCenter, coord),
      });
    });

    return rows;
  }, [catalog.spaces, catalog.services, catalog.sellers, catalog.rentals, referenceCenter]);

  const filtered = useMemo(() => {
    return allItems
      .filter((item) => {
        if (categoryFilter === 'space' && item.category !== 'space' && item.category !== 'instant') return false;
        if (categoryFilter === 'service' && item.category !== 'service') return false;
        if (categoryFilter === 'supplier' && item.category !== 'supplier') return false;
        if (categoryFilter === 'rental' && item.category !== 'rental') return false;
        if (radiusKm < 50 && item.distanceKm > radiusKm) return false;
        if (restrictToBounds && mapBounds) {
          if (
            item.coord.lat > mapBounds.north ||
            item.coord.lat < mapBounds.south ||
            item.coord.lng > mapBounds.east ||
            item.coord.lng < mapBounds.west
          ) {
            return false;
          }
        }
        return true;
      })
      .sort((a, b) => a.distanceKm - b.distanceKm);
  }, [allItems, categoryFilter, radiusKm, restrictToBounds, mapBounds]);

  return (
    <div className="max-w-[1360px] mx-auto px-4 lg:px-6 py-8 space-y-6 pb-20">
      <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-semibold text-[#155EEF] inline-flex items-center gap-1.5">
            <Navigation className="w-3.5 h-3.5" />
            BIZBOX Gần tôi · Khám phá theo vị trí
          </p>
          <h1 className="text-2xl font-bold text-[#101828]">
            Tìm văn phòng, dịch vụ & nhà cung cấp gần bạn
          </h1>
          <p className="text-xs sm:text-sm text-[#475467]">
            Sử dụng bản đồ đường phố miễn phí OpenStreetMap (không yêu cầu khóa kết nối). Mọi khoảng cách đều tính theo <strong>đường chim bay</strong> và tọa độ mô phỏng xấp xỉ theo khu vực.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <select
            aria-label="Chọn khu vực trung tâm"
            value={cityId}
            onChange={(e) => {
              setCityId(e.target.value);
              setUserCoord(null);
            }}
            className="h-9 px-3 bg-[#F5F7FA] border border-[#D0D5DD] rounded-md font-medium text-[#101828]"
          >
            {CITY_HUBS.map((city) => (
              <option key={city.id} value={city.id}>
                {city.label}
              </option>
            ))}
          </select>
          <label className="inline-flex items-center gap-2 px-3 h-9 bg-[#F5F7FA] border border-[#D0D5DD] rounded-md text-[#475467]">
            <span>Bán kính:</span>
            <select
              value={radiusKm}
              onChange={(e) => setRadiusKm(Number(e.target.value))}
              className="bg-transparent font-semibold text-[#101828] focus:outline-none cursor-pointer"
            >
              <option value={3}>3 km</option>
              <option value={5}>5 km</option>
              <option value={10}>10 km</option>
              <option value={15}>15 km</option>
              <option value={25}>25 km</option>
              <option value={1000}>Toàn quốc</option>
            </select>
          </label>
        </div>
      </div>

      {/* Category segmented filter */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: 'all', label: 'Tất cả' },
            { id: 'space', label: 'Văn phòng & Phòng họp' },
            { id: 'service', label: 'Dịch vụ VP' },
            { id: 'supplier', label: 'Nhà cung cấp & Kho' },
            { id: 'rental', label: 'Thuê thiết bị' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setCategoryFilter(tab.id as NearMeFilter)}
              className={`h-9 px-3.5 text-xs font-medium rounded-md border transition-colors cursor-pointer whitespace-nowrap ${
                categoryFilter === tab.id
                  ? 'bg-[#155EEF] text-white border-[#155EEF]'
                  : 'bg-white text-[#475467] border-[#D0D5DD] hover:border-[#155EEF]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <label className="inline-flex items-center gap-2 text-xs text-[#475467] cursor-pointer">
          <input
            type="checkbox"
            checked={restrictToBounds}
            onChange={(e) => setRestrictToBounds(e.target.checked)}
          />
          <Filter className="w-3.5 h-3.5" />
          Chỉ hiện kết quả trong khung bản đồ
        </label>
      </div>

      {/* Split Map & List */}
      <div className="grid lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-7 lg:sticky lg:top-28">
          <Suspense
            fallback={
              <div className="h-[520px] bg-white border border-[#E4E7EC] rounded-lg biz-skeleton" />
            }
          >
            <BizboxMap
              markers={filtered}
              center={referenceCenter}
              zoom={selectedCity.defaultZoom}
              heightClass="h-[480px] lg:h-[560px]"
              activeId={activeId}
              onSelect={(m) => setActiveId(m.id)}
              onHover={setActiveId}
              onBoundsChange={setMapBounds}
              onUserLocation={(coord) => setUserCoord(coord)}
              radiusKm={radiusKm < 50 ? radiusKm : null}
              radiusCenter={referenceCenter}
            />
          </Suspense>
        </div>

        <div className="lg:col-span-5 space-y-3">
          <div className="flex items-center justify-between text-xs text-[#667085] px-1">
            <span>Hiển thị <strong className="text-[#101828] tabular-nums">{filtered.length}</strong> địa điểm gần {userCoord ? 'vị trí của bạn' : selectedCity.shortLabel}</span>
            <span>Sắp xếp: Gần nhất</span>
          </div>

          {filtered.length === 0 ? (
            <div className="bg-white border border-[#E4E7EC] rounded-lg p-8 text-center space-y-2">
              <MapPin className="w-6 h-6 text-[#667085] mx-auto" />
              <p className="text-sm font-semibold text-[#101828]">Không có kết quả trong bán kính đã chọn</p>
              <p className="text-xs text-[#667085]">Thử mở rộng bán kính lên 25 km hoặc chọn Toàn quốc.</p>
              <button
                type="button"
                onClick={() => {
                  setRadiusKm(1000);
                  setRestrictToBounds(false);
                }}
                className="mt-2 h-8 px-4 bg-[#155EEF] text-white text-xs font-medium rounded cursor-pointer"
              >
                Hiện toàn bộ địa điểm
              </button>
            </div>
          ) : (
            filtered.map((item) => {
              const isActive = activeId === item.id;
              return (
                <article
                  key={item.id}
                  onMouseEnter={() => setActiveId(item.id)}
                  onMouseLeave={() => setActiveId(null)}
                  className={`bg-white border rounded-lg p-4 transition-colors ${
                    isActive ? 'border-[#155EEF] bg-[#155EEF]/[0.02]' : 'border-[#E4E7EC]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[11px] font-medium text-[#155EEF]">
                        {item.category === 'instant'
                          ? 'Đặt phòng tức thì'
                          : item.category === 'space'
                          ? 'Mặt bằng VP'
                          : item.category === 'service'
                          ? 'Dịch vụ DN'
                          : item.category === 'rental'
                          ? 'Thuê thiết bị'
                          : 'Nhà cung cấp'}
                        {' · '}
                        {item.areaLabel}
                      </p>
                      <h2 className="text-sm font-bold text-[#101828] mt-0.5 leading-snug">{item.title}</h2>
                      <p className="text-xs text-[#667085] mt-1">{item.detailLabel}</p>
                    </div>
                    <span className="text-xs font-bold font-mono tabular-nums text-[#101828] whitespace-nowrap shrink-0">
                      {item.priceLabel}
                    </span>
                  </div>
                  <div className="mt-3 pt-2.5 border-t border-[#E4E7EC] flex items-center justify-between gap-2 text-[11px]">
                    <span className="text-[#475467] tabular-nums">
                      Cách ~{formatStraightLineKm(item.distanceKm)}
                    </span>
                    <button
                      type="button"
                      onClick={() => item.href && navigate(item.href)}
                      className="font-semibold text-[#155EEF] hover:underline inline-flex items-center gap-1 cursor-pointer"
                    >
                      Mở chi tiết
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                </article>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
