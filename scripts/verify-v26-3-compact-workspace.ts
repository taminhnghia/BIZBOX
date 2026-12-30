/**
 * BIZBOX 360 V26.3 — Compact Workspace, Unified Admin Center & Customer Zero Regression Suite
 *
 * Verifies:
 * 1. All 13 reusable Compact Design System components are exported cleanly.
 * 2. Zero thick left accent borders (border-l-4) or unlayered !important hacks in new V26.3 components.
 * 3. All 10 Admin Sidebar groups support vi/en/zh/ja/ko with zero empty labels.
 * 4. Customer Zero AG & ROAR Coffee registry preserves zero-fabrication rules,
 *    official ROAR taglines, roarcoffee.vn domain preservation, and draft-only mode.
 * 5. Dry-run product import blocks unexported master JSON (HTTP 404), quarantines
 *    legacy DEMO seed (prod-coffee-roar), and permits 0 unverified production writes.
 * 6. buildDefaultCmsContent populates verified AG/ROAR draft defaults without inventing products or MST.
 * 7. Vietnamese admin copy cleanup verified while preserving literal V26.2 compatibility tokens.
 * 8. Version lock (26.2.0 / 18 migrations) and 19/19 commercial feature flags stay strictly OFF.
 * 9. Existing App routes (HelpPageView, BusinessWikiView, CommercialLandingView, isDemoMode) preserved.
 */
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {
  ADMIN_SIDEBAR_GROUPS_10,
} from '../src/components/workspace/AdminSidebarConfig.ts';
import {
  CUSTOMER_ZERO_ENTERPRISES,
  CUSTOMER_ZERO_ISOLATION_CHECKS,
  CUSTOMER_ZERO_SOURCE_BASELINE,
  ROAR_GS1_CATEGORY_MAPPINGS,
  ROAR_VERIFIED_MASCOTS,
  ROAR_VERIFIED_RETAIL_PACK_DISCOUNTS,
  ROAR_VERIFIED_WHOLESALE_TIERS,
  getCustomerZeroNexoMatrix,
  runCustomerZeroDryRunImport,
} from '../src/lib/customerZeroRegistry.ts';
import {
  V26_CUSTOMER_ZERO_TENANTS,
  buildDefaultCmsContent,
} from '../src/lib/v26WebsiteFactoryEngine.ts';
import {
  AG_CORPORATE_BRAND_ID,
  AG_LEGAL_ENTITY_ID,
  AG_ROAR_ECOSYSTEM_IDENTITY_MAP,
  HIERARCHY_NODE_TYPE_LABELS,
  OFFICIAL_AG_ENTERPRISE_NODES,
  OFFICIAL_AG_LOCATIONS,
  ROAR_COMMERCIAL_BRAND_ID,
  TEST_FIXTURE_EXTERNAL_ORG_ID,
  TEST_FIXTURE_MULTI_LOCATION_RECORDS,
  evaluateHierarchyAccess,
  serializeEnterpriseContext,
} from '../src/lib/enterpriseHierarchyEngine.ts';
import { BIZBOX_MIGRATIONS_COUNT, BIZBOX_RELEASE_LABEL, BIZBOX_VERSION_CORE } from '../src/lib/releaseInfo.ts';

const ROOT = process.cwd();
const readText = (rel: string) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

let passed = 0;
function check(name: string, fn: () => void) {
  fn();
  passed += 1;
  console.log(`  PASS  ${name}`);
}

console.log('=== BIZBOX V26.3 Compact Workspace & Customer Zero Verification ===');

check('1. All 13 Compact Design System components exported from barrel', () => {
  const idx = readText('src/components/workspace/index.ts');
  const required = [
    'CompactAppShell',
    'CompactHeader',
    'CollapsibleSidebar',
    'CompactPageHeader',
    'CompactKpiCard',
    'WorkspaceTabs',
    'DataTable',
    'FilterBar',
    'DetailDrawer',
    'ResponsiveForm',
    'EmptyState',
    'LoadingSkeleton',
    'StatusIndicator',
  ];
  for (const name of required) {
    assert.ok(idx.includes(name), `Missing barrel export: ${name}`);
  }
});

check('2. Zero thick left accent borders (border-l-4) or !important overrides in new V26.3 files', () => {
  const files = [
    'src/components/workspace/CompactLayout.tsx',
    'src/components/workspace/CompactData.tsx',
    'src/modules/CustomerZeroWorkspaceView.tsx',
    'src/modules/AdminCenter30View.tsx',
    'src/modules/GovernanceSecurityView.tsx',
  ];
  for (const f of files) {
    const src = readText(f);
    assert.equal(src.includes('border-l-4'), false, `${f} contains border-l-4`);
    assert.equal(src.includes('!important'), false, `${f} contains !important`);
  }
});

check('3. Admin sidebar has exactly 10 localized groups across vi/en/zh/ja/ko', () => {
  assert.equal(ADMIN_SIDEBAR_GROUPS_10.length, 10);
  const locales = ['vi', 'en', 'zh', 'ja', 'ko'] as const;
  for (const grp of ADMIN_SIDEBAR_GROUPS_10) {
    assert.ok(grp.items.length > 0, `Empty sidebar group: ${grp.id}`);
    for (const loc of locales) {
      assert.ok(grp.label[loc]?.trim().length > 0, `Missing ${loc} label on group ${grp.id}`);
      for (const item of grp.items) {
        assert.ok(item.label[loc]?.trim().length > 0, `Missing ${loc} label on item ${item.id}`);
        assert.ok(Boolean(item.route || item.tabId), `Item ${item.id} has neither route nor tabId`);
      }
    }
  }
});

check('4. Customer Zero AG & ROAR Coffee verified facts & zero-fabrication guard', () => {
  assert.equal(CUSTOMER_ZERO_ENTERPRISES.length, 2);
  const ag = CUSTOMER_ZERO_ENTERPRISES.find((e) => e.key === 'ag');
  const roar = CUSTOMER_ZERO_ENTERPRISES.find((e) => e.key === 'roar');
  assert.ok(ag && roar);

  assert.equal(ag.legalEntityName, 'CÔNG TY CỔ PHẦN ĐẦU TƯ AG');
  assert.equal(ag.fields.find((f) => f.field === 'tax_id')?.value, null);
  assert.equal(ag.autoPublishAllowed, false);
  assert.equal(ag.draftWebsiteStatus, 'draft');

  assert.equal(roar.brandDisplayName, 'ROAR Coffee');
  assert.equal(roar.taglineVi, 'Khơi bản lĩnh. Đậm chất riêng.');
  assert.equal(roar.taglineEn, 'Igniting Courage. Defining Character.');
  assert.equal(roar.officialExternalWebsite, 'https://roarcoffee.vn/');
  assert.equal(roar.preserveExternalDomain, true);
  assert.equal(roar.verifiedPrimaryColor, '#00552B');
  // Official owner decision (TIM): ROAR Coffee shares AG legal entity & tax ID
  assert.equal(roar.legalEntityName, 'CÔNG TY CỔ PHẦN ĐẦU TƯ AG');
  assert.equal(roar.entityType, 'commercial_brand_owned_by_ag');
  assert.equal(roar.fields.find((f) => f.field === 'legal_entity_mst')?.value, null);
  assert.equal(roar.autoPublishAllowed, false);
  assert.equal(roar.draftWebsiteStatus, 'draft');
});

check('5. ROAR Coffee GS1 ranges, mascots, pricing tiers & dry-run import quarantine', () => {
  assert.equal(CUSTOMER_ZERO_SOURCE_BASELINE.gs1CompanyPrefix, '893531280');
  assert.equal(ROAR_GS1_CATEGORY_MAPPINGS.length, 8);
  assert.equal(ROAR_VERIFIED_MASCOTS.length, 8);
  assert.equal(ROAR_VERIFIED_WHOLESALE_TIERS.length, 5);
  assert.equal(ROAR_VERIFIED_RETAIL_PACK_DISCOUNTS.length, 4);

  const report = runCustomerZeroDryRunImport();
  assert.equal(report.productionWritesExecuted, false);
  assert.equal(report.totalReadyToWriteProduction, 0);
  assert.equal(report.masterJsonStatus, 'HTTP_404_ON_GITHUB_MAIN');
  assert.equal(report.liveProductsApiStatus, 'HTTP_404_ON_ROARCOFFEE_VN');
  assert.equal(report.totalVerifiedPepperSlugs, 6);
  assert.equal(report.totalQuarantinedDemoItems, 1);
  assert.ok(report.rows.some((r) => r.importAction === 'HOLD_QUARANTINED_DEMO' && r.sourceKey === 'legacy_demo:prod-coffee-roar'));
});

check('6. Draft CMS defaults use verified ROAR/AG brand metadata with empty unverified catalog', () => {
  const agCms = buildDefaultCmsContent(V26_CUSTOMER_ZERO_TENANTS[0]);
  const roarCms = buildDefaultCmsContent(V26_CUSTOMER_ZERO_TENANTS[1]);

  assert.equal(agCms.siteTitle, 'CÔNG TY CỔ PHẦN ĐẦU TƯ AG');
  assert.equal(agCms.products.length, 0);
  assert.equal(roarCms.siteTitle, 'ROAR Coffee');
  assert.equal(roarCms.tagline, 'Khơi bản lĩnh. Đậm chất riêng.');
  assert.equal(roarCms.branding.primaryColor, '#00552B');
  assert.equal(roarCms.contact.email, 'hello@roarcoffee.vn');
  assert.equal(roarCms.products.length, 0);
});

check('7. NEXO matrix has liveSyncEnabled=false and zero fake connected status', () => {
  const nexo = getCustomerZeroNexoMatrix();
  assert.ok(nexo.length >= 8);
  for (const row of nexo) {
    assert.equal(row.liveSyncEnabled, false);
    assert.notEqual(row.defaultState, 'connected');
  }
  assert.ok(CUSTOMER_ZERO_ISOLATION_CHECKS.length >= 7);
});

check('8. Vietnamese UI cleanup verified & literal V26.2 compatibility tokens preserved', () => {
  const gov = readText('src/modules/GovernanceSecurityView.tsx');
  const adm = readText('src/modules/AdminCenter30View.tsx');
  const studio = readText('src/modules/AdminDataStudioView.tsx');
  const biz = readText('src/modules/BusinessCenterView.tsx');

  assert.ok(gov.includes('V26.2'));
  assert.ok(adm.includes('V26.2'));
  assert.ok(studio.includes('V26.2'));
  assert.ok(gov.includes('Trung tâm Điều hành Quản trị'));
  assert.ok(gov.includes('Xưởng Dữ liệu Chuẩn'));
  assert.ok(gov.includes('Sẵn sàng Vận hành'));
  assert.ok(studio.includes('Xưởng Dữ liệu Chuẩn'));
  assert.ok(biz.includes('Trung tâm Chi phí'));
  assert.equal(biz.includes('Phòng ban & Cost Centers'), false);
});

check('9. Production baseline lock: 26.2.0, 18 migrations, 0 commercial flags enabled', () => {
  const pkg = JSON.parse(readText('package.json')) as { version: string };
  assert.equal(pkg.version, '26.2.0');
  assert.equal(BIZBOX_VERSION_CORE, '26.2.0');
  assert.equal(BIZBOX_RELEASE_LABEL, 'V26.2');
  assert.equal(BIZBOX_MIGRATIONS_COUNT, 18);
  assert.equal(CUSTOMER_ZERO_SOURCE_BASELINE.commercialFlagsEnabled, 0);
  assert.equal(CUSTOMER_ZERO_SOURCE_BASELINE.totalCommercialFlags, 19);

  const migrationsDir = fs.readdirSync(path.join(ROOT, 'supabase/migrations')).filter((f) => f.endsWith('.sql'));
  assert.equal(migrationsDir.length, 18, `Expected exactly 18 SQL migrations, got ${migrationsDir.length}`);
});

check('10. Existing App routes, isDemoMode, Help, Wiki, Commercial Landing & safe-area nav preserved', () => {
  const appSrc = readText('src/App.tsx');
  assert.ok(appSrc.includes('isDemoMode() ? <AdminView /> : <AdminCenter30View />'));
  assert.ok(appSrc.includes('HelpPageView'));
  assert.ok(appSrc.includes('BusinessWikiView'));
  assert.ok(appSrc.includes('CommercialLandingView'));

  const navSrc = readText('src/components/NavigationShell.tsx');
  assert.ok(navSrc.includes('pb-safe'));
  assert.ok(navSrc.includes('V26.2'));
});

check('11. Website Factory infinite spinner removed, HTTP diagnostics & real-org loading added', () => {
  const wf = readText('src/modules/websites/WebsiteFactoryBuilderView.tsx');
  assert.equal(wf.includes('loading || !activeSite || !draftCms'), false, 'Infinite spinner condition still present');
  assert.ok(wf.includes('fetchJsonWithTimeout'));
  assert.ok(wf.includes('wf-diagnostic-card'));
  assert.ok(wf.includes('wf-empty-state'));
  assert.ok(wf.includes("params.get('slug')"));
  assert.ok(wf.includes("params.get('orgId')"));
  assert.ok(wf.includes('mfa_required'));
  assert.ok(wf.includes('auth_required'));
  assert.ok(wf.includes('permission_denied'));
  assert.ok(wf.includes('config_required'));
  assert.ok(wf.includes('network_error'));
});

check('12. Company Studio preserves enterprise context (?slug & ?orgId) and loads live DB orgs', () => {
  const cs = readText('src/modules/CompanyShowroomView.tsx');
  assert.ok(cs.includes('/website-factory?slug='));
  assert.ok(cs.includes('&orgId='));
  assert.ok(cs.includes('/api/v1/admin/master-data?domain=organizations&pageSize=100'));
  assert.equal(cs.includes("navigate('/website-factory')\n"), false);
  assert.ok(cs.includes('Không gian doanh nghiệp'));
  assert.ok(cs.includes('Nhà máy website miễn phí'));
});

check('13. All 8 ROAR Coffee export files exist with verified counts & matching SHA-256 checksums', () => {
  const exportFiles = [
    'ROAR_PRODUCT_MASTER.json',
    'ROAR_PRODUCT_MASTER.csv',
    'ROAR_PRODUCT_VARIANTS.csv',
    'ROAR_PRODUCT_IMAGES.json',
    'ROAR_WHOLESALE_PRICING.csv',
    'ROAR_BRAND_PROFILE.json',
    'ROAR_CATALOG_EXPORT_REPORT.md',
    'ROAR_EXPORT_SHA256.txt',
  ];
  for (const f of exportFiles) {
    assert.ok(fs.existsSync(path.join(ROOT, f)), `Missing export file: ${f}`);
  }
  const master = JSON.parse(readText('ROAR_PRODUCT_MASTER.json')) as {
    summary: { totalParentProducts: number; totalVariantSkus: number; ean13ValidCheckDigits: number; ean13InvalidCount: number; duplicateSkus: number; duplicateBarcodes: number };
  };
  assert.equal(master.summary.totalParentProducts, 96);
  assert.equal(master.summary.totalVariantSkus, 279);
  assert.equal(master.summary.ean13ValidCheckDigits, 279);
  assert.equal(master.summary.ean13InvalidCount, 0);
  assert.equal(master.summary.duplicateSkus, 0);
  assert.equal(master.summary.duplicateBarcodes, 0);

  const dryRun = JSON.parse(readText('BIZBOX_PRODUCT_IMPORT_DRY_RUN.json')) as {
    dryRunOnly: boolean;
    productionWrites: number;
  };
  assert.equal(dryRun.dryRunOnly, true);
  assert.equal(dryRun.productionWrites, 0);

  const lines = readText('ROAR_EXPORT_SHA256.txt').trim().split('\n');
  assert.equal(lines.length, 7);
  for (const line of lines) {
    const [expectedHash, fileName] = line.trim().split(/\s+/);
    const actualHash = crypto.createHash('sha256').update(fs.readFileSync(path.join(ROOT, fileName))).digest('hex');
    assert.equal(actualHash, expectedHash, `SHA-256 mismatch for ${fileName}`);
  }
});

check('14. Multi-brand & multi-location engine: 1 legal entity, shared locations, cross-brand & cross-tenant isolation', () => {
  const legalEntities = OFFICIAL_AG_ENTERPRISE_NODES.filter((n) => n.type === 'legal_entity');
  const brands = OFFICIAL_AG_ENTERPRISE_NODES.filter((n) => n.type === 'brand');
  assert.equal(legalEntities.length, 1, 'Must have exactly 1 legal entity (no duplicate AG/ROAR legal entity)');
  assert.equal(brands.length, 2, 'Must have AG corporate brand + ROAR Coffee commercial brand');
  assert.equal(OFFICIAL_AG_LOCATIONS.length, 0, 'Zero fictional real branches allowed');
  assert.ok(TEST_FIXTURE_MULTI_LOCATION_RECORDS.every((l) => l.isTestFixture));
  assert.ok(TEST_FIXTURE_MULTI_LOCATION_RECORDS.some((l) => l.associatedBrandIds.length > 1), 'Must support shared multi-brand location');
  assert.equal(Object.keys(HIERARCHY_NODE_TYPE_LABELS).length, 15);
  assert.equal(AG_ROAR_ECOSYSTEM_IDENTITY_MAP.length, 7);
  assert.ok(AG_ROAR_ECOSYSTEM_IDENTITY_MAP.every((r) => r.liveSyncEnabled === false && r.crossDomainTokenSharing === false));

  // Owner consolidated access inside AG succeeds
  const agOwner = evaluateHierarchyAccess(
    { userId: 'u-owner', roleCode: 'legal_entity_owner', orgId: AG_LEGAL_ENTITY_ID, isPlatformSuperAdmin: false },
    { orgId: AG_LEGAL_ENTITY_ID, brandId: ROAR_COMMERCIAL_BRAND_ID, action: 'finance:report:consolidated' }
  );
  assert.equal(agOwner.allowed, true);

  // Cross-tenant access to independent test org DENIED for AG owner
  const crossTenant = evaluateHierarchyAccess(
    { userId: 'u-owner', roleCode: 'legal_entity_owner', orgId: AG_LEGAL_ENTITY_ID, isPlatformSuperAdmin: false },
    { orgId: TEST_FIXTURE_EXTERNAL_ORG_ID, action: 'org:read' }
  );
  assert.equal(crossTenant.allowed, false);
  assert.equal(crossTenant.reason, 'CROSS_TENANT_DENIED');

  // Cross-brand access inside AG: ROAR brand_admin blocked from AG corporate brand
  const crossBrand = evaluateHierarchyAccess(
    { userId: 'u-roar', roleCode: 'brand_admin', orgId: AG_LEGAL_ENTITY_ID, brandIds: [ROAR_COMMERCIAL_BRAND_ID], isPlatformSuperAdmin: false },
    { orgId: AG_LEGAL_ENTITY_ID, brandId: AG_CORPORATE_BRAND_ID, action: 'brand:content:write' }
  );
  assert.equal(crossBrand.allowed, false);
  assert.equal(crossBrand.reason, 'CROSS_BRAND_SCOPE_DENIED');

  // Store manager restricted to assigned location only
  const locDenied = evaluateHierarchyAccess(
    { userId: 'u-st', roleCode: 'store_manager', orgId: AG_LEGAL_ENTITY_ID, brandIds: [ROAR_COMMERCIAL_BRAND_ID], locationIds: ['fixture-loc-roar-store-01'], isPlatformSuperAdmin: false },
    { orgId: AG_LEGAL_ENTITY_ID, brandId: ROAR_COMMERCIAL_BRAND_ID, locationId: 'fixture-loc-ag-hq', action: 'location:manage' }
  );
  assert.equal(locDenied.allowed, false);
  assert.equal(locDenied.reason, 'CROSS_LOCATION_SCOPE_DENIED');

  const qs = serializeEnterpriseContext({
    groupId: 'all',
    legalEntityId: AG_LEGAL_ENTITY_ID,
    brandId: ROAR_COMMERCIAL_BRAND_ID,
    operatingUnitId: 'all',
    locationId: 'all',
    viewMode: 'scoped',
  });
  assert.ok(qs.includes(`entity=${AG_LEGAL_ENTITY_ID}`) && qs.includes(`brand=${ROAR_COMMERCIAL_BRAND_ID}`));
});

check('15. All 11 AG/ROAR & Multi-Location deliverable files exist with zero production writes', () => {
  const deliverables = [
    'AG_ROAR_LEGAL_ENTITY_MAPPING.json',
    'AG_MULTI_BRAND_ARCHITECTURE.md',
    'AG_ROAR_DATA_RECONCILIATION_DRY_RUN.json',
    'AG_ROAR_PERMISSION_MATRIX.md',
    'AG_ROAR_CUSTOMER_ZERO_ACCEPTANCE.md',
    'BIZBOX_ENTERPRISE_HIERARCHY.md',
    'BIZBOX_LOCATION_MASTER_SCHEMA.json',
    'BIZBOX_MULTI_LOCATION_PERMISSION_MATRIX.md',
    'BIZBOX_EXISTING_SCHEMA_GAP_ANALYSIS.md',
    'BIZBOX_AG_ROAR_ORGANIZATION_MAPPING.json',
    'BIZBOX_MULTI_LOCATION_ACCEPTANCE_REPORT.md',
  ];
  for (const f of deliverables) {
    assert.ok(fs.existsSync(path.join(ROOT, f)), `Missing deliverable: ${f}`);
  }
  const leMap = JSON.parse(readText('AG_ROAR_LEGAL_ENTITY_MAPPING.json')) as { productionWrites: number; legalEntity: { duplicateTaxIdsAllowed: boolean } };
  assert.equal(leMap.productionWrites, 0);
  assert.equal(leMap.legalEntity.duplicateTaxIdsAllowed, false);
  const dryRun = JSON.parse(readText('AG_ROAR_DATA_RECONCILIATION_DRY_RUN.json')) as { dryRunOnly: boolean; productionWrites: number };
  assert.equal(dryRun.dryRunOnly, true);
  assert.equal(dryRun.productionWrites, 0);
  const orgMap = JSON.parse(readText('BIZBOX_AG_ROAR_ORGANIZATION_MAPPING.json')) as { legalEntities: unknown[]; brandsUnderAg: unknown[]; productionWrites: number };
  assert.equal(orgMap.productionWrites, 0);
  assert.equal(orgMap.legalEntities.length, 1);
  assert.equal(orgMap.brandsUnderAg.length, 2);
});

console.log(`\n=== V26.3 CHECK COMPLETE: ${passed}/15 PASS ===`);


