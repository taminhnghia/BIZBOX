/**
 * BIZBOX 360 V12.2 — Unified Office, Space & Equipment Rental Engine (Phases 211–215)
 *
 * Covers:
 * - All 14 commercial space & equipment categories
 * - Complete 12-stage rental workflow
 * - Hourly, daily, monthly & yearly pricing calculations with configurable utility/service charges
 * - Availability overlap & double-booking guard (paired with PostgreSQL exclusion constraint in migration)
 * - Landlord / Operator / Tenant / Broker dashboard views
 * - Broker attribution, commission estimation, Maker-Checker approval & dispute tracking
 * - Sandbox contract references for NESTRA, NESTRA Pro, NTrip & NTrip Pro (verifiedConnected: false)
 * - Payments & broker payouts strictly disabled in DEMO_MODE
 */
import type { Locale } from '../data/types';

export const OFFICE_SPACE_CATEGORIES = [
  'traditional_office',
  'serviced_office',
  'coworking_space',
  'virtual_office',
  'meeting_room',
  'training_room',
  'conference_venue',
  'showroom',
  'warehouse',
  'distribution_center',
  'factory_industrial',
  'commercial_premises',
  'office_equipment_rental',
  'furniture_event_rental',
] as const;

export type OfficeSpaceCategory = (typeof OFFICE_SPACE_CATEGORIES)[number];

export const OFFICE_CATEGORY_LABELS: Record<OfficeSpaceCategory, Record<Locale, string>> = {
  traditional_office: { vi: 'Văn phòng truyền thống', en: 'Traditional Office', zh: '传统办公室', ja: '賃貸オフィス', ko: '일반 사무실' },
  serviced_office: { vi: 'Văn phòng trọn gói', en: 'Serviced Office', zh: '服务式办公室', ja: 'サービスオフィス', ko: '서비스 오피스' },
  coworking_space: { vi: 'Không gian làm việc chung', en: 'Coworking Space', zh: '联合办公', ja: 'コワーキング', ko: '공유 오피스' },
  virtual_office: { vi: 'Văn phòng ảo', en: 'Virtual Office', zh: '虚拟办公室', ja: 'バーチャルオフィス', ko: '비상주 오피스' },
  meeting_room: { vi: 'Phòng họp', en: 'Meeting Room', zh: '会议室', ja: '会議室', ko: '회의실' },
  training_room: { vi: 'Phòng đào tạo', en: 'Training Room', zh: '培训室', ja: '研修室', ko: '교육장' },
  conference_venue: { vi: 'Hội trường và sự kiện', en: 'Conference & Event Venue', zh: '会议与活动场地', ja: '会議・イベント会場', ko: '콘퍼런스·행사장' },
  showroom: { vi: 'Không gian trưng bày', en: 'Showroom', zh: '展厅', ja: 'ショールーム', ko: '쇼룸' },
  warehouse: { vi: 'Kho hàng', en: 'Warehouse', zh: '仓库', ja: '倉庫', ko: '물류 창고' },
  distribution_center: { vi: 'Trung tâm phân phối', en: 'Distribution Center', zh: '分拨中心', ja: '配送センター', ko: '물류 센터' },
  factory_industrial: { vi: 'Nhà xưởng và khu công nghiệp', en: 'Factory & Industrial Space', zh: '厂房与工业用地', ja: '工場・産業スペース', ko: '공장 및 산업 공간' },
  commercial_premises: { vi: 'Mặt bằng thương mại', en: 'Commercial Premises', zh: '商业门面', ja: '商業テナント', ko: '상업 매장' },
  office_equipment_rental: { vi: 'Thuê thiết bị văn phòng', en: 'Office Equipment Rental', zh: '办公设备租赁', ja: 'オフィス機器レンタル', ko: '사무기기 렌탈' },
  furniture_event_rental: { vi: 'Thuê nội thất và thiết bị sự kiện', en: 'Furniture & Event Equipment Rental', zh: '家具与活动设备租赁', ja: '家具・イベント機材レンタル', ko: '가구·행사 장비 렌탈' },
};

export const RENTAL_WORKFLOW_STAGES = [
  'search',
  'compare',
  'availability_check',
  'viewing_requested',
  'quotation_received',
  'negotiation',
  'reserved',
  'contracted',
  'handover',
  'service_management',
  'renewal',
  'review',
] as const;

export type RentalWorkflowStage = (typeof RENTAL_WORKFLOW_STAGES)[number];

export type RentalBillingUnit = 'hourly' | 'daily' | 'monthly' | 'yearly';

export interface SpaceChargesConfig {
  depositMonths: number;
  serviceFeeVnd: number;
  electricityRateVnd: number;
  waterRateVnd: number;
  internetFeeVnd: number;
  parkingMotorbikeVnd: number;
  parkingCarVnd: number;
  otherFeeVnd: number;
}

export interface OfficeSpaceItem {
  id: string;
  orgId: string;
  title: string;
  category: OfficeSpaceCategory;
  city: string;
  district: string;
  areaM2: number;
  capacityPersons: number;
  facilities: string[];
  pricing: Partial<Record<RentalBillingUnit, number>>;
  charges: SpaceChargesConfig;
  landlordName: string;
  operatorName: string;
  sourceConnector: 'bizbox_native' | 'nestra_sandbox' | 'nestra_pro_sandbox' | 'ntrip_sandbox' | 'ntrip_pro_sandbox';
  externalConnected: false;
  defaultCommissionPct: number;
  isDemo: true;
}

export interface SpaceBookingRecord {
  id: string;
  spaceId: string;
  spaceTitle: string;
  tenantOrgId: string;
  landlordOrgId: string;
  billingUnit: RentalBillingUnit;
  startIso: string; // YYYY-MM-DD or ISO timestamp
  endIso: string;
  stage: RentalWorkflowStage;
  unitsCount: number;
  estimatedBaseVnd: number;
  estimatedFeesVnd: number;
  estimatedDepositVnd: number;
  estimatedTotalVnd: number;
  brokerId?: string;
  brokerName?: string;
  brokerCommissionPct?: number;
  brokerCommissionEstVnd: number;
  brokerStatus: 'none' | 'attributed' | 'approved' | 'disputed';
  approvedBy?: string;
  paymentEnabled: false;
  payoutEnabled: false;
  isDemo: true;
  createdAt: string;
}

export interface RentalCostEstimate {
  baseRentVnd: number;
  recurringChargesVnd: number;
  depositVnd: number;
  totalMoveInVnd: number;
  totalContractValueVnd: number;
}

export function calculateRentalEstimate(
  space: OfficeSpaceItem,
  unit: RentalBillingUnit,
  quantity: number
): RentalCostEstimate {
  const qty = Math.max(1, Math.floor(quantity));
  const rate =
    space.pricing[unit] ??
    space.pricing.monthly ??
    space.pricing.daily ??
    space.pricing.hourly ??
    space.pricing.yearly ??
    0;
  const baseRentVnd = rate * qty;

  const isShortTerm = unit === 'hourly' || unit === 'daily';
  const monthlyRecurring =
    space.charges.serviceFeeVnd +
    space.charges.internetFeeVnd +
    space.charges.otherFeeVnd;
  const recurringChargesVnd = isShortTerm ? space.charges.otherFeeVnd : monthlyRecurring * (unit === 'yearly' ? qty * 12 : qty);
  const monthlyBase = space.pricing.monthly ?? Math.round((space.pricing.yearly ?? 0) / 12);
  const depositVnd = isShortTerm ? Math.round(baseRentVnd * 0.2) : monthlyBase * space.charges.depositMonths;

  return {
    baseRentVnd,
    recurringChargesVnd,
    depositVnd,
    totalMoveInVnd: baseRentVnd + recurringChargesVnd + depositVnd,
    totalContractValueVnd: baseRentVnd + recurringChargesVnd,
  };
}

/**
 * Checks date/time interval overlap for the same spaceId, rejecting active double bookings.
 * Matches PostgreSQL EXCLUDE USING gist (space_id WITH =, tstzrange(start_at, end_at) WITH &&).
 */
export function hasBookingOverlap(
  existing: SpaceBookingRecord[],
  candidate: { spaceId: string; startIso: string; endIso: string; excludeBookingId?: string }
): SpaceBookingRecord | null {
  const startMs = Date.parse(candidate.startIso);
  const endMs = Date.parse(candidate.endIso);
  if (!Number.isFinite(startMs) || !Number.isFinite(endMs) || endMs <= startMs) {
    return null;
  }
  const activeStages: RentalWorkflowStage[] = [
    'reserved',
    'contracted',
    'handover',
    'service_management',
    'renewal',
  ];
  return (
    existing.find((b) => {
      if (b.id === candidate.excludeBookingId) return false;
      if (b.spaceId !== candidate.spaceId) return false;
      if (!activeStages.includes(b.stage)) return false;
      const bStart = Date.parse(b.startIso);
      const bEnd = Date.parse(b.endIso);
      return startMs < bEnd && endMs > bStart;
    }) ?? null
  );
}

const ALLOWED_RENTAL_TRANSITIONS: Record<RentalWorkflowStage, RentalWorkflowStage[]> = {
  search: ['compare'],
  compare: ['availability_check'],
  availability_check: ['viewing_requested', 'quotation_received'],
  viewing_requested: ['quotation_received'],
  quotation_received: ['negotiation', 'reserved'],
  negotiation: ['reserved', 'quotation_received'],
  reserved: ['contracted'],
  contracted: ['handover'],
  handover: ['service_management'],
  service_management: ['renewal', 'review'],
  renewal: ['contracted', 'review'],
  review: [],
};

export function createSpaceBookingAtomic(
  existing: SpaceBookingRecord[],
  space: OfficeSpaceItem,
  input: {
    id: string;
    tenantOrgId: string;
    billingUnit: RentalBillingUnit;
    startIso: string;
    endIso: string;
    unitsCount: number;
    brokerId?: string;
    brokerName?: string;
  }
): { ok: boolean; error?: string; code?: string; booking?: SpaceBookingRecord } {
  const sMs = Date.parse(input.startIso);
  const eMs = Date.parse(input.endIso);
  if (!Number.isFinite(sMs) || !Number.isFinite(eMs) || eMs <= sMs) {
    return { ok: false, code: 'INVALID_WINDOW', error: 'Khoảng thời gian đặt chỗ không hợp lệ (ngày kết thúc phải sau ngày bắt đầu).' };
  }
  const conflict = hasBookingOverlap(existing, {
    spaceId: space.id,
    startIso: input.startIso,
    endIso: input.endIso,
  });
  if (conflict) {
    return {
      ok: false,
      code: 'DOUBLE_BOOKING_CONFLICT',
      error: `Không gian đã có giữ chỗ ${conflict.id} trùng lịch (${conflict.startIso} → ${conflict.endIso}).`,
    };
  }
  const est = calculateRentalEstimate(space, input.billingUnit, input.unitsCount);
  const hasBroker = Boolean(input.brokerId?.trim());
  const commPct = hasBroker ? space.defaultCommissionPct : 0;
  const booking: SpaceBookingRecord = {
    id: input.id,
    spaceId: space.id,
    spaceTitle: space.title,
    tenantOrgId: input.tenantOrgId,
    landlordOrgId: space.orgId,
    billingUnit: input.billingUnit,
    startIso: input.startIso,
    endIso: input.endIso,
    stage: 'reserved',
    unitsCount: input.unitsCount,
    estimatedBaseVnd: est.baseRentVnd,
    estimatedFeesVnd: est.recurringChargesVnd,
    estimatedDepositVnd: est.depositVnd,
    estimatedTotalVnd: est.totalContractValueVnd,
    brokerId: input.brokerId,
    brokerName: input.brokerName,
    brokerCommissionPct: commPct,
    brokerCommissionEstVnd: Math.round((est.baseRentVnd * commPct) / 100),
    brokerStatus: hasBroker ? 'attributed' : 'none',
    paymentEnabled: false,
    payoutEnabled: false,
    isDemo: true,
    createdAt: new Date().toISOString(),
  };
  return { ok: true, booking };
}

export function transitionRentalStage(
  booking: SpaceBookingRecord,
  to: RentalWorkflowStage,
  existingBookings: SpaceBookingRecord[]
): { ok: boolean; error?: string; booking?: SpaceBookingRecord } {
  const allowed = ALLOWED_RENTAL_TRANSITIONS[booking.stage] || [];
  if (!allowed.includes(to)) {
    return { ok: false, error: `Không thể chuyển trạng thái thuê từ ${booking.stage} sang ${to}.` };
  }
  if (to === 'reserved') {
    const conflict = hasBookingOverlap(existingBookings, {
      spaceId: booking.spaceId,
      startIso: booking.startIso,
      endIso: booking.endIso,
      excludeBookingId: booking.id,
    });
    if (conflict) {
      return { ok: false, error: `Phát hiện trùng lịch với giữ chỗ ${conflict.id}.` };
    }
  }
  return { ok: true, booking: { ...booking, stage: to } };
}

export function approveBrokerCommission(
  booking: SpaceBookingRecord,
  approverActorId: string,
  requesterActorId: string
): { ok: boolean; error?: string; booking?: SpaceBookingRecord } {
  if (booking.brokerStatus !== 'attributed') {
    return { ok: false, error: 'Chỉ phê duyệt được hoa hồng ở trạng thái attributed.' };
  }
  if (approverActorId === requesterActorId || approverActorId === booking.brokerId) {
    return { ok: false, error: 'Nguyên tắc Maker-Checker: môi giới hoặc người đề xuất không thể tự duyệt hoa hồng.' };
  }
  return {
    ok: true,
    booking: { ...booking, brokerStatus: 'approved', approvedBy: approverActorId },
  };
}

export function disputeBrokerCommission(booking: SpaceBookingRecord): SpaceBookingRecord {
  return { ...booking, brokerStatus: 'disputed' };
}

const stdCharges = (service: number, depositMonths = 2): SpaceChargesConfig => ({
  depositMonths,
  serviceFeeVnd: service,
  electricityRateVnd: 4_000,
  waterRateVnd: 18_000,
  internetFeeVnd: 500_000,
  parkingMotorbikeVnd: 180_000,
  parkingCarVnd: 1_800_000,
  otherFeeVnd: 0,
});

export const DEMO_OFFICE_SPACES: OfficeSpaceItem[] = [
  { id: 'spc-demo-01', orgId: 'org-landlord-1', title: '[DEMO] Văn phòng hạng B Nguyễn Huệ — 180m²', category: 'traditional_office', city: 'TP.HCM', district: 'Quận 1', areaM2: 180, capacityPersons: 35, facilities: ['Điều hòa trung tâm', 'Thang máy tốc độ cao', 'PCCC chuẩn', 'Bảo vệ 24/7'], pricing: { monthly: 78_000_000, yearly: 890_000_000 }, charges: stdCharges(10_800_000, 3), landlordName: 'Chủ đầu tư Mẫu Q1 (DEMO)', operatorName: 'Ban quản lý Tòa nhà (DEMO)', sourceConnector: 'nestra_sandbox', externalConnected: false, defaultCommissionPct: 5, isDemo: true },
  { id: 'spc-demo-02', orgId: 'org-landlord-1', title: '[DEMO] Văn phòng trọn gói 12 chỗ — Lê Duẩn', category: 'serviced_office', city: 'TP.HCM', district: 'Quận 1', areaM2: 45, capacityPersons: 12, facilities: ['Bàn ghế sẵn', 'Lễ tân', 'Pantry trà cà phê', 'Wi-Fi doanh nghiệp'], pricing: { monthly: 32_000_000, yearly: 360_000_000 }, charges: stdCharges(0, 2), landlordName: 'Đơn vị vận hành VP Mẫu (DEMO)', operatorName: 'VinaOffice Demo Operator', sourceConnector: 'nestra_pro_sandbox', externalConnected: false, defaultCommissionPct: 8, isDemo: true },
  { id: 'spc-demo-03', orgId: 'org-landlord-2', title: '[DEMO] Coworking Pass linh hoạt — Cầu Giấy', category: 'coworking_space', city: 'Hà Nội', district: 'Cầu Giấy', areaM2: 300, capacityPersons: 80, facilities: ['Phone booth', 'Khu vực thảo luận', 'Máy in dùng chung', 'Café'], pricing: { daily: 180_000, monthly: 2_800_000 }, charges: stdCharges(0, 1), landlordName: 'Coworking Hub Mẫu HN (DEMO)', operatorName: 'Coworking Operator (DEMO)', sourceConnector: 'nestra_sandbox', externalConnected: false, defaultCommissionPct: 10, isDemo: true },
  { id: 'spc-demo-04', orgId: 'org-landlord-2', title: '[DEMO] Văn phòng ảo địa chỉ ĐKKD — Ba Đình', category: 'virtual_office', city: 'Hà Nội', district: 'Ba Đình', areaM2: 0, capacityPersons: 0, facilities: ['Địa chỉ đăng ký kinh doanh', 'Nhận thư từ', 'Số giờ phòng họp miễn phí'], pricing: { monthly: 650_000, yearly: 6_900_000 }, charges: stdCharges(0, 1), landlordName: 'Đơn vị dịch vụ VP Mẫu (DEMO)', operatorName: 'Operator Ba Đình (DEMO)', sourceConnector: 'bizbox_native', externalConnected: false, defaultCommissionPct: 12, isDemo: true },
  { id: 'spc-demo-05', orgId: 'org-landlord-1', title: '[DEMO] Phòng họp điều hành 16 khách — Quận 3', category: 'meeting_room', city: 'TP.HCM', district: 'Quận 3', areaM2: 40, capacityPersons: 16, facilities: ['Màn hình 85"', 'Polycom hội nghị', 'Bảng kính', 'Trà nước'], pricing: { hourly: 450_000, daily: 2_900_000 }, charges: stdCharges(0, 0), landlordName: 'Trung tâm VP Mẫu Q3 (DEMO)', operatorName: 'Operator Q3 (DEMO)', sourceConnector: 'ntrip_sandbox', externalConnected: false, defaultCommissionPct: 8, isDemo: true },
  { id: 'spc-demo-06', orgId: 'org-landlord-3', title: '[DEMO] Phòng đào tạo 50 học viên — Hải Châu', category: 'training_room', city: 'Đà Nẵng', district: 'Hải Châu', areaM2: 95, capacityPersons: 50, facilities: ['Máy chiếu HD', 'Âm thanh không dây', 'Bàn xếp lớp học', 'Check-in lobby'], pricing: { hourly: 650_000, daily: 4_200_000 }, charges: stdCharges(0, 0), landlordName: 'Trung tâm Hội thảo Mẫu ĐN (DEMO)', operatorName: 'ĐN Venue Operator (DEMO)', sourceConnector: 'ntrip_pro_sandbox', externalConnected: false, defaultCommissionPct: 7, isDemo: true },
  { id: 'spc-demo-07', orgId: 'org-landlord-1', title: '[DEMO] Hội trường sự kiện 300 khách — Thủ Đức', category: 'conference_venue', city: 'TP.HCM', district: 'TP. Thủ Đức', areaM2: 420, capacityPersons: 300, facilities: ['Màn hình LED', 'Sân khấu module', 'Phòng VIP', 'Bãi xe ô tô'], pricing: { daily: 28_000_000, hourly: 4_500_000 }, charges: stdCharges(2_500_000, 0), landlordName: 'Tổ hợp Sự kiện Mẫu (DEMO)', operatorName: 'Venue Pro Operator (DEMO)', sourceConnector: 'ntrip_pro_sandbox', externalConnected: false, defaultCommissionPct: 6, isDemo: true },
  { id: 'spc-demo-08', orgId: 'org-landlord-1', title: '[DEMO] Showroom mặt tiền trưng bày — Quận 7', category: 'showroom', city: 'TP.HCM', district: 'Quận 7', areaM2: 240, capacityPersons: 60, facilities: ['Mặt kính lớn', 'Trần cao 4.8m', 'Đèn rọi sản phẩm', 'Bãi đỗ xe'], pricing: { monthly: 95_000_000, yearly: 1_080_000_000 }, charges: stdCharges(6_000_000, 3), landlordName: 'Chủ mặt bằng Mẫu Q7 (DEMO)', operatorName: 'PM Q7 (DEMO)', sourceConnector: 'nestra_pro_sandbox', externalConnected: false, defaultCommissionPct: 5, isDemo: true },
  { id: 'spc-demo-09', orgId: 'org-landlord-4', title: '[DEMO] Kho tiêu chuẩn PCCC 1.200m² — Sóng Thần', category: 'warehouse', city: 'Bình Dương', district: 'Dĩ An', areaM2: 1200, capacityPersons: 20, facilities: ['Chiều cao 9m', 'Nền chịu tải 3 tấn/m²', 'Dock container', 'Bảo vệ 24/7'], pricing: { monthly: 108_000_000, yearly: 1_240_000_000 }, charges: stdCharges(8_000_000, 3), landlordName: 'Kho vận Mẫu BD (DEMO)', operatorName: 'Warehouse Ops (DEMO)', sourceConnector: 'nestra_sandbox', externalConnected: false, defaultCommissionPct: 4, isDemo: true },
  { id: 'spc-demo-10', orgId: 'org-landlord-4', title: '[DEMO] Trung tâm phân phối 2.500m² — Đình Vũ', category: 'distribution_center', city: 'Hải Phòng', district: 'Hải An', areaM2: 2500, capacityPersons: 45, facilities: ['4 cửa dock', 'Khu lạnh nhẹ', 'WMS ready', 'Cân xe'], pricing: { monthly: 245_000_000, yearly: 2_820_000_000 }, charges: stdCharges(18_000_000, 3), landlordName: 'Logistics Park Mẫu HP (DEMO)', operatorName: 'DC Ops HP (DEMO)', sourceConnector: 'nestra_pro_sandbox', externalConnected: false, defaultCommissionPct: 4, isDemo: true },
  { id: 'spc-demo-11', orgId: 'org-landlord-4', title: '[DEMO] Nhà xưởng công nghiệp nhẹ 1.800m² — VSIP', category: 'factory_industrial', city: 'Bình Dương', district: 'Thuận An', areaM2: 1800, capacityPersons: 120, facilities: ['Điện 3 pha 560kVA', 'Xử lý nước thải KCN', 'Văn phòng 150m²'], pricing: { monthly: 198_000_000, yearly: 2_280_000_000 }, charges: stdCharges(12_000_000, 4), landlordName: 'KCN Mẫu BD (DEMO)', operatorName: 'Industrial PM (DEMO)', sourceConnector: 'nestra_pro_sandbox', externalConnected: false, defaultCommissionPct: 4, isDemo: true },
  { id: 'spc-demo-12', orgId: 'org-landlord-3', title: '[DEMO] Mặt bằng thương mại góc phố — Ninh Kiều', category: 'commercial_premises', city: 'Cần Thơ', district: 'Ninh Kiều', areaM2: 140, capacityPersons: 40, facilities: ['2 mặt tiền', 'Phù hợp F&B/Showroom', 'Hợp đồng dài hạn'], pricing: { monthly: 42_000_000, yearly: 480_000_000 }, charges: stdCharges(2_000_000, 3), landlordName: 'Chủ nhà Mẫu CT (DEMO)', operatorName: 'CT Retail PM (DEMO)', sourceConnector: 'bizbox_native', externalConnected: false, defaultCommissionPct: 6, isDemo: true },
  { id: 'spc-demo-13', orgId: 'org-landlord-2', title: '[DEMO] Gói thuê máy photocopy A3 màu + mực', category: 'office_equipment_rental', city: 'TP.HCM', district: 'Tân Bình', areaM2: 0, capacityPersons: 0, facilities: ['5.000 bản/tháng', 'Đổi máy lỗi 4h', 'Lắp đặt miễn phí'], pricing: { monthly: 1_850_000, yearly: 19_900_000 }, charges: stdCharges(0, 1), landlordName: 'Đơn vị thuê TB Mẫu (DEMO)', operatorName: 'Equipment Fleet (DEMO)', sourceConnector: 'bizbox_native', externalConnected: false, defaultCommissionPct: 8, isDemo: true },
  { id: 'spc-demo-14', orgId: 'org-landlord-1', title: '[DEMO] Bộ thuê bàn ghế hội nghị + âm thanh 100 khách', category: 'furniture_event_rental', city: 'Hà Nội', district: 'Nam Từ Liêm', areaM2: 0, capacityPersons: 100, facilities: ['100 ghế banquet', '10 bàn tròn', '2 loa kéo + 4 micro'], pricing: { daily: 6_500_000, hourly: 1_200_000 }, charges: stdCharges(0, 0), landlordName: 'Event Rental Mẫu HN (DEMO)', operatorName: 'Event Gear Ops (DEMO)', sourceConnector: 'ntrip_sandbox', externalConnected: false, defaultCommissionPct: 9, isDemo: true },
];

export const INITIAL_DEMO_BOOKINGS: SpaceBookingRecord[] = [
  {
    id: 'BKG-DEMO-001',
    spaceId: 'spc-demo-05',
    spaceTitle: '[DEMO] Phòng họp điều hành 16 khách — Quận 3',
    tenantOrgId: 'org-namviet',
    landlordOrgId: 'org-landlord-1',
    billingUnit: 'daily',
    startIso: '2027-01-20',
    endIso: '2027-01-22',
    stage: 'reserved',
    unitsCount: 2,
    estimatedBaseVnd: 5_800_000,
    estimatedFeesVnd: 0,
    estimatedDepositVnd: 1_160_000,
    estimatedTotalVnd: 5_800_000,
    brokerId: 'brk-demo-01',
    brokerName: 'Môi giới DN Mẫu (DEMO)',
    brokerCommissionPct: 8,
    brokerCommissionEstVnd: 464_000,
    brokerStatus: 'attributed',
    paymentEnabled: false,
    payoutEnabled: false,
    isDemo: true,
    createdAt: '2026-12-22T09:00:00.000Z',
  },
  {
    id: 'BKG-DEMO-002',
    spaceId: 'spc-demo-01',
    spaceTitle: '[DEMO] Văn phòng hạng B Nguyễn Huệ — 180m²',
    tenantOrgId: 'org-namviet',
    landlordOrgId: 'org-landlord-1',
    billingUnit: 'yearly',
    startIso: '2027-02-01',
    endIso: '2028-01-31',
    stage: 'negotiation',
    unitsCount: 1,
    estimatedBaseVnd: 890_000_000,
    estimatedFeesVnd: 135_600_000,
    estimatedDepositVnd: 234_000_000,
    estimatedTotalVnd: 1_025_600_000,
    brokerId: 'brk-demo-02',
    brokerName: 'Sàn Môi giới VP Mẫu (DEMO)',
    brokerCommissionPct: 5,
    brokerCommissionEstVnd: 44_500_000,
    brokerStatus: 'attributed',
    paymentEnabled: false,
    payoutEnabled: false,
    isDemo: true,
    createdAt: '2026-12-22T14:00:00.000Z',
  },
];
