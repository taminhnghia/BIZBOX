/**
 * BIZBOX 360 V12.2 — Revenue Engine 2.0 & Fund Governance Ledgers (Phases 221–223)
 *
 * Consolidates revenue simulations across 10 configurable streams and 4 separate simulated fund ledgers:
 * - Strict duplicate revenue recognition prevention (eventId uniqueness)
 * - Editable allocation scenario defaulting to 50 / 20 / 5 / 3 / 2 / 20 (strictly sums to 100%)
 * - Dual-control Maker-Checker approval for allocation changes & ledger entries
 * - Zero real money collection, pooling, donations, MLM, or automatic payouts
 */
import type { Locale } from '../data/types';

export const REVENUE_STREAM_CODES = [
  'marketplace_commission',
  'membership_subscription',
  'brand_storefront',
  'advertising_sponsorship',
  'office_brokerage',
  'trade_matching',
  'event_sponsorship',
  'digital_services',
  'bi_subscription',
  'logistics_fulfillment',
] as const;

export type RevenueStreamCode = (typeof REVENUE_STREAM_CODES)[number];

export const REVENUE_STREAM_LABELS: Record<RevenueStreamCode, Record<Locale, string>> = {
  marketplace_commission: { vi: 'Hoa hồng sàn thương mại', en: 'Marketplace commissions', zh: '平台交易佣金', ja: '取引手数料', ko: '거래 수수료' },
  membership_subscription: { vi: 'Gói thành viên doanh nghiệp', en: 'Membership subscriptions', zh: '企业会员订阅', ja: '法人会員サブスク', ko: '기업 멤버십 구독' },
  brand_storefront: { vi: 'Gian hàng thương hiệu cao cấp', en: 'Premium brand storefronts', zh: '品牌旗舰店', ja: '公式ブランド出店', ko: '프리미엄 브랜드 스토어' },
  advertising_sponsorship: { vi: 'Quảng cáo và tài trợ', en: 'Advertising and sponsorship', zh: '广告与赞助', ja: '広告・スポンサー', ko: '광고 및 후원' },
  office_brokerage: { vi: 'Môi giới cho thuê văn phòng', en: 'Office rental brokerage', zh: '办公租赁经纪', ja: 'オフィス賃貸仲介', ko: '사무실 임대 중개' },
  trade_matching: { vi: 'Dịch vụ kết nối giao thương', en: 'Trade matching services', zh: '商贸撮合服务', ja: '商談マッチング', ko: '비즈니스 매칭 서비스' },
  event_sponsorship: { vi: 'Sự kiện và tài trợ', en: 'Event participation and sponsorship', zh: '活动票务与赞助', ja: 'イベント・協賛', ko: '행사 참가 및 후원' },
  digital_services: { vi: 'Dịch vụ doanh nghiệp số', en: 'Digital business services', zh: '数字化企业服务', ja: 'デジタル業務支援', ko: '디지털 기업 서비스' },
  bi_subscription: { vi: 'Gói phân tích dữ liệu', en: 'Business intelligence subscriptions', zh: '商业智能订阅', ja: '分析ツール契約', ko: '경영 분석 구독' },
  logistics_fulfillment: { vi: 'Phí vận chuyển và hoàn tất đơn', en: 'Logistics and fulfillment fees', zh: '物流与履约费用', ja: '物流・出荷代行', ko: '물류 및 이행 수수료' },
};

export interface SimulatedRevenueEntry {
  id: string;
  recognitionKey: string; // Prevents duplicate revenue recognition
  stream: RevenueStreamCode;
  businessUnit: string;
  segment: string;
  category: string;
  region: string;
  channel: string;
  grossVnd: number;
  refundsVnd: number;
  directCostVnd: number;
  operatingCostVnd: number;
  simulatedOnly: true;
  createdAt: string;
}

export interface RevenueSummaryMetrics {
  grossRevenueVnd: number;
  refundsVnd: number;
  netRevenueVnd: number;
  directCostVnd: number;
  grossMarginVnd: number;
  grossMarginPct: number;
  operatingCostVnd: number;
  contributionMarginVnd: number;
  estimatedProfitVnd: number;
  simulatedOnly: true;
}

export function recognizeSimulatedRevenue(
  existing: SimulatedRevenueEntry[],
  incoming: SimulatedRevenueEntry
): { ok: boolean; error?: string; entries: SimulatedRevenueEntry[] } {
  const dup = existing.find((e) => e.recognitionKey === incoming.recognitionKey);
  if (dup) {
    return { ok: false, error: 'DUPLICATE_REVENUE_RECOGNITION', entries: existing };
  }
  if (incoming.grossVnd < 0 || incoming.refundsVnd < 0 || incoming.directCostVnd < 0 || incoming.operatingCostVnd < 0) {
    return { ok: false, error: 'NEGATIVE_AMOUNT_INVALID', entries: existing };
  }
  return { ok: true, entries: [incoming, ...existing] };
}

export function summarizeSimulatedRevenue(entries: SimulatedRevenueEntry[]): RevenueSummaryMetrics {
  const grossRevenueVnd = entries.reduce((s, e) => s + e.grossVnd, 0);
  const refundsVnd = entries.reduce((s, e) => s + e.refundsVnd, 0);
  const netRevenueVnd = Math.max(0, grossRevenueVnd - refundsVnd);
  const directCostVnd = entries.reduce((s, e) => s + e.directCostVnd, 0);
  const operatingCostVnd = entries.reduce((s, e) => s + e.operatingCostVnd, 0);
  const grossMarginVnd = netRevenueVnd - directCostVnd;
  const grossMarginPct = netRevenueVnd > 0 ? Math.round((grossMarginVnd / netRevenueVnd) * 1000) / 10 : 0;
  const contributionMarginVnd = grossMarginVnd;
  const estimatedProfitVnd = grossMarginVnd - operatingCostVnd;
  return {
    grossRevenueVnd,
    refundsVnd,
    netRevenueVnd,
    directCostVnd,
    grossMarginVnd,
    grossMarginPct,
    operatingCostVnd,
    contributionMarginVnd,
    estimatedProfitVnd,
    simulatedOnly: true,
  };
}

export interface FundAllocationScenario {
  operatingActivitiesPct: number;
  platformDevelopmentPct: number;
  reserveFundPct: number;
  recognitionRewardsPct: number;
  communityCsrPct: number;
  unallocatedSurplusPct: number;
}

export const DEFAULT_ILLUSTRATIVE_ALLOCATION: FundAllocationScenario = {
  operatingActivitiesPct: 50,
  platformDevelopmentPct: 20,
  reserveFundPct: 5,
  recognitionRewardsPct: 3,
  communityCsrPct: 2,
  unallocatedSurplusPct: 20,
};

export function validateAllocationScenario(s: FundAllocationScenario): { valid: boolean; totalPct: number } {
  const vals = [
    s.operatingActivitiesPct,
    s.platformDevelopmentPct,
    s.reserveFundPct,
    s.recognitionRewardsPct,
    s.communityCsrPct,
    s.unallocatedSurplusPct,
  ];
  if (vals.some((v) => !Number.isFinite(v) || v < 0 || v > 100)) {
    return { valid: false, totalPct: Number.NaN };
  }
  const totalPct = Math.round(vals.reduce((a, b) => a + b, 0) * 100) / 100;
  return { valid: totalPct === 100, totalPct };
}

export const FUND_LEDGER_IDS = [
  'operating_reserve',
  'recognition_rewards',
  'community_development',
  'social_impact_csr',
] as const;

export type FundLedgerId = (typeof FUND_LEDGER_IDS)[number];

export const FUND_LEDGER_LABELS: Record<FundLedgerId, Record<Locale, string>> = {
  operating_reserve: { vi: 'Quỹ dự phòng vận hành', en: 'Operating reserve fund', zh: '运营准备金账本', ja: '運営準備基金台帳', ko: '운영 예비 기금' },
  recognition_rewards: { vi: 'Quỹ ghi nhận và khen thưởng', en: 'Business recognition and rewards fund', zh: '表彰与激励基金账本', ja: '表彰・報酬基金台帳', ko: '인정 및 포상 기금' },
  community_development: { vi: 'Quỹ phát triển cộng đồng', en: 'Community development fund', zh: '社区发展基金账本', ja: '地域開発基金台帳', ko: '커뮤니티 발전 기금' },
  social_impact_csr: { vi: 'Quỹ tác động xã hội', en: 'Social impact and CSR fund', zh: '社会影响与公益基金账本', ja: '社会貢献基金台帳', ko: '사회 공헌 기금' },
};

export interface SimulatedFundLedgerEntry {
  id: string;
  ledgerId: FundLedgerId;
  period: string;
  amountVnd: number;
  makerActorId: string;
  checkerActorId?: string;
  evidenceRef: string;
  status: 'draft' | 'approved_simulated' | 'rejected';
  mlmForbidden: true;
  realPayoutEnabled: false;
  createdAt: string;
}

export function approveFundLedgerEntry(
  entry: SimulatedFundLedgerEntry,
  checkerActorId: string
): { ok: boolean; error?: string; entry?: SimulatedFundLedgerEntry } {
  if (!checkerActorId.trim()) return { ok: false, error: 'CHECKER_REQUIRED' };
  if (checkerActorId.trim().toLowerCase() === entry.makerActorId.trim().toLowerCase()) {
    return { ok: false, error: 'SELF_APPROVAL_BLOCKED' };
  }
  if (!entry.evidenceRef.trim()) {
    return { ok: false, error: 'EVIDENCE_REQUIRED' };
  }
  return {
    ok: true,
    entry: { ...entry, status: 'approved_simulated', checkerActorId },
  };
}

export function computeSimulatedAllocationAmounts(netRevenueVnd: number, scenario: FundAllocationScenario) {
  const check = validateAllocationScenario(scenario);
  if (!check.valid || netRevenueVnd < 0) {
    throw new Error('INVALID_ALLOCATION_OR_REVENUE');
  }
  const operating = Math.round((netRevenueVnd * scenario.operatingActivitiesPct) / 100);
  const platform = Math.round((netRevenueVnd * scenario.platformDevelopmentPct) / 100);
  const reserve = Math.round((netRevenueVnd * scenario.reserveFundPct) / 100);
  const rewards = Math.round((netRevenueVnd * scenario.recognitionRewardsPct) / 100);
  const community = Math.round((netRevenueVnd * scenario.communityCsrPct) / 100);
  const unallocated = netRevenueVnd - (operating + platform + reserve + rewards + community);
  return {
    operating,
    platform,
    reserve,
    rewards,
    community,
    unallocated,
    reconciledExact: operating + platform + reserve + rewards + community + unallocated === netRevenueVnd,
  };
}

export const DEMO_REVENUE_ENTRIES_V2: SimulatedRevenueEntry[] = [
  { id: 'rev-01', recognitionKey: 'SIM-2026-12-01', stream: 'marketplace_commission', businessUnit: 'Marketplace', segment: 'SME', category: 'Office Furniture', region: 'TP.HCM', channel: 'Direct', grossVnd: 185_000_000, refundsVnd: 5_000_000, directCostVnd: 22_000_000, operatingCostVnd: 35_000_000, simulatedOnly: true, createdAt: '2026-12-20T09:00:00.000Z' },
  { id: 'rev-02', recognitionKey: 'SIM-2026-12-02', stream: 'membership_subscription', businessUnit: 'Platform', segment: 'Enterprise', category: 'SaaS', region: 'Hà Nội', channel: 'Sales', grossVnd: 120_000_000, refundsVnd: 0, directCostVnd: 12_000_000, operatingCostVnd: 28_000_000, simulatedOnly: true, createdAt: '2026-12-20T10:00:00.000Z' },
  { id: 'rev-03', recognitionKey: 'SIM-2026-12-03', stream: 'brand_storefront', businessUnit: 'Mall', segment: 'Brand', category: 'IT', region: 'TP.HCM', channel: 'Direct', grossVnd: 90_000_000, refundsVnd: 0, directCostVnd: 10_000_000, operatingCostVnd: 15_000_000, simulatedOnly: true, createdAt: '2026-12-20T11:00:00.000Z' },
  { id: 'rev-04', recognitionKey: 'SIM-2026-12-04', stream: 'advertising_sponsorship', businessUnit: 'Media', segment: 'Brand', category: 'Marketing', region: 'Toàn quốc', channel: 'Partner', grossVnd: 75_000_000, refundsVnd: 0, directCostVnd: 8_000_000, operatingCostVnd: 12_000_000, simulatedOnly: true, createdAt: '2026-12-21T09:00:00.000Z' },
  { id: 'rev-05', recognitionKey: 'SIM-2026-12-05', stream: 'office_brokerage', businessUnit: 'Space', segment: 'SME', category: 'Real Estate', region: 'TP.HCM', channel: 'Broker', grossVnd: 140_000_000, refundsVnd: 0, directCostVnd: 45_000_000, operatingCostVnd: 20_000_000, simulatedOnly: true, createdAt: '2026-12-21T10:00:00.000Z' },
  { id: 'rev-06', recognitionKey: 'SIM-2026-12-06', stream: 'trade_matching', businessUnit: 'Trade', segment: 'Exporter', category: 'Manufacturing', region: 'Bình Dương', channel: 'Sales', grossVnd: 65_000_000, refundsVnd: 2_000_000, directCostVnd: 9_000_000, operatingCostVnd: 14_000_000, simulatedOnly: true, createdAt: '2026-12-21T11:00:00.000Z' },
  { id: 'rev-07', recognitionKey: 'SIM-2026-12-07', stream: 'event_sponsorship', businessUnit: 'Community', segment: 'Association', category: 'Events', region: 'Đà Nẵng', channel: 'Direct', grossVnd: 80_000_000, refundsVnd: 0, directCostVnd: 32_000_000, operatingCostVnd: 16_000_000, simulatedOnly: true, createdAt: '2026-12-22T09:00:00.000Z' },
  { id: 'rev-08', recognitionKey: 'SIM-2026-12-08', stream: 'digital_services', businessUnit: 'Services', segment: 'SME', category: 'Technology', region: 'Hà Nội', channel: 'Partner', grossVnd: 58_000_000, refundsVnd: 0, directCostVnd: 16_000_000, operatingCostVnd: 11_000_000, simulatedOnly: true, createdAt: '2026-12-22T10:00:00.000Z' },
  { id: 'rev-09', recognitionKey: 'SIM-2026-12-09', stream: 'bi_subscription', businessUnit: 'Data', segment: 'Enterprise', category: 'Analytics', region: 'TP.HCM', channel: 'Direct', grossVnd: 52_000_000, refundsVnd: 0, directCostVnd: 7_000_000, operatingCostVnd: 10_000_000, simulatedOnly: true, createdAt: '2026-12-22T11:00:00.000Z' },
  { id: 'rev-10', recognitionKey: 'SIM-2026-12-10', stream: 'logistics_fulfillment', businessUnit: 'Logistics', segment: 'Wholesale', category: 'Fulfillment', region: 'Hải Phòng', channel: 'Partner', grossVnd: 95_000_000, refundsVnd: 3_000_000, directCostVnd: 44_000_000, operatingCostVnd: 18_000_000, simulatedOnly: true, createdAt: '2026-12-22T12:00:00.000Z' },
];

export const INITIAL_DEMO_FUND_LEDGERS: SimulatedFundLedgerEntry[] = [
  { id: 'FLED-001', ledgerId: 'operating_reserve', period: '2026-Q4', amountVnd: 47_500_000, makerActorId: 'finance-maker', evidenceRef: 'DOC-SIM-Q4-RES', status: 'draft', mlmForbidden: true, realPayoutEnabled: false, createdAt: '2026-12-22T15:00:00.000Z' },
  { id: 'FLED-002', ledgerId: 'recognition_rewards', period: '2026-Q4', amountVnd: 28_500_000, makerActorId: 'finance-maker', checkerActorId: 'finance-checker', evidenceRef: 'DOC-SIM-Q4-RWD', status: 'approved_simulated', mlmForbidden: true, realPayoutEnabled: false, createdAt: '2026-12-22T15:10:00.000Z' },
  { id: 'FLED-003', ledgerId: 'community_development', period: '2026-Q4', amountVnd: 11_400_000, makerActorId: 'finance-maker', evidenceRef: 'DOC-SIM-Q4-COM', status: 'draft', mlmForbidden: true, realPayoutEnabled: false, createdAt: '2026-12-22T15:20:00.000Z' },
  { id: 'FLED-004', ledgerId: 'social_impact_csr', period: '2026-Q4', amountVnd: 7_600_000, makerActorId: 'finance-maker', checkerActorId: 'finance-checker', evidenceRef: 'DOC-SIM-Q4-CSR', status: 'approved_simulated', mlmForbidden: true, realPayoutEnabled: false, createdAt: '2026-12-22T15:30:00.000Z' },
];
