/**
 * BIZBOX 360 V26.3 — Enterprise Multi-Brand, Multi-Branch & Multi-Location Engine
 *
 * OFFICIAL OWNER DECISION (TIM):
 * - ROAR Coffee is a commercial brand owned by CÔNG TY CỔ PHẦN ĐẦU TƯ AG.
 * - ONE legal entity, ONE tax identification number (PENDING_OWNER_INPUT), MULTIPLE brands,
 *   storefronts, business units, branches, and operating locations.
 * - Flexible non-rigid graph: supports shared locations serving multiple brands,
 *   independent franchise partners, and future enterprises without hardcoding AG or ROAR.
 * - ZERO fabricated real branches, addresses, tax codes, or certificates.
 * - All automated security/RBAC fixtures are strictly flagged `isTestFixture: true`.
 */
import type { Locale } from '../data/types';

export interface LocalizedHierarchyLabel {
  vi: string;
  en: string;
  zh: string;
  ja: string;
  ko: string;
}

const LH = (vi: string, en: string, zh: string, ja: string, ko: string): LocalizedHierarchyLabel => ({
  vi, en, zh, ja, ko,
});

export type HierarchyNodeType =
  | 'business_group'
  | 'legal_entity'
  | 'subsidiary'
  | 'brand'
  | 'business_unit'
  | 'headquarters'
  | 'branch'
  | 'representative_office'
  | 'business_location'
  | 'retail_store'
  | 'factory'
  | 'warehouse'
  | 'showroom'
  | 'distribution_center'
  | 'franchise_partner';

export type RelationshipKind =
  | 'legal_ownership'
  | 'operational_parent'
  | 'brand_operated_by'
  | 'shared_location_serves_brand'
  | 'independent_partner';

export type VerificationRecordState =
  | 'VERIFIED_OWNER_DECISION'
  | 'VERIFIED_CODEBASE'
  | 'PENDING_OWNER_INPUT'
  | 'TEST_FIXTURE_ONLY';

export interface HierarchyRelationship {
  fromNodeId: string;
  toNodeId: string;
  kind: RelationshipKind;
  note?: string;
}

export interface EnterpriseNode {
  id: string;
  code: string;
  type: HierarchyNodeType;
  name: string;
  label?: LocalizedHierarchyLabel;
  /** Owning legal entity ID (single legal entity for invoice/tax reporting). */
  legalEntityId: string;
  /** Optional operational parent node (flexible graph, NOT rigid single-parent tree). */
  parentOperatingUnitId: string | null;
  /** Brands served or owned by this node (supports multi-brand shared locations). */
  associatedBrandIds: string[];
  /** Ownership relationship distinction. */
  ownershipMode: 'owned' | 'dependent_unit' | 'independent_partner';
  taxId: string | null;
  dependentUnitCode: string | null;
  verificationState: VerificationRecordState;
  isTestFixture: boolean;
  officialWebsiteUrl?: string | null;
  storefrontSlug?: string | null;
  bizboxWebsiteEntitlement?: 'allocated_free_corporate' | 'external_official_plus_storefront' | 'requires_entitlement_approval' | 'none';
}

export interface LocationMasterRecord {
  id: string;
  code: string;
  legalEntityId: string;
  parentOperatingUnitId: string | null;
  associatedBrandIds: string[];
  locationType: Extract<
    HierarchyNodeType,
    | 'headquarters'
    | 'branch'
    | 'representative_office'
    | 'business_location'
    | 'retail_store'
    | 'factory'
    | 'warehouse'
    | 'showroom'
    | 'distribution_center'
    | 'franchise_partner'
  >;
  name: string;
  registeredAddress: string | null;
  operatingAddress: string | null;
  taxOrDependentUnitId: string | null;
  contactEmail: string | null;
  contactPhone: string | null;
  operatingHours: string | null;
  coordinates: { lat: number; lng: number } | null;
  responsibleManagerUserId: string | null;
  departmentCodes: string[];
  costCenterCode: string | null;
  profitCenterCode: string | null;
  warehouseIds: string[];
  storefrontSlugs: string[];
  websiteUrls: string[];
  operationalStatus: 'planned' | 'pending_owner_input' | 'active' | 'temporarily_closed' | 'closed';
  openedAt: string | null;
  closedAt: string | null;
  isTestFixture: boolean;
  auditHistory: Array<{
    at: string;
    actor: string;
    action: string;
    note: string;
  }>;
}

export type EnterpriseRoleCode =
  | 'group_admin'
  | 'legal_entity_owner'
  | 'org_admin'
  | 'brand_admin'
  | 'brand_content_manager'
  | 'regional_manager'
  | 'branch_manager'
  | 'store_manager'
  | 'warehouse_manager'
  | 'department_manager'
  | 'sales_manager'
  | 'procurement_manager'
  | 'accountant'
  | 'staff';

export type AccessAction =
  | 'org:read'
  | 'org:manage'
  | 'brand:read'
  | 'brand:manage'
  | 'brand:content:write'
  | 'location:read'
  | 'location:manage'
  | 'inventory:manage'
  | 'procurement:manage'
  | 'crm:manage'
  | 'rfq:manage'
  | 'finance:read'
  | 'finance:report:consolidated'
  | 'website:corporate:manage'
  | 'website:brand:preview';

export interface ScopedRoleAssignment {
  userId: string;
  roleCode: EnterpriseRoleCode;
  /** Strictly server-verified legal entity / organization ID. */
  orgId: string;
  groupIds?: string[];
  brandIds?: string[];
  operatingUnitIds?: string[];
  locationIds?: string[];
  departmentCodes?: string[];
  /** Enterprise users must NEVER hold Super Admin privileges. */
  isPlatformSuperAdmin: false;
}

export interface AccessResourceScope {
  orgId: string;
  brandId?: string | null;
  operatingUnitId?: string | null;
  locationId?: string | null;
  departmentCode?: string | null;
  action: AccessAction;
}

export interface EnterpriseContextState {
  groupId: string | 'all';
  legalEntityId: string;
  brandId: string | 'all';
  operatingUnitId: string | 'all';
  locationId: string | 'all';
  viewMode: 'consolidated' | 'scoped';
}

export const HIERARCHY_NODE_TYPE_LABELS: Record<HierarchyNodeType, LocalizedHierarchyLabel> = {
  business_group: LH('Tập đoàn / Nhóm DN', 'Business Group', '企业集团', '企業グループ', '기업 그룹'),
  legal_entity: LH('Pháp nhân', 'Legal Entity', '法人实体', '法人', '법인'),
  subsidiary: LH('Công ty con', 'Subsidiary', '子公司', '子会社', '자회사'),
  brand: LH('Thương hiệu', 'Brand', '品牌', 'ブランド', '브랜드'),
  business_unit: LH('Đơn vị kinh doanh', 'Business Unit', '业务单元', '事業部', '사업부'),
  headquarters: LH('Trụ sở chính', 'Headquarters', '总部', '本社', '본사'),
  branch: LH('Chi nhánh', 'Branch', '分公司', '支店', '지점'),
  representative_office: LH('Văn phòng đại diện', 'Representative Office', '代表处', '駐在員事務所', '대표사무소'),
  business_location: LH('Địa điểm kinh doanh', 'Business Location', '经营场所', '事業拠点', '사업장'),
  retail_store: LH('Cửa hàng bán lẻ', 'Retail Store', '零售门店', '小売店', '소매점'),
  factory: LH('Nhà máy / Xưởng rang', 'Factory', '工厂', '工場', '공장'),
  warehouse: LH('Kho hàng', 'Warehouse', '仓库', '倉庫', '창고'),
  showroom: LH('Phòng trưng bày', 'Showroom', '展厅', 'ショールーム', '쇼룸'),
  distribution_center: LH('Trung tâm phân phối', 'Distribution Center', '分拨中心', '物流センター', '물류센터'),
  franchise_partner: LH('Đối tác nhượng quyền', 'Franchise Partner', '加盟商', 'フランチャイズ', '가맹점'),
};

export const ROLE_LABELS_5: Record<EnterpriseRoleCode, LocalizedHierarchyLabel> = {
  group_admin: LH('Quản trị nhóm DN', 'Group Admin', '集团管理员', 'グループ管理者', '그룹 관리자'),
  legal_entity_owner: LH('Chủ sở hữu pháp nhân', 'Legal Entity Owner', '法人所有者', '法人オーナー', '법인 소유자'),
  org_admin: LH('Quản trị tổ chức', 'Organization Admin', '组织管理员', '組織管理者', '조직 관리자'),
  brand_admin: LH('Quản trị thương hiệu', 'Brand Admin', '品牌管理员', 'ブランド管理者', '브랜드 관리자'),
  brand_content_manager: LH('Quản trị nội dung thương hiệu', 'Brand Content Manager', '品牌内容经理', 'ブランドコンテンツ担当', '브랜드 콘텐츠 매니저'),
  regional_manager: LH('Quản lý vùng', 'Regional Manager', '区域经理', 'エリアマネージャー', '지역 매니저'),
  branch_manager: LH('Quản lý chi nhánh', 'Branch Manager', '分公司经理', '支店長', '지점장'),
  store_manager: LH('Quản lý cửa hàng', 'Store Manager', '店长', '店長', '점장'),
  warehouse_manager: LH('Quản lý kho', 'Warehouse Manager', '仓库主管', '倉庫管理者', '창고 관리자'),
  department_manager: LH('Trưởng bộ phận', 'Department Manager', '部门经理', '部門長', '부서장'),
  sales_manager: LH('Quản lý kinh doanh', 'Sales Manager', '销售经理', '営業マネージャー', '영업 매니저'),
  procurement_manager: LH('Quản lý thu mua', 'Procurement Manager', '采购经理', '購買マネージャー', '구매 매니저'),
  accountant: LH('Kế toán', 'Accountant', '会计', '経理', '회계'),
  staff: LH('Nhân viên được ủy quyền', 'Authorized Staff', '授权员工', '担当スタッフ', '권한 직원'),
};

// ============================================================================
// OFFICIAL CUSTOMER ZERO RECORD (ONE LEGAL ENTITY — ZERO DUPLICATE MST!)
// ============================================================================

export const AG_LEGAL_ENTITY_ID = 'le-ag-canonical';
export const AG_CORPORATE_BRAND_ID = 'brand-ag-corporate';
export const ROAR_COMMERCIAL_BRAND_ID = 'brand-roar-coffee';

export const OFFICIAL_AG_ENTERPRISE_NODES: readonly EnterpriseNode[] = [
  {
    id: AG_LEGAL_ENTITY_ID,
    code: 'AG-LE-001',
    type: 'legal_entity',
    name: 'CÔNG TY CỔ PHẦN ĐẦU TƯ AG',
    legalEntityId: AG_LEGAL_ENTITY_ID,
    parentOperatingUnitId: null,
    associatedBrandIds: [AG_CORPORATE_BRAND_ID, ROAR_COMMERCIAL_BRAND_ID],
    ownershipMode: 'owned',
    taxId: null, // PENDING_OWNER_INPUT — never fabricated
    dependentUnitCode: null,
    verificationState: 'VERIFIED_OWNER_DECISION',
    isTestFixture: false,
    officialWebsiteUrl: null,
    storefrontSlug: 'ag-investment',
    bizboxWebsiteEntitlement: 'allocated_free_corporate',
  },
  {
    id: AG_CORPORATE_BRAND_ID,
    code: 'AG-BR-CORP',
    type: 'brand',
    name: 'AG (Corporate Brand)',
    legalEntityId: AG_LEGAL_ENTITY_ID,
    parentOperatingUnitId: AG_LEGAL_ENTITY_ID,
    associatedBrandIds: [AG_CORPORATE_BRAND_ID],
    ownershipMode: 'owned',
    taxId: null, // Inherits AG legal entity tax ID
    dependentUnitCode: null,
    verificationState: 'VERIFIED_OWNER_DECISION',
    isTestFixture: false,
    storefrontSlug: 'ag-investment',
    bizboxWebsiteEntitlement: 'allocated_free_corporate',
  },
  {
    id: ROAR_COMMERCIAL_BRAND_ID,
    code: 'AG-BR-ROAR',
    type: 'brand',
    name: 'ROAR Coffee',
    legalEntityId: AG_LEGAL_ENTITY_ID,
    parentOperatingUnitId: AG_LEGAL_ENTITY_ID,
    associatedBrandIds: [ROAR_COMMERCIAL_BRAND_ID],
    ownershipMode: 'owned',
    taxId: null, // Shares AG legal entity tax ID — NEVER separate MST
    dependentUnitCode: null,
    verificationState: 'VERIFIED_OWNER_DECISION',
    isTestFixture: false,
    officialWebsiteUrl: 'https://roarcoffee.vn/',
    storefrontSlug: 'roar-coffee',
    bizboxWebsiteEntitlement: 'external_official_plus_storefront',
  },
] as const;

export const OFFICIAL_AG_RELATIONSHIPS: readonly HierarchyRelationship[] = [
  {
    fromNodeId: AG_LEGAL_ENTITY_ID,
    toNodeId: AG_CORPORATE_BRAND_ID,
    kind: 'legal_ownership',
    note: 'Primary corporate brand of CÔNG TY CỔ PHẦN ĐẦU TƯ AG (receives 1 free corporate website entitlement).',
  },
  {
    fromNodeId: AG_LEGAL_ENTITY_ID,
    toNodeId: ROAR_COMMERCIAL_BRAND_ID,
    kind: 'legal_ownership',
    note: 'Official owner decision (TIM): ROAR Coffee is a commercial brand owned by AG, sharing one legal entity & tax ID.',
  },
] as const;

/**
 * Real locations remain EMPTY until TIM supplies verified addresses / business registration records.
 * ZERO fictional real branches or addresses.
 */
export const OFFICIAL_AG_LOCATIONS: readonly LocationMasterRecord[] = [] as const;

// ============================================================================
// CLEARLY MARKED AUTOMATED TEST FIXTURES (Cross-Brand + Cross-Tenant Isolation)
// ============================================================================

export const TEST_FIXTURE_EXTERNAL_ORG_ID = 'fixture-external-org-999';

export const TEST_FIXTURE_MULTI_LOCATION_RECORDS: readonly LocationMasterRecord[] = [
  {
    id: 'fixture-loc-ag-hq',
    code: 'FIX-HQ-01',
    legalEntityId: AG_LEGAL_ENTITY_ID,
    parentOperatingUnitId: AG_LEGAL_ENTITY_ID,
    associatedBrandIds: [AG_CORPORATE_BRAND_ID, ROAR_COMMERCIAL_BRAND_ID], // shared multi-brand location!
    locationType: 'headquarters',
    name: '[TEST FIXTURE] AG Shared Headquarters',
    registeredAddress: null,
    operatingAddress: null,
    taxOrDependentUnitId: null,
    contactEmail: null,
    contactPhone: null,
    operatingHours: null,
    coordinates: null,
    responsibleManagerUserId: 'fixture-user-ag-owner',
    departmentCodes: ['DEPT-ADMIN', 'DEPT-FIN', 'DEPT-PROC'],
    costCenterCode: 'CC-AG-HQ',
    profitCenterCode: 'PC-AG-CORP',
    warehouseIds: ['fixture-loc-shared-wh'],
    storefrontSlugs: ['ag-investment', 'roar-coffee'],
    websiteUrls: ['https://roarcoffee.vn/'],
    operationalStatus: 'planned',
    openedAt: null,
    closedAt: null,
    isTestFixture: true,
    auditHistory: [{ at: '2026-12-30T00:00:00Z', actor: 'system-test', action: 'fixture:init', note: 'Synthetic automated test fixture only.' }],
  },
  {
    id: 'fixture-loc-shared-wh',
    code: 'FIX-WH-01',
    legalEntityId: AG_LEGAL_ENTITY_ID,
    parentOperatingUnitId: 'fixture-loc-ag-hq',
    associatedBrandIds: [AG_CORPORATE_BRAND_ID, ROAR_COMMERCIAL_BRAND_ID], // shared warehouse serving 2 brands
    locationType: 'warehouse',
    name: '[TEST FIXTURE] Shared Multi-Brand Warehouse',
    registeredAddress: null,
    operatingAddress: null,
    taxOrDependentUnitId: null,
    contactEmail: null,
    contactPhone: null,
    operatingHours: null,
    coordinates: null,
    responsibleManagerUserId: 'fixture-user-wh-mgr',
    departmentCodes: ['DEPT-WMS'],
    costCenterCode: 'CC-SHARED-WH',
    profitCenterCode: null,
    warehouseIds: ['fixture-loc-shared-wh'],
    storefrontSlugs: [],
    websiteUrls: [],
    operationalStatus: 'planned',
    openedAt: null,
    closedAt: null,
    isTestFixture: true,
    auditHistory: [{ at: '2026-12-30T00:00:00Z', actor: 'system-test', action: 'fixture:init', note: 'Synthetic automated test fixture only.' }],
  },
  {
    id: 'fixture-loc-roar-store-01',
    code: 'FIX-ST-ROAR-01',
    legalEntityId: AG_LEGAL_ENTITY_ID,
    parentOperatingUnitId: ROAR_COMMERCIAL_BRAND_ID,
    associatedBrandIds: [ROAR_COMMERCIAL_BRAND_ID],
    locationType: 'retail_store',
    name: '[TEST FIXTURE] ROAR Brand Store A',
    registeredAddress: null,
    operatingAddress: null,
    taxOrDependentUnitId: null,
    contactEmail: null,
    contactPhone: null,
    operatingHours: null,
    coordinates: null,
    responsibleManagerUserId: 'fixture-user-roar-store-mgr',
    departmentCodes: ['DEPT-RETAIL'],
    costCenterCode: 'CC-ROAR-ST01',
    profitCenterCode: 'PC-ROAR-RETAIL',
    warehouseIds: ['fixture-loc-shared-wh'],
    storefrontSlugs: ['roar-coffee'],
    websiteUrls: ['https://roarcoffee.vn/'],
    operationalStatus: 'planned',
    openedAt: null,
    closedAt: null,
    isTestFixture: true,
    auditHistory: [{ at: '2026-12-30T00:00:00Z', actor: 'system-test', action: 'fixture:init', note: 'Synthetic automated test fixture only.' }],
  },
] as const;

// ============================================================================
// SERVER-MIRRORED LEAST-PRIVILEGE RBAC & ISOLATION EVALUATOR
// ============================================================================

const ORG_WIDE_ROLES = new Set<EnterpriseRoleCode>(['group_admin', 'legal_entity_owner', 'org_admin']);

const ROLE_ACTIONS: Record<EnterpriseRoleCode, ReadonlySet<AccessAction>> = {
  group_admin: new Set([
    'org:read', 'org:manage', 'brand:read', 'brand:manage', 'brand:content:write',
    'location:read', 'location:manage', 'inventory:manage', 'procurement:manage',
    'crm:manage', 'rfq:manage', 'finance:read', 'finance:report:consolidated',
    'website:corporate:manage', 'website:brand:preview',
  ]),
  legal_entity_owner: new Set([
    'org:read', 'org:manage', 'brand:read', 'brand:manage', 'brand:content:write',
    'location:read', 'location:manage', 'inventory:manage', 'procurement:manage',
    'crm:manage', 'rfq:manage', 'finance:read', 'finance:report:consolidated',
    'website:corporate:manage', 'website:brand:preview',
  ]),
  org_admin: new Set([
    'org:read', 'org:manage', 'brand:read', 'brand:manage', 'brand:content:write',
    'location:read', 'location:manage', 'crm:manage', 'rfq:manage',
    'finance:read', 'website:corporate:manage', 'website:brand:preview',
  ]),
  brand_admin: new Set([
    'brand:read', 'brand:manage', 'brand:content:write', 'location:read',
    'crm:manage', 'rfq:manage', 'website:brand:preview',
  ]),
  brand_content_manager: new Set(['brand:read', 'brand:content:write', 'website:brand:preview']),
  regional_manager: new Set(['brand:read', 'location:read', 'location:manage', 'crm:manage', 'rfq:manage']),
  branch_manager: new Set(['location:read', 'location:manage', 'crm:manage', 'rfq:manage']),
  store_manager: new Set(['location:read', 'location:manage', 'crm:manage']),
  warehouse_manager: new Set(['location:read', 'inventory:manage']),
  department_manager: new Set(['location:read', 'crm:manage', 'rfq:manage']),
  sales_manager: new Set(['brand:read', 'location:read', 'crm:manage', 'rfq:manage']),
  procurement_manager: new Set(['org:read', 'location:read', 'procurement:manage', 'rfq:manage']),
  accountant: new Set(['org:read', 'location:read', 'finance:read', 'finance:report:consolidated']),
  staff: new Set(['location:read', 'brand:read']),
};

export function evaluateHierarchyAccess(
  assignment: ScopedRoleAssignment,
  target: AccessResourceScope
): { allowed: boolean; reason: string } {
  // 1. Strict cross-tenant legal entity boundary (NEVER bypassed by enterprise roles)
  if (assignment.orgId !== target.orgId) {
    return { allowed: false, reason: 'CROSS_TENANT_DENIED' };
  }

  // 2. Role permission check
  const allowedActions = ROLE_ACTIONS[assignment.roleCode];
  if (!allowedActions || !allowedActions.has(target.action)) {
    return { allowed: false, reason: 'ACTION_NOT_PERMITTED_FOR_ROLE' };
  }

  // 3. Organization-wide roles may access any brand/location inside the SAME legal entity
  if (ORG_WIDE_ROLES.has(assignment.roleCode) || assignment.roleCode === 'accountant' || assignment.roleCode === 'procurement_manager') {
    return { allowed: true, reason: 'ORG_SCOPE_AUTHORIZED' };
  }

  // 4. Cross-brand boundary inside the same legal entity
  if (target.brandId) {
    const brands = assignment.brandIds || [];
    if (brands.length > 0 && !brands.includes(target.brandId)) {
      return { allowed: false, reason: 'CROSS_BRAND_SCOPE_DENIED' };
    }
    if (brands.length === 0 && (assignment.roleCode === 'brand_admin' || assignment.roleCode === 'brand_content_manager')) {
      return { allowed: false, reason: 'BRAND_ASSIGNMENT_REQUIRED' };
    }
  }

  // 5. Cross-location boundary (supports users assigned to multiple locations!)
  if (target.locationId) {
    const locs = assignment.locationIds || [];
    if (locs.length > 0 && !locs.includes(target.locationId)) {
      return { allowed: false, reason: 'CROSS_LOCATION_SCOPE_DENIED' };
    }
    if (
      locs.length === 0 &&
      (assignment.roleCode === 'branch_manager' ||
        assignment.roleCode === 'store_manager' ||
        assignment.roleCode === 'warehouse_manager' ||
        assignment.roleCode === 'regional_manager')
    ) {
      return { allowed: false, reason: 'LOCATION_ASSIGNMENT_REQUIRED' };
    }
  }

  return { allowed: true, reason: 'SCOPED_AUTHORIZED' };
}

// ============================================================================
// UNIFIED NEXO ECOSYSTEM IDENTITY MAPPING (LIVE SYNC = FALSE)
// ============================================================================

export interface EcosystemIdentityMappingRow {
  system: 'BIZBOX' | 'NEXO_ONE' | 'NEXO_ERP' | 'VINAOFFICE' | 'NEXA' | 'SOCIVI' | 'ROAR_COFFEE_V3';
  legalEntityKey: string;
  brandKeys: string[];
  dbConnectorConstraintPresent: boolean;
  liveSyncEnabled: false;
  crossDomainTokenSharing: false;
  status: 'contract_draft' | 'gap_needs_schema_extension' | 'read_only_catalog_source';
}

export const AG_ROAR_ECOSYSTEM_IDENTITY_MAP: readonly EcosystemIdentityMappingRow[] = [
  { system: 'BIZBOX', legalEntityKey: AG_LEGAL_ENTITY_ID, brandKeys: [AG_CORPORATE_BRAND_ID, ROAR_COMMERCIAL_BRAND_ID], dbConnectorConstraintPresent: true, liveSyncEnabled: false, crossDomainTokenSharing: false, status: 'contract_draft' },
  { system: 'NEXO_ONE', legalEntityKey: AG_LEGAL_ENTITY_ID, brandKeys: [AG_CORPORATE_BRAND_ID, ROAR_COMMERCIAL_BRAND_ID], dbConnectorConstraintPresent: true, liveSyncEnabled: false, crossDomainTokenSharing: false, status: 'contract_draft' },
  { system: 'NEXO_ERP', legalEntityKey: AG_LEGAL_ENTITY_ID, brandKeys: [AG_CORPORATE_BRAND_ID, ROAR_COMMERCIAL_BRAND_ID], dbConnectorConstraintPresent: true, liveSyncEnabled: false, crossDomainTokenSharing: false, status: 'contract_draft' },
  { system: 'VINAOFFICE', legalEntityKey: AG_LEGAL_ENTITY_ID, brandKeys: [AG_CORPORATE_BRAND_ID], dbConnectorConstraintPresent: true, liveSyncEnabled: false, crossDomainTokenSharing: false, status: 'contract_draft' },
  { system: 'NEXA', legalEntityKey: AG_LEGAL_ENTITY_ID, brandKeys: [AG_CORPORATE_BRAND_ID, ROAR_COMMERCIAL_BRAND_ID], dbConnectorConstraintPresent: false, liveSyncEnabled: false, crossDomainTokenSharing: false, status: 'gap_needs_schema_extension' },
  { system: 'SOCIVI', legalEntityKey: AG_LEGAL_ENTITY_ID, brandKeys: [AG_CORPORATE_BRAND_ID, ROAR_COMMERCIAL_BRAND_ID], dbConnectorConstraintPresent: true, liveSyncEnabled: false, crossDomainTokenSharing: false, status: 'contract_draft' },
  { system: 'ROAR_COFFEE_V3', legalEntityKey: AG_LEGAL_ENTITY_ID, brandKeys: [ROAR_COMMERCIAL_BRAND_ID], dbConnectorConstraintPresent: false, liveSyncEnabled: false, crossDomainTokenSharing: false, status: 'read_only_catalog_source' },
] as const;

export function serializeEnterpriseContext(ctx: EnterpriseContextState): string {
  const params = new URLSearchParams();
  if (ctx.groupId && ctx.groupId !== 'all') params.set('group', ctx.groupId);
  if (ctx.legalEntityId) params.set('entity', ctx.legalEntityId);
  if (ctx.brandId && ctx.brandId !== 'all') params.set('brand', ctx.brandId);
  if (ctx.operatingUnitId && ctx.operatingUnitId !== 'all') params.set('unit', ctx.operatingUnitId);
  if (ctx.locationId && ctx.locationId !== 'all') params.set('loc', ctx.locationId);
  params.set('view', ctx.viewMode);
  return params.toString();
}

export function getHierarchyNodeLabel(type: HierarchyNodeType, locale: Locale): string {
  return HIERARCHY_NODE_TYPE_LABELS[type][locale] || HIERARCHY_NODE_TYPE_LABELS[type].vi;
}

export function getEnterpriseRoleLabel(code: EnterpriseRoleCode, locale: Locale): string {
  return ROLE_LABELS_5[code][locale] || ROLE_LABELS_5[code].vi;
}
