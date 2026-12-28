/**
 * BIZBOX V22.0 — Canonical Types for Business Directory, Contact Sphere,
 * Power Team, Admin Import (23-field Pilot), Owner Claim & Storefront 360.
 *
 * Strictly separates 3 data classifications:
 *  - SYNTHETIC_DEMO (existing V21.1 pilot seed)
 *  - SOURCE_CHECKED_PRIVATE (official website checked; NOT KYC/claimed/public)
 *  - OWNER_APPROVED_REAL (claimed & approved by authorized business owner)
 */

export type V22DataClassification =
  | 'SYNTHETIC_DEMO'
  | 'SOURCE_CHECKED_PRIVATE'
  | 'OWNER_APPROVED_REAL';

export type V22RecordCheckStatus =
  | 'UNCHECKED'
  | 'SOURCE_CHECKED'
  | 'KYC_VERIFIED';

export type V22ClaimStatus =
  | 'UNCLAIMED'
  | 'CLAIM_REQUESTED'
  | 'DOMAIN_VERIFIED'
  | 'DOCUMENT_REVIEW'
  | 'NEEDS_INFORMATION'
  | 'APPROVED'
  | 'CLAIMED'
  | 'REJECTED'
  | 'DISPUTED'
  | 'REVOKED';

export type V22PublishStatus =
  | 'DRAFT_PRIVATE'
  | 'PENDING_PUBLISH_REVIEW'
  | 'PUBLISHED'
  | 'HIDDEN'
  | 'SUSPENDED'
  | 'WITHDRAWN';

export type V22MediaPermissionStatus =
  | 'OWNER_PERMISSION_REQUIRED'
  | 'OWNER_UPLOADED'
  | 'LICENSED_VERIFIED'
  | 'REVOKED';

export type V22TaxonomyLinkSource = 'suggested' | 'owner_declared' | 'approved';

export type V22ImportRowStatus =
  | 'NEW'
  | 'UNCHANGED'
  | 'UPDATE_METADATA'
  | 'REVIEW'
  | 'REJECTED'
  | 'IMPORTED'
  | 'FAILED';

export type V22ImportSourceType =
  | 'csv'
  | 'xlsx'
  | 'tsv'
  | 'json'
  | 'google_sheet_export'
  | 'vinasheet_csv'
  | 'vinasheet_xlsx';

export const PILOT_23_FIELDS = [
  'bizbox_id',
  'company_name',
  'legal_name_or_display',
  'tax_id',
  'contact_sphere',
  'power_team',
  'industry',
  'province_city',
  'website',
  'business_phone',
  'business_email',
  'contact_channel_type',
  'catalog_seed',
  'source_contact_url',
  'source_supplement_url',
  'verification_note',
  'checked_date_ict',
  'record_status',
  'claim_status',
  'publish_status',
  'source_type',
  'chapter_reference',
  'logo_image_status',
] as const;

export type Pilot23FieldKey = (typeof PILOT_23_FIELDS)[number];

export interface V22FieldVisibility {
  legal_name: boolean;
  trading_name: boolean;
  logo: boolean;
  cover: boolean;
  intro: boolean;
  website: boolean;
  hotline: boolean;
  email: boolean;
  address: boolean;
  tax_id: boolean;
  service_areas: boolean;
  catalog: boolean;
}

export const DEFAULT_DRAFT_FIELD_VISIBILITY: V22FieldVisibility = {
  legal_name: true,
  trading_name: true,
  logo: false,
  cover: false,
  intro: true,
  website: true,
  hotline: false,
  email: false,
  address: false,
  tax_id: false,
  service_areas: true,
  catalog: false,
};

export interface V22NormalizedPilotRow {
  bizbox_id: string;
  company_name: string;
  legal_name_or_display: string;
  legal_name_verified: boolean;
  name_normalized: string;
  tax_id: string | null;
  tax_id_normalized: string | null;
  contact_spheres: string[];
  power_teams: string[];
  industries: string[];
  province_city: string | null;
  service_areas: string[];
  website: string | null;
  domain_normalized: string | null;
  business_phone: string | null;
  business_email: string | null;
  contact_channel_type: string | null;
  catalog_seed_headings: string[];
  source_contact_url: string | null;
  source_supplement_url: string | null;
  verification_note: string | null;
  checked_date_raw: string | null;
  checked_date_ict: string | null;
  record_status: 'UNCHECKED' | 'SOURCE_CHECKED';
  claim_status: 'UNCLAIMED';
  publish_status: 'DRAFT_PRIVATE';
  source_type: string;
  chapter_reference: string | null;
  logo_image_status: V22MediaPermissionStatus;
}

export interface V22RowError {
  batchId?: string;
  rowNumber: number;
  externalId?: string;
  field: string;
  errorCode: string;
  severity: 'error' | 'warning' | 'review';
  message: string;
  suggestedResolution: string;
}

export interface V22ImportPreviewRow {
  rowNumber: number;
  externalId: string | null;
  rowFingerprint: string;
  dedupeKey: string | null;
  matchedOrgId: string | null;
  rowStatus: V22ImportRowStatus;
  raw: Record<string, string>;
  normalized: V22NormalizedPilotRow;
  errors: V22RowError[];
  resolvedDecision?: 'skip' | 'create_separate' | 'merge_approved' | 'reject' | null;
  resolvedNote?: string | null;
}

export interface V22QcChecklistItem {
  step: string;
  requirement: string;
  status: 'PENDING' | 'PASS' | 'REVIEW' | 'FAIL';
  note?: string;
}

export interface V22ImportBatch {
  id: string;
  batchCode: string;
  idempotencyKey: string;
  sourceType: V22ImportSourceType;
  fileName: string;
  fileSha256: string;
  sheetName: string | null;
  columnMapping: Record<string, string>;
  qcChecklist: V22QcChecklistItem[];
  totalRows: number;
  newRows: number;
  unchangedRows: number;
  updateMetadataRows: number;
  reviewRows: number;
  rejectedRows: number;
  importedRows: number;
  failedRows: number;
  status: 'PREVIEW' | 'COMMITTED' | 'PARTIAL' | 'FAILED' | 'ROLLED_BACK';
  rightsAttested: boolean;
  createdBy: string;
  createdAt: string;
  committedAt: string | null;
  rows: V22ImportPreviewRow[];
}

export interface V22OrganizationRecord {
  id: string;
  slug: string;
  externalId: string | null;
  sourceNamespace: string;
  tradingName: string;
  legalName: string;
  legalNameVerified: boolean;
  nameNormalized: string;
  taxId: string | null;
  taxIdNormalized: string | null;
  website: string | null;
  domainNormalized: string | null;
  province: string | null;
  city: string | null;
  serviceAreas: string[];
  contactSphereCodes: string[];
  powerTeamCodes: string[];
  industryLabels: string[];
  taxonomyLinkSource: V22TaxonomyLinkSource;
  descriptionVi: string;
  capabilityProfile: Record<string, unknown>;
  catalogSeedHeadings: string[];
  catalogOwnerApproved: boolean;
  logoPath: string | null;
  coverPath: string | null;
  logoImageStatus: V22MediaPermissionStatus;
  optionalChapter: string | null;
  dataClassification: V22DataClassification;
  dataCheckStatus: V22RecordCheckStatus;
  claimStatus: V22ClaimStatus;
  directoryStatus: V22PublishStatus;
  publicVisible: boolean;
  fieldVisibility: V22FieldVisibility;
  ownerUserId: string | null;
  isDemo: boolean;
  // Strictly private admin-only source/contact metadata
  privateContacts: {
    businessPhoneText: string | null;
    businessEmail: string | null;
    contactChannelType: string | null;
  };
  privateProvenance: {
    sourceType: string;
    sourceContactUrl: string | null;
    sourceSupplementUrl: string | null;
    verificationNote: string | null;
    checkedDateRaw: string | null;
    checkedDateIct: string | null;
    rawLegalNameOrDisplay: string;
    importBatchId: string | null;
  };
  updatedAt: string;
}

export interface V22PublicDirectoryCard {
  orgId: string;
  slug: string;
  tradingName: string;
  legalName: string | null;
  province: string | null;
  city: string | null;
  serviceAreas: string[];
  contactSphereCodes: string[];
  powerTeamCodes: string[];
  industryLabels: string[];
  website: string | null;
  publicHotline: string | null;
  publicEmail: string | null;
  publicTaxId: string | null;
  logoPath: string | null;
  coverPath: string | null;
  descriptionVi: string;
  dataClassification: V22DataClassification;
  dataCheckStatus: V22RecordCheckStatus;
  claimStatus: V22ClaimStatus;
  directoryStatus: V22PublishStatus;
  catalogOwnerApproved: boolean;
  isDemo: boolean;
  updatedAt: string;
}

export interface V22StorefrontProduct {
  id: string;
  orgId: string;
  sku: string;
  name: string;
  category: string;
  priceMode: 'fixed' | 'rfq_contact';
  basePriceVnd: number | null;
  unit: string;
  spec: string;
  ownerApproved: boolean;
  mediaRightsNote: string;
}

export interface V22ClaimRequest {
  id: string;
  orgId: string | null;
  requestedCompanyName: string;
  requestedDomain: string | null;
  requestedTaxId: string | null;
  requesterUserId: string;
  workEmail: string;
  emailDomain: string;
  isFreeEmailDomain: boolean;
  claimMethod: 'domain_email' | 'verification_doc' | 'hybrid';
  evidencePaths: string[];
  status: V22ClaimStatus;
  consentConfirmedAt: string;
  reviewedBy: string | null;
  decisionNote: string | null;
  idempotencyKey: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface V22TaxonomySphere {
  code: string;
  slug: string;
  nameVi: string;
  nameEn: string;
  descriptionVi: string;
  aliases: string[];
  isPilotGroup: boolean;
}

export interface V22TaxonomyPowerTeam {
  code: string;
  slug: string;
  nameVi: string;
  nameEn: string;
  sphereCodes: string[];
  targetScenarioVi: string;
  aliases: string[];
  isPilotGroup: boolean;
}

export interface V22Province {
  code: string;
  nameVi: string;
  nameEn: string;
  region: 'north' | 'central' | 'south' | 'nationwide';
}

export const V22_PILOT_CONTACT_SPHERES: V22TaxonomySphere[] = [
  {
    code: 'CS-PILOT-01',
    slug: 'van-phong-cong-nghe',
    nameVi: 'Văn phòng & Công nghệ',
    nameEn: 'Office & Technology',
    descriptionVi: 'Nhóm ngành bổ trợ cung ứng thiết bị văn phòng và giải pháp số cho doanh nghiệp.',
    aliases: ['văn phòng & công nghệ', 'văn phòng và công nghệ', 'office & technology', 'van phong cong nghe'],
    isPilotGroup: true,
  },
  {
    code: 'CS-PILOT-02',
    slug: 'san-xuat-fb',
    nameVi: 'Sản xuất & F&B',
    nameEn: 'Manufacturing & F&B',
    descriptionVi: 'Chuỗi giá trị nguyên liệu, bao bì, thiết bị và sản phẩm thực phẩm đồ uống.',
    aliases: ['sản xuất & f&b', 'sản xuất và f&b', 'manufacturing & f&b', 'san xuat f&b'],
    isPilotGroup: true,
  },
  {
    code: 'CS-PILOT-03',
    slug: 'logistics-thuong-mai',
    nameVi: 'Logistics & Thương mại',
    nameEn: 'Logistics & Trade',
    descriptionVi: 'Mạng lưới chuyển phát, giao nhận, kho vận, cảng và thương mại B2B.',
    aliases: ['logistics & thương mại', 'logistics và thương mại', 'logistics & trade', 'logistics thuong mai'],
    isPilotGroup: true,
  },
  {
    code: 'CS-PILOT-04',
    slug: 'xay-dung-bat-dong-san',
    nameVi: 'Xây dựng & Bất động sản',
    nameEn: 'Construction & Real Estate',
    descriptionVi: 'Nhóm vật liệu, hoàn thiện công trình và hạ tầng không gian thương mại.',
    aliases: ['xây dựng & bất động sản', 'xây dựng và bất động sản', 'construction & real estate', 'xay dung bat dong san'],
    isPilotGroup: true,
  },
];

export const V22_PILOT_POWER_TEAMS: V22TaxonomyPowerTeam[] = [
  {
    code: 'PT-PILOT-01',
    slug: 'van-phong-pham-thiet-bi',
    nameVi: 'Văn phòng phẩm & thiết bị',
    nameEn: 'Stationery & Office Equipment',
    sphereCodes: ['CS-PILOT-01'],
    targetScenarioVi: 'Trang bị vận hành văn phòng trọn gói.',
    aliases: ['văn phòng phẩm & thiết bị', 'văn phòng phẩm và thiết bị', 'stationery'],
    isPilotGroup: true,
  },
  {
    code: 'PT-PILOT-02',
    slug: 'giai-phap-so-doanh-nghiep',
    nameVi: 'Giải pháp số cho doanh nghiệp',
    nameEn: 'Enterprise Digital Solutions',
    sphereCodes: ['CS-PILOT-01'],
    targetScenarioVi: 'Chuyển đổi số, phần mềm quản trị và hạ tầng CNTT.',
    aliases: ['giải pháp số cho doanh nghiệp', 'digital solutions'],
    isPilotGroup: true,
  },
  {
    code: 'PT-PILOT-03',
    slug: 'nguyen-lieu-bao-bi-thiet-bi-fb',
    nameVi: 'Nguyên liệu, bao bì & thiết bị F&B',
    nameEn: 'F&B Ingredients, Packaging & Equipment',
    sphereCodes: ['CS-PILOT-02'],
    targetScenarioVi: 'Chuỗi cung ứng đầu vào cho nhà hàng, quán và nhà máy F&B.',
    aliases: ['nguyên liệu, bao bì & thiết bị f&b', 'bao bi f&b', 'nguyen lieu f&b'],
    isPilotGroup: true,
  },
  {
    code: 'PT-PILOT-04',
    slug: 'thuc-pham-do-uong',
    nameVi: 'Thực phẩm & đồ uống',
    nameEn: 'Food & Beverage',
    sphereCodes: ['CS-PILOT-02'],
    targetScenarioVi: 'Cung ứng thực phẩm, đồ uống B2B và kênh phân phối.',
    aliases: ['thực phẩm & đồ uống', 'thực phẩm và đồ uống', 'food & beverage', 'f&b'],
    isPilotGroup: true,
  },
  {
    code: 'PT-PILOT-05',
    slug: 'chuyen-phat-giao-nhan',
    nameVi: 'Chuyển phát & giao nhận',
    nameEn: 'Express & Freight Forwarding',
    sphereCodes: ['CS-PILOT-03'],
    targetScenarioVi: 'Vận chuyển nhanh, giao nhận nội địa và quốc tế.',
    aliases: ['chuyển phát & giao nhận', 'chuyen phat', 'giao nhan', 'express'],
    isPilotGroup: true,
  },
  {
    code: 'PT-PILOT-06',
    slug: 'kho-van-cang',
    nameVi: 'Kho vận & cảng',
    nameEn: 'Warehousing & Port Services',
    sphereCodes: ['CS-PILOT-03'],
    targetScenarioVi: 'Lưu kho, trung tâm phân phối và dịch vụ cảng.',
    aliases: ['kho vận & cảng', 'kho van', 'cang', 'warehousing'],
    isPilotGroup: true,
  },
  {
    code: 'PT-PILOT-07',
    slug: 'vat-lieu-hoan-thien-cong-trinh',
    nameVi: 'Vật liệu & hoàn thiện công trình',
    nameEn: 'Materials & Construction Finishing',
    sphereCodes: ['CS-PILOT-04'],
    targetScenarioVi: 'Cung ứng vật liệu xây dựng và hoàn thiện nội/ngoại thất.',
    aliases: ['vật liệu & hoàn thiện công trình', 'vat lieu xay dung', 'hoan thien cong trinh'],
    isPilotGroup: true,
  },
];

export const V22_PROVINCES: V22Province[] = [
  { code: 'VN-ALL', nameVi: 'Toàn quốc', nameEn: 'Nationwide', region: 'nationwide' },
  { code: 'VN-HN', nameVi: 'Hà Nội', nameEn: 'Hanoi', region: 'north' },
  { code: 'VN-HCM', nameVi: 'TP. Hồ Chí Minh', nameEn: 'Ho Chi Minh City', region: 'south' },
  { code: 'VN-DN', nameVi: 'Đà Nẵng', nameEn: 'Da Nang', region: 'central' },
  { code: 'VN-HP', nameVi: 'Hải Phòng', nameEn: 'Hai Phong', region: 'north' },
  { code: 'VN-CT', nameVi: 'Cần Thơ', nameEn: 'Can Tho', region: 'south' },
  { code: 'VN-BD', nameVi: 'Bình Dương', nameEn: 'Binh Duong', region: 'south' },
  { code: 'VN-DNA', nameVi: 'Đồng Nai', nameEn: 'Dong Nai', region: 'south' },
  { code: 'VN-BN', nameVi: 'Bắc Ninh', nameEn: 'Bac Ninh', region: 'north' },
  { code: 'VN-QN', nameVi: 'Quảng Ninh', nameEn: 'Quang Ninh', region: 'north' },
  { code: 'VN-KH', nameVi: 'Khánh Hòa', nameEn: 'Khanh Hoa', region: 'central' },
  { code: 'VN-TTH', nameVi: 'Thừa Thiên Huế', nameEn: 'Thua Thien Hue', region: 'central' },
  { code: 'VN-LA', nameVi: 'Long An', nameEn: 'Long An', region: 'south' },
  { code: 'VN-BRVT', nameVi: 'Bà Rịa - Vũng Tàu', nameEn: 'Ba Ria - Vung Tau', region: 'south' },
  { code: 'VN-NA', nameVi: 'Nghệ An', nameEn: 'Nghe An', region: 'central' },
  { code: 'VN-TH', nameVi: 'Thanh Hóa', nameEn: 'Thanh Hoa', region: 'central' },
];
