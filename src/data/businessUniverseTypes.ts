/**
 * BIZBOX 360 V10.1 — Business Data Universe Types (Phases 121–140)
 * Unified canonical types reusing existing repositories without creating parallel silos.
 */

import type { GeoCoord } from '../lib/geo';

export type DataClassification =
  | 'VERIFIED'
  | 'OWNER_MANAGED'
  | 'PUBLIC_REFERENCE'
  | 'PENDING_VERIFICATION'
  | 'DEMO'
  | 'ARCHIVED';

export type MasterDomainId =
  | 'MD01' | 'MD02' | 'MD03' | 'MD04' | 'MD05' | 'MD06' | 'MD07' | 'MD08' | 'MD09' | 'MD10'
  | 'MD11' | 'MD12' | 'MD13' | 'MD14' | 'MD15' | 'MD16' | 'MD17' | 'MD18' | 'MD19' | 'MD20'
  | 'MD21' | 'MD22' | 'MD23' | 'MD24' | 'MD25' | 'MD26' | 'MD27' | 'MD28' | 'MD29' | 'MD30'
  | 'MD31' | 'MD32' | 'MD33' | 'MD34' | 'MD35' | 'MD36' | 'MD37' | 'MD38' | 'MD39' | 'MD40';

export interface MasterDataDomainDef {
  id: MasterDomainId;
  name: string;
  nameVi: string;
  group: 'taxonomy' | 'actors' | 'catalog' | 'geography' | 'ecosystem' | 'governance';
  canonicalRepository: string;
  primaryKey: string;
  schemaVersion: string;
  relatedDomains: MasterDomainId[];
  importable: boolean;
  classificationDefault: DataClassification;
  description: string;
}

export interface LocalizedLabel {
  vi: string;
  en: string;
  zh: string;
  ja: string;
  ko?: string;
}

export interface IndustrySector {
  id: string;
  code: string;
  slug: string;
  labels: LocalizedLabel;
  group: 'agriculture_food' | 'industrial_mfg' | 'office_tech' | 'services_pro' | 'commerce_life';
  vsicReferenceNote: string; // Never fabricate unverified VSIC codes
  subcategories: string[];
  linkedContactSphereCodes: string[];
  linkedProductSphereIds: string[];
  suggestedMediaId: string;
  classification: DataClassification;
  description: string;
}

export interface ContactSphereTemplate {
  id: string;
  code: string; // CS001..CS050+
  name: string;
  nameVi: string;
  sharedCustomerSegment: string;
  complementaryCategories: string[];
  capabilityGaps: string[];
  classification: DataClassification;
  description: string;
}

export interface ProductSphereTemplate {
  id: string;
  code: string; // PS001..PS100+
  name: string;
  nameVi: string;
  industrySlug: string;
  rolesSupported: string[];
  classification: DataClassification;
}

export interface PowerTeamTemplateV101 {
  id: string;
  code: string; // PT01..PT30+
  name: string;
  nameVi: string;
  targetScenario: string;
  industrySlug: string;
  requiredRoles: { roleName: string; filledDemo: boolean }[];
  workflowSummary: string;
  classification: DataClassification;
}

export interface SupplyChainTemplate {
  id: string;
  code: string; // SC01..SC30+
  name: string;
  nameVi: string;
  industrySlug: string;
  stages: { order: number; stage: string; actorRoles: string[]; deliverables: string }[];
  classification: DataClassification;
}

export interface TradeOpportunityTemplate {
  id: string;
  code: string; // TO001..TO100+
  title: string;
  category:
    | 'buyer_request'
    | 'supplier_offer'
    | 'distributor_recruitment'
    | 'dealer_recruitment'
    | 'oem_odm'
    | 'import_export'
    | 'joint_project'
    | 'service_contract'
    | 'corporate_procurement'
    | 'recurring_supply'
    | 'partnership'
    | 'equipment_rental'
    | 'commercial_property';
  industrySlug: string;
  requiredFields: string[];
  classification: DataClassification;
}

export interface EventCommunityTemplate {
  id: string;
  code: string; // EC001..EC100+
  title: string;
  kind:
    | 'mega_day'
    | 'entrepreneur_day'
    | 'exhibition'
    | 'trade_matching'
    | 'factory_tour'
    | 'workshop'
    | 'breakfast'
    | 'networking'
    | 'charity_run'
    | 'marathon'
    | 'sports_festival'
    | 'street_cleanup'
    | 'environmental'
    | 'tree_planting'
    | 'blood_donation'
    | 'education_support'
    | 'volunteering';
  organizerRequirement: string;
  capacityRange: string;
  sponsorshipReady: boolean;
  privacyNote?: string;
  classification: DataClassification;
}

export interface EntrepreneurProfile {
  id: string;
  fullName: string;
  title: string;
  publicAffiliations: string[];
  expertise: string[];
  productsRepresented: string[];
  idealCustomer: string;
  idealReferral: string;
  contactSphereCodes: string[];
  availability: string;
  bio: string;
  publicAchievements: string[];
  consentConfirmed: boolean;
  classification: DataClassification;
}

export interface BrandEncyclopediaRecord {
  id: string;
  slug: string;
  name: string;
  originCountry: string;
  ownerName: string;
  industrySlugs: string[];
  productCategories: string[];
  roles: ('brand_owner' | 'manufacturer' | 'importer' | 'distributor')[];
  officialWebsite?: string;
  authorizedDistributorNote: string;
  mallVerified: boolean;
  assetStatus: 'ready_demo' | 'awaiting_approved_assets' | 'pending_review';
  classification: DataClassification;
  sourceNote: string;
}

export interface FactoryAtlasRecord {
  id: string;
  name: string;
  industrySlug: string;
  province: string;
  industrialPark?: string;
  capabilities: string[];
  oemOdmSupported: boolean;
  moqNote: string;
  certifications: string[];
  exportMarkets: string[];
  capacityNote: string;
  visitAvailable: boolean;
  classification: DataClassification;
  sourceNote: string;
}

export interface DistributionRelationRecord {
  id: string;
  brandId: string;
  brandName: string;
  partnerName: string;
  partnerRole:
    | 'brand_owner'
    | 'authorized_distributor'
    | 'importer'
    | 'regional_distributor'
    | 'wholesaler'
    | 'dealer'
    | 'trading_company'
    | 'retail_chain'
    | 'ecommerce_seller'
    | 'export_agent';
  territory: string;
  scope: string;
  effectiveFrom?: string;
  effectiveTo?: string;
  verificationStatus: 'verified' | 'pending_verification' | 'demo_only';
  classification: DataClassification;
  sourceNote: string;
}

export interface VietnamGeoNode {
  id: string;
  name: string;
  kind:
    | 'municipality'
    | 'province'
    | 'industrial_park'
    | 'economic_zone'
    | 'commercial_center'
    | 'office_building'
    | 'logistics_hub'
    | 'warehouse_cluster';
  region: 'Bắc' | 'Trung' | 'Nam';
  province: string;
  historicalAliases: string[];
  coord: GeoCoord;
  coordPrecision: 'area_level_approximate';
  classification: DataClassification;
  note: string;
}

export interface KnowledgeArticleRecord {
  id: string;
  slug: string;
  title: string;
  industrySlug: string;
  category: 'procurement' | 'manufacturing' | 'networking' | 'community' | 'governance' | 'marketplace';
  summary: string;
  sourceAttribution: string;
  publishedDate: string;
  classification: DataClassification;
}

export interface MediaProvenanceRecord {
  id: string;
  assetPath: string;
  title: string;
  sourceKind:
    | 'official_manufacturer'
    | 'authorized_supplier'
    | 'user_upload'
    | 'licensed_photo'
    | 'illustrative_stock'
    | 'ai_generated_demo'
    | 'pending_asset';
  owner: string;
  license: string;
  attribution: string;
  sourceUrl?: string;
  retrievedDate: string;
  verifiedDate?: string;
  restrictions: string;
  classification: DataClassification;
}

export interface ImportBatchRecord {
  id: string;
  domainId: MasterDomainId;
  fileName: string;
  importedAt: string;
  totalRows: number;
  acceptedRows: number;
  rejectedRows: number;
  status: 'pending_review' | 'approved' | 'rolled_back';
  sourceNote: string;
  aiAssisted: boolean;
}
