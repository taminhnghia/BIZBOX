#!/usr/bin/env node
/**
 * BIZBOX V2.0 Deployment Smoke Test
 * Usage:
 *   BASE_URL=https://bizbox-nine.vercel.app node scripts/smoke-test.mjs
 *   (Defaults to http://localhost:3000)
 */

const BASE_URL = (process.env.BASE_URL || 'http://localhost:3000').replace(/\/+$/, '');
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
  console.log(`Running BIZBOX V2.0 smoke tests against: ${BASE_URL}\n`);

  // 1. Health endpoint
  const health = await fetchJson('/api/v1/health');
  check('GET /api/v1/health returns 200 JSON', health.status === 200 && health.contentType.includes('application/json') && health.json !== null);
  check('Health reports databaseConnected: false', health.json?.databaseConnected === false, `got ${health.json?.databaseConnected}`);
  check(
    'All 8 production feature flags are false by default',
    health.json?.featureFlags &&
      Object.values(health.json.featureFlags).length === 8 &&
      Object.values(health.json.featureFlags).every((v) => v === false),
    JSON.stringify(health.json?.featureFlags)
  );

  // 2. Integrations status
  const integrations = await fetchJson('/api/v1/integrations/status');
  check('GET /api/v1/integrations/status returns 200 JSON', integrations.status === 200 && Array.isArray(integrations.json?.adapters));
  check(
    'Integrations reports 9 adapters with liveReady: false',
    integrations.json?.adapters?.length === 9 && integrations.json.adapters.every((a) => a.liveReady === false),
    `count=${integrations.json?.adapters?.length}`
  );

  // 3. Valid order with tampered client totals (must be ignored and recomputed server-side)
  const testKey = `smoke-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const validOrder = await fetchJson('/api/v1/orders', {
    method: 'POST',
    body: JSON.stringify({
      idempotencyKey: testKey,
      currency: 'VND',
      items: [{ offerId: 'off-e9-1', qty: 2 }],
      // Attempted client tampering — server MUST ignore these fields:
      totalGmvVnd: 1,
      grandTotalVnd: 1,
      unitPriceVnd: 1,
    }),
  });
  check('POST /api/v1/orders valid request returns 201', validOrder.status === 201, `status=${validOrder.status} body=${validOrder.text}`);
  check(
    'Server ignores tampered client total and calculates GMV = 9,700,000 VND',
    validOrder.json?.totalGmvVnd === 9_700_000 && validOrder.json?.duplicate === false,
    `totalGmvVnd=${validOrder.json?.totalGmvVnd}`
  );

  // 4. Duplicate idempotency key
  const dupOrder = await fetchJson('/api/v1/orders', {
    method: 'POST',
    body: JSON.stringify({
      idempotencyKey: testKey,
      currency: 'VND',
      items: [{ offerId: 'off-e9-1', qty: 2 }],
    }),
  });
  check('Duplicate idempotencyKey returns 200 duplicate: true', dupOrder.status === 200 && dupOrder.json?.duplicate === true && dupOrder.json?.orderId === validOrder.json?.orderId);

  // 5. Below MOQ rejection
  const belowMoq = await fetchJson('/api/v1/orders', {
    method: 'POST',
    body: JSON.stringify({
      idempotencyKey: `${testKey}-moq`,
      currency: 'VND',
      items: [{ offerId: 'off-desk-1', qty: 1 }], // MOQ is 5
    }),
  });
  check('POST /api/v1/orders below MOQ returns 400 JSON error', belowMoq.status === 400 && Boolean(belowMoq.json?.error), `status=${belowMoq.status}`);

  // 6. Unknown offer rejection
  const badOffer = await fetchJson('/api/v1/orders', {
    method: 'POST',
    body: JSON.stringify({
      idempotencyKey: `${testKey}-bad`,
      currency: 'VND',
      items: [{ offerId: 'does-not-exist', qty: 1 }],
    }),
  });
  check('POST /api/v1/orders unknown offerId returns 404 JSON error', badOffer.status === 404 && Boolean(badOffer.json?.error), `status=${badOffer.status}`);

  // 7. AI assist deterministic fallback (when AI_ENABLED=false)
  const aiRes = await fetchJson('/api/v1/ai/assist', {
    method: 'POST',
    body: JSON.stringify({
      task: 'search',
      prompt: 'Cần mua 10 ghế công thái học và 20 thùng giấy A4 giao Quận 1',
    }),
  });
  check('POST /api/v1/ai/assist returns 200 JSON', aiRes.status === 200 && aiRes.contentType.includes('application/json') && aiRes.json !== null, `status=${aiRes.status}`);

  // 8. Missing API endpoint must return JSON 404 (not SPA index.html)
  const missingApi = await fetchJson('/api/v1/nonexistent-endpoint');
  check(
    'GET /api/v1/nonexistent-endpoint returns 404 JSON (not HTML)',
    missingApi.status === 404 && missingApi.contentType.includes('application/json') && !missingApi.text.trim().startsWith('<!doctype'),
    `status=${missingApi.status} content-type=${missingApi.contentType}`
  );

  // 9. SPA deep route fallback returns HTML 200
  const spaRes = await fetch(`${BASE_URL}/product/ghe-cong-thai-hoc-ergoviet-e9-pro`);
  const spaType = spaRes.headers.get('content-type') || '';
  const spaOk = spaRes.status === 200 && spaType.includes('text/html');
  check('GET /product/:slug deep route serves SPA HTML 200', spaOk, `status=${spaRes.status} content-type=${spaType}`);

  console.log(`\nSummary: ${passed} passed, ${failed} failed.`);
  process.exit(failed > 0 ? 1 : 0);
}

run().catch((err) => {
  console.error('Smoke test runner error:', err);
  process.exit(1);
});
