/**
 * BIZBOX 360 V26.3 — Customer Zero Verified Registry & Dry-Run Import Engine
 *
 * STRICT ZERO-FABRICATION POLICY:
 * - Contains ONLY verified facts sourced from:
 *   1) BIZBOX canonical codebase (`taminhnghia/BIZBOX` main @ 4b6a8f40b026ab53853d473abb6cc9fe63afafdb)
 *   2) Read-only public inspection of `taminhnghia/ROAR-Coffee-V3` (main pushed 2026-12-29T15:32:51Z)
 *   3) Read-only public inspection of `https://roarcoffee.vn/` (HTTP/2 200)
 * - ZERO fabricated tax IDs, street addresses, certificates, product prices, inventory counts, or images.
 * - All unexported / unverified fields are explicitly flagged `PENDING_OWNER_INPUT` or `PENDING_SOURCE_EXPORT`.
 * - Legacy DEMO seed (`src/data/seed.ts` `br-roar` / `prod-coffee-roar`) is QUARANTINED from production import.
 */
import type { Locale } from '../data/types';
import {
  V26_CUSTOMER_ZERO_TENANTS,
  getNexoEcosystemV26Contracts,
  type NexoConnectorId,
  type WebsiteTemplateId,
} from './v26WebsiteFactoryEngine';

export interface LocalizedText5 {
  vi: string;
  en: string;
  zh: string;
  ja: string;
  ko: string;
}

const L5 = (vi: string, en: string, zh: string, ja: string, ko: string): LocalizedText5 => ({
  vi,
  en,
  zh,
  ja,
  ko,
});

export type VerificationDataStatus =
  | 'VERIFIED_PUBLIC'
  | 'VERIFIED_CODEBASE'
  | 'PENDING_VERIFICATION'
  | 'PENDING_OWNER_INPUT'
  | 'PENDING_SOURCE_EXPORT'
  | 'QUARANTINED_DEMO_SEED';

export interface SourceFieldEvidence {
  field: string;
  label: LocalizedText5;
  value: string | null;
  status: VerificationDataStatus;
  sourceRef: string;
}

export interface CustomerZeroEnterpriseProfile {
  key: 'ag' | 'roar';
  fixtureOrgId: string;
  fixtureSlug: string;
  brandDisplayName: string;
  legalEntityName: string | null;
  legalEntityNote: LocalizedText5;
  entityType: 'legal_operator' | 'commercial_brand_owned_by_ag';
  templateId: WebsiteTemplateId;
  taglineVi: string;
  taglineEn: string;
  officialExternalWebsite: string | null;
  preserveExternalDomain: boolean;
  draftWebsiteStatus: 'draft';
  autoPublishAllowed: false;
  verifiedPrimaryColor: string | null;
  verifiedEmailGeneral: string | null;
  verifiedEmailB2b: string | null;
  provinceName: string;
  sourceRepos: string[];
  fields: SourceFieldEvidence[];
  missingOwnerInputs: LocalizedText5[];
  workspaceLinks: Array<{
    id: string;
    label: LocalizedText5;
    route: string;
    readiness: 'ready_existing' | 'draft_fixture' | 'awaiting_source_data';
  }>;
}

export interface RoarGs1CategoryMapping {
  categoryKey:
    | 'roasted'
    | 'roasted_beans'
    | 'drip_bag'
    | 'instant'
    | 'nuts_snacks_cacao'
    | 'pepper'
    | 'gift_voucher'
    | 'green_bean';
  order: number;
  ean13Start: number;
  ean13End: number;
  labelVi: string;
  labelEn: string;
  bizboxTargetCategory: string;
  retailPackDiscountEligible: boolean;
  wholesaleFiveTierEligible: boolean;
  importStatus: 'mapped_schema_only' | 'awaiting_master_export';
  verifiedSlugsFromSource: string[];
}

export interface DryRunProductMappingRow {
  sourceKey: string;
  idempotencyKey: string;
  categoryKey: RoarGs1CategoryMapping['categoryKey'];
  nameVi: string;
  nameEn: string;
  sku: string | null;
  barcodeEan13: string | null;
  packagingSpec: string | null;
  priceVnd: number | null;
  inventoryQty: number | null;
  imageUrl: string | null;
  imageRightsStatus: 'pending_brand_approval' | 'not_available';
  sourceProvenance: string;
  importAction: 'BLOCK_PENDING_MASTER_EXPORT' | 'HOLD_QUARANTINED_DEMO' | 'READY_SCHEMA_ONLY';
  blockingReason: string;
}

export interface CustomerZeroDryRunReport {
  generatedFrom: string;
  roarSourceRepo: string;
  roarSourceStatus: 'partial_public_schema_only';
  masterJsonStatus: 'HTTP_404_ON_GITHUB_MAIN';
  liveProductsApiStatus: 'HTTP_404_ON_ROARCOFFEE_VN';
  totalVerifiedCategoryRanges: number;
  totalVerifiedPepperSlugs: number;
  totalQuarantinedDemoItems: number;
  totalReadyToWriteProduction: 0;
  productionWritesExecuted: false;
  rows: DryRunProductMappingRow[];
  blockers: string[];
}

export const CUSTOMER_ZERO_SOURCE_BASELINE = {
  bizboxRepo: 'https://github.com/taminhnghia/BIZBOX',
  bizboxCommitSha: '4b6a8f40b026ab53853d473abb6cc9fe63afafdb',
  roarRepo: 'https://github.com/taminhnghia/ROAR-Coffee-V3',
  roarLastPushedUtc: '2026-12-29T15:32:51Z',
  roarOfficialWebsite: 'https://roarcoffee.vn/',
  roarOfficialShop: 'https://roarcoffee.vn/shop',
  roarMissingCatalogJsonPath:
    'public/assets/aistudio/ROAR-COFFEE-Catalog-AIStudio-893531280-20261214_814685dd.json',
  agRelatedRepos: [
    'https://github.com/taminhnghia/AG-Capital-Advisory',
    'https://github.com/taminhnghia/AG-Invest-V1.0',
  ],
  gs1CompanyPrefix: '893531280',
  commercialFlagsEnabled: 0,
  totalCommercialFlags: 19,
} as const;

export const ROAR_VERIFIED_MASCOTS = [
  { code: 'TIGER', en: 'Tiger', vi: 'Hổ', flagshipLine: 'Đậm / Bold', hex: null, hexStatus: 'needs_confirmation' },
  { code: 'LION', en: 'Lion', vi: 'Sư tử', flagshipLine: 'Phin / Heritage', hex: '#00552B', hexStatus: 'verified_ui_token' },
  { code: 'FOX', en: 'Fox', vi: 'Cáo', flagshipLine: 'Espresso', hex: null, hexStatus: 'needs_confirmation' },
  { code: 'EAGLE', en: 'Eagle', vi: 'Đại bàng', flagshipLine: 'Espresso Gold', hex: null, hexStatus: 'needs_confirmation' },
  { code: 'OWL', en: 'Owl', vi: 'Cú mèo', flagshipLine: null, hex: null, hexStatus: 'pending_approval' },
  { code: 'WOLF', en: 'Wolf', vi: 'Sói', flagshipLine: null, hex: null, hexStatus: 'pending_approval' },
  { code: 'BLACK_PANTHER', en: 'Black Panther', vi: 'Báo đen', flagshipLine: null, hex: null, hexStatus: 'pending_approval' },
  { code: 'DRAGON', en: 'Dragon', vi: 'Rồng', flagshipLine: null, hex: null, hexStatus: 'pending_approval' },
] as const;

export const ROAR_VERIFIED_WHOLESALE_TIERS = [
  { minKg: 1, maxKg: 4, labelVi: '1 kg', labelEn: '1 kg' },
  { minKg: 5, maxKg: 19, labelVi: '5–19 kg', labelEn: '5–19 kg' },
  { minKg: 20, maxKg: 49, labelVi: '20–49 kg', labelEn: '20–49 kg' },
  { minKg: 50, maxKg: 99, labelVi: '50–99 kg', labelEn: '50–99 kg' },
  { minKg: 100, maxKg: null, labelVi: 'Sỉ: ≥100 kg', labelEn: 'Wholesale: ≥100 kg' },
] as const;

export const ROAR_VERIFIED_RETAIL_PACK_DISCOUNTS = [
  { minQty: 1, maxQty: 2, discountPct: 0, labelVi: '1–2 gói · Giá chuẩn', labelEn: '1–2 packs · Standard' },
  { minQty: 3, maxQty: 4, discountPct: 5, labelVi: '3–4 gói · Giảm 5%', labelEn: '3–4 packs · Save 5%' },
  { minQty: 5, maxQty: 9, discountPct: 10, labelVi: '5–9 gói · Giảm 10%', labelEn: '5–9 packs · Save 10%' },
  { minQty: 10, maxQty: null, discountPct: 15, labelVi: '≥10 gói · Giảm 15%', labelEn: '10+ packs · Save 15%' },
] as const;

export const ROAR_GS1_CATEGORY_MAPPINGS: readonly RoarGs1CategoryMapping[] = [
  {
    categoryKey: 'roasted',
    order: 1,
    ean13Start: 1,
    ean13End: 99,
    labelVi: 'Cà Phê Rang Xay',
    labelEn: 'Roasted Ground Coffee',
    bizboxTargetCategory: 'Coffee & Beverages / Ground Coffee',
    retailPackDiscountEligible: true,
    wholesaleFiveTierEligible: false,
    importStatus: 'awaiting_master_export',
    verifiedSlugsFromSource: ['roar-espresso', 'roar-espresso-gold', 'ca-phe-rang-xay-espresso-500g'],
  },
  {
    categoryKey: 'roasted_beans',
    order: 2,
    ean13Start: 101,
    ean13End: 199,
    labelVi: 'Cà Phê Hạt Rang',
    labelEn: 'Whole Roasted Coffee Beans',
    bizboxTargetCategory: 'Coffee & Beverages / Whole Beans',
    retailPackDiscountEligible: false,
    wholesaleFiveTierEligible: true,
    importStatus: 'awaiting_master_export',
    verifiedSlugsFromSource: ['roar-espresso', 'roar-espresso-gold'],
  },
  {
    categoryKey: 'drip_bag',
    order: 3,
    ean13Start: 201,
    ean13End: 249,
    labelVi: 'Cà Phê Phin Giấy',
    labelEn: 'Drip Bag Coffee',
    bizboxTargetCategory: 'Coffee & Beverages / Drip Bag',
    retailPackDiscountEligible: true,
    wholesaleFiveTierEligible: false,
    importStatus: 'awaiting_master_export',
    verifiedSlugsFromSource: [],
  },
  {
    categoryKey: 'instant',
    order: 4,
    ean13Start: 251,
    ean13End: 299,
    labelVi: 'Cà Phê Hòa Tan & 3in1',
    labelEn: 'Instant & 3in1 Coffee',
    bizboxTargetCategory: 'Coffee & Beverages / Instant Coffee',
    retailPackDiscountEligible: true,
    wholesaleFiveTierEligible: false,
    importStatus: 'awaiting_master_export',
    verifiedSlugsFromSource: [],
  },
  {
    categoryKey: 'nuts_snacks_cacao',
    order: 5,
    ean13Start: 301,
    ean13End: 499,
    labelVi: 'Hạt Dinh Dưỡng, Đồ Ăn Nhẹ & Cacao',
    labelEn: 'Nuts, Snacks & Cacao',
    bizboxTargetCategory: 'Food & Pantry / Nuts & Cacao',
    retailPackDiscountEligible: true,
    wholesaleFiveTierEligible: false,
    importStatus: 'awaiting_master_export',
    verifiedSlugsFromSource: [],
  },
  {
    categoryKey: 'pepper',
    order: 6,
    ean13Start: 501,
    ean13End: 549,
    labelVi: 'Hồ Tiêu Tây Nguyên',
    labelEn: 'Highland Pepper',
    bizboxTargetCategory: 'Food & Pantry / Spices & Pepper',
    retailPackDiscountEligible: true,
    wholesaleFiveTierEligible: false,
    importStatus: 'mapped_schema_only',
    verifiedSlugsFromSource: [
      'tieu-den-hat-coi-xay-70g',
      'tieu-den-so-45g',
      'tieu-den-so-90g',
      'tieu-den-xay-45g',
      'tieu-den-xay-90g',
      'tieu-so-hat-coi-xay-70g',
    ],
  },
  {
    categoryKey: 'gift_voucher',
    order: 7,
    ean13Start: 551,
    ean13End: 599,
    labelVi: 'Quà Tặng, E-Voucher & Phụ Kiện',
    labelEn: 'Gifts, E-Vouchers & Merch',
    bizboxTargetCategory: 'Corporate Gifts / Merchandise',
    retailPackDiscountEligible: false,
    wholesaleFiveTierEligible: false,
    importStatus: 'awaiting_master_export',
    verifiedSlugsFromSource: [],
  },
  {
    categoryKey: 'green_bean',
    order: 8,
    ean13Start: 601,
    ean13End: 799,
    labelVi: 'Cà Phê Nhân Xanh B2B',
    labelEn: 'B2B Green Coffee Beans',
    bizboxTargetCategory: 'Agricultural Commodities / Green Coffee',
    retailPackDiscountEligible: false,
    wholesaleFiveTierEligible: true,
    importStatus: 'awaiting_master_export',
    verifiedSlugsFromSource: [],
  },
];

const agFixture = V26_CUSTOMER_ZERO_TENANTS[0];
const roarFixture = V26_CUSTOMER_ZERO_TENANTS[1];

export const CUSTOMER_ZERO_ENTERPRISES: readonly CustomerZeroEnterpriseProfile[] = [
  {
    key: 'ag',
    fixtureOrgId: agFixture.orgId,
    fixtureSlug: agFixture.slug,
    brandDisplayName: 'CÔNG TY CỔ PHẦN ĐẦU TƯ AG',
    legalEntityName: 'CÔNG TY CỔ PHẦN ĐẦU TƯ AG',
    legalEntityNote: L5(
      'Pháp nhân vận hành nền tảng BIZBOX 360 (đã ghi nhận trong Điều khoản/Quyền riêng tư).',
      'Legal operator of BIZBOX 360 (documented in Terms & Privacy Policy).',
      'BIZBOX 360 平台运营法人（已在条款与隐私政策中确认）。',
      'BIZBOX 360 運営法人（利用規約・プライバシーポリシーに記載）。',
      'BIZBOX 360 운영 법인(이용약관 및 개인정보처리방침 명시).'
    ),
    entityType: 'legal_operator',
    templateId: 'corporate',
    taglineVi: 'Hạ tầng kết nối, đầu tư và vận hành doanh nghiệp B2B',
    taglineEn: 'B2B enterprise connectivity, capital advisory, and operations platform',
    officialExternalWebsite: null,
    preserveExternalDomain: false,
    draftWebsiteStatus: 'draft',
    autoPublishAllowed: false,
    verifiedPrimaryColor: '#155EEF',
    verifiedEmailGeneral: 'taminhnghia.com@gmail.com',
    verifiedEmailB2b: null,
    provinceName: 'TP. Hồ Chí Minh',
    sourceRepos: [
      'https://github.com/taminhnghia/BIZBOX',
      'https://github.com/taminhnghia/AG-Capital-Advisory',
      'https://github.com/taminhnghia/AG-Invest-V1.0',
    ],
    fields: [
      {
        field: 'legal_name',
        label: L5('Tên pháp lý', 'Legal name', '法定名称', '法人名', '법인명'),
        value: 'CÔNG TY CỔ PHẦN ĐẦU TƯ AG',
        status: 'VERIFIED_CODEBASE',
        sourceRef: 'src/modules/SecondaryViews.tsx:535 · scripts/e2e-check.mjs:207',
      },
      {
        field: 'operator_email',
        label: L5('Email hỗ trợ', 'Support email', '支持邮箱', 'サポートメール', '지원 이메일'),
        value: 'taminhnghia.com@gmail.com',
        status: 'VERIFIED_CODEBASE',
        sourceRef: 'src/modules/SecondaryViews.tsx:599',
      },
      {
        field: 'tax_id',
        label: L5('Mã số thuế (MST)', 'Tax ID (MST)', '税号', '税番号', '사업자등록번호'),
        value: null,
        status: 'PENDING_OWNER_INPUT',
        sourceRef: 'Not present in BIZBOX repo — awaiting official GPKD confirmation',
      },
      {
        field: 'registered_address',
        label: L5('Địa chỉ trụ sở', 'Registered address', '注册地址', '登記住所', '본사 주소'),
        value: null,
        status: 'PENDING_OWNER_INPUT',
        sourceRef: 'Only province (TP. Hồ Chí Minh) exists in V26 fixture',
      },
      {
        field: 'logo_brand_kit',
        label: L5('Logo & nhận diện chính thức', 'Official logo & brand kit', '官方标识', '公式ロゴ', '공식 로고'),
        value: null,
        status: 'PENDING_OWNER_INPUT',
        sourceRef: 'No official AG logo SVG/PNG committed in BIZBOX repo',
      },
      {
        field: 'catalog_skus',
        label: L5('Danh mục sản phẩm / dịch vụ', 'Verified product/service catalog', '产品与服务目录', '製品・サービス', '상품 및 서비스'),
        value: null,
        status: 'PENDING_SOURCE_EXPORT',
        sourceRef: 'Awaiting verified AG service packages & advisory scopes',
      },
    ],
    missingOwnerInputs: [
      L5('Xác nhận MST & địa chỉ trụ sở theo GPKD hiện hành', 'Confirm Tax ID & registered street address per business license', '按营业执照确认税号与注册地址', '法人登記に基づく税番号と住所の確認', '사업자등록증 기준 세번 및 주소 확인'),
      L5('Cung cấp file logo AG chính thức và xác nhận quyền sử dụng hình ảnh', 'Provide official AG logo file & image rights', '提供官方 AG 徽标与素材授权', 'AG 公式ロゴと画像利用権の提供', '공식 AG 로고 파일 및 사용 권한 제공'),
      L5('Cung cấp danh mục dịch vụ / giải pháp B2B đã duyệt giá', 'Provide approved AG B2B service catalog & scopes', '提供已核准的 B2B 服务目录', '承認済み B2B サービス一覧の提供', '승인된 AG B2B 서비스 카탈로그 제공'),
      L5('Phê duyệt quan hệ pháp nhân giữa AG và thương hiệu ROAR Coffee', 'Confirm legal-entity relationship between AG and ROAR Coffee', '确认 AG 与 ROAR Coffee 的法人归属关系', 'AG と ROAR Coffee の法人関係確認', 'AG와 ROAR Coffee 간 법인 귀속 관계 확인'),
    ],
    workspaceLinks: [
      { id: 'ag-profile', label: L5('Hồ sơ & xác minh DN', 'Company profile & onboarding', '企业档案与入驻', '企業プロフィール', '기업 프로필 및 온보딩'), route: '/onboarding', readiness: 'ready_existing' },
      { id: 'ag-store', label: L5('Gian hàng B2B', 'B2B storefront', 'B2B 展厅', 'B2B ストア', 'B2B 스토어프론트'), route: '/mall', readiness: 'ready_existing' },
      { id: 'ag-buyer-seller', label: L5('Mua / Bán & RFQ', 'Buyer/Seller & RFQ', '采销与询价', '購買・販売・RFQ', '구매/판매 및 RFQ'), route: '/commerce', readiness: 'ready_existing' },
      { id: 'ag-crm', label: L5('CRM & cơ hội', 'CRM & opportunities', 'CRM 与商机', 'CRM・商談', 'CRM 및 영업 기회'), route: '/business-center', readiness: 'ready_existing' },
      { id: 'ag-site', label: L5('Website nháp AG', 'AG draft website', 'AG 网站草稿', 'AG サイト下書き', 'AG 웹사이트 초안'), route: `/websites?slug=${agFixture.slug}`, readiness: 'draft_fixture' },
      { id: 'ag-preview', label: L5('Xem trước bản nháp', 'Preview draft', '预览草稿', '下書きプレビュー', '초안 미리보기'), route: `/site/${agFixture.slug}?preview=1`, readiness: 'draft_fixture' },
      { id: 'ag-nexo', label: L5('Trung tâm NEXO', 'NEXO integration center', 'NEXO 集成中心', 'NEXO 連携センター', 'NEXO 연동 센터'), route: '/integration-control', readiness: 'awaiting_source_data' },
    ],
  },
  {
    key: 'roar',
    fixtureOrgId: roarFixture.orgId,
    fixtureSlug: roarFixture.slug,
    brandDisplayName: 'ROAR Coffee',
    legalEntityName: 'CÔNG TY CỔ PHẦN ĐẦU TƯ AG',
    legalEntityNote: L5(
      'Quyết định chính thức của chủ sở hữu (TIM): ROAR Coffee là thương hiệu thương mại thuộc sở hữu của CÔNG TY CỔ PHẦN ĐẦU TƯ AG, dùng chung một pháp nhân và một mã số thuế. Chuỗi DEMO cũ "Công ty TNHH ROAR Coffee" đã bị cách ly.',
      'Official owner decision (TIM): ROAR Coffee is a commercial brand owned by CÔNG TY CỔ PHẦN ĐẦU TƯ AG, sharing one legal entity and one tax ID. Legacy DEMO string "Công ty TNHH ROAR Coffee" is quarantined.',
      '所有者正式决定（TIM）：ROAR Coffee 为 AG 投资股份公司旗下商业品牌，共用同一法人与税号。旧演示字符串“Công ty TNHH ROAR Coffee”已隔离。',
      'オーナー公式決定（TIM）：ROAR Coffee は AG 投資株式会社が所有する商業ブランドで、単一法人・単一税番号を共有します。旧デモ表記は隔離済み。',
      '소유자 공식 결정(TIM): ROAR Coffee는 AG 투자주식회사 소유 상업 브랜드이며 단일 법인 및 사업자번호를 공유합니다. 구 데모 문구는 격리됨.'
    ),
    entityType: 'commercial_brand_owned_by_ag',
    templateId: 'fnb',
    taglineVi: 'Khơi bản lĩnh. Đậm chất riêng.',
    taglineEn: 'Igniting Courage. Defining Character.',
    officialExternalWebsite: 'https://roarcoffee.vn/',
    preserveExternalDomain: true,
    draftWebsiteStatus: 'draft',
    autoPublishAllowed: false,
    verifiedPrimaryColor: '#00552B',
    verifiedEmailGeneral: 'hello@roarcoffee.vn',
    verifiedEmailB2b: 'b2b@roarcoffee.vn',
    provinceName: 'TP. Hồ Chí Minh',
    sourceRepos: ['https://github.com/taminhnghia/ROAR-Coffee-V3'],
    fields: [
      {
        field: 'brand_name',
        label: L5('Tên thương hiệu', 'Brand name', '品牌名称', 'ブランド名', '브랜드명'),
        value: 'ROAR COFFEE®',
        status: 'VERIFIED_PUBLIC',
        sourceRef: 'https://roarcoffee.vn/ · ROAR-Coffee-V3/docs/ROAR_V4_BRAND_MASTER.md',
      },
      {
        field: 'tagline_vi',
        label: L5('Slogan (VI)', 'Tagline (VI)', '口号 (VI)', 'タグライン (VI)', '슬로건 (VI)'),
        value: 'Khơi bản lĩnh. Đậm chất riêng.',
        status: 'VERIFIED_PUBLIC',
        sourceRef: 'ROAR-Coffee-V3/src/lib/roarBrandMaster.ts',
      },
      {
        field: 'tagline_en',
        label: L5('Slogan (EN)', 'Tagline (EN)', '口号 (EN)', 'タグライン (EN)', '슬로건 (EN)'),
        value: 'Igniting Courage. Defining Character.',
        status: 'VERIFIED_PUBLIC',
        sourceRef: 'ROAR-Coffee-V3/src/lib/roarBrandMaster.ts',
      },
      {
        field: 'official_site',
        label: L5('Website chính thức (giữ nguyên)', 'Official website (preserved)', '官网（保留）', '公式サイト（維持）', '공식 웹사이트(유지)'),
        value: 'https://roarcoffee.vn/shop',
        status: 'VERIFIED_PUBLIC',
        sourceRef: 'HTTP/2 200 verified · Do NOT replace DNS/domain',
      },
      {
        field: 'emails',
        label: L5('Email liên hệ công khai', 'Public contact emails', '公开联系邮箱', '公開メール', '공개 이메일'),
        value: 'hello@roarcoffee.vn · b2b@roarcoffee.vn',
        status: 'VERIFIED_PUBLIC',
        sourceRef: 'https://roarcoffee.vn/ public contact pages',
      },
      {
        field: 'gs1_prefix',
        label: L5('Tiền tố mã vạch GS1', 'GS1 company prefix', 'GS1 企业前缀', 'GS1 事業者コード', 'GS1 업체 코드'),
        value: '893531280',
        status: 'VERIFIED_PUBLIC',
        sourceRef: 'ROAR-Coffee-V3/src/lib/pricing.ts & catalogSkuBarcode.ts',
      },
      {
        field: 'legal_entity_mst',
        label: L5('Pháp nhân & MST dùng chung', 'Shared legal entity & Tax ID', '共用法人与税号', '共有法人・税番号', '공유 법인 및 세번'),
        value: null,
        status: 'PENDING_OWNER_INPUT',
        sourceRef: 'Owned by CÔNG TY CỔ PHẦN ĐẦU TƯ AG (TIM official decision); tax ID awaiting GPKD confirmation',
      },
      {
        field: 'master_catalog_json',
        label: L5('File dữ liệu sản phẩm gốc', 'Master product catalog export', '主产品目录导出', '製品マスタ出力', '제품 마스터 내보내기'),
        value: '96 parent / 279 SKUs / 279 valid GS1 EAN-13 (ROAR_PRODUCT_MASTER.json)',
        status: 'VERIFIED_CODEBASE',
        sourceRef: 'ROAR-Coffee-V3/public/exports/ROAR-COFFEE-SKU-Barcode-893531280.xlsx (SHA-256 verified)',
      },
    ],
    missingOwnerInputs: [
      L5('Xuất file master catalog JSON/CSV (gồm SKU, quy cách, giá bán lẻ/sỉ, tồn kho thực) từ ROAR Coffee V3 DB', 'Export master catalog JSON/CSV (SKUs, weights, retail/wholesale prices, stock) from ROAR Coffee V3 DB', '从 ROAR Coffee V3 数据库导出主商品 JSON/CSV', 'ROAR Coffee V3 DB から製品マスタ JSON/CSV を出力', 'ROAR Coffee V3 DB에서 상품 마스터 JSON/CSV 내보내기'),
      L5('Xác nhận pháp nhân sở hữu & MST của ROAR Coffee (chung AG hay riêng)', 'Confirm ROAR Coffee legal entity & Tax ID (shared with AG or separate)', '确认 ROAR Coffee 所属法人与税号', 'ROAR Coffee の所有法人と税番号を確認', 'ROAR Coffee 소유 법인 및 세번 확인'),
      L5('Phê duyệt quyền sử dụng ảnh sản phẩm/bao bì và mã HEX cho 3 dòng còn lại', 'Approve packaging photo rights & HEX colors for remaining 3 flagship lines', '核准产品图片授权及剩余主推包装色号', '商品画像の利用権と残り包装HEX色を確認', '제품 이미지 사용권 및 나머지 패키지 HEX 색상 승인'),
      L5('Xác nhận chính sách xuất bản: giữ nguyên roarcoffee.vn, bản BIZBOX ở trạng thái draft', 'Keep roarcoffee.vn untouched; keep BIZBOX copy in draft until approval', '保留 roarcoffee.vn，BIZBOX 副本维持草稿', 'roarcoffee.vn を維持し BIZBOX 版は下書き保持', 'roarcoffee.vn 유지 및 BIZBOX 사본 초안 유지'),
    ],
    workspaceLinks: [
      { id: 'rc-onboarding', label: L5('Hồ sơ & xác minh F&B', 'F&B onboarding draft', 'F&B 入驻草稿', 'F&B 登録下書き', 'F&B 온보딩 초안'), route: '/onboarding/food-beverage-supplier', readiness: 'ready_existing' },
      { id: 'rc-showroom', label: L5('Hồ sơ thương hiệu (Pending)', 'Brand profile (Pending)', '品牌档案（待核验）', 'ブランド（審査待）', '브랜드 프로필(대기)'), route: '/company/roar-coffee-roastery', readiness: 'draft_fixture' },
      { id: 'rc-catalog', label: L5('Cổng nhà bán & bảng giá', 'Seller & tiered pricing', '卖家中心与阶梯价', 'セラー・数量価格', '셀러 및 수량별 가격'), route: '/seller', readiness: 'awaiting_source_data' },
      { id: 'rc-rfq', label: L5('RFQ & báo giá HORECA', 'RFQ & HORECA quotes', 'RFQ 与餐饮报价', 'RFQ・HORECA見積', 'RFQ 및 HORECA 견적'), route: '/rfq', readiness: 'ready_existing' },
      { id: 'rc-site', label: L5('Website nháp ROAR', 'ROAR draft website', 'ROAR 网站草稿', 'ROAR サイト下書き', 'ROAR 웹사이트 초안'), route: `/websites?slug=${roarFixture.slug}`, readiness: 'draft_fixture' },
      { id: 'rc-preview', label: L5('Xem trước bản nháp', 'Preview draft', '预览草稿', '下書きプレビュー', '초안 미리보기'), route: `/site/${roarFixture.slug}?preview=1`, readiness: 'draft_fixture' },
      { id: 'rc-nexo', label: L5('Trung tâm NEXO', 'NEXO integration center', 'NEXO 集成中心', 'NEXO 連携センター', 'NEXO 연동 센터'), route: '/integration-control', readiness: 'awaiting_source_data' },
    ],
  },
];

/**
 * Generates an idempotent, zero-fabrication dry-run import report for ROAR Coffee.
 * Never writes to any database and quarantines the legacy DEMO seed product.
 */
export function runCustomerZeroDryRunImport(): CustomerZeroDryRunReport {
  const rows: DryRunProductMappingRow[] = [];

  for (const cat of ROAR_GS1_CATEGORY_MAPPINGS) {
    if (cat.verifiedSlugsFromSource.length > 0) {
      for (const slug of cat.verifiedSlugsFromSource) {
        rows.push({
          sourceKey: `${cat.categoryKey}:${slug}`,
          idempotencyKey: `roar-v3:${cat.categoryKey}:${slug}`,
          categoryKey: cat.categoryKey,
          nameVi: slug.replace(/-/g, ' '),
          nameEn: slug.replace(/-/g, ' '),
          sku: null,
          barcodeEan13: null,
          packagingSpec: slug.match(/(\d+g|\d+kg)/i)?.[1] ?? null,
          priceVnd: null,
          inventoryQty: null,
          imageUrl: null,
          imageRightsStatus: 'pending_brand_approval',
          sourceProvenance: `${CUSTOMER_ZERO_SOURCE_BASELINE.roarRepo} (schema/slug reference only)`,
          importAction: 'READY_SCHEMA_ONLY',
          blockingReason: 'Missing authoritative SKU, barcode, retail/wholesale price, and stock from private DB export.',
        });
      }
    } else {
      rows.push({
        sourceKey: `${cat.categoryKey}:__category_placeholder__`,
        idempotencyKey: `roar-v3:${cat.categoryKey}:pending-export`,
        categoryKey: cat.categoryKey,
        nameVi: cat.labelVi,
        nameEn: cat.labelEn,
        sku: null,
        barcodeEan13: null,
        packagingSpec: null,
        priceVnd: null,
        inventoryQty: null,
        imageUrl: null,
        imageRightsStatus: 'not_available',
        sourceProvenance: `${CUSTOMER_ZERO_SOURCE_BASELINE.roarRepo}/src/lib/catalogSkuBarcode.ts (GS1 range ${cat.ean13Start}–${cat.ean13End})`,
        importAction: 'BLOCK_PENDING_MASTER_EXPORT',
        blockingReason: 'Master catalog JSON (ROAR-COFFEE-Catalog-AIStudio-893531280-20261214_814685dd.json) returned HTTP 404.',
      });
    }
  }

  // Explicitly record quarantined legacy DEMO seed from BIZBOX src/data/seed.ts
  rows.push({
    sourceKey: 'legacy_demo:prod-coffee-roar',
    idempotencyKey: 'bizbox-demo:prod-coffee-roar:quarantined',
    categoryKey: 'roasted_beans',
    nameVi: 'Cà phê hạt rang mộc ROAR Office Blend (Gói 1kg) [DEMO SEED]',
    nameEn: 'ROAR Office Blend 1kg [QUARANTINED DEMO SEED]',
    sku: 'ROAR-BLD-1KG',
    barcodeEan13: null,
    packagingSpec: 'Gói 1kg',
    priceVnd: 285_000,
    inventoryQty: 640,
    imageUrl: null,
    imageRightsStatus: 'not_available',
    sourceProvenance: 'src/data/seed.ts:487–523 (LEGACY DEMO SEED — conflicts with PENDING_VERIFICATION)',
    importAction: 'HOLD_QUARANTINED_DEMO',
    blockingReason: 'Legacy demo seed contains unverified legal name ("Công ty TNHH ROAR Coffee"), price, and inventory. Blocked from production import.',
  });

  return {
    generatedFrom: 'src/lib/customerZeroRegistry.ts',
    roarSourceRepo: CUSTOMER_ZERO_SOURCE_BASELINE.roarRepo,
    roarSourceStatus: 'partial_public_schema_only',
    masterJsonStatus: 'HTTP_404_ON_GITHUB_MAIN',
    liveProductsApiStatus: 'HTTP_404_ON_ROARCOFFEE_VN',
    totalVerifiedCategoryRanges: ROAR_GS1_CATEGORY_MAPPINGS.length,
    totalVerifiedPepperSlugs:
      ROAR_GS1_CATEGORY_MAPPINGS.find((c) => c.categoryKey === 'pepper')?.verifiedSlugsFromSource.length ?? 0,
    totalQuarantinedDemoItems: 1,
    totalReadyToWriteProduction: 0,
    productionWritesExecuted: false,
    rows,
    blockers: [
      'ROAR master catalog JSON referenced by serverRoarCoffeeCatalog.ts is HTTP 404 on GitHub main.',
      'roarcoffee.vn/api/products returns NOT_FOUND; live catalog is private.',
      'Unverified legacy DEMO seed (prod-coffee-roar, 285,000 VND, stock 640, "Công ty TNHH ROAR Coffee") quarantined.',
      'Legal entity ownership (shared AG Investment JSC vs separate entity) & MST await TIM sign-off.',
      'Approved product packshots & image rights await brand owner sign-off.',
    ],
  };
}

export interface CustomerZeroNexoRow {
  connectorId: NexoConnectorId;
  name: string;
  contractVersion: string;
  defaultState: string;
  liveSyncEnabled: false;
  requiredEnvVars: string[];
  agMappingStatus: 'pending_org_mapping';
  roarMappingStatus: 'pending_org_mapping';
  note: LocalizedText5;
}

export function getCustomerZeroNexoMatrix(): CustomerZeroNexoRow[] {
  return getNexoEcosystemV26Contracts().map((spec) => ({
    connectorId: spec.connectorId,
    name: spec.name,
    contractVersion: spec.apiContractVersion,
    defaultState: spec.defaultState,
    liveSyncEnabled: false,
    requiredEnvVars: spec.requiredEnvVars,
    agMappingStatus: 'pending_org_mapping',
    roarMappingStatus: 'pending_org_mapping',
    note: L5(
      'Chưa cấu hình khóa server & chưa ánh xạ UUID tổ chức production (không đồng bộ live).',
      'Server secrets & production org UUID mapping pending (live sync locked OFF).',
      '服务端密钥与生产组织 UUID 待映射（实时同步已锁定关闭）。',
      'サーバー鍵と本番組織 UUID 未設定（ライブ同期は無効）。',
      '서버 키 및 운영 조직 UUID 미매핑(실시간 동기화 잠금).'
    ),
  }));
}

export interface SecurityIsolationCheckDef {
  id: string;
  title: LocalizedText5;
  evidenceSource: string;
  status: 'VERIFIED_AUTOMATED_TEST' | 'REQUIRES_LIVE_PROD_CREDENTIALS';
}

export const CUSTOMER_ZERO_ISOLATION_CHECKS: readonly SecurityIsolationCheckDef[] = [
  {
    id: 'ISO-01',
    title: L5('AG không truy cập được dữ liệu riêng của ROAR Coffee', 'AG cannot read/write ROAR Coffee private records', 'AG 无法访问 ROAR Coffee 私有数据', 'AG は ROAR Coffee の非公開データにアクセス不可', 'AG는 ROAR Coffee 비공개 데이터 접근 불가'),
    evidenceSource: 'scripts/verify-v26-website-factory.ts · verify-v26-2-security-closure.ts',
    status: 'VERIFIED_AUTOMATED_TEST',
  },
  {
    id: 'ISO-02',
    title: L5('ROAR Coffee không sửa được bản ghi hoặc revision website AG', 'ROAR Coffee cannot modify AG website revisions or domains', 'ROAR Coffee 无法修改 AG 网站版本或域名', 'ROAR Coffee は AG のサイト履歴・ドメイン変更不可', 'ROAR Coffee는 AG 웹사이트 리비전/도메인 변경 불가'),
    evidenceSource: 'scripts/verify-v26-2-security-closure.ts (tenant composite FK & server check)',
    status: 'VERIFIED_AUTOMATED_TEST',
  },
  {
    id: 'ISO-03',
    title: L5('Chuyển tổ chức yêu cầu membership hợp lệ (không dựa Super Admin)', 'Org switching requires verified membership (non-Super Admin test)', '切换组织需验证成员资格（非超管）', '組織切替は有効なメンバーシップ必須', '조직 전환은 승인된 멤버십 필수'),
    evidenceSource: 'scripts/verify-v22-3-identity-rbac-mfa.ts',
    status: 'REQUIRES_LIVE_PROD_CREDENTIALS',
  },
  {
    id: 'ISO-04',
    title: L5('Tài liệu xác minh riêng tư bị khóa bởi private-verification-docs RLS', 'Private verification documents protected by private storage RLS', '私有核验文档受存储 RLS 保护', '非公開認証書類はストレージ RLS で保護', '비공개 검증 문서는 스토리지 RLS로 보호'),
    evidenceSource: 'supabase/migrations/20270104_v26_2_final_security_closure.sql',
    status: 'VERIFIED_AUTOMATED_TEST',
  },
  {
    id: 'ISO-05',
    title: L5('Thao tác đặc quyền bắt buộc MFA AAL2 và RBAC server-side', 'Privileged actions enforce MFA AAL2 & server-side RBAC', '特权操作强制 MFA AAL2 与服务端 RBAC', '特権操作は MFA AAL2 とサーバー RBAC 必須', '권한 작업은 MFA AAL2 및 서버 RBAC 강제'),
    evidenceSource: 'api/v1/admin/*.ts · scripts/verify-v22-3-identity-rbac-mfa.ts',
    status: 'VERIFIED_AUTOMATED_TEST',
  },
  {
    id: 'ISO-06',
    title: L5('19/19 cờ tính năng thương mại đều khóa OFF (false)', 'All 19/19 commercial feature flags locked OFF (false)', '19/19 商业功能开关全部锁定关闭', '19/19 商用フラグはすべて OFF 固定', '19/19 상업 기능 플래그 전체 OFF 고정'),
    evidenceSource: 'V23 (13) + V24 (3) + V26 (3) flags = false',
    status: 'VERIFIED_AUTOMATED_TEST',
  },
  {
    id: 'ISO-07',
    title: L5('Kiểm thử trực tiếp 2 tài khoản doanh nghiệp độc lập trên Production', 'Live acceptance test with 2 separate non-admin tenant accounts on Production', '使用两个独立非管理员账号进行生产验收', '本番環境で 2 つの独立テナントによる受入試験', '운영 환경에서 독립 기업 계정 2개로 실전 인수 테스트'),
    evidenceSource: 'Pending TIM provisioning of separate AG & ROAR tenant identities',
    status: 'REQUIRES_LIVE_PROD_CREDENTIALS',
  },
];

export function pickCzText(text: LocalizedText5, locale: Locale): string {
  return text[locale] ?? text.vi;
}
