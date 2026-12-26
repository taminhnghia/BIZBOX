/**
 * BIZBOX 360 V12.1 — Business Data Universe 2.0 & Acquisition Console Engine (Phases 201–205)
 *
 * Extends MD01–MD40 without duplicating taxonomies or fabricating real-world coverage:
 * - Maps all 27 requested priority industry classifications onto IND01–IND40
 * - Enforces mandatory real-world record provenance fields before VERIFIED publication
 * - Tracks honest acquisition targets vs actual counts
 * - Strictly separates DEMO, PUBLIC_REFERENCE, PENDING_VERIFICATION, and VERIFIED
 * - Preserves ROAR Coffee Roastery as PENDING_VERIFICATION until approved assets are supplied
 */
import { INDUSTRY_SECTORS } from '../data/businessUniverseTaxonomies.js';
import {
  BRAND_ENCYCLOPEDIA,
  ENTREPRENEUR_DIRECTORY,
  FACTORY_ATLAS,
  KNOWLEDGE_ARTICLES,
  VIETNAM_GEO_NODES,
} from '../data/businessUniverseEntities.js';
import { SEED_COMPANIES } from '../data/ecosystemSeed.js';
import { SEED_PRODUCTS, SEED_SERVICES, SEED_SPACES } from '../data/seed.js';
import { computeUniverseInventory } from './businessUniverseEngine.js';
import { detectDuplicatesInRecords, runMasterDataAudit } from './masterDataGovernance.js';
import { sanitizeCsvFormula } from './importExport.js';
import type { DataClassification, MasterDomainId } from '../data/businessUniverseTypes';

export interface AcquisitionRecordDraft {
  id: string;
  domainId: MasterDomainId;
  name: string;
  taxCode?: string;
  sourceRef: string;
  verificationStatus: 'DEMO' | 'PUBLIC_REFERENCE' | 'PENDING_VERIFICATION' | 'VERIFIED';
  dataOwner: string;
  lastVerifiedDate: string;
  qualityStatus: 'draft' | 'needs_review' | 'approved' | 'rejected';
  publicationPermission: 'internal_only' | 'public_with_attribution' | 'restricted';
  imageRights?: string;
  hasImage?: boolean;
  submittedBy: string;
  reviewerId?: string;
}

export interface AcquisitionValidationResult {
  valid: boolean;
  completenessScore: number; // 0..100
  errors: string[];
  warnings: string[];
  sanitizedName: string;
}

export function validateRealWorldRecord(rec: AcquisitionRecordDraft): AcquisitionValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  if (!rec.id?.trim()) errors.push('Thiếu mã định danh duy nhất (id).');
  if (!rec.name?.trim()) errors.push('Thiếu tên thực thể (name).');
  if (!rec.sourceRef?.trim()) errors.push('Thiếu nguồn tham chiếu hoặc URL xác minh (sourceRef).');
  if (!rec.dataOwner?.trim()) errors.push('Thiếu người phụ trách dữ liệu (dataOwner).');
  if (!rec.lastVerifiedDate?.trim()) {
    warnings.push('Chưa có ngày xác minh gần nhất (lastVerifiedDate).');
  }
  if (rec.hasImage && !rec.imageRights?.trim()) {
    errors.push('Hồ sơ có hình ảnh nhưng thiếu quyền sử dụng ảnh (imageRights).');
  }
  if (rec.verificationStatus === 'VERIFIED') {
    if (!rec.lastVerifiedDate?.trim()) {
      errors.push('Bản ghi VERIFIED bắt buộc có ngày xác minh (lastVerifiedDate).');
    }
    if (!rec.reviewerId?.trim()) {
      errors.push('Bản ghi VERIFIED bắt buộc có người duyệt độc lập (Maker-Checker).');
    } else if (rec.reviewerId.trim().toLowerCase() === rec.submittedBy.trim().toLowerCase()) {
      errors.push('Người gửi hồ sơ không được tự duyệt sang trạng thái VERIFIED.');
    }
  }
  if (rec.publicationPermission === 'restricted' && rec.verificationStatus === 'VERIFIED') {
    warnings.push('Bản ghi đang đặt restricted — sẽ không hiển thị công khai.');
  }

  const checkedFields = [
    Boolean(rec.id?.trim()),
    Boolean(rec.name?.trim()),
    Boolean(rec.sourceRef?.trim()),
    Boolean(rec.dataOwner?.trim()),
    Boolean(rec.lastVerifiedDate?.trim()),
    Boolean(rec.qualityStatus),
    Boolean(rec.publicationPermission),
    !rec.hasImage || Boolean(rec.imageRights?.trim()),
  ];
  const completenessScore = Math.round(
    (checkedFields.filter(Boolean).length / checkedFields.length) * 100
  );

  // Neutralize spreadsheet formula prefixes if ever exported
  const sanitizedName = sanitizeCsvFormula(rec.name.trim());

  return {
    valid: errors.length === 0,
    completenessScore,
    errors,
    warnings,
    sanitizedName,
  };
}

export interface PriorityIndustryMapping {
  labelEn: string;
  labelVi: string;
  sectorCode: string;
  sectorSlug: string;
  actualCompanies: number;
  actualProducts: number;
  actualServices: number;
}

/**
 * Maps all 27 industry classifications explicitly requested in Phase 201–205 onto IND01–IND40.
 */
const PRIORITY_27_MAP: [en: string, vi: string, sectorCode: string][] = [
  ['Office supplies and stationery', 'Văn phòng phẩm', 'IND17'],
  ['Office furniture', 'Nội thất văn phòng', 'IND19'],
  ['Computers and IT equipment', 'Máy tính & thiết bị IT', 'IND25'],
  ['Electronics', 'Thiết bị điện tử', 'IND11'],
  ['FMCG', 'Hàng tiêu dùng nhanh', 'IND05'],
  ['Food and beverages', 'Thực phẩm & đồ uống', 'IND02'],
  ['Coffee and tea', 'Cà phê & trà', 'IND04'],
  ['Agriculture', 'Nông nghiệp', 'IND01'],
  ['Manufacturing', 'Sản xuất công nghiệp', 'IND09'],
  ['Packaging and printing', 'Bao bì & in ấn', 'IND13'],
  ['Industrial equipment', 'Thiết bị công nghiệp', 'IND10'],
  ['Construction', 'Xây dựng', 'IND20'],
  ['Logistics', 'Logistics & kho vận', 'IND33'],
  ['Accounting and taxation', 'Kế toán & thuế', 'IND29'],
  ['Legal and consulting', 'Pháp lý & tư vấn', 'IND30'],
  ['Human resources', 'Nhân sự', 'IND31'],
  ['Recruitment', 'Tuyển dụng', 'IND31'],
  ['Marketing and advertising', 'Marketing & quảng cáo', 'IND28'],
  ['Software and SaaS', 'Phần mềm & SaaS', 'IND26'],
  ['Hospitality', 'Khách sạn & Horeca', 'IND39'],
  ['Commercial real estate', 'Bất động sản thương mại', 'IND21'],
  ['Education and training', 'Giáo dục & đào tạo', 'IND37'],
  ['Corporate gifts', 'Quà tặng doanh nghiệp', 'IND40'],
  ['Health and workplace wellness', 'Y tế & sức khỏe nơi làm việc', 'IND38'],
  ['Environmental services', 'Dịch vụ môi trường', 'IND23'],
  ['Import and export', 'Xuất nhập khẩu', 'IND34'],
  ['Financial and insurance services', 'Tài chính & bảo hiểm', 'IND32'],
];

export interface DataChangeHistoryEntry {
  id: string;
  recordId: string;
  domainId: MasterDomainId;
  action: 'imported' | 'validated' | 'duplicate_flagged' | 'approved' | 'rejected';
  actor: string;
  note: string;
  timestamp: string;
}

export interface DataSourceRegistryItem {
  id: string;
  name: string;
  type: 'internal_seed' | 'brand_owner' | 'official_registry' | 'pending_partner';
  classification: DataClassification;
  verificationNote: string;
  publicationPermission: string;
}

export const V121_DATA_SOURCES: DataSourceRegistryItem[] = [
  {
    id: 'SRC-BIZBOX-DEMO',
    name: 'BIZBOX Synthetic Seed Catalog',
    type: 'internal_seed',
    classification: 'DEMO',
    verificationNote: 'Dữ liệu minh họa nội bộ — không dùng để tuyên bố độ phủ thị trường thật.',
    publicationPermission: 'demo_only',
  },
  {
    id: 'SRC-TAXONOMY-REF',
    name: 'BIZBOX Commercial Industry Taxonomy (IND01–IND40)',
    type: 'official_registry',
    classification: 'PUBLIC_REFERENCE',
    verificationNote: 'Cần đối chiếu bảng mã VSIC và địa giới hành chính chính thức khi nhập dữ liệu sản xuất.',
    publicationPermission: 'public_with_attribution',
  },
  {
    id: 'SRC-ROAR-PENDING',
    name: 'ROAR Coffee Roastery Partner Slot',
    type: 'pending_partner',
    classification: 'PENDING_VERIFICATION',
    verificationNote: 'Đang chờ bộ ảnh chính thức, thông số kỹ thuật và bảng giá thương mại được duyệt.',
    publicationPermission: 'restricted',
  },
];

export function buildDataUniverseV2Snapshot() {
  const inventory = computeUniverseInventory();
  const audit = runMasterDataAudit();

  const industryCoverage: PriorityIndustryMapping[] = PRIORITY_27_MAP.map(
    ([labelEn, labelVi, sectorCode]) => {
      const sector = INDUSTRY_SECTORS.find((s) => s.code === sectorCode) ?? INDUSTRY_SECTORS[0];
      const kw = [sector.labels.vi.toLowerCase(), sector.labels.en.toLowerCase()];
      return {
        labelEn,
        labelVi,
        sectorCode: sector.code,
        sectorSlug: sector.slug,
        actualCompanies: SEED_COMPANIES.filter((c) =>
          kw.some((k) => c.dna.industries.join(' ').toLowerCase().includes(k))
        ).length,
        actualProducts: SEED_PRODUCTS.filter((p) =>
          kw.some((k) => p.category.toLowerCase().includes(k) || p.name.toLowerCase().includes(k))
        ).length,
        actualServices: SEED_SERVICES.filter((sv) =>
          kw.some((k) => sv.category.toLowerCase().includes(k) || sv.name.toLowerCase().includes(k))
        ).length,
      };
    }
  );

  const geographyCoverage = {
    version: 'vn-admin-roadmap-v2026.12',
    officialSourceStatus: 'pending_official_dataset_import',
    currentAreaNodes: VIETNAM_GEO_NODES.length,
    targetProvinces: 63,
    regionBreakdown: [
      { region: 'Miền Bắc', nodes: VIETNAM_GEO_NODES.filter((g) => g.region === 'Bắc').length },
      { region: 'Miền Trung', nodes: VIETNAM_GEO_NODES.filter((g) => g.region === 'Trung').length },
      { region: 'Miền Nam', nodes: VIETNAM_GEO_NODES.filter((g) => g.region === 'Nam').length },
    ],
    note: 'Không tự tạo mã phường/xã hoặc địa giới chưa kiểm chứng. Sẵn sàng nạp tệp hành chính phiên bản hóa từ nguồn chính thức.',
  };

  const productCoverage = {
    canonicalProductsActual: SEED_PRODUCTS.length,
    canonicalProductsTarget: 3000,
    servicesActual: SEED_SERVICES.length,
    servicesTarget: 500,
    spacesActual: SEED_SPACES.length,
    spacesTarget: 200,
    brandsActual: BRAND_ENCYCLOPEDIA.length,
    brandsTarget: 200,
    entrepreneursActual: ENTREPRENEUR_DIRECTORY.length,
    entrepreneursTarget: 100,
    factoriesActual: FACTORY_ATLAS.length,
    factoriesTarget: 100,
    knowledgeActual: KNOWLEDGE_ARTICLES.length,
    knowledgeTarget: 100,
    companiesActual: SEED_COMPANIES.length,
    companiesTarget: 500,
  };

  const classificationSummary = {
    DEMO: audit.classificationTotals.DEMO || 0,
    PUBLIC_REFERENCE: audit.classificationTotals.PUBLIC_REFERENCE || 0,
    PENDING_VERIFICATION: audit.classificationTotals.PENDING_VERIFICATION || 0,
    VERIFIED: audit.classificationTotals.VERIFIED || 0,
  };

  return {
    schemaVersion: '12.1',
    generatedAt: new Date().toISOString(),
    totalMasterDomains: inventory.totalDomains,
    totalSectors: INDUSTRY_SECTORS.length,
    priorityIndustriesCount: industryCoverage.length,
    classificationSummary,
    productCoverage,
    industryCoverage,
    geographyCoverage,
    verificationBacklog: audit.pendingVerificationItems,
    duplicateCandidates: audit.duplicateCandidates,
    dataSources: V121_DATA_SOURCES,
    structuralQualityScore: audit.dataQualityScore,
    roarCoffeeStatus:
      BRAND_ENCYCLOPEDIA.find((b) => b.slug === 'roar-coffee-roastery')?.classification ??
      'PENDING_VERIFICATION',
  };
}

export function detectQueueDuplicates(queue: AcquisitionRecordDraft[]) {
  return detectDuplicatesInRecords(
    'MD04',
    queue.map((q) => ({ id: q.id, label: q.name, taxCode: q.taxCode }))
  );
}

export const INITIAL_ACQUISITION_QUEUE: AcquisitionRecordDraft[] = [
  {
    id: 'ACQ-ROAR-001',
    domainId: 'MD06',
    name: 'ROAR Coffee Roastery',
    sourceRef: 'internal://partner-slot/roar-coffee-roastery',
    verificationStatus: 'PENDING_VERIFICATION',
    dataOwner: 'partner-ops',
    lastVerifiedDate: '',
    qualityStatus: 'needs_review',
    publicationPermission: 'restricted',
    hasImage: true,
    imageRights: '',
    submittedBy: 'partner-intake',
  },
  {
    id: 'ACQ-IND-SAMPLE-01',
    domainId: 'MD04',
    name: 'Hồ sơ DN nhập thử nghiệm (DEMO)',
    taxCode: '0300000000-DEMO',
    sourceRef: 'demo://synthetic/intake-sample',
    verificationStatus: 'DEMO',
    dataOwner: 'data-steward-demo',
    lastVerifiedDate: '2026-12-23',
    qualityStatus: 'draft',
    publicationPermission: 'internal_only',
    hasImage: false,
    submittedBy: 'steward-maker',
  },
];

export const INITIAL_CHANGE_HISTORY: DataChangeHistoryEntry[] = [
  {
    id: 'CHG-001',
    recordId: 'ACQ-ROAR-001',
    domainId: 'MD06',
    action: 'imported',
    actor: 'partner-intake',
    note: 'Giữ trạng thái PENDING_VERIFICATION chờ ảnh chính thức, thông số và bảng giá thương mại.',
    timestamp: '2026-12-23T01:00:00.000Z',
  },
  {
    id: 'CHG-002',
    recordId: 'ACQ-IND-SAMPLE-01',
    domainId: 'MD04',
    action: 'validated',
    actor: 'steward-maker',
    note: 'Gắn nhãn DEMO tách biệt khỏi dữ liệu thực tế đã xác minh.',
    timestamp: '2026-12-23T01:10:00.000Z',
  },
];
