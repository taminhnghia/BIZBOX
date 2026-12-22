/**
 * BIZBOX V3.0 Automated Deterministic Logic Tests
 * Run via: npm test  (tsx scripts/run-tests.ts)
 */
import assert from 'node:assert/strict';
import {
  CATALOG_VERSION,
  computeOrderFingerprint,
  createStrongId,
  validateAndPriceOrder,
} from '../api/_shared/catalogPricing.ts';
import {
  parseCsv,
  rowsToObjects,
  validateCatalogImportRows,
} from '../src/lib/importExport.ts';
import {
  attachOfferToProduct,
  bulkSetProductStatus,
  checkOfferExistsBySku,
  queryProducts,
} from '../src/lib/catalogRepository.ts';
import { parseRoute, slugify } from '../src/lib/router.ts';
import { SEED_PRODUCTS } from '../src/data/seed.ts';
import { PRODUCT_CATEGORIES_V4, ROAR_COFFEE_PREPARED_SLOT } from '../src/data/catalogV4.ts';
import { MEDIA_ASSET_REGISTRY } from '../src/data/mediaRegistry.ts';
import { haversineDistanceKm, CITY_HUBS } from '../src/lib/geo.ts';
import { parseOneRequestText } from '../src/lib/oneRequestParser.ts';
import fs from 'node:fs';
import path from 'node:path';

let passed = 0;
let failed = 0;

function test(name: string, fn: () => void) {
  try {
    fn();
    passed += 1;
    console.log(`PASS: ${name}`);
  } catch (err) {
    failed += 1;
    console.error(`FAIL: ${name}`);
    console.error(err);
  }
}

// 1. Server-side pricing & duplicate offerId aggregation
test('CATALOG_VERSION is set to 2026.12.v3', () => {
  assert.equal(CATALOG_VERSION, '2026.12.v3');
});

test('createStrongId returns prefixed unique IDs', () => {
  const a = createStrongId('BBX');
  const b = createStrongId('BBX');
  assert.ok(a.startsWith('BBX-'));
  assert.notEqual(a, b);
});

test('computeOrderFingerprint is deterministic regardless of item order', () => {
  const f1 = computeOrderFingerprint('VND', [
    { offerId: 'off-e9-1', qty: 2 },
    { offerId: 'off-desk-1', qty: 5 },
  ]);
  const f2 = computeOrderFingerprint('VND', [
    { offerId: 'off-desk-1', qty: 5 },
    { offerId: 'off-e9-1', qty: 2 },
  ]);
  const f3 = computeOrderFingerprint('VND', [{ offerId: 'off-e9-1', qty: 3 }]);
  assert.equal(f1, f2);
  assert.notEqual(f1, f3);
});

test('Duplicate offerId lines are aggregated before stock check (prevents bypass)', () => {
  // off-e9-3 clearance stock is 18; 10 + 10 = 20 MUST fail with 409 INSUFFICIENT_STOCK
  const res = validateAndPriceOrder({
    currency: 'VND',
    items: [
      { offerId: 'off-e9-3', qty: 10 },
      { offerId: 'off-e9-3', qty: 10 },
    ],
  });
  assert.equal(res.ok, false);
  assert.equal(res.status, 409);
  assert.equal(res.code, 'INSUFFICIENT_STOCK');
});

test('Duplicate offerId lines aggregate to qualify for tier pricing', () => {
  // off-e9-1 has tier 10 -> 4,450,000 VND; 6 + 4 = 10 -> 44,500,000 VND GMV
  const res = validateAndPriceOrder({
    currency: 'VND',
    items: [
      { offerId: 'off-e9-1', qty: 6 },
      { offerId: 'off-e9-1', qty: 4 },
    ],
  });
  assert.equal(res.ok, true);
  assert.equal(res.totalGmvVnd, 44_500_000);
  assert.equal(res.requiresApproval, true);
});

// 2. RFC 4180 CSV parsing & catalog import validation
test('parseCsv handles UTF-8 BOM, quotes, embedded commas, multiline, Vietnamese text', () => {
  const csv = '\uFEFFsku,name,category,channel,unitPriceVnd,moq,stockQty,unit,spec\r\n' +
    '"SKU-01","Ghế công thái học, bản ""Pro""","Office Furniture","mall","4500000","1","10","Cái","Lưng lưới\nthoáng khí"\r\n' +
    '"SKU-01","Sản phẩm trùng SKU","Office Furniture","trading","-100","0","-1","Cái","Lỗi"\r\n';
  const rows = parseCsv(csv);
  assert.equal(rows.length, 3);
  const { records } = rowsToObjects(rows);
  assert.equal(records[0].name, 'Ghế công thái học, bản "Pro"');
  assert.equal(records[0].spec, 'Lưng lưới\nthoáng khí');

  const validated = validateCatalogImportRows(
    records,
    {
      sku: 'sku',
      name: 'name',
      category: 'category',
      channel: 'channel',
      unitPriceVnd: 'unitPriceVnd',
      moq: 'moq',
      stockQty: 'stockQty',
      unit: 'unit',
      spec: 'spec',
    },
    new Set()
  );
  assert.equal(validated[0].errors.length, 0);
  assert.ok(validated[1].errors.some((e) => e.includes('trùng')));
  assert.ok(validated[1].errors.some((e) => e.includes('Giá')));
  assert.ok(validated[1].errors.some((e) => e.includes('MOQ')));
  assert.ok(validated[1].errors.some((e) => e.includes('Tồn kho')));
});

// 3. Dynamic catalog repository CRUD/bulk/pagination
test('Dynamic catalog repository filters, paginates, attaches offers, and bulk-archives', () => {
  const base = SEED_PRODUCTS.map((p) => ({ ...p, status: 'approved' as const }));
  const q1 = queryProducts(base, { page: 1, pageSize: 2 });
  assert.equal(q1.items.length, 2);
  assert.ok(q1.total >= 2);

  const attached = attachOfferToProduct(base, base[0].id, {
    ...base[0].offers[0],
    id: 'off-test-99',
    sku: 'TEST-SKU-99',
  });
  assert.equal(checkOfferExistsBySku(attached, 'test-sku-99'), true);

  const archived = bulkSetProductStatus(attached, new Set([base[0].id]), 'archived');
  const activeOnly = queryProducts(archived, { status: 'all' });
  assert.ok(!activeOnly.items.some((p) => p.id === base[0].id));
  const archivedOnly = queryProducts(archived, { status: 'archived' });
  assert.equal(archivedOnly.items.length, 1);
});

// 4. V3 Routing coverage
test('Router parses all new V3 routes cleanly', () => {
  assert.equal(parseRoute('/seller').name, 'seller');
  assert.equal(parseRoute('/buyer').name, 'buyer');
  assert.equal(parseRoute('/brands').name, 'brands');
  assert.equal(parseRoute('/distribution').name, 'distribution');
  assert.equal(parseRoute('/founding-partner').name, 'founding_partner');
  assert.equal(parseRoute('/building').name, 'building');
  assert.equal(parseRoute('/project-room').name, 'project_room');
  assert.equal(parseRoute('/affiliate').name, 'affiliate');
  assert.equal(parseRoute('/ads').name, 'ads');
  assert.equal(parseRoute('/demand').name, 'demand');
  assert.equal(parseRoute('/demo-tour').name, 'demo_tour');
  assert.equal(parseRoute('/solutions/startups').name, 'solutions');
  assert.equal(parseRoute('/solutions/startups').param, 'startups');
  assert.equal(parseRoute('/unknown/a/b/c').name, 'not_found');
  assert.equal(slugify('Ghế Công Thái Học Đẹp'), 'ghe-cong-thai-hoc-dep');
});

// 5. BIZBOX V4.0 Checks
test('V4 catalog defines 30 categories and honest ROAR Coffee readiness slot', () => {
  assert.equal(PRODUCT_CATEGORIES_V4.length, 30);
  assert.equal(ROAR_COFFEE_PREPARED_SLOT.verificationStatus, 'awaiting_approved_assets');
  assert.equal(ROAR_COFFEE_PREPARED_SLOT.sourceClassification, 'pending_verification');
});

test('V4 media asset registry points only to existing local image files', () => {
  assert.ok(MEDIA_ASSET_REGISTRY.length >= 6);
  for (const asset of MEDIA_ASSET_REGISTRY) {
    assert.ok(asset.path.startsWith('/src/assets/images/'), `Unexpected external/unverified path: ${asset.path}`);
    const absPath = path.resolve(process.cwd(), asset.path.slice(1));
    assert.ok(fs.existsSync(absPath), `Missing image asset on disk: ${absPath}`);
  }
});

test('Haversine straight-line distance helper returns realistic km between Q1 and Q3', () => {
  const q1 = CITY_HUBS.find((c) => c.id === 'hcmc-q1')!;
  const q3 = CITY_HUBS.find((c) => c.id === 'hcmc-q3')!;
  const km = haversineDistanceKm(q1.center, q3.center);
  assert.ok(km > 1.2 && km < 3.0, `Expected 1.2..3.0 km, got ${km}`);
  assert.equal(haversineDistanceKm(q1.center, q1.center), 0);
});

test('One Request parser extracts headcount, area, location, and multi-category sub-requests', () => {
  const parsed = parseOneRequestText(
    'Tìm văn phòng 30 người khoảng 200 m2 tại Quận 3, mua bàn ghế, thuê máy photocopy A3 và vệ sinh định kỳ'
  );
  assert.equal(parsed.detectedHeadcount, 30);
  assert.equal(parsed.detectedAreaM2, 200);
  assert.equal(parsed.detectedLocation, 'Quận 3, TP.HCM');
  const cats = new Set(parsed.items.map((i) => i.category));
  assert.ok(cats.has('space'));
  assert.ok(cats.has('setup'));
  assert.ok(cats.has('rental'));
  assert.ok(cats.has('service'));
});

test('Router parses V4 /near-me and /one-request routes', () => {
  assert.equal(parseRoute('/near-me').name, 'near_me');
  assert.equal(parseRoute('/one-request').name, 'one_request');
});

console.log(`\nAutomated unit test summary: ${passed} passed, ${failed} failed.`);
process.exit(failed > 0 ? 1 : 0);
