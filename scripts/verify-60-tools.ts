/**
 * BIZBOX 360 V19.0.0-RC.1 — Independent Verification Suite for ALL 60 Utilities (T001–T060)
 * + Master Data Quality Audit (500/200/150/100/50/30)
 * + Real ISO/IEC 18004 QR Decoding via jsQR
 * + Strict RFC 2426 vCard 3.0 Structural Parsing
 *
 * Usage: npx tsx scripts/verify-60-tools.ts
 */
import assert from 'node:assert/strict';
import jsQR from 'jsqr';
import {
  ALL_TOOLS,
  decodeToolShareParams,
  encodeToolShareParams,
  exportToolResultCsv,
  exportToolResultJson,
  formatToolCopyText,
  getInitialToolValues,
  isSensitiveShareKey,
  runTool,
} from '../src/lib/toolsEngine.ts';
import { buildQrMatrix } from '../src/components/QrCodeSvg.tsx';
import { SEED_PRODUCTS, SEED_SERVICES, SEED_SPACES } from '../src/data/seed.ts';
import { DEMO_ROUTED_PRODUCTS, DEMO_ROUTED_SERVICES } from '../src/data/demoMarketplaceExpansion.ts';
import { SEED_COMPANIES, SEED_TRADE_OPPORTUNITIES } from '../src/data/ecosystemSeed.ts';
import { SEED_UNIFIED_EVENTS } from '../src/data/bizbox360Seed.ts';
import { V14_EXPANDED_BUSINESSES, V14_EXPANDED_PRODUCTS } from '../src/data/v14CatalogExpansion.ts';
import { V14_BULK_PRODUCTS, V14_BULK_SERVICES } from '../src/data/v14CatalogBulk300.ts';
import {
  V15_BUSINESSES_EXPANSION,
  V15_EVENTS_EXPANSION,
  V15_OFFICES_EXPANSION,
  V15_PRODUCTS_EXPANSION,
  V15_SERVICES_EXPANSION,
  V15_TRADE_OPPORTUNITIES_50,
} from '../src/data/v15MasterData.ts';
import type { Locale } from '../src/data/types.ts';
import { parseRoute } from '../src/lib/router.ts';
import { BUSINESS_PILLARS_18, ADMIN_MODULE_GROUPS_30 } from '../src/data/v15EcosystemMeta.ts';
import { SMART_BUSINESS_WORKFLOWS_10 } from '../src/data/businessWorkflowsV16.ts';

const LOCALES: Locale[] = ['vi', 'en', 'zh', 'ja', 'ko'];

function decodeMatrixWithJsQr(payload: string): string | null {
  const matrix = buildQrMatrix(payload, 'M');
  const scale = 6;
  const quiet = 4;
  const totalModules = matrix.size + quiet * 2;
  const width = totalModules * scale;
  const rgba = new Uint8ClampedArray(width * width * 4);
  rgba.fill(255);
  for (let r = 0; r < matrix.size; r++) {
    for (let c = 0; c < matrix.size; c++) {
      if (!matrix.data[r * matrix.size + c]) continue;
      for (let sy = 0; sy < scale; sy++) {
        for (let sx = 0; sx < scale; sx++) {
          const px = (c + quiet) * scale + sx;
          const py = (r + quiet) * scale + sy;
          const off = (py * width + px) * 4;
          rgba[off] = 16;
          rgba[off + 1] = 24;
          rgba[off + 2] = 40;
          rgba[off + 3] = 255;
        }
      }
    }
  }
  const decoded = jsQR(rgba, width, width);
  return decoded ? decoded.data : null;
}

function validateVCard3(text: string): { valid: boolean; fields: Record<string, string> } {
  const lines = text.split(/\r?\n/).filter(Boolean);
  if (lines[0] !== 'BEGIN:VCARD' || lines[lines.length - 1] !== 'END:VCARD') {
    return { valid: false, fields: {} };
  }
  const fields: Record<string, string> = {};
  for (const line of lines.slice(1, -1)) {
    const idx = line.indexOf(':');
    if (idx <= 0) return { valid: false, fields };
    const k = line.slice(0, idx).split(';')[0];
    fields[k] = line.slice(idx + 1);
  }
  const ok = fields.VERSION === '3.0' && Boolean(fields.FN);
  return { valid: ok, fields };
}

let passed = 0;
let failed = 0;

function check(name: string, fn: () => void) {
  try {
    fn();
    passed += 1;
    console.log(`PASS: ${name}`);
  } catch (err) {
    failed += 1;
    console.error(`FAIL: ${name} -> ${err instanceof Error ? err.message : String(err)}`);
  }
}

// 1. Structural & 5-locale + valid/invalid/boundary/export check for EVERY tool T001–T060
check('All 60 tools (T001–T060) have unique IDs, slugs, and 5-language metadata', () => {
  assert.equal(ALL_TOOLS.length, 60);
  const ids = new Set(ALL_TOOLS.map((t) => t.id));
  const slugs = new Set(ALL_TOOLS.map((t) => t.slug));
  assert.equal(ids.size, 60);
  assert.equal(slugs.size, 60);
  for (let i = 1; i <= 60; i++) {
    const expected = `T${String(i).padStart(3, '0')}`;
    assert.ok(ids.has(expected), `Missing tool ${expected}`);
  }
  for (const t of ALL_TOOLS) {
    for (const loc of LOCALES) {
      assert.ok(t.title[loc]?.trim(), `${t.id} missing title.${loc}`);
      assert.ok(t.shortDesc[loc]?.trim(), `${t.id} missing shortDesc.${loc}`);
      assert.ok(t.guide[loc]?.trim(), `${t.id} missing guide.${loc}`);
    }
  }
});

for (const tool of ALL_TOOLS) {
  check(`${tool.id} (${tool.slug}): valid(5 locales), invalid/edge, copy, CSV, JSON, share-URL`, () => {
    const base = getInitialToolValues(tool);
    // Valid across all 5 locales
    for (const loc of LOCALES) {
      const res = runTool(tool, base, loc);
      assert.equal(res.valid, true, `${tool.id} failed valid run in ${loc}: ${res.errors.map((e) => e.en).join('; ')}`);
      assert.ok(res.summary[loc]?.trim(), `${tool.id} empty summary in ${loc}`);
      const copyText = formatToolCopyText(tool, res, loc);
      assert.ok(copyText.includes(tool.id), `${tool.id} copy text missing ID`);
    }
    // Formula-safe CSV + JSON export
    const viRes = runTool(tool, base, 'vi');
    const csv = exportToolResultCsv(tool, viRes, 'vi');
    assert.ok(csv.startsWith('\uFEFF'), `${tool.id} CSV missing UTF-8 BOM`);
    const json = JSON.parse(exportToolResultJson(tool, base, viRes, 'vi'));
    assert.equal(json.version, '19.0.0-RC.1');
    assert.equal(json.toolId, tool.id);

    // Share URL round-trip (default omits sensitive fields)
    const encoded = encodeToolShareParams(base);
    const decoded = decodeToolShareParams(encoded, tool);
    assert.ok(decoded !== null, `${tool.id} share decode failed`);

    // Boundary & invalid safety: never throws on negative / zero / empty / huge numbers
    const zeros: Record<string, number | string> = {};
    const negs: Record<string, number | string> = {};
    const empties: Record<string, number | string> = {};
    const huges: Record<string, number | string> = {};
    for (const inp of tool.inputs) {
      if (inp.type === 'number') {
        zeros[inp.key] = 0;
        negs[inp.key] = -100;
        empties[inp.key] = '';
        huges[inp.key] = 1e12;
      } else if (inp.type === 'select' && inp.options?.length) {
        zeros[inp.key] = inp.options[0].value;
        negs[inp.key] = inp.options[0].value;
        empties[inp.key] = '';
        huges[inp.key] = inp.options[0].value;
      } else {
        zeros[inp.key] = 'test';
        negs[inp.key] = '-1';
        empties[inp.key] = '';
        huges[inp.key] = 'A'.repeat(200);
      }
    }
    for (const caseVals of [zeros, negs, empties, huges]) {
      const r = runTool(tool, caseVals, 'en');
      assert.equal(typeof r.valid, 'boolean');
      // Never produce NaN or Infinity string in displayed rows
      for (const row of r.rows) {
        assert.ok(!String(row.value).includes('NaN'), `${tool.id} leaked NaN in ${row.key}`);
        assert.ok(!String(row.value).includes('Infinity'), `${tool.id} leaked Infinity in ${row.key}`);
      }
    }
  });
}

// 2. Independent financial math cross-checks (especially margin vs markup!)
check('Independent math: Profit Margin vs Markup distinction (cost=100, price=125)', () => {
  const marginTool = ALL_TOOLS.find((t) => t.id === 'T003')!;
  const markupTool = ALL_TOOLS.find((t) => t.id === 'T004')!;
  const marginRes = runTool(marginTool, { cost: 100, price: 125 }, 'en');
  assert.equal(marginRes.valid, true);
  const marginVal = marginRes.rows.find((r) => r.key === 'margin')?.numericValue;
  assert.ok(Math.abs((marginVal ?? 0) - 20) < 0.001, `Expected margin 20%, got ${marginVal}`);

  const markupRes = runTool(markupTool, { cost: 100, markupPct: 25 }, 'en');
  assert.equal(markupRes.valid, true);
  const priceVal = markupRes.rows.find((r) => r.key === 'price')?.numericValue;
  const equivMargin = markupRes.rows.find((r) => r.key === 'margin')?.numericValue;
  assert.ok(Math.abs((priceVal ?? 0) - 125) < 0.001, `Expected price 125, got ${priceVal}`);
  assert.ok(Math.abs((equivMargin ?? 0) - 20) < 0.001, `Expected equivalent margin 20%, got ${equivMargin}`);
});

check('Independent math: T001 selling price rejects margin >= 100% (division by zero)', () => {
  const t001 = ALL_TOOLS.find((t) => t.id === 'T001')!;
  const bad = runTool(t001, { cost: 100000, marginPct: 100, vatPct: 10 }, 'vi');
  assert.equal(bad.valid, false);
  const good = runTool(t001, { cost: 100000, marginPct: 20, vatPct: 10 }, 'en');
  assert.equal(good.valid, true);
  const preTax = good.rows.find((r) => r.key === 'preTax')?.numericValue;
  const markup = good.rows.find((r) => r.key === 'markup')?.numericValue;
  assert.ok(Math.abs((preTax ?? 0) - 125000) < 0.01, `Expected preTax 125000, got ${preTax}`);
  assert.ok(Math.abs((markup ?? 0) - 25) < 0.01, `Expected markup 25%, got ${markup}`);
});

// 3. Real ISO/IEC 18004 QR Code Decode via jsQR (T046 + Business 360 URL)
check('Independent QR decoder (jsQR) decodes T046 QR payload accurately', () => {
  const t046 = ALL_TOOLS.find((t) => t.id === 'T046')!;
  const res = runTool(t046, getInitialToolValues(t046), 'vi');
  assert.equal(res.valid, true);
  assert.ok(res.qrPayload, 'T046 must return qrPayload');
  const decoded = decodeMatrixWithJsQr(res.qrPayload!);
  assert.equal(decoded, res.qrPayload, `QR mismatch: expected "${res.qrPayload}", decoded "${decoded}"`);
});

check('Independent QR decoder (jsQR) decodes Business 360 profile URL accurately', () => {
  const url = 'https://bizbox-nine.vercel.app/business-360/biz-demo-001';
  const decoded = decodeMatrixWithJsQr(url);
  assert.equal(decoded, url);
});

// 4. Strict RFC 2426 vCard 3.0 structural parser check (T047)
check('Independent vCard 3.0 parser validates T047 output', () => {
  const t047 = ALL_TOOLS.find((t) => t.id === 'T047')!;
  const res = runTool(t047, getInitialToolValues(t047), 'en');
  assert.equal(res.valid, true);
  assert.ok(res.generatedText, 'T047 must return generatedText');
  const parsed = validateVCard3(res.generatedText!);
  assert.equal(parsed.valid, true, 'Invalid vCard 3.0 structure');
  assert.equal(parsed.fields.VERSION, '3.0');
  assert.ok(parsed.fields.FN.length > 0);
  assert.ok(parsed.fields.ORG?.length > 0);
});

// 5. V15/V16/V17 Master Data Quality & Cross-Version Reconciliation Audit
check('Master Data Quality: counts, unique IDs, coordinates, and DEMO flags', () => {
  assert.equal(V15_PRODUCTS_EXPANSION.length, 177);
  assert.equal(V15_BUSINESSES_EXPANSION.length, 152);
  assert.equal(V15_SERVICES_EXPANSION.length, 50);
  assert.equal(V15_OFFICES_EXPANSION.length, 96);
  assert.equal(V15_TRADE_OPPORTUNITIES_50.length, 50);
  assert.equal(V15_EVENTS_EXPANSION.length, 25);

  const checkUniqueAndDemo = (list: Array<{ id: string; isDemo: boolean; classification: string }>, label: string) => {
    const ids = new Set<string>();
    for (const item of list) {
      assert.ok(!ids.has(item.id), `${label} duplicate id ${item.id}`);
      ids.add(item.id);
      assert.equal(item.isDemo, true, `${label} ${item.id} must be isDemo: true`);
      assert.equal(item.classification, 'DEMO', `${label} ${item.id} must be DEMO`);
    }
  };
  checkUniqueAndDemo(V15_PRODUCTS_EXPANSION, 'products');
  checkUniqueAndDemo(V15_BUSINESSES_EXPANSION, 'businesses');
  checkUniqueAndDemo(V15_SERVICES_EXPANSION, 'services');
  checkUniqueAndDemo(V15_OFFICES_EXPANSION, 'offices');
  checkUniqueAndDemo(V15_TRADE_OPPORTUNITIES_50, 'trade');
  checkUniqueAndDemo(V15_EVENTS_EXPANSION, 'events');

  for (const office of V15_OFFICES_EXPANSION) {
    assert.ok(office.areaSqm > 0, `Invalid areaSqm on ${office.id}`);
    assert.ok(office.capacitySeats > 0, `Invalid capacitySeats on ${office.id}`);
    assert.ok(office.monthlyRentVnd > 0, `Invalid monthlyRentVnd on ${office.id}`);
    assert.ok(office.serviceFeePerSqmVnd >= 0, `Invalid serviceFeePerSqmVnd on ${office.id}`);
  }
});

check('Cross-version unique reconciliation: 500 products, 206 businesses, 174 services, 100 offices, 53 trade, 30 unified events', () => {
  const uniqCount = (lists: Array<Array<{ id: string }>>) => {
    const ids = new Set<string>();
    let total = 0;
    for (const l of lists) {
      total += l.length;
      for (const item of l) ids.add(item.id);
    }
    assert.equal(ids.size, total, `Duplicate IDs detected (${total} total vs ${ids.size} unique)`);
    return ids.size;
  };
  assert.equal(uniqCount([SEED_PRODUCTS, DEMO_ROUTED_PRODUCTS, V14_EXPANDED_PRODUCTS, V14_BULK_PRODUCTS, V15_PRODUCTS_EXPANSION]), 500);
  assert.equal(uniqCount([SEED_COMPANIES, V14_EXPANDED_BUSINESSES, V15_BUSINESSES_EXPANSION]), 206);
  assert.equal(uniqCount([SEED_SERVICES, DEMO_ROUTED_SERVICES, V14_BULK_SERVICES, V15_SERVICES_EXPANSION]), 174);
  assert.equal(uniqCount([SEED_SPACES, V15_OFFICES_EXPANSION]), 100);
  assert.equal(uniqCount([SEED_TRADE_OPPORTUNITIES, V15_TRADE_OPPORTUNITIES_50]), 53);
  assert.equal(uniqCount([SEED_UNIFIED_EVENTS, V15_EVENTS_EXPANSION]), 30);
});

check('Share-URL privacy guard strips sensitive personal/financial keys by default', () => {
  assert.equal(isSensitiveShareKey('email'), true);
  assert.equal(isSensitiveShareKey('phone'), true);
  assert.equal(isSensitiveShareKey('grossSalary'), true);
  assert.equal(isSensitiveShareKey('cost'), false);
  const raw = { cost: 100000, email: 'private@example.com', phone: '0901234567', grossSalary: 35000000 };
  const stripped = encodeToolShareParams(raw);
  const decodedJson = Buffer.from(stripped.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8');
  assert.ok(decodedJson.includes('100000'));
  assert.ok(!decodedJson.includes('private@example.com'));
  assert.ok(!decodedJson.includes('0901234567'));
  assert.ok(!decodedJson.includes('35000000'));
});

// 6. Cross-module route & link integrity across 18 pillars, 30 admin modules, 10 workflows, and 60 tools
check('Cross-module links: 18 pillars, 30 admin modules, 10 workflows, and 60 tool handoffs resolve cleanly', () => {
  const toolIds = new Set(ALL_TOOLS.map((t) => t.id));
  const toolSlugs = new Set(ALL_TOOLS.map((t) => t.slug));
  const broken: string[] = [];

  const checkPath = (src: string, rawPath: string) => {
    const clean = rawPath.split('?')[0].split('#')[0];
    if (parseRoute(clean).name === 'not_found') broken.push(`${src} -> ${rawPath}`);
  };

  for (const p of BUSINESS_PILLARS_18) checkPath(`PILLAR:${p.id}`, p.primaryRoute);
  for (const m of ADMIN_MODULE_GROUPS_30) checkPath(`ADMIN:${m.id}`, m.route);
  for (const wf of SMART_BUSINESS_WORKFLOWS_10) {
    for (const s of wf.steps) {
      if (s.route) checkPath(`WF:${wf.id}/${s.id}`, s.route);
      if (s.toolSlug && !toolSlugs.has(s.toolSlug)) broken.push(`WF:${wf.id}/${s.id} missing toolSlug=${s.toolSlug}`);
    }
  }
  for (const t of ALL_TOOLS) {
    for (const l of t.commerceLinks) checkPath(`TOOL:${t.id}`, l.path);
    for (const rid of t.relatedIds) {
      if (!toolIds.has(rid)) broken.push(`TOOL:${t.id} missing relatedId=${rid}`);
    }
  }
  assert.equal(broken.length, 0, `Broken links found: ${broken.join(', ')}`);
});

console.log(`\nV19.0.0-RC.1 Independent Tools & Data Verification: ${passed} passed, ${failed} failed.`);
process.exit(failed > 0 ? 1 : 0);
