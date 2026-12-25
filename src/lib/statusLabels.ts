/**
 * BIZBOX 360 V13.1 — Localized Status, Channel, Role & Workflow Label Registry
 *
 * Strictly separates internal business status enums (never modified or broken)
 * from pure native 5-language UI display labels (vi, en, zh, ja, ko).
 */
import type { Locale, ChannelType } from '../data/types';

export type LocaleTextMap = Record<Locale, string>;

const FALLBACK_UNKNOWN: LocaleTextMap = {
  vi: 'Chưa xác định',
  en: 'Unspecified',
  zh: '未指定',
  ja: '未指定',
  ko: '미지정',
};

function resolveMap(
  registry: Record<string, LocaleTextMap>,
  code: string | null | undefined,
  locale: Locale
): string {
  const key = (code || '').trim().toLowerCase();
  const entry = registry[key];
  if (!entry) return FALLBACK_UNKNOWN[locale] ?? FALLBACK_UNKNOWN.vi;
  return entry[locale] ?? entry.vi;
}

/** Order & Sub-Order Fulfillment Statuses */
export const ORDER_STATUS_LABELS: Record<string, LocaleTextMap> = {
  pending: {
    vi: 'Chờ xử lý',
    en: 'Pending',
    zh: '待处理',
    ja: '処理待ち',
    ko: '처리 대기',
  },
  pending_review: {
    vi: 'Chờ rà soát',
    en: 'Pending review',
    zh: '待审核',
    ja: '確認待ち',
    ko: '검토 대기',
  },
  pending_approval: {
    vi: 'Chờ phê duyệt',
    en: 'Pending approval',
    zh: '待审批',
    ja: '承認待ち',
    ko: '승인 대기',
  },
  awaiting_approval: {
    vi: 'Chờ phê duyệt',
    en: 'Awaiting approval',
    zh: '待审批',
    ja: '承認待ち',
    ko: '승인 대기',
  },
  confirmed: {
    vi: 'Đã xác nhận',
    en: 'Confirmed',
    zh: '已确认',
    ja: '確定済み',
    ko: '확정됨',
  },
  processing: {
    vi: 'Đang xử lý',
    en: 'Processing',
    zh: '处理中',
    ja: '処理中',
    ko: '처리 중',
  },
  packing: {
    vi: 'Đang đóng gói',
    en: 'Packing',
    zh: '打包中',
    ja: '梱包中',
    ko: '포장 중',
  },
  shipping: {
    vi: 'Đang giao hàng',
    en: 'In transit',
    zh: '配送中',
    ja: '配送中',
    ko: '배송 중',
  },
  shipped: {
    vi: 'Đã bàn giao vận chuyển',
    en: 'Shipped',
    zh: '已发货',
    ja: '発送済み',
    ko: '발송 완료',
  },
  delivered: {
    vi: 'Đã giao hàng',
    en: 'Delivered',
    zh: '已送达',
    ja: '配達完了',
    ko: '배송 완료',
  },
  accepted: {
    vi: 'Đã nghiệm thu',
    en: 'Accepted',
    zh: '已验收',
    ja: '検収済み',
    ko: '검수 완료',
  },
  settled: {
    vi: 'Đã đối soát',
    en: 'Settled',
    zh: '已结算',
    ja: '精算済み',
    ko: '정산 완료',
  },
  return_requested: {
    vi: 'Yêu cầu trả hàng',
    en: 'Return requested',
    zh: '申请退货',
    ja: '返品申請中',
    ko: '반품 요청',
  },
  returned: {
    vi: 'Đã trả hàng',
    en: 'Returned',
    zh: '已退货',
    ja: '返品済み',
    ko: '반품 완료',
  },
  disputed: {
    vi: 'Đang khiếu nại',
    en: 'Disputed',
    zh: '争议处理中',
    ja: '異議申立中',
    ko: '분쟁 처리 중',
  },
  cancelled: {
    vi: 'Đã hủy',
    en: 'Cancelled',
    zh: '已取消',
    ja: 'キャンセル済み',
    ko: '취소됨',
  },
  completed: {
    vi: 'Hoàn tất',
    en: 'Completed',
    zh: '已完成',
    ja: '完了',
    ko: '완료',
  },
  draft: {
    vi: 'Bản nháp',
    en: 'Draft',
    zh: '草稿',
    ja: '下書き',
    ko: '임시 저장',
  },
};

/** Approval Workflow Statuses */
export const APPROVAL_STATUS_LABELS: Record<string, LocaleTextMap> = {
  not_required: {
    vi: 'Không cần phê duyệt',
    en: 'No approval required',
    zh: '无需审批',
    ja: '承認不要',
    ko: '승인 불필요',
  },
  pending: {
    vi: 'Chờ phê duyệt',
    en: 'Pending approval',
    zh: '待审批',
    ja: '承認待ち',
    ko: '승인 대기',
  },
  pending_approval: {
    vi: 'Chờ phê duyệt',
    en: 'Pending approval',
    zh: '待审批',
    ja: '承認待ち',
    ko: '승인 대기',
  },
  approved: {
    vi: 'Đã phê duyệt',
    en: 'Approved',
    zh: '已批准',
    ja: '承認済み',
    ko: '승인됨',
  },
  rejected: {
    vi: 'Đã từ chối',
    en: 'Rejected',
    zh: '已拒绝',
    ja: '却下済み',
    ko: '반려됨',
  },
  changes_requested: {
    vi: 'Cần bổ sung',
    en: 'Changes requested',
    zh: '需补充修改',
    ja: '修正依頼',
    ko: '보완 요청',
  },
};

/** RFQ Statuses & Modes */
export const RFQ_STATUS_LABELS: Record<string, LocaleTextMap> = {
  open: {
    vi: 'Đang mở nhận báo giá',
    en: 'Open for quotations',
    zh: '报价征集中',
    ja: '見積受付中',
    ko: '견적 접수 중',
  },
  quoted: {
    vi: 'Đã nhận báo giá',
    en: 'Quotations received',
    zh: '已收到报价',
    ja: '見積受領済み',
    ko: '견적 접수됨',
  },
  negotiating: {
    vi: 'Đang thương lượng',
    en: 'Negotiating',
    zh: '议价中',
    ja: '交渉中',
    ko: '협상 중',
  },
  awarded: {
    vi: 'Đã chọn nhà cung cấp',
    en: 'Awarded',
    zh: '已选定供应商',
    ja: '発注先決定',
    ko: '공급업체 선정됨',
  },
  closed: {
    vi: 'Đã đóng',
    en: 'Closed',
    zh: '已关闭',
    ja: '終了',
    ko: '종료됨',
  },
  cancelled: {
    vi: 'Đã hủy',
    en: 'Cancelled',
    zh: '已取消',
    ja: 'キャンセル済み',
    ko: '취소됨',
  },
  draft: {
    vi: 'Bản nháp',
    en: 'Draft',
    zh: '草稿',
    ja: '下書き',
    ko: '임시 저장',
  },
};

export const RFQ_MODE_LABELS: Record<string, LocaleTextMap> = {
  public: {
    vi: 'Công khai',
    en: 'Public',
    zh: '公开询价',
    ja: '公開',
    ko: '공개',
  },
  private: {
    vi: 'Riêng tư',
    en: 'Private',
    zh: '定向私密',
    ja: '非公開',
    ko: '비공개',
  },
  invited: {
    vi: 'Theo lời mời',
    en: 'Invite-only',
    zh: '仅限受邀',
    ja: '招待制',
    ko: '초대 전용',
  },
};

/** Marketplace Channel Labels */
export const CHANNEL_LABELS: Record<ChannelType, LocaleTextMap> = {
  mall: {
    vi: 'Gian hàng chính hãng',
    en: 'Official Mall',
    zh: '官方品牌商城',
    ja: '公式ブランドモール',
    ko: '공식 브랜드 몰',
  },
  factory: {
    vi: 'Trực tiếp nhà máy',
    en: 'Factory Direct',
    zh: '工厂直供',
    ja: '工場直送',
    ko: '공장 직거래',
  },
  trading: {
    vi: 'Sàn thương mại tổng hợp',
    en: 'Trading Marketplace',
    zh: '综合贸易市场',
    ja: '総合トレーディング市場',
    ko: '종합 B2B 거래소',
  },
  clearance: {
    vi: 'Thanh lý tuần hoàn',
    en: 'Circular Clearance',
    zh: '循环清仓',
    ja: '循環クリアランス',
    ko: '순환 재고 정리',
  },
};

/** Verification & Data Classification Labels */
export const VERIFICATION_STATUS_LABELS: Record<string, LocaleTextMap> = {
  verified: {
    vi: 'Đã xác minh',
    en: 'Verified',
    zh: '已核验',
    ja: '確認済み',
    ko: '검증 완료',
  },
  demo_verified: {
    vi: 'Đã xác minh (Dữ liệu mẫu)',
    en: 'Verified (Sample Data)',
    zh: '已核验（示例数据）',
    ja: '確認済み（サンプル）',
    ko: '검증 완료 (샘플)',
  },
  demo_reference: {
    vi: 'Tham khảo mẫu',
    en: 'Sample reference',
    zh: '示例参考',
    ja: 'サンプル参照',
    ko: '샘플 참고',
  },
  illustrative_only: {
    vi: 'Chỉ mang tính minh họa',
    en: 'Illustrative only',
    zh: '仅供示意',
    ja: '参考イメージ',
    ko: '참고용 예시',
  },
  pending_verification: {
    vi: 'Đang chờ xác minh',
    en: 'Pending verification',
    zh: '待核验',
    ja: '確認待ち',
    ko: '검증 대기',
  },
  pending_review: {
    vi: 'Đang chờ rà soát',
    en: 'Pending review',
    zh: '待审核',
    ja: '確認待ち',
    ko: '검토 대기',
  },
  awaiting_approved_assets: {
    vi: 'Chờ tư liệu chính thức',
    en: 'Awaiting approved assets',
    zh: '等待正式资料',
    ja: '公式資料待ち',
    ko: '공식 자료 대기 중',
  },
  pending_brand_doc: {
    vi: 'Chờ hồ sơ thương hiệu',
    en: 'Pending brand documents',
    zh: '等待品牌文件',
    ja: 'ブランド資料待ち',
    ko: '브랜드 증빙 대기',
  },
  insufficient_evidence: {
    vi: 'Chưa đủ bằng chứng',
    en: 'Insufficient evidence',
    zh: '证据不足',
    ja: '証拠不足',
    ko: '증빙 부족',
  },
  rejected: {
    vi: 'Đã từ chối',
    en: 'Rejected',
    zh: '已拒绝',
    ja: '却下',
    ko: '반려됨',
  },
  public_reference: {
    vi: 'Dữ liệu tham khảo công khai',
    en: 'Public reference',
    zh: '公开参考数据',
    ja: '公開参照データ',
    ko: '공개 참고 데이터',
  },
  owner_managed: {
    vi: 'Chủ sở hữu quản lý',
    en: 'Owner managed',
    zh: '管理员维护',
    ja: '運営管理データ',
    ko: '운영자 관리 데이터',
  },
  demo: {
    vi: 'Dữ liệu mẫu',
    en: 'Sample data',
    zh: '示例数据',
    ja: 'サンプルデータ',
    ko: '샘플 데이터',
  },
};

/** 4 Role Groups */
export const ROLE_GROUP_LABELS: Record<string, LocaleTextMap> = {
  buyer: {
    vi: 'Người mua',
    en: 'Buyer',
    zh: '采购方',
    ja: '購入者',
    ko: '구매자',
  },
  supplier: {
    vi: 'Nhà cung cấp',
    en: 'Supplier',
    zh: '供应方',
    ja: 'サプライヤー',
    ko: '공급업체',
  },
  'property & partner': {
    vi: 'Mặt bằng và đối tác',
    en: 'Property & Partner',
    zh: '物业与伙伴',
    ja: '物件・パートナー',
    ko: '공간 및 파트너',
  },
  platform: {
    vi: 'Vận hành nền tảng',
    en: 'Platform Operations',
    zh: '平台运营',
    ja: 'プラットフォーム運営',
    ko: '플랫폼 운영',
  },
};

/** All 25 User Role Display Labels */
export const ROLE_LABELS: Record<string, LocaleTextMap> = {
  individual_customer: {
    vi: 'Khách hàng cá nhân',
    en: 'Individual Customer',
    zh: '个人客户',
    ja: '個人顧客',
    ko: '개인 고객',
  },
  business_owner: {
    vi: 'Chủ doanh nghiệp',
    en: 'Business Owner',
    zh: '企业负责人',
    ja: '経営者',
    ko: '기업 대표',
  },
  business_employee: {
    vi: 'Nhân viên doanh nghiệp',
    en: 'Employee',
    zh: '企业员工',
    ja: '企業担当者',
    ko: '기업 임직원',
  },
  procurement_officer: {
    vi: 'Chuyên viên thu mua',
    en: 'Procurement Officer',
    zh: '采购专员',
    ja: '購買担当者',
    ko: '구매 담당자',
  },
  approver: {
    vi: 'Người phê duyệt',
    en: 'Approver',
    zh: '审批人',
    ja: '承認者',
    ko: '승인권자',
  },
  accountant: {
    vi: 'Kế toán',
    en: 'Accountant',
    zh: '财务会计',
    ja: '経理担当者',
    ko: '회계 담당자',
  },
  manufacturer: {
    vi: 'Nhà sản xuất',
    en: 'Manufacturer',
    zh: '制造商',
    ja: 'メーカー',
    ko: '제조업체',
  },
  brand_owner: {
    vi: 'Chủ sở hữu thương hiệu',
    en: 'Brand Owner',
    zh: '品牌方',
    ja: 'ブランドオーナー',
    ko: '브랜드 소유자',
  },
  importer: {
    vi: 'Nhà nhập khẩu',
    en: 'Importer',
    zh: '进口商',
    ja: '輸入業者',
    ko: '수입업체',
  },
  authorized_distributor: {
    vi: 'Nhà phân phối ủy quyền',
    en: 'Authorized Distributor',
    zh: '授权分销商',
    ja: '正規代理店',
    ko: '공식 유통업체',
  },
  authorized_dealer: {
    vi: 'Đại lý ủy quyền',
    en: 'Authorized Dealer',
    zh: '授权经销商',
    ja: '認定販売店',
    ko: '공식 대리점',
  },
  trading_company: {
    vi: 'Công ty thương mại',
    en: 'Trading Company',
    zh: '贸易公司',
    ja: '商社',
    ko: '무역회사',
  },
  retailer: {
    vi: 'Nhà bán lẻ',
    en: 'Retailer',
    zh: '零售商',
    ja: '小売店',
    ko: '소매업체',
  },
  oem_odm_supplier: {
    vi: 'Nhà cung cấp gia công',
    en: 'OEM/ODM Supplier',
    zh: '代工供应商',
    ja: '受託製造サプライヤー',
    ko: '위탁 생산 공급업체',
  },
  service_provider: {
    vi: 'Đơn vị dịch vụ',
    en: 'Service Provider',
    zh: '服务商',
    ja: 'サービス事業者',
    ko: '서비스 제공업체',
  },
  technician: {
    vi: 'Kỹ thuật viên',
    en: 'Technician',
    zh: '技术员',
    ja: '技術担当者',
    ko: '기술 엔지니어',
  },
  equipment_rental_provider: {
    vi: 'Đơn vị cho thuê thiết bị',
    en: 'Equipment Rental Provider',
    zh: '设备租赁商',
    ja: '機器レンタル事業者',
    ko: '장비 렌탈 업체',
  },
  property_owner: {
    vi: 'Chủ mặt bằng',
    en: 'Property Owner',
    zh: '业主',
    ja: '物件オーナー',
    ko: '건물주',
  },
  building_management: {
    vi: 'Ban quản lý tòa nhà',
    en: 'Building Management',
    zh: '物业管理处',
    ja: 'ビル管理会社',
    ko: '빌딩 관리단',
  },
  master_tenant: {
    vi: 'Đơn vị vận hành cho thuê lại',
    en: 'Master Tenant',
    zh: '二房东运营方',
    ja: 'マスターリース運営者',
    ko: '마스터 테넌트',
  },
  property_broker: {
    vi: 'Môi giới bất động sản',
    en: 'Property Broker',
    zh: '商业地产经纪',
    ja: '不動産仲介',
    ko: '부동산 중개인',
  },
  affiliate: {
    vi: 'Đối tác tiếp thị liên kết',
    en: 'Affiliate Partner',
    zh: '推广合作方',
    ja: '紹介パートナー',
    ko: '제휴 파트너',
  },
  customer_support: {
    vi: 'Chăm sóc khách hàng',
    en: 'Customer Support',
    zh: '客户支持',
    ja: 'カスタマーサポート',
    ko: '고객 지원',
  },
  platform_admin: {
    vi: 'Quản trị nền tảng',
    en: 'Platform Administrator',
    zh: '平台管理员',
    ja: 'プラットフォーム管理者',
    ko: '플랫폼 관리자',
  },
  super_admin: {
    vi: 'Quản trị tối cao',
    en: 'Super Administrator',
    zh: '超级管理员',
    ja: '最高管理者',
    ko: '최고 관리자',
  },
};

/** Booking, Viewing & Event Statuses */
export const BOOKING_STATUS_LABELS: Record<string, LocaleTextMap> = {
  requested: {
    vi: 'Đã gửi yêu cầu',
    en: 'Requested',
    zh: '已申请',
    ja: '申請済み',
    ko: '요청됨',
  },
  scheduled: {
    vi: 'Đã lên lịch',
    en: 'Scheduled',
    zh: '已排期',
    ja: '予約済み',
    ko: '일정 확정',
  },
  active: {
    vi: 'Đang hiệu lực',
    en: 'Active',
    zh: '进行中',
    ja: '有効',
    ko: '활성',
  },
  waitlisted: {
    vi: 'Trong danh sách chờ',
    en: 'Waitlisted',
    zh: '候补中',
    ja: 'キャンセル待ち',
    ko: '대기 명단',
  },
  checked_in: {
    vi: 'Đã điểm danh',
    en: 'Checked in',
    zh: '已签到',
    ja: '受付済み',
    ko: '출석 완료',
  },
  expired: {
    vi: 'Đã hết hạn',
    en: 'Expired',
    zh: '已过期',
    ja: '期限切れ',
    ko: '만료됨',
  },
  resolved: {
    vi: 'Đã xử lý xong',
    en: 'Resolved',
    zh: '已解决',
    ja: '解決済み',
    ko: '해결 완료',
  },
  simulated: {
    vi: 'Mô phỏng',
    en: 'Simulated',
    zh: '模拟状态',
    ja: 'シミュレーション',
    ko: '시뮬레이션',
  },
};

/** Payment & Settlement Display Labels */
export const PAYMENT_STATUS_LABELS: Record<string, LocaleTextMap> = {
  demo_simulated: {
    vi: 'Mô phỏng (không thu tiền thật)',
    en: 'Simulated (no real charge)',
    zh: '模拟支付（无实际扣款）',
    ja: 'シミュレーション（課金なし）',
    ko: '시뮬레이션 (실제 결제 없음)',
  },
  unpaid: {
    vi: 'Chưa thanh toán',
    en: 'Unpaid',
    zh: '未支付',
    ja: '未払い',
    ko: '미결제',
  },
  disabled_in_demo: {
    vi: 'Tạm khóa trong chế độ trải nghiệm',
    en: 'Disabled in Demo Mode',
    zh: '演示模式下已禁用',
    ja: 'デモモードでは無効',
    ko: '체험 모드에서는 비활성화됨',
  },
  paid: {
    vi: 'Đã thanh toán',
    en: 'Paid',
    zh: '已支付',
    ja: '支払済み',
    ko: '결제 완료',
  },
  refunded: {
    vi: 'Đã hoàn tiền',
    en: 'Refunded',
    zh: '已退款',
    ja: '返金済み',
    ko: '환불 완료',
  },
};

/** Runtime Environment Mode Labels (never expose raw SCREAMING_SNAKE_CASE in UI) */
export const ENV_MODE_LABELS: Record<string, LocaleTextMap> = {
  demo_mode: {
    vi: 'Chế độ trải nghiệm',
    en: 'Demo Mode',
    zh: '演示模式',
    ja: 'デモモード',
    ko: '체험 모드',
  },
  connected_staging: {
    vi: 'Môi trường kiểm thử kết nối',
    en: 'Connected Staging',
    zh: '联调测试环境',
    ja: '接続検証環境',
    ko: '연결 검증 환경',
  },
  production_mode: {
    vi: 'Môi trường vận hành chính thức',
    en: 'Production',
    zh: '正式生产环境',
    ja: '本番環境',
    ko: '운영 환경',
  },
};

export function getOrderStatusLabel(code: string | undefined, locale: Locale): string {
  return resolveMap(ORDER_STATUS_LABELS, code, locale);
}

export function getApprovalStatusLabel(code: string | undefined, locale: Locale): string {
  return resolveMap(APPROVAL_STATUS_LABELS, code, locale);
}

export function getRfqStatusLabel(code: string | undefined, locale: Locale): string {
  return resolveMap(RFQ_STATUS_LABELS, code, locale);
}

export function getRfqModeLabel(code: string | undefined, locale: Locale): string {
  return resolveMap(RFQ_MODE_LABELS, code, locale);
}

export function getChannelLabel(channel: ChannelType | string, locale: Locale): string {
  return resolveMap(CHANNEL_LABELS as Record<string, LocaleTextMap>, channel, locale);
}

export function getVerificationStatusLabel(code: string | undefined, locale: Locale): string {
  return resolveMap(VERIFICATION_STATUS_LABELS, code, locale);
}

export function getRoleGroupLabel(group: string | undefined, locale: Locale): string {
  return resolveMap(ROLE_GROUP_LABELS, group, locale);
}

export function getRoleLabel(roleId: string | undefined, locale: Locale): string {
  return resolveMap(ROLE_LABELS, roleId, locale);
}

export function getBookingStatusLabel(code: string | undefined, locale: Locale): string {
  return resolveMap(BOOKING_STATUS_LABELS, code, locale);
}

export function getPaymentStatusLabel(code: string | undefined, locale: Locale): string {
  return resolveMap(PAYMENT_STATUS_LABELS, code, locale);
}

export function getEnvModeLabel(code: string | undefined, locale: Locale): string {
  return resolveMap(ENV_MODE_LABELS, code, locale);
}
