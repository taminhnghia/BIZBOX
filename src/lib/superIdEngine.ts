import type { Locale } from '../data/types';

export type OnboardingAccountType =
  | 'guest_buyer'
  | 'business_buyer'
  | 'enterprise_procurement'
  | 'individual_seller'
  | 'trading_company'
  | 'manufacturer'
  | 'brand_owner'
  | 'authorized_distributor'
  | 'service_provider'
  | 'space_landlord'
  | 'equipment_lessor';

export type OrgMembershipRole =
  | 'org_owner'
  | 'org_admin'
  | 'procurement_manager'
  | 'buyer_member'
  | 'finance_approver'
  | 'seller_operator'
  | 'compliance_reviewer'
  | 'viewer';

export type MembershipStatus =
  | 'invited'
  | 'pending_approval'
  | 'active'
  | 'suspended'
  | 'revoked';

export interface AccountTypeSpec {
  id: OnboardingAccountType;
  category: 'buyer' | 'seller' | 'ecosystem';
  labels: Record<Locale, string>;
  descriptions: Record<Locale, string>;
  requiredFields: string[];
  requiresTaxCode: boolean;
  requiresAuthorizationProof: boolean;
  defaultOrgRole: OrgMembershipRole;
}

export const ONBOARDING_ACCOUNT_TYPES: AccountTypeSpec[] = [
  {
    id: 'guest_buyer',
    category: 'buyer',
    labels: {
      vi: 'Người mua cá nhân / Khám phá',
      en: 'Guest / Individual Buyer',
      zh: '访客 / 个人买家',
      ja: 'ゲスト / 個人バイヤー',
      ko: '게스트 / 개인 구매자',
    },
    descriptions: {
      vi: 'Tra cứu danh mục, ước tính chi phí và gửi yêu cầu báo giá sơ bộ.',
      en: 'Browse catalog, estimate landed cost, and prepare draft RFQs.',
      zh: '浏览目录、估算到岸成本并准备询价草稿。',
      ja: 'カタログ閲覧、総コスト試算、見積依頼の下書き作成。',
      ko: '카탈로그 탐색, 총 비용 계산 및 견적 요청 초안 작성을 지원합니다.',
    },
    requiredFields: ['displayName', 'email'],
    requiresTaxCode: false,
    requiresAuthorizationProof: false,
    defaultOrgRole: 'viewer',
  },
  {
    id: 'business_buyer',
    category: 'buyer',
    labels: {
      vi: 'Doanh nghiệp mua sắm vừa và nhỏ',
      en: 'SME Business Buyer',
      zh: '中小企业采购方',
      ja: '中小企業バイヤー',
      ko: '중소기업 구매 담당',
    },
    descriptions: {
      vi: 'Quản lý mua sắm lặp lại, gom đơn hóa đơn và gửi yêu cầu báo giá chuẩn hóa.',
      en: 'Manage recurring supply, consolidated orders, and structured RFQs.',
      zh: '管理定期采购、发票归集及标准询价。',
      ja: '定期購買、請求書集約、標準見積依頼を管理。',
      ko: '정기 구매, 세금계산서 통합 관리 및 표준 견적 요청을 관리합니다.',
    },
    requiredFields: ['displayName', 'email', 'orgName', 'taxCode', 'province'],
    requiresTaxCode: true,
    requiresAuthorizationProof: false,
    defaultOrgRole: 'buyer_member',
  },
  {
    id: 'enterprise_procurement',
    category: 'buyer',
    labels: {
      vi: 'Tập đoàn và mua sắm doanh nghiệp lớn',
      en: 'Enterprise Procurement',
      zh: '大型企业集采',
      ja: 'エンタープライズ購買',
      ko: '대기업 구매 관리',
    },
    descriptions: {
      vi: 'Quy trình đề xuất, phê duyệt hai bước, yêu cầu báo giá và đặt hàng đa chi nhánh.',
      en: 'Multi-branch PR, dual-control approval, RFQ, and PO governance.',
      zh: '多分支机构采购申请、复核审批、询价及订单治理。',
      ja: '複数拠点での購買申請・二重承認・見積・発注統制。',
      ko: '다중 지사 구매 요청, 이중 승인, 견적 및 발주 관리를 지원합니다.',
    },
    requiredFields: ['displayName', 'email', 'orgName', 'taxCode', 'province', 'department', 'monthlyBudgetVnd'],
    requiresTaxCode: true,
    requiresAuthorizationProof: false,
    defaultOrgRole: 'procurement_manager',
  },
  {
    id: 'individual_seller',
    category: 'seller',
    labels: {
      vi: 'Hộ kinh doanh và người bán cá nhân',
      en: 'Individual / Household Seller',
      zh: '个体工商户 / 个人卖家',
      ja: '個人事業主 / 出品者',
      ko: '개인 사업자 및 판매자',
    },
    descriptions: {
      vi: 'Đăng bán thiết bị thanh lý hoặc sản phẩm quy mô nhỏ.',
      en: 'List clearance assets or small-batch items (not Mall-verified).',
      zh: '发布清仓资产或小批量商品（非官方商城认证）。',
      ja: 'クリアランス品や小ロット商品を出品（公式モール対象外）。',
      ko: '재고 정리 자산 또는 소량 상품을 등록할 수 있습니다.',
    },
    requiredFields: ['displayName', 'email', 'phone', 'province'],
    requiresTaxCode: false,
    requiresAuthorizationProof: false,
    defaultOrgRole: 'seller_operator',
  },
  {
    id: 'trading_company',
    category: 'seller',
    labels: {
      vi: 'Doanh nghiệp thương mại',
      en: 'Trading Company',
      zh: '贸易公司',
      ja: '商社・トレーディング会社',
      ko: '무역회사',
    },
    descriptions: {
      vi: 'Cung ứng đa thương hiệu và hợp nhất giao hàng, tách biệt rõ với nhà sản xuất.',
      en: 'Multi-brand supply and consolidated delivery (distinct from manufacturers).',
      zh: '多品牌综合供应与合并配送（明确区分于制造商）。',
      ja: '複数ブランドの総合供給と一括配送（メーカーと明確に区分）。',
      ko: '제조업체와 명확히 구분되는 다중 브랜드 공급 및 통합 배송을 지원합니다.',
    },
    requiredFields: ['displayName', 'email', 'orgName', 'taxCode', 'province', 'primaryIndustry'],
    requiresTaxCode: true,
    requiresAuthorizationProof: false,
    defaultOrgRole: 'seller_operator',
  },
  {
    id: 'manufacturer',
    category: 'seller',
    labels: {
      vi: 'Nhà máy sản xuất',
      en: 'Manufacturer (Factory Direct)',
      zh: '生产工厂（OEM/ODM）',
      ja: '製造工場（OEM/ODM）',
      ko: '제조업체 (공장 직거래)',
    },
    descriptions: {
      vi: 'Giá xưởng theo số lượng tối thiểu, đặt mẫu thử và hồ sơ năng lực sản xuất.',
      en: 'Factory-direct MOQ tiers, sampling, and production capacity evidence.',
      zh: '按起订量提供出厂价、打样及产能证明。',
      ja: 'MOQ別の工場価格、サンプル対応、生産能力証跡。',
      ko: '최소 주문 수량별 공장 직거래 단가, 샘플 제작 및 생산 역량 증빙.',
    },
    requiredFields: ['displayName', 'email', 'orgName', 'taxCode', 'province', 'primaryIndustry', 'factoryAddress'],
    requiresTaxCode: true,
    requiresAuthorizationProof: false,
    defaultOrgRole: 'seller_operator',
  },
  {
    id: 'brand_owner',
    category: 'seller',
    labels: {
      vi: 'Chủ sở hữu thương hiệu',
      en: 'Brand Owner',
      zh: '品牌方',
      ja: 'ブランドオーナー',
      ko: '브랜드 보유사',
    },
    descriptions: {
      vi: 'Quản trị hồ sơ nhãn hiệu, chính sách bảo hành và danh sách đại lý ủy quyền.',
      en: 'Manage trademark dossier, warranty terms, and authorized distributors.',
      zh: '管理商标档案、质保政策及授权经销商名录。',
      ja: '商標書類、保証規定、正規代理店リストを管理。',
      ko: '상표 증빙, 보증 정책 및 공식 유통업체 목록을 관리합니다.',
    },
    requiredFields: ['displayName', 'email', 'orgName', 'taxCode', 'province', 'primaryIndustry', 'authorizationDocRef'],
    requiresTaxCode: true,
    requiresAuthorizationProof: true,
    defaultOrgRole: 'org_admin',
  },
  {
    id: 'authorized_distributor',
    category: 'seller',
    labels: {
      vi: 'Nhà phân phối ủy quyền',
      en: 'Authorized Distributor',
      zh: '授权经销商',
      ja: '正規代理店',
      ko: '공식 유통업체',
    },
    descriptions: {
      vi: 'Chỉ nhận huy hiệu xác minh sau khi kiểm duyệt thư ủy quyền còn hiệu lực.',
      en: 'Verification badge granted only after independent authorization review.',
      zh: '仅在授权书通过独立审核后方可获得认证标识。',
      ja: '有効な正規代理店証書の審査完了後にのみ認証を付与。',
      ko: '유효한 공식 인증서 심사 완료 후에만 검증 배지가 부여됩니다.',
    },
    requiredFields: ['displayName', 'email', 'orgName', 'taxCode', 'province', 'authorizationDocRef'],
    requiresTaxCode: true,
    requiresAuthorizationProof: true,
    defaultOrgRole: 'seller_operator',
  },
  {
    id: 'service_provider',
    category: 'ecosystem',
    labels: {
      vi: 'Nhà cung cấp dịch vụ văn phòng',
      en: 'Workplace Service Provider',
      zh: '办公服务商',
      ja: 'オフィスサービス事業者',
      ko: '기업 서비스 제공업체',
    },
    descriptions: {
      vi: 'Vệ sinh, điều hòa, hỗ trợ công nghệ, bảo trì, pháp lý và kế toán doanh nghiệp.',
      en: 'Cleaning, HVAC, IT support, maintenance, legal, and accounting services.',
      zh: '保洁、空调、IT运维、维修、法务及财税服务。',
      ja: '清掃、空調、ITサポート、保守、法務・会計サービス。',
      ko: '청소, 공조, IT 지원, 유지보수, 법무 및 회계 서비스를 제공합니다.',
    },
    requiredFields: ['displayName', 'email', 'orgName', 'taxCode', 'province', 'primaryIndustry'],
    requiresTaxCode: true,
    requiresAuthorizationProof: false,
    defaultOrgRole: 'seller_operator',
  },
  {
    id: 'space_landlord',
    category: 'ecosystem',
    labels: {
      vi: 'Đơn vị cho thuê văn phòng và kho vận',
      en: 'Space & Warehouse Landlord',
      zh: '办公空间 / 仓储业主',
      ja: 'オフィス・倉庫オーナー',
      ko: '사무실 및 물류 창고 임대인',
    },
    descriptions: {
      vi: 'Công khai diện tích, phí quản lý, đặt cọc hoàn lại và tổng chi phí thuê.',
      en: 'Disclose area, management fee, refundable deposit, and occupancy cost.',
      zh: '透明披露面积、物业费、可退押金及总租赁成本。',
      ja: '面積、管理費、返金可能敷金、総賃料コストを開示。',
      ko: '면적, 관리비, 반환 보증금 및 총 임차 비용을 투명하게 공개합니다.',
    },
    requiredFields: ['displayName', 'email', 'orgName', 'taxCode', 'province', 'factoryAddress'],
    requiresTaxCode: true,
    requiresAuthorizationProof: false,
    defaultOrgRole: 'seller_operator',
  },
  {
    id: 'equipment_lessor',
    category: 'ecosystem',
    labels: {
      vi: 'Đơn vị cho thuê thiết bị',
      en: 'Equipment Lessor',
      zh: '设备租赁商',
      ja: '機器レンタル事業者',
      ko: '장비 렌탈 사업자',
    },
    descriptions: {
      vi: 'Cho thuê máy in, máy tính, máy chiếu kèm biên bản bảo trì và hoàn trả.',
      en: 'Rent copiers, laptops, and projectors with maintenance and return checklists.',
      zh: '租赁复印机、笔记本及投影仪，含维保与归还验收。',
      ja: '複合機・PC・プロジェクターを保守・返却チェック付きで提供。',
      ko: '복합기, 노트북, 프로젝터를 유지보수 및 반납 검수표와 함께 제공합니다.',
    },
    requiredFields: ['displayName', 'email', 'orgName', 'taxCode', 'province'],
    requiresTaxCode: true,
    requiresAuthorizationProof: false,
    defaultOrgRole: 'seller_operator',
  },
];

export interface SuperProfileDraft {
  accountType: OnboardingAccountType;
  displayName: string;
  email: string;
  phone: string;
  orgName: string;
  taxCode: string;
  province: string;
  department: string;
  primaryIndustry: string;
  factoryAddress: string;
  monthlyBudgetVnd: string;
  authorizationDocRef: string;
}

export interface ProfileCompletenessResult {
  scorePct: number;
  completedFields: string[];
  missingFields: string[];
  eligibleForReview: boolean;
  verificationState: 'DRAFT' | 'READY_FOR_VERIFICATION' | 'PENDING_VERIFICATION';
}

export function computeSuperProfileCompleteness(
  draft: SuperProfileDraft
): ProfileCompletenessResult {
  const spec =
    ONBOARDING_ACCOUNT_TYPES.find((t) => t.id === draft.accountType) ??
    ONBOARDING_ACCOUNT_TYPES[0];
  const record = draft as unknown as Record<string, string>;
  const completedFields: string[] = [];
  const missingFields: string[] = [];

  for (const field of spec.requiredFields) {
    const val = (record[field] ?? '').trim();
    if (val.length > 0) {
      completedFields.push(field);
    } else {
      missingFields.push(field);
    }
  }

  const total = spec.requiredFields.length || 1;
  const scorePct = Math.round((completedFields.length / total) * 100);
  const eligibleForReview = missingFields.length === 0;

  return {
    scorePct,
    completedFields,
    missingFields,
    eligibleForReview,
    verificationState: eligibleForReview ? 'READY_FOR_VERIFICATION' : 'DRAFT',
  };
}

export interface OrgMembershipRecord {
  id: string;
  orgId: string;
  orgName: string;
  memberId: string;
  memberName: string;
  memberEmail: string;
  role: OrgMembershipRole;
  status: MembershipStatus;
  requestedBy: string;
  approvedBy?: string;
  createdAt: string;
  updatedAt: string;
}

export interface MembershipApprovalResult {
  ok: boolean;
  error?: string;
  membership?: OrgMembershipRecord;
}

/**
 * Maker-Checker guard: org_admin grants MUST be approved by a distinct actor.
 */
export function approveOrgMembership(
  membership: OrgMembershipRecord,
  approverId: string,
  nowIso: string = new Date().toISOString()
): MembershipApprovalResult {
  if (membership.status !== 'pending_approval' && membership.status !== 'invited') {
    return {
      ok: false,
      error: `Không thể phê duyệt thành viên đang ở trạng thái "${membership.status}".`,
    };
  }
  if (membership.role === 'org_admin' && membership.requestedBy === approverId) {
    return {
      ok: false,
      error:
        'Nguyên tắc Maker-Checker: không thể tự phê duyệt quyền org_admin cho chính yêu cầu của bạn.',
    };
  }
  return {
    ok: true,
    membership: {
      ...membership,
      status: 'active',
      approvedBy: approverId,
      updatedAt: nowIso,
    },
  };
}

export interface OrgInvitationRecord {
  id: string;
  orgId: string;
  orgName: string;
  inviteeEmail: string;
  role: OrgMembershipRole;
  tokenHash: string;
  expiresAt: string;
  usedAt?: string;
  createdBy: string;
}

export function createOrgInvitation(params: {
  id: string;
  orgId: string;
  orgName: string;
  inviteeEmail: string;
  role: OrgMembershipRole;
  createdBy: string;
  ttlHours?: number;
  nowMs?: number;
}): OrgInvitationRecord {
  const now = params.nowMs ?? Date.now();
  const ttlMs = (params.ttlHours ?? 72) * 3600 * 1000;
  // Deterministic preview token fingerprint (never raw secret)
  const raw = `${params.id}:${params.orgId}:${params.inviteeEmail}:${now}`;
  let hash = 2166136261;
  for (let i = 0; i < raw.length; i++) {
    hash ^= raw.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const tokenHash = `inv_${(hash >>> 0).toString(16).padStart(8, '0')}`;

  return {
    id: params.id,
    orgId: params.orgId,
    orgName: params.orgName,
    inviteeEmail: params.inviteeEmail.trim().toLowerCase(),
    role: params.role,
    tokenHash,
    expiresAt: new Date(now + ttlMs).toISOString(),
    createdBy: params.createdBy,
  };
}

export function acceptOrgInvitation(
  inv: OrgInvitationRecord,
  acceptorEmail: string,
  nowMs: number = Date.now()
): { ok: boolean; error?: string; invitation?: OrgInvitationRecord } {
  if (inv.usedAt) {
    return { ok: false, error: 'Lời mời này đã được sử dụng (single-use).' };
  }
  if (Date.parse(inv.expiresAt) < nowMs) {
    return { ok: false, error: 'Lời mời đã hết hạn hiệu lực.' };
  }
  if (inv.inviteeEmail.toLowerCase() !== acceptorEmail.trim().toLowerCase()) {
    return { ok: false, error: 'Email xác nhận không khớp với lời mời.' };
  }
  return {
    ok: true,
    invitation: {
      ...inv,
      usedAt: new Date(nowMs).toISOString(),
    },
  };
}

export interface PermissionBoundarySnapshot {
  runtimeMode: 'DEMO_MODE' | 'CONNECTED_STAGING' | 'PRODUCTION_MODE';
  demoRolePreview: string;
  grantsServerAccess: false;
  authenticatedUserId: string | null;
  authenticatedRoles: string[];
  explanation: string;
}

/**
 * Explicitly separates UI preview roles from server-enforced authenticated permissions.
 */
export function buildPermissionBoundary(
  previewRole: string,
  runtimeMode: 'DEMO_MODE' | 'CONNECTED_STAGING' | 'PRODUCTION_MODE' = 'DEMO_MODE',
  authenticatedUserId: string | null = null,
  authenticatedRoles: string[] = []
): PermissionBoundarySnapshot {
  return {
    runtimeMode,
    demoRolePreview: previewRole,
    grantsServerAccess: false,
    authenticatedUserId,
    authenticatedRoles,
    explanation:
      runtimeMode === 'DEMO_MODE'
        ? 'Vai trò đang chọn chỉ thay đổi góc nhìn giao diện mô phỏng và không bao giờ cấp quyền truy cập dữ liệu máy chủ.'
        : 'Máy chủ chỉ tin cậy danh tính và vai trò từ phiên xác thực hợp lệ.',
  };
}

export interface ConsentRecord {
  id: string;
  purpose: 'terms_of_service' | 'privacy_policy' | 'b2b_directory_visibility' | 'marketing_updates';
  label: string;
  required: boolean;
  granted: boolean;
  updatedAt: string;
}

export function validateAccountDeletionConfirmation(confirmationText: string): {
  valid: boolean;
  message: string;
} {
  if (confirmationText.trim() !== 'DELETE MY ACCOUNT') {
    return {
      valid: false,
      message: 'Vui lòng nhập chính xác "DELETE MY ACCOUNT" để gửi yêu cầu xóa tài khoản.',
    };
  }
  return {
    valid: true,
    message: 'Xác nhận hợp lệ. Yêu cầu sẽ được ghi nhận theo SLA 30 ngày.',
  };
}

export const INITIAL_DEMO_MEMBERSHIPS: OrgMembershipRecord[] = [
  {
    id: 'mem-001',
    orgId: 'org-sao-nam',
    orgName: 'Công ty TNHH Sao Nam (DEMO)',
    memberId: 'usr-demo-owner',
    memberName: 'Đại diện mua sắm Sao Nam (DEMO)',
    memberEmail: 'buyer.demo@saonam.example',
    role: 'org_owner',
    status: 'active',
    requestedBy: 'usr-demo-owner',
    approvedBy: 'system-seed',
    createdAt: '2026-12-01T08:00:00.000Z',
    updatedAt: '2026-12-01T08:00:00.000Z',
  },
  {
    id: 'mem-002',
    orgId: 'org-sao-nam',
    orgName: 'Công ty TNHH Sao Nam (DEMO)',
    memberId: 'usr-demo-finance',
    memberName: 'Phê duyệt tài chính (DEMO)',
    memberEmail: 'finance.demo@saonam.example',
    role: 'finance_approver',
    status: 'active',
    requestedBy: 'usr-demo-owner',
    approvedBy: 'usr-demo-owner',
    createdAt: '2026-12-05T09:30:00.000Z',
    updatedAt: '2026-12-05T10:00:00.000Z',
  },
  {
    id: 'mem-003',
    orgId: 'org-sao-nam',
    orgName: 'Công ty TNHH Sao Nam (DEMO)',
    memberId: 'usr-demo-admin-candidate',
    memberName: 'Quản trị viên đề xuất (DEMO)',
    memberEmail: 'admin.candidate@saonam.example',
    role: 'org_admin',
    status: 'pending_approval',
    requestedBy: 'usr-demo-owner',
    createdAt: '2026-12-20T04:00:00.000Z',
    updatedAt: '2026-12-20T04:00:00.000Z',
  },
];

export const INITIAL_DEMO_CONSENTS: ConsentRecord[] = [
  {
    id: 'c-tos',
    purpose: 'terms_of_service',
    label: 'Điều khoản sử dụng nền tảng BIZBOX 360 (DEMO)',
    required: true,
    granted: true,
    updatedAt: '2026-12-01T08:00:00.000Z',
  },
  {
    id: 'c-privacy',
    purpose: 'privacy_policy',
    label: 'Chính sách bảo mật & quyền xuất/xóa dữ liệu cá nhân',
    required: true,
    granted: true,
    updatedAt: '2026-12-01T08:00:00.000Z',
  },
  {
    id: 'c-dir',
    purpose: 'b2b_directory_visibility',
    label: 'Cho phép hiển thị hồ sơ doanh nghiệp trong danh bạ B2B',
    required: false,
    granted: true,
    updatedAt: '2026-12-01T08:00:00.000Z',
  },
  {
    id: 'c-mkt',
    purpose: 'marketing_updates',
    label: 'Nhận bản tin cơ hội giao thương & sự kiện (tự nguyện)',
    required: false,
    granted: false,
    updatedAt: '2026-12-01T08:00:00.000Z',
  },
];

export const FIELD_LABELS: Record<string, string> = {
  displayName: 'Họ và tên người đại diện',
  email: 'Email công việc',
  phone: 'Số điện thoại liên hệ',
  orgName: 'Tên pháp nhân / Tổ chức',
  taxCode: 'Mã số thuế (MST)',
  province: 'Tỉnh / Thành phố',
  department: 'Phòng ban phụ trách',
  primaryIndustry: 'Ngành kinh tế chính',
  factoryAddress: 'Địa chỉ nhà máy / mặt bằng',
  monthlyBudgetVnd: 'Ngân sách mua sắm dự kiến / tháng',
  authorizationDocRef: 'Mã hồ sơ thư ủy quyền thương hiệu',
};
