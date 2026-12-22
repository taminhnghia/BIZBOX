import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Crosshair, Maximize2, Minimize2, RotateCcw, AlertTriangle } from 'lucide-react';
import type { GeoCoord } from '../lib/geo';
import { buildExternalDirectionsUrl } from '../lib/geo';

export interface MapMarkerItem {
  id: string;
  title: string;
  subtitle?: string;
  badgeText?: string;
  priceLabel?: string;
  category: 'space' | 'instant' | 'supplier' | 'service' | 'rental';
  coord: GeoCoord;
  isDemoCoord?: boolean;
  href?: string;
}

export interface MapBounds {
  north: number;
  south: number;
  east: number;
  west: number;
}

interface BizboxMapProps {
  markers: MapMarkerItem[];
  center?: GeoCoord;
  zoom?: number;
  heightClass?: string;
  activeId?: string | null;
  onSelect?: (marker: MapMarkerItem) => void;
  onHover?: (id: string | null) => void;
  onBoundsChange?: (bounds: MapBounds) => void;
  onUserLocation?: (coord: GeoCoord) => void;
  radiusKm?: number | null;
  radiusCenter?: GeoCoord | null;
  showControls?: boolean;
  ariaLabel?: string;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

const MARKER_COLORS: Record<MapMarkerItem['category'], { bg: string; border: string; text: string }> = {
  space: { bg: '#155EEF', border: '#104BC4', text: '#FFFFFF' },
  instant: { bg: '#FF7500', border: '#E06600', text: '#FFFFFF' },
  supplier: { bg: '#101828', border: '#0C111D', text: '#FFFFFF' },
  service: { bg: '#067647', border: '#054F31', text: '#FFFFFF' },
  rental: { bg: '#344054', border: '#1D2939', text: '#FFFFFF' },
};

export function BizboxMap({
  markers,
  center = { lat: 10.7769, lng: 106.7009 },
  zoom = 12,
  heightClass = 'h-[420px]',
  activeId = null,
  onSelect,
  onHover,
  onBoundsChange,
  onUserLocation,
  radiusKm = null,
  radiusCenter = null,
  showControls = true,
  ariaLabel = 'Bản đồ khám phá địa điểm BIZBOX',
}: BizboxMapProps) {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const mapElRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);
  const radiusLayerRef = useRef<L.Circle | null>(null);
  const userMarkerRef = useRef<L.CircleMarker | null>(null);
  const onSelectRef = useRef(onSelect);
  const onHoverRef = useRef(onHover);
  const onBoundsRef = useRef(onBoundsChange);
  const tileErrorsRef = useRef(0);

  const [tileFailed, setTileFailed] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [clusterMode, setClusterMode] = useState(true);
  const [listMode, setListMode] = useState(false);
  const [geoMessage, setGeoMessage] = useState<string | null>(null);

  onSelectRef.current = onSelect;
  onHoverRef.current = onHover;
  onBoundsRef.current = onBoundsChange;

  // Initialize Leaflet map once
  useEffect(() => {
    if (!mapElRef.current || mapRef.current) return;

    const map = L.map(mapElRef.current, {
      center: [center.lat, center.lng],
      zoom,
      zoomControl: true,
      scrollWheelZoom: false,
      attributionControl: true,
    });

    const tileLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors',
    });

    tileLayer.on('tileerror', () => {
      tileErrorsRef.current += 1;
      if (tileErrorsRef.current >= 3) {
        setTileFailed(true);
      }
    });

    tileLayer.on('tileload', () => {
      if (tileErrorsRef.current > 0) {
        tileErrorsRef.current = 0;
        setTileFailed(false);
      }
    });

    tileLayer.addTo(map);

    const group = L.layerGroup().addTo(map);
    layerGroupRef.current = group;
    mapRef.current = map;

    const emitBounds = () => {
      if (!onBoundsRef.current) return;
      const b = map.getBounds();
      onBoundsRef.current({
        north: b.getNorth(),
        south: b.getSouth(),
        east: b.getEast(),
        west: b.getWest(),
      });
    };

    map.on('moveend', emitBounds);
    map.on('zoomend', emitBounds);

    const resizeObserver = new ResizeObserver(() => {
      map.invalidateSize({ animate: false });
    });
    resizeObserver.observe(mapElRef.current);

    const timer = window.setTimeout(() => {
      map.invalidateSize({ animate: false });
      emitBounds();
    }, 120);

    return () => {
      window.clearTimeout(timer);
      resizeObserver.disconnect();
      map.off('moveend', emitBounds);
      map.off('zoomend', emitBounds);
      map.remove();
      mapRef.current = null;
      layerGroupRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Re-center when center/zoom props change
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    map.setView([center.lat, center.lng], zoom, { animate: true });
  }, [center.lat, center.lng, zoom]);

  // Sync markers whenever markers or activeId change
  useEffect(() => {
    const map = mapRef.current;
    const group = layerGroupRef.current;
    if (!map || !group) return;

    group.clearLayers();

    // V10 Phase 118: Optional lightweight grid clustering when >= 6 markers
    const renderItems: { marker: MapMarkerItem; count: number }[] = [];
    if (clusterMode && markers.length >= 6) {
      const buckets = new Map<string, MapMarkerItem[]>();
      markers.forEach((m) => {
        const key = `${Math.round(m.coord.lat * 50)}_${Math.round(m.coord.lng * 50)}`;
        const arr = buckets.get(key) || [];
        arr.push(m);
        buckets.set(key, arr);
      });
      buckets.forEach((items) => {
        renderItems.push({ marker: items[0], count: items.length });
      });
    } else {
      markers.forEach((m) => renderItems.push({ marker: m, count: 1 }));
    }

    renderItems.forEach(({ marker: m, count }) => {
      const palette = MARKER_COLORS[m.category];
      const isActive = activeId === m.id;
      const isCluster = count > 1;
      const label = isCluster ? `${count} điểm` : escapeHtml(m.priceLabel || m.badgeText || '•');

      const icon = L.divIcon({
        className: 'biz-leaflet-pin-wrap',
        html: `<div class="biz-leaflet-pin ${isActive ? 'is-active' : ''}" style="background:${isCluster ? '#101828' : isActive ? '#101828' : palette.bg};border-color:${isCluster ? '#FF7500' : isActive ? '#FF7500' : palette.border};color:${palette.text};">${label}</div>`,
        iconSize: [0, 0],
        iconAnchor: [0, 0],
      });

      const marker = L.marker([m.coord.lat, m.coord.lng], { icon });
      const directionsUrl = buildExternalDirectionsUrl(m.coord, m.title);

      const popupHtml = `
        <div style="font-family:'Be Vietnam Pro',sans-serif;min-width:190px;max-width:250px;">
          <div style="font-size:12px;font-weight:700;color:#101828;line-height:1.35;">${isCluster ? `Cụm ${count} địa điểm quanh ${escapeHtml(m.title)}` : escapeHtml(m.title)}</div>
          ${m.subtitle ? `<div style="font-size:11px;color:#475467;margin-top:3px;">${escapeHtml(m.subtitle)}</div>` : ''}
          ${m.priceLabel && !isCluster ? `<div style="font-size:12px;font-weight:700;color:#155EEF;margin-top:5px;font-variant-numeric:tabular-nums;">${escapeHtml(m.priceLabel)}</div>` : ''}
          <div style="margin-top:6px;padding-top:6px;border-top:1px solid #E4E7EC;display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:10px;color:#667085;">
            <span>${m.isDemoCoord !== false ? 'Tọa độ khu vực (DEMO)' : 'Vị trí đã xác nhận'}</span>
            <a href="${directionsUrl}" target="_blank" rel="noopener noreferrer" style="color:#155EEF;font-weight:600;text-decoration:none;">Mở OSM</a>
          </div>
        </div>
      `;

      marker.bindPopup(popupHtml, { offset: [0, -14], closeButton: true });

      marker.on('click', () => {
        if (isCluster) {
          map.setView([m.coord.lat, m.coord.lng], Math.min(16, map.getZoom() + 2), { animate: true });
        }
        onSelectRef.current?.(m);
      });
      marker.on('mouseover', () => {
        onHoverRef.current?.(m.id);
      });
      marker.on('mouseout', () => {
        onHoverRef.current?.(null);
      });

      marker.addTo(group);
    });
  }, [markers, activeId, clusterMode]);

  // Draw optional straight-line search radius circle
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (radiusLayerRef.current) {
      map.removeLayer(radiusLayerRef.current);
      radiusLayerRef.current = null;
    }

    if (radiusKm && radiusKm > 0 && radiusCenter) {
      radiusLayerRef.current = L.circle([radiusCenter.lat, radiusCenter.lng], {
        radius: radiusKm * 1000,
        color: '#155EEF',
        weight: 1.5,
        fillColor: '#155EEF',
        fillOpacity: 0.08,
        dashArray: '5 5',
      }).addTo(map);
    }
  }, [radiusKm, radiusCenter]);

  // Trigger map size recalculation when fullscreen toggle changes
  useEffect(() => {
    const timer = window.setTimeout(() => {
      mapRef.current?.invalidateSize({ animate: false });
    }, 100);
    return () => window.clearTimeout(timer);
  }, [isExpanded]);

  const handleResetView = () => {
    const map = mapRef.current;
    if (!map) return;
    if (markers.length === 0) {
      map.setView([center.lat, center.lng], zoom, { animate: true });
      return;
    }
    const bounds = L.latLngBounds(markers.map((m) => [m.coord.lat, m.coord.lng] as [number, number]));
    map.fitBounds(bounds, { padding: [36, 36], maxZoom: 14 });
  };

  const handleLocateMe = () => {
    if (!navigator.geolocation) {
      setGeoMessage('Trình duyệt không hỗ trợ định vị. Bạn có thể chọn quận/thành phố ở bộ lọc.');
      return;
    }
    setGeoMessage('Đang yêu cầu quyền vị trí...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coord = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setGeoMessage('Đã định vị khu vực của bạn (khoảng cách hiển thị theo đường chim bay).');
        const map = mapRef.current;
        if (map) {
          if (userMarkerRef.current) map.removeLayer(userMarkerRef.current);
          userMarkerRef.current = L.circleMarker([coord.lat, coord.lng], {
            radius: 7,
            color: '#FFFFFF',
            weight: 2,
            fillColor: '#155EEF',
            fillOpacity: 1,
          }).addTo(map);
          map.setView([coord.lat, coord.lng], 13, { animate: true });
        }
        onUserLocation?.(coord);
      },
      () => {
        setGeoMessage('Chưa được cấp quyền vị trí. Đang hiển thị trung tâm khu vực đã chọn.');
      },
      { timeout: 6000 }
    );
  };

  return (
    <div
      ref={wrapperRef}
      className={
        isExpanded
          ? 'fixed inset-4 z-[70] bg-white border border-[#D0D5DD] rounded-lg shadow-2xl flex flex-col overflow-hidden'
          : 'relative bg-white border border-[#E4E7EC] rounded-lg overflow-hidden'
      }
    >
      {/* Top map toolbar */}
      {showControls && (
        <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 border-b border-[#E4E7EC] bg-white text-[11px]">
          <div className="flex flex-wrap items-center gap-3 text-[#475467]">
            <span className="font-semibold text-[#101828]">Bản đồ OpenStreetMap</span>
            <span className="text-[#D0D5DD]">·</span>
            <span className="tabular-nums">{markers.length} điểm ghim</span>
            <span className="hidden sm:inline text-[#667085]">· Tọa độ khu vực (DEMO)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setClusterMode((v) => !v)}
              className={`h-7 px-2 border rounded cursor-pointer ${clusterMode ? 'border-[#155EEF] text-[#155EEF] bg-[#EFF8FF]' : 'border-[#D0D5DD] text-[#475467]'}`}
              title="Gom cụm điểm ghim"
            >
              Cụm: {clusterMode ? 'Bật' : 'Tắt'}
            </button>
            <button
              type="button"
              onClick={() => setListMode((v) => !v)}
              className={`h-7 px-2 border rounded cursor-pointer ${listMode ? 'border-[#101828] bg-[#101828] text-white' : 'border-[#D0D5DD] text-[#475467]'}`}
              title="Chế độ danh sách dễ tiếp cận"
            >
              {listMode ? 'Bản đồ' : 'Danh sách'}
            </button>
            <button
              type="button"
              onClick={handleLocateMe}
              className="h-7 px-2.5 border border-[#D0D5DD] rounded text-[#101828] hover:border-[#155EEF] inline-flex items-center gap-1 cursor-pointer"
              title="Dùng vị trí hiện tại"
            >
              <Crosshair className="w-3 h-3 text-[#155EEF]" />
              <span className="hidden sm:inline">Gần tôi</span>
            </button>
            <button
              type="button"
              onClick={handleResetView}
              className="h-7 px-2.5 border border-[#D0D5DD] rounded text-[#101828] hover:border-[#155EEF] inline-flex items-center gap-1 cursor-pointer"
              title="Căn chỉnh toàn bộ điểm ghim"
            >
              <RotateCcw className="w-3 h-3" />
              <span className="hidden sm:inline">Vừa khung</span>
            </button>
            <button
              type="button"
              onClick={() => setIsExpanded((v) => !v)}
              className="h-7 px-2 border border-[#D0D5DD] rounded text-[#101828] hover:border-[#155EEF] inline-flex items-center cursor-pointer"
              aria-label={isExpanded ? 'Thu nhỏ bản đồ' : 'Mở rộng bản đồ'}
            >
              {isExpanded ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>
      )}

      {/* Map canvas + Accessible List Fallback */}
      <div className={`relative w-full ${isExpanded ? 'flex-1 min-h-[360px]' : heightClass}`}>
        <div ref={mapElRef} className={`w-full h-full z-0 ${listMode ? 'invisible' : 'visible'}`} aria-label={ariaLabel} />

        {listMode && (
          <div className="absolute inset-0 z-[460] bg-white overflow-y-auto divide-y divide-[#E4E7EC] p-3">
            {markers.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => onSelectRef.current?.(m)}
                className="w-full text-left py-2.5 px-2 hover:bg-[#F5F7FA] flex items-center justify-between gap-2 text-xs cursor-pointer"
              >
                <div>
                  <p className="font-bold text-[#101828]">{m.title}</p>
                  {m.subtitle && <p className="text-[11px] text-[#667085]">{m.subtitle}</p>}
                </div>
                <span className="font-mono text-[10px] text-[#155EEF] shrink-0">
                  {m.coord.lat.toFixed(3)}, {m.coord.lng.toFixed(3)}
                </span>
              </button>
            ))}
          </div>
        )}

        {tileFailed && (
          <div className="absolute inset-x-3 top-3 z-[450] bg-[#FFF4E5] border border-[#FDB022] rounded-md px-3 py-2 flex items-start gap-2 text-xs text-[#7A2E0E]">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>
              Không thể tải nền bản đồ đường phố lúc này (kết nối mạng hoặc máy chủ bản đồ đang bị hạn chế). Danh sách địa điểm bên cạnh vẫn hoạt động đầy đủ.
            </span>
          </div>
        )}
      </div>

      {/* Geolocation status or legend footer */}
      <div className="px-3 py-2 border-t border-[#E4E7EC] bg-[#F5F7FA] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#475467]">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1">
            <span className="inline-block w-2.5 h-2.5 rounded-sm bg-[#155EEF]" /> Văn phòng
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="inline-block w-2.5 h-2.5 rounded-sm bg-[#FF7500]" /> Đặt ngay
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="inline-block w-2.5 h-2.5 rounded-sm bg-[#067647]" /> Dịch vụ
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="inline-block w-2.5 h-2.5 rounded-sm bg-[#101828]" /> Nhà cung cấp
          </span>
        </div>
        {geoMessage ? (
          <span className="text-[#155EEF] font-medium">{geoMessage}</span>
        ) : (
          <span className="text-[#667085]">Không yêu cầu API key · Attribution: © OpenStreetMap</span>
        )}
      </div>
    </div>
  );
}
