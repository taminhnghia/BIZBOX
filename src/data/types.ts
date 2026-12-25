export type Locale = 'vi' | 'en' | 'zh' | 'ja' | 'ko';
export type DisplayCurrencyCode = 'VND' | 'USD' | 'CNY' | 'JPY' | 'KRW';
export type AppMode = 'DEMO_MODE' | 'CONNECTED_MODE';

export type NavSection =
  | 'home'
  | 'mall'
  | 'factory'
  | 'shopping'
  | 'services'
  | 'space'
  | 'rental'
  | 'rfq'
  | 'clearance'
  | 'business'
  | 'setup'
  | 'partner'
  | 'ai'
  | 'admin'
  | 'seller'
  | 'buyer'
  | 'demand';

export type UserRoleId =
  | 'individual_customer'
  | 'business_owner'
  | 'business_employee'
  | 'procurement_officer'
  | 'approver'
  | 'accountant'
  | 'manufacturer'
  | 'brand_owner'
  | 'importer'
  | 'authorized_distributor'
  | 'authorized_dealer'
  | 'trading_company'
  | 'retailer'
  | 'oem_odm_supplier'
  | 'service_provider'
  | 'technician'
  | 'equipment_rental_provider'
  | 'property_owner'
  | 'building_management'
  | 'master_tenant'
  | 'property_broker'
  | 'affiliate'
  | 'customer_support'
  | 'platform_admin'
  | 'super_admin';

export interface UserRoleDef {
  id: UserRoleId;
  label: string;
  group: 'Buyer' | 'Supplier' | 'Property & Partner' | 'Platform';
  permissions: string[];
}

export interface Organization {
  id: string;
  name: string;
  taxCode: string;
  city: string;
  type: 'Enterprise' | 'SME' | 'Startup' | 'Manufacturer' | 'Operator';
  branches: { id: string; name: string; address: string; headcount: number; areaM2: number }[];
  departments: string[];
  monthlyBudgetVnd: number;
  usedBudgetVnd: number;
  planId: string;
}

export type ChannelType = 'mall' | 'factory' | 'trading' | 'clearance';

export interface Brand {
  id: string;
  name: string;
  country: string;
  isOfficialVerified: boolean;
  authorizationScope?: string;
  authorizationExpiry?: string;
  docRef?: string;
}

export interface Manufacturer {
  id: string;
  name: string;
  province: string;
  certifications: string[];
  capacityMonthly: string;
  oemSupported: boolean;
  odmSupported: boolean;
  acceptsFactoryVisit: boolean;
}

export interface Seller {
  id: string;
  name: string;
  sellerType:
    | 'Brand Official'
    | 'Manufacturer'
    | 'Authorized Distributor'
    | 'Trading Company'
    | 'Retailer'
    | 'Liquidation Seller';
  city: string;
  verified: boolean;
  rating: number;
  responseTime: string;
  plan: 'free' | 'plus' | 'pro' | 'enterprise';
  authorizationStatus: 'verified' | 'pending' | 'expired' | 'none';
  authorizationExpiry?: string;
  warehouseName: string;
}

export interface PriceTier {
  minQty: number;
  unitPriceVnd: number;
}

export interface SellerOffer {
  id: string;
  productId: string;
  sellerId: string;
  channel: ChannelType;
  sku: string;
  unitPriceVnd: number;
  tiers: PriceTier[];
  contractPriceVnd?: number;
  moq: number;
  stockQty: number;
  fulfillmentParty: string;
  invoiceIssuer: string;
  warrantyProvider: string;
  warrantyMonths: number;
  deliveryFeeVnd: number;
  estimatedDeliveryDays: string;
  returnPolicy: string;
  leadTimeNote?: string;
  sampleAvailable?: boolean;
  customBranding?: boolean;
  conditionGrade?: 'A - Như mới' | 'B - Tốt' | 'C - Thanh lý';
}

export interface CanonicalProduct {
  id: string;
  slug: string;
  name: string;
  category: string;
  brandId: string;
  manufacturerId: string;
  unit: string;
  shortSpec: string;
  imageUrl?: string;
  visualTone: string;
  isRecurringEligible?: boolean;
  isFrequentlyBought?: boolean;
  tags: string[];
  offers: SellerOffer[];
}

export type ServicePricingMode =
  | 'fixed'
  | 'hourly'
  | 'per_visit'
  | 'per_sqm'
  | 'per_unit'
  | 'subscription'
  | 'survey_required'
  | 'quotation_required'
  | 'custom_contract';

export interface ServiceOffering {
  id: string;
  name: string;
  category: string;
  providerId: string;
  providerName: string;
  pricingMode: ServicePricingMode;
  basePriceVnd: number;
  unitLabel: string;
  serviceAreas: string[];
  slaNote: string;
  warrantyNote: string;
  supportsEmergency: boolean;
  capacityPerDay: number;
  imageUrl?: string;
  description: string;
}

export type PropertyType =
  | 'Traditional Office'
  | 'Serviced Office'
  | 'Shared Office'
  | 'Virtual Office'
  | 'Coworking'
  | 'Meeting Room'
  | 'Training Room'
  | 'Event Space'
  | 'Studio'
  | 'Commercial Premises'
  | 'Shophouse'
  | 'Warehouse'
  | 'Factory';

export interface OfficeSpaceListing {
  id: string;
  title: string;
  type: PropertyType;
  district: string;
  city: string;
  address: string;
  areaM2: number;
  capacityPeople: number;
  rentPerM2Vnd: number;
  monthlyRentVnd: number;
  managementFeeVnd: number;
  depositMonths: number;
  utilitiesNote: string;
  parkingFeeVnd: number;
  minLeaseMonths: number;
  fitOutCondition: string;
  availableDate: string;
  instantBooking: boolean;
  amenities: string[];
  listingOwner: string;
  contractingParty: string;
  brokerAuthorized: boolean;
  brokerName?: string;
  duplicateCheckStatus: 'Unique' | 'Review Required';
  imageUrl?: string;
  mapX: number;
  mapY: number;
}

export interface RentalEquipment {
  id: string;
  name: string;
  category:
    | 'Computers'
    | 'Printers'
    | 'Photocopiers'
    | 'Furniture'
    | 'Projectors'
    | 'Event Equipment'
    | 'Air Conditioners'
    | 'Industrial Equipment';
  providerName: string;
  dailyRateVnd: number;
  monthlyRateVnd: number;
  depositVnd: number;
  availableQty: number;
  maintenanceIncluded: boolean;
  condition: string;
  specs: string;
  imageUrl?: string;
}

export interface SetupPackageTemplate {
  id: string;
  name: string;
  style: 'Modern Minimal' | 'Executive Timber' | 'Tech Agile';
  targetHeadcount: number;
  areaM2: number;
  budgetMinVnd: number;
  budgetMaxVnd: number;
  leadTimeDays: number;
  items: { group: string; item: string; qty: number; unitCostVnd: number }[];
}

export interface RfqQuote {
  id: string;
  supplierId: string;
  supplierName: string;
  verified: boolean;
  totalPriceVnd: number;
  moqNote: string;
  deliveryDays: number;
  warrantyMonths: number;
  paymentTerms: string;
  submittedAt: string;
}

export interface RfqRequest {
  id: string;
  title: string;
  type: 'single_product' | 'multi_product' | 'service' | 'office' | 'project' | 'recurring';
  mode: 'open' | 'invited' | 'limited' | 'sealed' | 'survey';
  buyerOrg: string;
  contactProtected: boolean;
  budgetVnd: number;
  deadline: string;
  status: 'open' | 'comparing' | 'awarded' | 'closed';
  itemSummary: string;
  quotes: RfqQuote[];
}

export interface CartItem {
  offerId: string;
  productId: string;
  productName: string;
  sellerId: string;
  sellerName: string;
  channel: ChannelType;
  unitPriceVnd: number;
  qty: number;
  moq: number;
  deliveryFeeVnd: number;
  invoiceIssuer: string;
  warrantyProvider: string;
}

export interface SubOrder {
  id: string;
  sellerId: string;
  sellerName: string;
  channel: ChannelType;
  subtotalVnd: number;
  deliveryFeeVnd: number;
  commissionRate: number;
  commissionVnd: number;
  status: 'pending_approval' | 'confirmed' | 'shipping' | 'delivered' | 'cancelled' | 'return_requested' | 'disputed';
  items: CartItem[];
}

export interface ParentOrder {
  id: string;
  idempotencyKey: string;
  orgId: string;
  createdAt: string;
  totalGmvVnd: number;
  totalDeliveryVnd: number;
  totalCommissionVnd: number;
  requiresApproval: boolean;
  approvalStatus: 'not_required' | 'pending' | 'approved' | 'rejected';
  invoiceCompany: string;
  invoiceTaxCode: string;
  note: string;
  subOrders: SubOrder[];
  demoOnly: true;
}

export interface ServiceBooking {
  id: string;
  providerName: string;
  services: { id: string; name: string; qty: number; priceVnd: number }[];
  scheduledDate: string;
  emergency: boolean;
  totalVnd: number;
  status: 'requested' | 'scheduled' | 'completed' | 'accepted';
  address: string;
}

export interface RentalOrder {
  id: string;
  equipmentId: string;
  equipmentName: string;
  qty: number;
  months: number;
  monthlyTotalVnd: number;
  depositVnd: number;
  startDate: string;
  status: 'requested' | 'active' | 'extended' | 'returned_inspected';
}

export interface ViewingAppointment {
  id: string;
  listingId: string;
  listingTitle: string;
  date: string;
  contactName: string;
  brokerName?: string;
  status: 'requested' | 'confirmed';
}

export interface AssetItem {
  id: string;
  code: string;
  name: string;
  category: string;
  location: string;
  branchId: string;
  assignedTo: string;
  purchaseDate: string;
  warrantyUntil: string;
  nextMaintenance: string;
  valueVnd: number;
  condition: 'Tốt' | 'Cần bảo trì' | 'Chờ thanh lý';
}

export interface GroupBuyCampaign {
  id: string;
  title: string;
  building: string;
  category: string;
  unitPriceNormalVnd: number;
  unitPriceGroupVnd: number;
  currentUnits: number;
  targetUnits: number;
  deadline: string;
  supplierName: string;
  joinedUnits: number;
}

export interface RecurringContract {
  id: string;
  title: string;
  supplierName: string;
  cadence: 'Weekly' | 'Bi-weekly' | 'Monthly';
  nextDelivery: string;
  estimatedVnd: number;
  status: 'active' | 'paused';
  qtyMultiplier: number;
}

export interface PricingPolicy {
  id: string;
  code: string;
  name: string;
  revenueStream: 'REV01' | 'REV02' | 'REV03' | 'REV04' | 'REV05' | 'REV06' | 'REV07' | 'REV08';
  scope: 'channel' | 'category' | 'campaign' | 'contract';
  targetKey: string;
  ratePercent: number;
  precedence: number;
  effectiveFrom: string;
  version: number;
  editableNote: string;
}

export interface FinancialYearAssumption {
  year: number;
  gmvBillionVnd: number;
  revenueBillionVnd: number;
  opexBillionVnd: number;
  activeSuppliers: number;
  activeBusinesses: number;
  churnPercent: number;
}

export interface EcosystemIntegration {
  id: string;
  name: string;
  domain: string;
  capabilities: string[];
  authMethod: string;
  status: 'mock_adapter' | 'configured' | 'pending_credentials';
  endpointTemplate: string;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actor: string;
  role: string;
  action: string;
  target: string;
  detail: string;
}

export interface FeatureFlag {
  key: string;
  label: string;
  description: string;
  enabled: boolean;
  productionOnly: boolean;
}

export interface SubscriptionPlan {
  id: string;
  audience: 'supplier' | 'business' | 'ai';
  name: string;
  monthlyPriceVnd: number;
  fromPrice?: boolean;
  limits: string[];
  recommended?: boolean;
}

export interface PartnerDraft {
  companyName: string;
  taxCode: string;
  supplierType: string;
  categories: string[];
  serviceAreas: string;
  invoicePolicy: string;
  warrantyPolicy: string;
  brandAuthRef: string;
  status: 'draft' | 'submitted' | 'under_review';
  savedAt: string;
}

// ============================================================
// BIZBOX V3.0 EXTENDED TYPES
// ============================================================

export type BusinessActivityType =
  | 'manufacturer'
  | 'brand_owner'
  | 'importer'
  | 'authorized_distributor'
  | 'authorized_dealer'
  | 'trading_company'
  | 'retailer'
  | 'oem_odm_factory'
  | 'service_provider'
  | 'equipment_rental_provider'
  | 'property_owner'
  | 'building_operator'
  | 'broker'
  | 'affiliate';

export interface SellerOnboardingDraft {
  currentStep: number; // 1..9
  companyName: string;
  taxCode: string;
  contactName: string;
  phone: string;
  email: string;
  address: string;
  description: string;
  activities: BusinessActivityType[];
  categories: string[];
  serviceAreas: string;
  verificationDocRef: string;
  brandAuthRef: string;
  storeName: string;
  storeTagline: string;
  deliveryPolicy: string;
  warrantyPolicy: string;
  status: 'draft' | 'submitted' | 'pending_review' | 'approved' | 'rejected';
  savedAt: string;
}

export interface StorefrontConfig {
  id: string;
  sellerId: string;
  slug: string;
  storeName: string;
  tagline: string;
  about: string;
  locations: string;
  openingHours: string;
  contactEmail: string;
  contactPhone: string;
  deliveryPolicy: string;
  warrantyPolicy: string;
  credentials: string[];
  featuredProductIds: string[];
  promotionBanner: string;
  publicationStatus: 'draft' | 'pending_review' | 'published';
  updatedAt: string;
}

export type ProcurementStatus =
  | 'draft'
  | 'budget_checked'
  | 'pending_approval'
  | 'approved'
  | 'rfq_sent'
  | 'quote_compared'
  | 'negotiating'
  | 'po_issued'
  | 'delivered'
  | 'goods_received'
  | 'accepted'
  | 'invoiced'
  | 'paid_demo'
  | 'rejected';

export interface ProcurementRequest {
  id: string;
  orgId: string;
  branchId: string;
  department: string;
  costCenter: string;
  title: string;
  totalEstimatedVnd: number;
  budgetLimitVnd: number;
  itemsSummary: string;
  status: ProcurementStatus;
  emergency: boolean;
  createdBy: string;
  createdAt: string;
  notes: string[];
  history: { status: ProcurementStatus; at: string; actor: string; note?: string }[];
}

export interface SavedPurchaseList {
  id: string;
  orgId: string;
  name: string;
  items: { productName: string; qty: number; unit: string; estimatedUnitVnd: number; matchedOfferId?: string }[];
  createdAt: string;
}

export interface ProjectRoom {
  id: string;
  orgId: string;
  title: string;
  type: 'office_relocation' | 'office_setup' | 'office_renovation' | 'it_installation' | 'annual_maintenance';
  budgetVnd: number;
  actualCommittedVnd: number;
  status: 'planning' | 'active' | 'accepted' | 'closed';
  milestones: { id: string; title: string; dueDate: string; supplierName: string; costVnd: number; status: 'todo' | 'in_progress' | 'done' }[];
  changeRequests: { id: string; title: string; deltaVnd: number; status: 'pending' | 'approved' | 'rejected' }[];
}

export interface DistributionOpportunity {
  id: string;
  brandOrFactoryName: string;
  type: 'distributor' | 'regional_dealer' | 'retail_partner' | 'sales_agent' | 'oem_partner' | 'franchise';
  region: string;
  minCommitmentVnd: number;
  marginNote: string;
  requirements: string;
  status: 'open' | 'applied' | 'approved';
}

export interface AffiliateRecord {
  id: string;
  orgId: string;
  referralCode: string;
  type: 'supplier' | 'business' | 'product' | 'service' | 'office_brokerage' | 'rental';
  targetName: string;
  attributedGmvVnd: number;
  commissionRatePercent: number;
  commissionVnd: number;
  status: 'pending' | 'eligible' | 'clawback' | 'settled_demo';
  createdAt: string;
}

export interface AdCampaign {
  id: string;
  sellerId: string;
  title: string;
  placement: 'sponsored_product' | 'featured_supplier' | 'featured_service' | 'featured_office' | 'category_banner' | 'brand_campaign';
  budgetVnd: number;
  spendVnd: number;
  impressions: number;
  clicks: number;
  leads: number;
  status: 'draft' | 'active' | 'paused' | 'ended';
}

export interface BuildingNotice {
  id: string;
  buildingName: string;
  title: string;
  date: string;
  category: 'maintenance' | 'group_buy' | 'policy' | 'event';
}

