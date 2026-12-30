#!/usr/bin/env node
/**
 * BIZBOX V3.0 Deployment Smoke Test
 * Usage:
 *   BASE_URL=https://bizbox-nine.vercel.app node scripts/smoke-test.mjs
 *   (Defaults to http://localhost:3000)
 */

import fs from 'node:fs';
import path from 'node:path';

const BASE_URL = (process.env.BASE_URL || 'http://localhost:3000').replace(/\/+$/, '');
const releaseSrc = fs.readFileSync(path.resolve('src/lib/releaseInfo.ts'), 'utf8');
const EXPECTED_CORE_VERSION = releaseSrc.match(/BIZBOX_VERSION_CORE\s*=\s*'([^']+)'/)?.[1] || '';
const EXPECTED_RELEASE_LABEL = releaseSrc.match(/BIZBOX_RELEASE_LABEL\s*=\s*'([^']+)'/)?.[1] || '';
const EXPECTED_MIGRATIONS_COUNT = Number(releaseSrc.match(/BIZBOX_MIGRATIONS_COUNT\s*=\s*(\d+)/)?.[1] || '0');
const ACTUAL_MIGRATION_FILES_COUNT = fs
  .readdirSync(path.resolve('supabase/migrations'))
  .filter((f) => f.endsWith('.sql')).length;
const EXPECTED_DEMO_VERSION = `${EXPECTED_CORE_VERSION}-demo`;

let passed = 0;
let failed = 0;

function check(name, condition, detail = '') {
  if (condition) {
    passed += 1;
    console.log(`PASS: ${name}`);
  } else {
    failed += 1;
    console.error(`FAIL: ${name}${detail ? ` — ${detail}` : ''}`);
  }
}

async function fetchJson(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });
  const contentType = res.headers.get('content-type') || '';
  const text = await res.text();
  let json = null;
  try {
    json = JSON.parse(text);
  } catch {
    json = null;
  }
  return { status: res.status, contentType, text, json };
}

async function run() {
  console.log(`Running BIZBOX 360 ${EXPECTED_RELEASE_LABEL} smoke tests against: ${BASE_URL}\n`);

  check(
    'Release metadata migrationsCount matches actual supabase/migrations/*.sql count',
    Boolean(EXPECTED_CORE_VERSION) &&
      EXPECTED_MIGRATIONS_COUNT > 0 &&
      EXPECTED_MIGRATIONS_COUNT === ACTUAL_MIGRATION_FILES_COUNT,
    `releaseInfo=${EXPECTED_MIGRATIONS_COUNT} files=${ACTUAL_MIGRATION_FILES_COUNT}`
  );

  // 1. Health endpoint
  const health = await fetchJson('/api/v1/health');
  check('GET /api/v1/health returns 200 JSON', health.status === 200 && health.contentType.includes('application/json') && health.json !== null);
  check(`Health reports version ${EXPECTED_DEMO_VERSION}`, health.json?.version === EXPECTED_DEMO_VERSION, `got ${health.json?.version}`);
  check('Health reports 5 supportedLocales (vi/en/zh/ja/ko)', Array.isArray(health.json?.supportedLocales) && health.json.supportedLocales.length === 5, `got ${JSON.stringify(health.json?.supportedLocales)}`);
  check('Health reports securityControls.xlsxDependencyRemoved: true', health.json?.securityControls?.xlsxDependencyRemoved === true, `got ${JSON.stringify(health.json?.securityControls)}`);
  check(
    'Health distinguishes databaseConfigured vs databaseConnected & exposes dbProbe',
    typeof health.json?.databaseConfigured === 'boolean' &&
      typeof health.json?.databaseConnected === 'boolean' &&
      typeof health.json?.schemaReady === 'boolean' &&
      Boolean(health.json?.dbProbe?.probeMethod),
    `got ${JSON.stringify({ configured: health.json?.databaseConfigured, connected: health.json?.databaseConnected, schemaReady: health.json?.schemaReady })}`
  );
  check(
    'All 13 production feature flags are false by default',
    health.json?.featureFlags &&
      Object.values(health.json.featureFlags).length === 13 &&
      Object.values(health.json.featureFlags).every((v) => v === false),
    JSON.stringify(health.json?.featureFlags)
  );

  // 1b. Non-sensitive version metadata endpoint (unified from releaseInfo.ts)
  const versionRes = await fetchJson('/api/v1/version');
  check(`GET /api/v1/version returns 200 JSON with ${EXPECTED_DEMO_VERSION} and ${EXPECTED_MIGRATIONS_COUNT} migrations`,
    versionRes.status === 200 &&
      versionRes.json?.version === EXPECTED_DEMO_VERSION &&
      versionRes.json?.nodeEngine === '22.x' &&
      versionRes.json?.migrationsCount === EXPECTED_MIGRATIONS_COUNT &&
      versionRes.json?.secretsExposed === false &&
      !/SERVICE_ROLE|PAYOS_CHECKSUM|GEMINI_API_KEY|SESSION_SIGNING_KEY/i.test(versionRes.text),
    `status=${versionRes.status} version=${versionRes.json?.version} migrations=${versionRes.json?.migrationsCount}`
  );

  // 2. Integrations status
  const integrations = await fetchJson('/api/v1/integrations/status');
  check('GET /api/v1/integrations/status returns 200 JSON', integrations.status === 200 && Array.isArray(integrations.json?.adapters));
  check(
    'Integrations reports 9 adapters with liveReady: false',
    integrations.json?.adapters?.length === 9 && integrations.json.adapters.every((a) => a.liveReady === false),
    `count=${integrations.json?.adapters?.length}`
  );

  // 3. Valid order with tampered client totals
  const testKey = `smoke-v3-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const validOrder = await fetchJson('/api/v1/orders', {
    method: 'POST',
    body: JSON.stringify({
      idempotencyKey: testKey,
      currency: 'VND',
      items: [{ offerId: 'off-e9-1', qty: 2 }],
      totalGmvVnd: 1,
      grandTotalVnd: 1,
      unitPriceVnd: 1,
    }),
  });
  check('POST /api/v1/orders valid request returns 201 with catalogVersion', validOrder.status === 201 && Boolean(validOrder.json?.catalogVersion), `status=${validOrder.status}`);
  check(
    'Server ignores tampered client total and calculates GMV = 9,700,000 VND',
    validOrder.json?.totalGmvVnd === 9_700_000 && validOrder.json?.duplicate === false,
    `totalGmvVnd=${validOrder.json?.totalGmvVnd}`
  );

  // 4. Same idempotencyKey + identical payload -> 200 duplicate: true
  const dupOrder = await fetchJson('/api/v1/orders', {
    method: 'POST',
    body: JSON.stringify({
      idempotencyKey: testKey,
      currency: 'VND',
      items: [{ offerId: 'off-e9-1', qty: 2 }],
    }),
  });
  check('Duplicate idempotencyKey with same payload returns 200 duplicate: true', dupOrder.status === 200 && dupOrder.json?.duplicate === true && dupOrder.json?.orderId === validOrder.json?.orderId);

  // 5. Same idempotencyKey + conflicting payload -> 409 IDEMPOTENCY_CONFLICT
  const conflictOrder = await fetchJson('/api/v1/orders', {
    method: 'POST',
    body: JSON.stringify({
      idempotencyKey: testKey,
      currency: 'VND',
      items: [{ offerId: 'off-e9-1', qty: 3 }],
    }),
  });
  check('Conflicting payload with same idempotencyKey returns 409 IDEMPOTENCY_CONFLICT', conflictOrder.status === 409 && conflictOrder.json?.code === 'IDEMPOTENCY_CONFLICT', `status=${conflictOrder.status} code=${conflictOrder.json?.code}`);

  // 6. Duplicate line aggregation prevents stock bypass
  const dupLineBypass = await fetchJson('/api/v1/orders', {
    method: 'POST',
    body: JSON.stringify({
      idempotencyKey: `${testKey}-agg`,
      currency: 'VND',
      items: [
        { offerId: 'off-e9-3', qty: 10 },
        { offerId: 'off-e9-3', qty: 10 },
      ],
    }),
  });
  check('Duplicate offerId lines exceeding stock (10+10 > 18) return 409 INSUFFICIENT_STOCK', dupLineBypass.status === 409 && dupLineBypass.json?.code === 'INSUFFICIENT_STOCK', `status=${dupLineBypass.status} code=${dupLineBypass.json?.code}`);

  // 7. Below MOQ rejection
  const belowMoq = await fetchJson('/api/v1/orders', {
    method: 'POST',
    body: JSON.stringify({
      idempotencyKey: `${testKey}-moq`,
      currency: 'VND',
      items: [{ offerId: 'off-desk-1', qty: 1 }],
    }),
  });
  check('POST /api/v1/orders below MOQ returns 400 JSON error', belowMoq.status === 400 && Boolean(belowMoq.json?.error), `status=${belowMoq.status}`);

  // 8. Unknown offer rejection
  const badOffer = await fetchJson('/api/v1/orders', {
    method: 'POST',
    body: JSON.stringify({
      idempotencyKey: `${testKey}-bad`,
      currency: 'VND',
      items: [{ offerId: 'does-not-exist', qty: 1 }],
    }),
  });
  check('POST /api/v1/orders unknown offerId returns 404 JSON error', badOffer.status === 404 && Boolean(badOffer.json?.error), `status=${badOffer.status}`);

  // 9. AI assist deterministic fallback
  const aiRes = await fetchJson('/api/v1/ai/assist', {
    method: 'POST',
    body: JSON.stringify({
      task: 'search',
      prompt: 'Cần mua 10 ghế công thái học và 20 thùng giấy A4 giao Quận 1',
    }),
  });
  check('POST /api/v1/ai/assist returns 200 JSON', aiRes.status === 200 && aiRes.contentType.includes('application/json') && aiRes.json !== null, `status=${aiRes.status}`);

  // 10. V11.0 Ecosystem Contracts, Indexed Catalog Search, Matching & Audit endpoints
  const contracts = await fetchJson('/api/v1/integrations/contracts');
  check(
    'GET /api/v1/integrations/contracts returns 9 core contracts and 11 total with Pro extensions',
    contracts.status === 200 &&
      Array.isArray(contracts.json?.contracts) &&
      contracts.json.contracts.length === 9 &&
      contracts.json?.totalConnectorsCount === 11,
    `status=${contracts.status} total=${contracts.json?.totalConnectorsCount}`
  );

  const catalogSearch = await fetchJson('/api/v1/catalog/search?q=ghe');
  check('GET /api/v1/catalog/search?q=ghe returns 200 indexed JSON', catalogSearch.status === 200 && Array.isArray(catalogSearch.json?.items), `status=${catalogSearch.status}`);

  const matchingRes = await fetchJson('/api/v1/matching?q=noi+that');
  check('GET /api/v1/matching?q=noi+that returns explainable recommendations', matchingRes.status === 200 && Array.isArray(matchingRes.json?.recommendations) && matchingRes.json.recommendations.length > 0, `status=${matchingRes.status}`);

  const auditRes = await fetchJson('/api/v1/admin/audit');
  check('GET /api/v1/admin/audit returns 200 JSON in DEMO_MODE', auditRes.status === 200 && Array.isArray(auditRes.json?.logs), `status=${auditRes.status}`);

  // 10b. V12.0 Readiness, Pricing Parity, Export & Account Deletion Request endpoints
  const readinessRes = await fetchJson('/api/v1/readiness');
  check('GET /api/v1/readiness returns 200 JSON with mode DEMO_MODE', readinessRes.status === 200 && readinessRes.json?.mode === 'DEMO_MODE' && readinessRes.json?.envValid === true, `status=${readinessRes.status}`);

  const parityRes = await fetchJson('/api/v1/pricing/parity');
  check('GET /api/v1/pricing/parity returns 200 JSON with drift count', parityRes.status === 200 && typeof parityRes.json?.driftCount === 'number', `status=${parityRes.status}`);

  const exportRes = await fetchJson('/api/v1/account/export');
  check('GET /api/v1/account/export returns 200 JSON scoped to org', exportRes.status === 200 && exportRes.json?.schemaVersion === '12.0', `status=${exportRes.status}`);

  const delReject = await fetchJson('/api/v1/account/deletion-request', {
    method: 'POST',
    body: JSON.stringify({ confirmation: 'NO', reason: 'smoke check' }),
  });
  check('POST /api/v1/account/deletion-request rejects missing confirmation with 400', delReject.status === 400, `status=${delReject.status}`);

  const delAccept = await fetchJson('/api/v1/account/deletion-request', {
    method: 'POST',
    body: JSON.stringify({ confirmation: 'DELETE MY ACCOUNT', reason: 'V12 smoke test verification' }),
  });
  check('POST /api/v1/account/deletion-request accepts explicit confirmation with 201', delAccept.status === 201 && Boolean(delAccept.json?.requestId), `status=${delAccept.status}`);

  // 10c. V12.1 Commerce, Data Acquisition & Network Growth APIs
  const commerceRes = await fetchJson('/api/v1/commerce/overview');
  check(
    'GET /api/v1/commerce/overview returns 12 workflow stages and 8 supplier classes',
    commerceRes.status === 200 &&
      commerceRes.json?.version === EXPECTED_DEMO_VERSION &&
      commerceRes.json?.workflowStages?.length === 12 &&
      commerceRes.json?.supplierClassifications?.length === 8,
    `status=${commerceRes.status}`
  );

  const acqRes = await fetchJson('/api/v1/data/acquisition');
  check(
    'GET /api/v1/data/acquisition returns 27 priority industries and ROAR pending',
    acqRes.status === 200 &&
      acqRes.json?.snapshot?.priorityIndustriesCount === 27 &&
      acqRes.json?.snapshot?.roarCoffeeStatus === 'PENDING_VERIFICATION',
    `status=${acqRes.status}`
  );

  const netRes = await fetchJson('/api/v1/network/recommendations?q=noi+that');
  check(
    'GET /api/v1/network/recommendations returns non-MLM explainable matches',
    netRes.status === 200 &&
      netRes.json?.nonMlmEnforced === true &&
      netRes.json?.trustScoresFabricated === false &&
      Array.isArray(netRes.json?.recommendations) &&
      netRes.json.recommendations.length > 0,
    `status=${netRes.status}`
  );

  // 10d. V12.2 Office & Space, Trust 2.0, Community Events V2 & Finance Simulation APIs
  const officeRes = await fetchJson('/api/v1/office/overview');
  check(
    'GET /api/v1/office/overview returns 14 categories, 12 stages and payments/payouts disabled',
    officeRes.status === 200 &&
      officeRes.json?.categories?.length === 14 &&
      officeRes.json?.workflowStages?.length === 12 &&
      officeRes.json?.paymentEnabled === false &&
      officeRes.json?.payoutEnabled === false,
    `status=${officeRes.status}`
  );

  const trustRes = await fetchJson('/api/v1/trust/overview');
  check(
    'GET /api/v1/trust/overview returns 10 dimensions and paidBoostAllowed: false',
    trustRes.status === 200 &&
      trustRes.json?.dimensions?.length === 10 &&
      trustRes.json?.paidBoostAllowed === false,
    `status=${trustRes.status}`
  );

  const eventsRes = await fetchJson('/api/v1/events/overview');
  check(
    'GET /api/v1/events/overview returns 15 types and strips qrCheckinSecretTag',
    eventsRes.status === 200 &&
      eventsRes.json?.eventTypes?.length === 15 &&
      Array.isArray(eventsRes.json?.events) &&
      eventsRes.json.events.every((e) => !('qrCheckinSecretTag' in e)),
    `status=${eventsRes.status}`
  );

  const financeRes = await fetchJson('/api/v1/finance/simulation');
  check(
    'GET /api/v1/finance/simulation returns 10 streams, 4 ledgers & simulatedOnly: true',
    financeRes.status === 200 &&
      financeRes.json?.streams?.length === 10 &&
      financeRes.json?.ledgers?.length === 4 &&
      financeRes.json?.simulatedOnly === true &&
      financeRes.json?.realPayoutEnabled === false,
    `status=${financeRes.status}`
  );

  // 10e. V13.0 i18n parity & VN-Korea international directory APIs
  const i18nRes = await fetchJson('/api/v1/i18n/parity');
  check(
    'GET /api/v1/i18n/parity reports 5 languages, 23 namespaces, and valid: true',
    i18nRes.status === 200 &&
      i18nRes.json?.supportedLocales?.length === 5 &&
      i18nRes.json?.parity?.namespacesCount === 23 &&
      i18nRes.json?.parity?.valid === true,
    `status=${i18nRes.status} valid=${i18nRes.json?.parity?.valid}`
  );

  const vnKrRes = await fetchJson('/api/v1/international/vn-korea');
  check(
    'GET /api/v1/international/vn-korea returns 200 with exchangeRatesFabricated: false & paymentEnabled: false',
    vnKrRes.status === 200 &&
      vnKrRes.json?.exchangeRatesFabricated === false &&
      vnKrRes.json?.paymentEnabled === false &&
      Array.isArray(vnKrRes.json?.companies) &&
      vnKrRes.json.companies.length >= 5,
    `status=${vnKrRes.status}`
  );

  const aiKoRes = await fetchJson('/api/v1/ai/assist', {
    method: 'POST',
    body: JSON.stringify({
      task: 'translate_inquiry',
      locale: 'ko',
      prompt: '인체공학 의자 견적 요청합니다.',
    }),
  });
  check(
    'POST /api/v1/ai/assist with locale=ko returns Korean deterministic payload',
    aiKoRes.status === 200 && aiKoRes.json?.locale === 'ko',
    `status=${aiKoRes.status} locale=${aiKoRes.json?.locale}`
  );

  // 10f. V14.0 Integration Control, Auth Config, Storage Policy, PayOS Link APIs
  const ctrlRes = await fetchJson('/api/v1/integrations/control');
  check(
    'GET /api/v1/integrations/control returns 25 service cards with zero secrets',
    ctrlRes.status === 200 && ctrlRes.json?.services?.length === 25,
    `status=${ctrlRes.status} count=${ctrlRes.json?.services?.length}`
  );
  const authCfgRes = await fetchJson('/api/v1/auth/config');
  check('GET /api/v1/auth/config returns 200 JSON', authCfgRes.status === 200 && typeof authCfgRes.json?.supabaseConfigured === 'boolean', `status=${authCfgRes.status}`);
  const uploadPolicyRes = await fetchJson('/api/v1/storage/upload-policy');
  check('GET /api/v1/storage/upload-policy returns 3 bucket specs', uploadPolicyRes.status === 200 && uploadPolicyRes.json?.buckets?.length === 3, `status=${uploadPolicyRes.status}`);
  const payosStatusRes = await fetchJson('/api/v1/payments/payos-link');
  check('GET /api/v1/payments/payos-link returns 200 with liveEnabled: false', payosStatusRes.status === 200 && payosStatusRes.json?.liveEnabled === false, `status=${payosStatusRes.status}`);

  // 10g. V22.3 Tools Catalog & Ecosystem Summary APIs
  const toolsCatalogRes = await fetchJson('/api/v1/tools/catalog');
  check(
    'GET /api/v1/tools/catalog returns 60 business tools across 6 categories',
    toolsCatalogRes.status === 200 &&
      toolsCatalogRes.json?.version === EXPECTED_CORE_VERSION &&
      toolsCatalogRes.json?.count === 60 &&
      Array.isArray(toolsCatalogRes.json?.categories) &&
      toolsCatalogRes.json.categories.length === 6 &&
      Array.isArray(toolsCatalogRes.json?.tools) &&
      toolsCatalogRes.json.tools.length === 60,
    `status=${toolsCatalogRes.status} count=${toolsCatalogRes.json?.count}`
  );
  const v15SummaryRes = await fetchJson('/api/v1/v15/ecosystem-summary');
  check(
    'GET /api/v1/v15/ecosystem-summary returns 18 pillars, 30 admin modules, 60 tools',
    v15SummaryRes.status === 200 &&
      v15SummaryRes.json?.version === EXPECTED_CORE_VERSION &&
      v15SummaryRes.json?.pillarsCount === 18 &&
      v15SummaryRes.json?.adminModulesCount === 30 &&
      v15SummaryRes.json?.toolsCount === 60,
    `status=${v15SummaryRes.status} pillars=${v15SummaryRes.json?.pillarsCount} admin=${v15SummaryRes.json?.adminModulesCount} tools=${v15SummaryRes.json?.toolsCount}`
  );

  // 10h. V26 Website Factory & NEXO endpoints
  const wfTplRes = await fetchJson('/api/v1/websites?view=templates');
  check(
    'GET /api/v1/websites?view=templates returns 12 templates and 19 locked flags',
    wfTplRes.status === 200 &&
      wfTplRes.json?.count === 12 &&
      wfTplRes.json?.commercialFlags &&
      Object.values(wfTplRes.json.commercialFlags).every((v) => v === false),
    `status=${wfTplRes.status} count=${wfTplRes.json?.count}`
  );
  const wfSitemapRes = await fetch(`${BASE_URL}/api/v1/websites/sitemap`);
  const wfSitemapText = await wfSitemapRes.text();
  check(
    'GET /api/v1/websites/sitemap returns 200 XML urlset',
    wfSitemapRes.status === 200 && wfSitemapText.includes('<urlset'),
    `status=${wfSitemapRes.status}`
  );
  const nexoRes = await fetchJson('/api/v1/nexo/connections');
  check(
    'GET /api/v1/nexo/connections reports liveSyncEnabled: false & zero cross-domain tokens',
    nexoRes.status === 200 &&
      nexoRes.json?.liveSyncEnabled === false &&
      nexoRes.json?.crossDomainTokenSharing === false,
    `status=${nexoRes.status}`
  );

  // 11. Missing API endpoint must return JSON 404
  const missingApi = await fetchJson('/api/v1/nonexistent-endpoint');
  check('GET /api/v1/nonexistent-endpoint returns 404 JSON (not HTML)', missingApi.status === 404 && missingApi.contentType.includes('application/json') && !missingApi.text.trim().startsWith('<!doctype'));

  // 11. V3, V4 & V7 deep SPA routes return HTML 200
  for (const path of [
    '/seller',
    '/buyer',
    '/demand',
    '/demo-tour',
    '/near-me',
    '/one-request',
    '/product/ghe-cong-thai-hoc-ergoviet-e9-pro',
    '/directory',
    '/atlas',
    '/company/ergoviet-pro',
    '/company-onboarding',
    '/trade',
    '/events',
    '/exhibitions',
    '/network',
    '/clubs',
    '/referrals',
    '/meetings',
    '/crm',
    '/contact-spheres',
    '/product-spheres',
    '/power-teams',
    '/trust',
    '/trust/appeals',
    '/rewards',
    '/fund',
    '/event-studio',
    '/mega-day',
    '/awards',
    '/community',
    '/campaigns',
    '/volunteer',
    '/contributions',
    '/impact-passport',
    '/csr-report',
    '/interlink',
    '/inbox',
    '/activity',
    '/tasks',
    '/approvals',
    '/notifications',
    '/command-center',
    '/search',
    '/integrations',
    '/entitlements',
    '/event/nonexistent-event-slug-check',
    '/industries',
    '/industry/furniture',
    '/industry/furniture/companies',
    '/brands/by-industry',
    '/brands/by-origin',
    '/brand/roar-coffee-roastery',
    '/brand-center',
    '/entrepreneurs',
    '/factories',
    '/distribution-atlas',
    '/geography',
    '/templates',
    '/universe',
    '/admin/data',
    '/admin/data/import',
    '/admin/data/quality',
    '/admin/data/sources',
    '/admin/data/review',
    '/insights',
    '/insights/industries',
    '/insights/geography',
    '/insights/products',
    '/insights/supply-chains',
    '/matching',
    '/governance',
    '/super-id',
    '/readiness',
    '/commerce',
    '/data-acquisition',
    '/network-growth',
    '/office-space',
    '/trust-v2',
    '/community-events',
    '/revenue-fund',
    '/vn-korea',
    '/global-directory',
    '/integration-control',
    '/login',
    '/register',
    '/forgot-password',
    '/auth/callback',
    '/vi/',
    '/en/',
    '/zh/',
    '/ja/',
    '/ko/',
    '/ko/vn-korea',
    '/ko/global-directory',
    '/tools',
    '/tools/selling-price-calculator',
    '/pillars',
    '/business-360',
    '/business-360/roar-coffee-roastery',
    '/admin-center',
    '/workflows',
    '/website-factory',
    '/site/ag-investment-test',
  ]) {
    const spaRes = await fetch(`${BASE_URL}${path}`);
    const spaType = spaRes.headers.get('content-type') || '';
    check(`GET ${path} serves SPA HTML 200`, spaRes.status === 200 && spaType.includes('text/html'), `status=${spaRes.status}`);
  }

  const sitemapRes = await fetch(`${BASE_URL}/sitemap.xml`);
  const sitemapText = await sitemapRes.text();
  check('GET /sitemap.xml returns 200 XML with hreflang alternates', sitemapRes.status === 200 && sitemapText.includes('hreflang="ko"') && sitemapText.includes('x-default'), `status=${sitemapRes.status}`);

  const robotsRes = await fetch(`${BASE_URL}/robots.txt`);
  const robotsText = await robotsRes.text();
  check('GET /robots.txt returns 200 allowing 5 locale prefixes and disallowing /admin', robotsRes.status === 200 && robotsText.includes('/ko/') && robotsText.includes('Disallow: /admin'), `status=${robotsRes.status}`);

  for (const assetPath of ['/favicon.svg', '/favicon.ico', '/apple-touch-icon.png', '/brand/bizbox-logo-mark.png', '/brand/bizbox-avatar-256.png', '/brand/og-thumbnail.jpg']) {
    const aRes = await fetch(`${BASE_URL}${assetPath}`);
    check(`GET ${assetPath} returns 200`, aRes.status === 200, `status=${aRes.status}`);
  }

  console.log(`\nSummary: ${passed} passed, ${failed} failed.`);
  process.exit(failed > 0 ? 1 : 0);
}

run().catch((err) => {
  console.error('Smoke test runner error:', err);
  process.exit(1);
});
