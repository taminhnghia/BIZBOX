/**
 * BIZBOX 360 V12.2 — Community, Events & Social Impact Engine (Phases 219–220)
 *
 * Covers:
 * - All 15 community & business event program types (pure vi/en/zh/ja labels)
 * - 8-stage lifecycle: proposal -> approval -> publication -> registration -> participation -> evidence_verification -> impact_reporting -> feedback
 * - 5 roles: organizer, sponsor, participant, volunteer, partner
 * - Capacity enforcement, QR check-in token verification & attendance confirmation
 * - Blood donation strict rule: zero medical records & zero financial incentives
 * - Outdoor route distinction: demo_route_not_official vs official_approved_route
 * - Non-financial community contribution recognition (no auto cash rewards)
 */
import type { Locale } from '../data/types';

export const COMMUNITY_EVENT_TYPES = [
  'business_networking_day',
  'mega_day',
  'matching_conference',
  'trade_exhibition',
  'factory_visit',
  'entrepreneurship_workshop',
  'business_training',
  'community_cleanup',
  'charity_run',
  'marathon',
  'corporate_sports_festival',
  'blood_donation',
  'environmental_protection',
  'community_volunteering',
  'csr_initiative',
] as const;

export type CommunityEventType = (typeof COMMUNITY_EVENT_TYPES)[number];

export const COMMUNITY_EVENT_TYPE_LABELS: Record<CommunityEventType, Record<Locale, string>> = {
  business_networking_day: { vi: 'Ngày hội kết nối doanh nghiệp', en: 'Business Networking Day', zh: '商业交流日', ja: 'ビジネス交流会', ko: '비즈니스 네트워킹 데이' },
  mega_day: { vi: 'Ngày hội lớn BIZBOX', en: 'BIZBOX Mega Day', zh: 'BIZBOX 盛典日', ja: 'BIZBOX メガデー', ko: 'BIZBOX 메가 데이' },
  matching_conference: { vi: 'Hội nghị giao thương', en: 'Business matching conference', zh: '商贸对接大会', ja: 'ビジネスマッチング会議', ko: '비즈니스 매칭 콘퍼런스' },
  trade_exhibition: { vi: 'Triển lãm thương mại', en: 'Trade exhibition', zh: '贸易展览会', ja: '貿易展示会', ko: '무역 박람회' },
  factory_visit: { vi: 'Tham quan nhà máy', en: 'Factory visit', zh: '工厂参观', ja: '工場見学会', ko: '공장 방문' },
  entrepreneurship_workshop: { vi: 'Hội thảo khởi nghiệp', en: 'Entrepreneurship workshop', zh: '创业研讨会', ja: '起業ワークショップ', ko: '창업 워크숍' },
  business_training: { vi: 'Đào tạo doanh nghiệp', en: 'Business training', zh: '企业培训', ja: '企業研修', ko: '기업 교육' },
  community_cleanup: { vi: 'Dọn dẹp vệ sinh cộng đồng', en: 'Community cleanup campaign', zh: '社区清洁行动', ja: '地域清掃活動', ko: '지역 정화 활동' },
  charity_run: { vi: 'Chạy bộ gây quỹ thiện nguyện', en: 'Charity running event', zh: '公益慈善跑', ja: 'チャリティラン', ko: '자선 러닝 행사' },
  marathon: { vi: 'Giải chạy đường dài', en: 'Marathon event', zh: '马拉松赛事', ja: 'マラソン大会', ko: '마라톤 대회' },
  corporate_sports_festival: { vi: 'Hội thao doanh nghiệp', en: 'Corporate sports festival', zh: '企业运动会', ja: '企業スポーツ祭', ko: '기업 체육대회' },
  blood_donation: { vi: 'Hiến máu tình nguyện', en: 'Blood donation campaign', zh: '无偿献血活动', ja: '献血キャンペーン', ko: '헌혈 캠페인' },
  environmental_protection: { vi: 'Bảo vệ môi trường', en: 'Environmental protection program', zh: '环境保护项目', ja: '環境保全プログラム', ko: '환경 보호 프로그램' },
  community_volunteering: { vi: 'Tình nguyện cộng đồng', en: 'Community volunteering', zh: '社区志愿服务', ja: '地域ボランティア', ko: '지역 자원봉사' },
  csr_initiative: { vi: 'Trách nhiệm xã hội doanh nghiệp', en: 'Social responsibility initiative', zh: '企业社会责任倡议', ja: '社会貢献イニシアチブ', ko: '사회 공헌 이니셔티브' },
};

export const EVENT_LIFECYCLE_V2_STAGES = [
  'proposal',
  'approval',
  'publication',
  'registration',
  'participation',
  'evidence_verification',
  'impact_reporting',
  'feedback',
] as const;

export type EventLifecycleV2Stage = (typeof EVENT_LIFECYCLE_V2_STAGES)[number];

export type EventRoleV2 = 'organizer' | 'sponsor' | 'participant' | 'volunteer' | 'partner';

export interface CommunityEventV2 {
  id: string;
  orgId: string;
  title: string;
  type: CommunityEventType;
  stage: EventLifecycleV2Stage;
  date: string;
  city: string;
  capacity: number;
  registeredCount: number;
  checkedInCount: number;
  sponsorPackages: string[];
  routeStatus?: 'demo_route_not_official' | 'official_approved_route';
  medicalRecordsCollected: false;
  financialIncentiveAllowed: boolean;
  autoCashRewardEnabled: false;
  qrCheckinSecretTag: string;
  impactSummary?: string;
  isDemo: true;
}

export function validateEventCompliance(ev: {
  type: CommunityEventType;
  collectsMedicalRecords?: boolean;
  offersFinancialIncentive?: boolean;
  routeStatus?: 'demo_route_not_official' | 'official_approved_route';
}): { ok: boolean; errors: string[] } {
  const errors: string[] = [];
  if (ev.type === 'blood_donation') {
    if (ev.collectsMedicalRecords) {
      errors.push('BLOOD_DONATION_MEDICAL_DATA_FORBIDDEN');
    }
    if (ev.offersFinancialIncentive) {
      errors.push('BLOOD_DONATION_INCENTIVE_FORBIDDEN');
    }
  }
  if ((ev.type === 'marathon' || ev.type === 'charity_run') && !ev.routeStatus) {
    errors.push('OUTDOOR_ROUTE_STATUS_REQUIRED');
  }
  return { ok: errors.length === 0, errors };
}

const ALLOWED_EVENT_TRANSITIONS: Record<EventLifecycleV2Stage, EventLifecycleV2Stage[]> = {
  proposal: ['approval'],
  approval: ['publication'],
  publication: ['registration'],
  registration: ['participation'],
  participation: ['evidence_verification'],
  evidence_verification: ['impact_reporting'],
  impact_reporting: ['feedback'],
  feedback: [],
};

export function transitionEventStageV2(
  ev: CommunityEventV2,
  to: EventLifecycleV2Stage,
  checkerId?: string,
  makerId?: string
): { ok: boolean; error?: string; event?: CommunityEventV2 } {
  const allowed = ALLOWED_EVENT_TRANSITIONS[ev.stage] || [];
  if (!allowed.includes(to)) {
    return { ok: false, error: 'INVALID_EVENT_TRANSITION' };
  }
  if (to === 'approval' && checkerId && makerId && checkerId === makerId) {
    return { ok: false, error: 'SELF_APPROVAL_BLOCKED' };
  }
  return { ok: true, event: { ...ev, stage: to } };
}

export function registerForEventV2(ev: CommunityEventV2): { ok: boolean; status: 'confirmed' | 'waitlisted'; event: CommunityEventV2 } {
  if (ev.registeredCount < ev.capacity) {
    return {
      ok: true,
      status: 'confirmed',
      event: { ...ev, registeredCount: ev.registeredCount + 1 },
    };
  }
  return { ok: true, status: 'waitlisted', event: ev };
}

export function verifyQrCheckin(
  ev: CommunityEventV2,
  presentedTag: string
): { ok: boolean; event?: CommunityEventV2 } {
  if (!presentedTag || presentedTag.trim() !== ev.qrCheckinSecretTag) {
    return { ok: false };
  }
  return {
    ok: true,
    event: { ...ev, checkedInCount: Math.min(ev.registeredCount, ev.checkedInCount + 1) },
  };
}

export const DEMO_COMMUNITY_EVENTS_V2: CommunityEventV2[] = [
  { id: 'ev2-01', orgId: 'org-namviet', title: '[DEMO] Ngày hội kết nối B2B TP.HCM 2027', type: 'business_networking_day', stage: 'registration', date: '2027-01-18', city: 'TP.HCM', capacity: 120, registeredCount: 48, checkedInCount: 0, sponsorPackages: ['Đồng hành', 'Gian hàng'], medicalRecordsCollected: false, financialIncentiveAllowed: false, autoCashRewardEnabled: false, qrCheckinSecretTag: 'QR-DEMO-EV01', isDemo: true },
  { id: 'ev2-02', orgId: 'org-namviet', title: '[DEMO] Ngày hội lớn BIZBOX 2027', type: 'mega_day', stage: 'publication', date: '2027-05-20', city: 'TP.HCM', capacity: 500, registeredCount: 112, checkedInCount: 0, sponsorPackages: ['Kim cương', 'Vàng', 'Bạc'], medicalRecordsCollected: false, financialIncentiveAllowed: false, autoCashRewardEnabled: false, qrCheckinSecretTag: 'QR-DEMO-EV02', isDemo: true },
  { id: 'ev2-03', orgId: 'org-namviet', title: '[DEMO] Hội nghị kết nối cung ứng miền Bắc', type: 'matching_conference', stage: 'registration', date: '2027-02-12', city: 'Hà Nội', capacity: 200, registeredCount: 75, checkedInCount: 0, sponsorPackages: ['Bàn giao thương'], medicalRecordsCollected: false, financialIncentiveAllowed: false, autoCashRewardEnabled: false, qrCheckinSecretTag: 'QR-DEMO-EV03', isDemo: true },
  { id: 'ev2-04', orgId: 'org-namviet', title: '[DEMO] Triển lãm thiết bị văn phòng số', type: 'trade_exhibition', stage: 'publication', date: '2027-03-08', city: 'TP.HCM', capacity: 400, registeredCount: 95, checkedInCount: 0, sponsorPackages: ['Gian hàng tiêu chuẩn'], medicalRecordsCollected: false, financialIncentiveAllowed: false, autoCashRewardEnabled: false, qrCheckinSecretTag: 'QR-DEMO-EV04', isDemo: true },
  { id: 'ev2-05', orgId: 'org-namviet', title: '[DEMO] Tham quan nhà máy sản xuất Bình Dương', type: 'factory_visit', stage: 'registration', date: '2027-02-22', city: 'Bình Dương', capacity: 40, registeredCount: 22, checkedInCount: 0, sponsorPackages: ['Đoàn doanh nghiệp'], medicalRecordsCollected: false, financialIncentiveAllowed: false, autoCashRewardEnabled: false, qrCheckinSecretTag: 'QR-DEMO-EV05', isDemo: true },
  { id: 'ev2-06', orgId: 'org-namviet', title: '[DEMO] Hội thảo khởi nghiệp & quản trị dòng tiền', type: 'entrepreneurship_workshop', stage: 'registration', date: '2027-01-28', city: 'Đà Nẵng', capacity: 80, registeredCount: 36, checkedInCount: 0, sponsorPackages: ['Học liệu'], medicalRecordsCollected: false, financialIncentiveAllowed: false, autoCashRewardEnabled: false, qrCheckinSecretTag: 'QR-DEMO-EV06', isDemo: true },
  { id: 'ev2-07', orgId: 'org-namviet', title: '[DEMO] Đào tạo thu mua B2B chuẩn hóa', type: 'business_training', stage: 'approval', date: '2027-02-15', city: 'Hà Nội', capacity: 60, registeredCount: 15, checkedInCount: 0, sponsorPackages: ['Tài trợ khóa học'], medicalRecordsCollected: false, financialIncentiveAllowed: false, autoCashRewardEnabled: false, qrCheckinSecretTag: 'QR-DEMO-EV07', isDemo: true },
  { id: 'ev2-08', orgId: 'org-namviet', title: '[DEMO] Chiến dịch làm sạch công viên đô thị', type: 'community_cleanup', stage: 'registration', date: '2027-03-21', city: 'TP.HCM', capacity: 150, registeredCount: 64, checkedInCount: 0, sponsorPackages: ['Dụng cụ xanh'], medicalRecordsCollected: false, financialIncentiveAllowed: false, autoCashRewardEnabled: false, qrCheckinSecretTag: 'QR-DEMO-EV08', isDemo: true },
  { id: 'ev2-09', orgId: 'org-namviet', title: '[DEMO] Chạy bộ thiện nguyện mùa xuân', type: 'charity_run', stage: 'publication', date: '2027-04-05', city: 'Đà Nẵng', capacity: 300, registeredCount: 118, checkedInCount: 0, sponsorPackages: ['Nước uống', 'Áo chạy'], routeStatus: 'demo_route_not_official', medicalRecordsCollected: false, financialIncentiveAllowed: false, autoCashRewardEnabled: false, qrCheckinSecretTag: 'QR-DEMO-EV09', isDemo: true },
  { id: 'ev2-10', orgId: 'org-namviet', title: '[DEMO] Giải chạy doanh nghiệp ven sông', type: 'marathon', stage: 'proposal', date: '2027-09-12', city: 'TP.HCM', capacity: 800, registeredCount: 0, checkedInCount: 0, sponsorPackages: ['Chặng tiếp nước'], routeStatus: 'demo_route_not_official', medicalRecordsCollected: false, financialIncentiveAllowed: false, autoCashRewardEnabled: false, qrCheckinSecretTag: 'QR-DEMO-EV10', isDemo: true },
  { id: 'ev2-11', orgId: 'org-namviet', title: '[DEMO] Hiến máu tình nguyện khối doanh nghiệp', type: 'blood_donation', stage: 'registration', date: '2027-02-26', city: 'TP.HCM', capacity: 200, registeredCount: 72, checkedInCount: 0, sponsorPackages: ['Hỗ trợ hậu cần phi tiền mặt'], medicalRecordsCollected: false, financialIncentiveAllowed: false, autoCashRewardEnabled: false, qrCheckinSecretTag: 'QR-DEMO-EV11', isDemo: true },
  { id: 'ev2-12', orgId: 'org-namviet', title: '[DEMO] Hội thao kết nối liên doanh nghiệp', type: 'corporate_sports_festival', stage: 'publication', date: '2027-06-14', city: 'Hải Phòng', capacity: 250, registeredCount: 80, checkedInCount: 0, sponsorPackages: ['Sân bãi'], medicalRecordsCollected: false, financialIncentiveAllowed: false, autoCashRewardEnabled: false, qrCheckinSecretTag: 'QR-DEMO-EV12', isDemo: true },
];
