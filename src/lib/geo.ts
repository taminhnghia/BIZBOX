export interface GeoCoord {
  lat: number;
  lng: number;
}

export interface CityHub {
  id: string;
  label: string;
  shortLabel: string;
  center: GeoCoord;
  defaultZoom: number;
}

export const CITY_HUBS: CityHub[] = [
  { id: 'hcmc', label: 'TP. Hồ Chí Minh', shortLabel: 'TP.HCM', center: { lat: 10.7769, lng: 106.7009 }, defaultZoom: 12 },
  { id: 'hcmc-q1', label: 'Quận 1, TP.HCM', shortLabel: 'Quận 1', center: { lat: 10.7722, lng: 106.7044 }, defaultZoom: 14 },
  { id: 'hcmc-q3', label: 'Quận 3, TP.HCM', shortLabel: 'Quận 3', center: { lat: 10.7775, lng: 106.6873 }, defaultZoom: 14 },
  { id: 'hcmc-q7', label: 'Quận 7, TP.HCM', shortLabel: 'Quận 7', center: { lat: 10.7289, lng: 106.7185 }, defaultZoom: 14 },
  { id: 'hcmc-td', label: 'TP. Thủ Đức', shortLabel: 'Thủ Đức', center: { lat: 10.8698, lng: 106.7623 }, defaultZoom: 13 },
  { id: 'hanoi', label: 'Hà Nội', shortLabel: 'Hà Nội', center: { lat: 21.0285, lng: 105.8542 }, defaultZoom: 12 },
  { id: 'danang', label: 'Đà Nẵng', shortLabel: 'Đà Nẵng', center: { lat: 16.0544, lng: 108.2022 }, defaultZoom: 12 },
];

/**
 * Computes straight-line (great-circle) distance in kilometers using Haversine formula.
 * Note: This is NOT driving/routing distance.
 */
export function haversineDistanceKm(a: GeoCoord, b: GeoCoord): number {
  const R = 6371;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);

  const sinDLat = Math.sin(dLat / 2);
  const sinDLng = Math.sin(dLng / 2);
  const h = sinDLat * sinDLat + Math.cos(lat1) * Math.cos(lat2) * sinDLng * sinDLng;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}

export function formatStraightLineKm(km: number): string {
  if (!Number.isFinite(km)) return '—';
  if (km < 1) return `${Math.round(km * 1000)} m (đường chim bay)`;
  return `${km.toFixed(1)} km (đường chim bay)`;
}

/**
 * Approximate area-level DEMO coordinates mapped to seeded space/entity IDs.
 * Never presented as verified exact building geolocation.
 */
export const DEMO_SPACE_COORDS: Record<string, GeoCoord> = {
  'sp-q1-saigon': { lat: 10.7717, lng: 106.7044 },
  'sp-q3-trad': { lat: 10.7773, lng: 106.6897 },
  'sp-q7-meeting': { lat: 10.7289, lng: 106.7186 },
  'sp-td-warehouse': { lat: 10.8698, lng: 106.7623 },
};

export const DEMO_ENTITY_COORDS: Record<string, GeoCoord> = {
  'sel-ergo-official': { lat: 10.7336, lng: 106.7059 },
  'sel-anphat-factory': { lat: 10.9038, lng: 106.7574 },
  'sel-hanoi-trading': { lat: 21.0456, lng: 105.8752 },
  'sel-circular': { lat: 10.8492, lng: 106.7719 },
  'srv-clean-daily': { lat: 10.7812, lng: 106.6991 },
  'srv-ac-maint': { lat: 10.7931, lng: 106.6788 },
  'srv-it-helpdesk': { lat: 10.7689, lng: 106.6821 },
  'srv-interior': { lat: 10.7752, lng: 106.7099 },
  'srv-moving': { lat: 10.8012, lng: 106.7215 },
  'srv-accounting': { lat: 10.7745, lng: 106.6948 },
  'rnt-copier-a3': { lat: 10.7662, lng: 106.6955 },
};

export function getDemoSpaceCoord(spaceId: string, fallbackIndex = 0): GeoCoord {
  if (DEMO_SPACE_COORDS[spaceId]) return DEMO_SPACE_COORDS[spaceId];
  return {
    lat: 10.7769 + (fallbackIndex % 3) * 0.012 - 0.01,
    lng: 106.7009 + (fallbackIndex % 4) * 0.014 - 0.015,
  };
}

export function buildExternalDirectionsUrl(coord: GeoCoord, label?: string): string {
  const q = encodeURIComponent(`${coord.lat.toFixed(5)},${coord.lng.toFixed(5)}`);
  const note = label ? `&mlat=${coord.lat.toFixed(5)}&mlon=${coord.lng.toFixed(5)}` : '';
  return `https://www.openstreetmap.org/?mlat=${coord.lat.toFixed(5)}&mlon=${coord.lng.toFixed(5)}#map=16/${coord.lat.toFixed(5)}/${coord.lng.toFixed(5)}${note ? '' : `&q=${q}`}`;
}
