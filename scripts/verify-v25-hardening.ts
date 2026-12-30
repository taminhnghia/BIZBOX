/**
 * BIZBOX 360 V26.1 — Customer Zero & Final Production Hardening Verification Suite
 *
 * Clearly labeled: UNIT / CONTRACT / MOCK-FETCH tests executed inside sandbox.
 * Does NOT connect to or mutate Production Supabase dknrnzxwgqkfdtscrqkv.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import type { IncomingMessage, ServerResponse } from 'node:http';
import v24OnboardingHandler from '../api/v1/onboarding/index.ts';
import v24DocumentsHandler from '../api/v1/onboarding/documents.ts';
import ecosystemMembershipHandler from '../api/v1/ecosystem/membership.ts';
import {
  resetDemoOnboardingStoreForTests,
  setV24OnboardingFetchForTests,
} from '../api/_shared/v24OnboardingStore.ts';
import { SUPABASE_STORAGE_BUCKETS } from '../api/_shared/supabaseAdapter.ts';
import { getAllV24CommercialFlags } from '../src/lib/v24EcosystemEngine.ts';
import {
  BIZBOX_MIGRATIONS_COUNT,
  BIZBOX_RELEASE_LABEL,
  BIZBOX_VERSION_CORE,
} from '../src/lib/releaseInfo.ts';
import { getVersionPayload } from '../api/_shared/platformInfo.ts';

let passed = 0;
let failed = 0;

async function test(name: string, fn: () => void | Promise<void>) {
  try {
    await fn();
    passed++;
    console.log(`PASS  ${name}`);
  } catch (err) {
    failed++;
    console.error(`FAIL  ${name}`);
    console.error('     ', err instanceof Error ? err.message : err);
  }
}

function makeMockReqRes(opts: {
  method: string;
  url: string;
  headers?: Record<string, string>;
  body?: Record<string, unknown>;
}) {
  const req = {
    method: opts.method,
    url: opts.url,
    headers: { 'x-forwarded-for': '127.0.0.1', ...(opts.headers || {}) },
    body: opts.body,
    socket: { remoteAddress: '127.0.0.1' },
  } as unknown as IncomingMessage;

  let statusCode = 200;
  const headers: Record<string, string> = {};
  let raw = '';
  const res = {
    get statusCode() {
      return statusCode;
    },
    set statusCode(v: number) {
      statusCode = v;
    },
    setHeader(k: string, v: string) {
      headers[k.toLowerCase()] = String(v);
    },
    getHeader(k: string) {
      return headers[k.toLowerCase()];
    },
    end(chunk?: string) {
      if (chunk) raw += chunk;
    },
    status(v: number) {
      statusCode = v;
      return this;
    },
    json(obj: unknown) {
      raw = JSON.stringify(obj);
      return this;
    },
    header(k: string) {
      return headers[k.toLowerCase()];
    },
  } as unknown as ServerResponse & { _get: () => { status: number; json: Record<string, unknown> } };

  return {
    req,
    res,
    read() {
      return { status: statusCode, json: raw ? (JSON.parse(raw) as Record<string, unknown>) : {} };
    },
  };
}

function makeFakeJwt(payload: Record<string, unknown>): string {
  const h = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const p = Buffer.from(JSON.stringify(payload)).toString('base64url');
  return `${h}.${p}.sig`;
}

async function run() {
  console.log('\n=== BIZBOX 360 V26.1 Customer Zero & Production Hardening Suite (MOCK/UNIT/CONTRACT) ===\n');

  await test('1. Version parity 26.1.0 / V26.1 / 17 migrations & all 16 commercial flags remain false', () => {
    const pkg = JSON.parse(fs.readFileSync(path.resolve('package.json'), 'utf8')) as { version: string };
    assert.equal(pkg.version, '26.1.0');
    assert.equal(BIZBOX_VERSION_CORE, '26.1.0');
    assert.equal(BIZBOX_RELEASE_LABEL, 'V26.1');
    assert.equal(BIZBOX_MIGRATIONS_COUNT, 17);
    const vp = getVersionPayload();
    assert.equal(vp.coreVersion, '26.1.0');
    assert.equal(vp.migrationsCount, 17);
    const flags = getAllV24CommercialFlags();
    const entries = Object.entries(flags);
    assert.equal(entries.length, 16);
    for (const [k, v] of entries) {
      assert.equal(v, false, `Commercial flag ${k} must remain false in V26.1`);
    }
  });

  await test('2. private-verification-docs storage bucket is private, <=10MB and includes image/webp parity', () => {
    const bucket = SUPABASE_STORAGE_BUCKETS.find((b) => b.bucket === 'private-verification-docs');
    assert.ok(bucket, 'private-verification-docs bucket spec missing');
    assert.equal(bucket.public, false);
    assert.equal(bucket.maxSizeBytes, 10 * 1024 * 1024);
    assert.ok(bucket.allowedMimeTypes.includes('application/pdf'));
    assert.ok(bucket.allowedMimeTypes.includes('image/webp'));
  });

  await test('3. PATCH /api/v1/onboarding ignores client-spoofed currentStatus & ownerUserId and enforces DB state machine', async () => {
    resetDemoOnboardingStoreForTests();
    const savedEnv = {
      APP_MODE: process.env.APP_MODE,
      SUPABASE_URL: process.env.SUPABASE_URL,
      SUPABASE_ANON_KEY: process.env.SUPABASE_ANON_KEY,
      SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY,
      SESSION_SIGNING_KEY: process.env.SESSION_SIGNING_KEY,
    };
    const origFetch = globalThis.fetch;
    const appId = '11111111-1111-4111-8111-111111111111';
    const adminId = '22222222-2222-4222-8222-222222222222';
    const token = makeFakeJwt({ sub: adminId, aal: 'aal2', amr: [{ method: 'totp' }] });

    try {
      process.env.APP_MODE = 'PRODUCTION_MODE';
      process.env.SUPABASE_URL = 'https://mock-proj.supabase.co';
      process.env.SUPABASE_ANON_KEY = 'mock-anon';
      process.env.SUPABASE_SERVICE_ROLE_KEY = 'mock-service';
      process.env.SESSION_SIGNING_KEY = 'mock-signing-key-at-least-32-chars-long';

      // Mock Supabase Auth & RBAC tables for platform_admin AAL2
      globalThis.fetch = (async (input: string | URL) => {
        const u = String(input);
        if (u.includes('/auth/v1/user')) {
          return new Response(
            JSON.stringify({ id: adminId, email: 'tim@example.com', app_metadata: { provider: 'email' } }),
            { status: 200 }
          );
        }
        if (u.includes('/rest/v1/v14_user_profiles')) {
          return new Response(JSON.stringify([{ id: adminId, full_name: 'TIM' }]), { status: 200 });
        }
        if (u.includes('/rest/v1/v14_organization_memberships')) {
          return new Response(
            JSON.stringify([{ org_id: 'org-plat', role_code: 'super_admin', status: 'active' }]),
            { status: 200 }
          );
        }
        if (u.includes('/rest/v1/v14_organizations')) {
          return new Response(
            JSON.stringify([{ id: 'org-plat', slug: 'bizbox-platform', name: 'BIZBOX 360', is_platform_org: true }]),
            { status: 200 }
          );
        }
        if (u.includes('/rest/v1/v14_roles')) {
          return new Response(
            JSON.stringify([{ code: 'super_admin', name_vi: 'Siêu quản trị', name_en: 'Super Admin', requires_mfa: true, is_platform_role: true, permissions: ['admin:manage'] }]),
            { status: 200 }
          );
        }
        return new Response(JSON.stringify([]), { status: 200 });
      }) as typeof fetch;

      // Authoritative DB row is STILL 'submitted' AND owned by adminId himself!
      setV24OnboardingFetchForTests((async (input: string | URL) => {
        const u = String(input);
        if (u.includes('v24_onboarding_applications') && u.includes('id=eq.')) {
          return new Response(
            JSON.stringify([
              {
                id: appId,
                idempotency_key: 'roar-1',
                owner_user_id: adminId,
                form_id: 'OB03',
                form_slug: 'supplier',
                applicant_email: 'owner@roar.example',
                legal_name: 'ROAR Coffee Test',
                brand_name: 'ROAR Coffee',
                normalized_tax_id: '0312345678',
                province_code: 'HCMC',
                business_slug: 'roar-coffee-test',
                is_claim_request: false,
                workflow_status: 'submitted',
                verification_provenance: 'self_declared',
                locale: 'vi',
                payload: {},
                is_demo: false,
                created_at: '2026-12-29T00:00:00Z',
                updated_at: '2026-12-29T00:00:00Z',
              },
            ]),
            { status: 200 }
          );
        }
        return new Response(JSON.stringify({}), { status: 201 });
      }) as typeof fetch);

      // Attacker tries to spoof currentStatus='under_review' AND ownerUserId='other-user'
      const { req, res, read } = makeMockReqRes({
        method: 'PATCH',
        url: '/api/v1/onboarding',
        headers: { authorization: `Bearer ${token}` },
        body: {
          id: appId,
          workflowStatus: 'approved',
          currentStatus: 'under_review',
          ownerUserId: '99999999-9999-4999-8999-999999999999',
          reviewNote: 'Attempted spoofed approval bypassing state machine and self-approval guard',
        },
      });
      await v24OnboardingHandler(req, res);
      const out = read();
      assert.equal(out.status, 403, `Expected 403, got ${out.status}: ${JSON.stringify(out.json)}`);
      assert.equal(out.json.code, 'INVALID_STATUS_TRANSITION');
    } finally {
      globalThis.fetch = origFetch;
      setV24OnboardingFetchForTests(null);
      for (const [k, v] of Object.entries(savedEnv)) {
        if (v === undefined) delete process.env[k];
        else process.env[k] = v;
      }
    }
  });

  await test('4. PATCH /api/v1/onboarding rejects non-UUID application id cleanly with HTTP 400', async () => {
    const savedEnv = {
      APP_MODE: process.env.APP_MODE,
      SUPABASE_URL: process.env.SUPABASE_URL,
      SUPABASE_ANON_KEY: process.env.SUPABASE_ANON_KEY,
      SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY,
      SESSION_SIGNING_KEY: process.env.SESSION_SIGNING_KEY,
    };
    const origFetch = globalThis.fetch;
    try {
      process.env.APP_MODE = 'PRODUCTION_MODE';
      process.env.SUPABASE_URL = 'https://mock-proj.supabase.co';
      process.env.SUPABASE_ANON_KEY = 'mock-anon';
      process.env.SUPABASE_SERVICE_ROLE_KEY = 'mock-service';
      process.env.SESSION_SIGNING_KEY = 'mock-signing-key-at-least-32-chars-long';
      const userId = '66666666-6666-4666-8666-666666666666';
      const token = makeFakeJwt({ sub: userId, aal: 'aal1' });
      globalThis.fetch = (async (input: string | URL) => {
        const u = String(input);
        if (u.includes('/auth/v1/user')) {
          return new Response(JSON.stringify({ id: userId, email: 'u@example.com' }), { status: 200 });
        }
        if (u.includes('/rest/v1/v14_user_profiles')) {
          return new Response(JSON.stringify([{ id: userId, full_name: 'User' }]), { status: 200 });
        }
        return new Response(JSON.stringify([]), { status: 200 });
      }) as typeof fetch;

      const { req, res, read } = makeMockReqRes({
        method: 'PATCH',
        url: '/api/v1/onboarding',
        headers: { authorization: `Bearer ${token}` },
        body: { id: 'not-a-uuid', workflowStatus: 'under_review' },
      });
      await v24OnboardingHandler(req, res);
      const out = read();
      assert.equal(out.status, 400);
      assert.equal(out.json.code, 'INVALID_APPLICATION_ID');
    } finally {
      globalThis.fetch = origFetch;
      for (const [k, v] of Object.entries(savedEnv)) {
        if (v === undefined) delete process.env[k];
        else process.env[k] = v;
      }
    }
  });

  await test('5. POST /api/v1/onboarding/documents enforces tenant ownership and inserts into v24_verification_documents', async () => {
    const savedEnv = {
      APP_MODE: process.env.APP_MODE,
      SUPABASE_URL: process.env.SUPABASE_URL,
      SUPABASE_ANON_KEY: process.env.SUPABASE_ANON_KEY,
      SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY,
      SESSION_SIGNING_KEY: process.env.SESSION_SIGNING_KEY,
    };
    const origFetch = globalThis.fetch;
    const appId = '33333333-3333-4333-8333-333333333333';
    const ownerId = '44444444-4444-4444-8444-444444444444';
    const otherUserId = '55555555-5555-4555-8555-555555555555';
    let docInserted = false;

    const mockAuthFetch = (uid: string, email: string) =>
      (async (input: string | URL) => {
        const u = String(input);
        if (u.includes('/auth/v1/user')) {
          return new Response(JSON.stringify({ id: uid, email }), { status: 200 });
        }
        if (u.includes('/rest/v1/v14_user_profiles')) {
          return new Response(JSON.stringify([{ id: uid, full_name: email }]), { status: 200 });
        }
        return new Response(JSON.stringify([]), { status: 200 });
      }) as typeof fetch;

    try {
      process.env.APP_MODE = 'PRODUCTION_MODE';
      process.env.SUPABASE_URL = 'https://mock-proj.supabase.co';
      process.env.SUPABASE_ANON_KEY = 'mock-anon';
      process.env.SUPABASE_SERVICE_ROLE_KEY = 'mock-service';
      process.env.SESSION_SIGNING_KEY = 'mock-signing-key-at-least-32-chars-long';

      setV24OnboardingFetchForTests((async (input: string | URL, init?: RequestInit) => {
        const u = String(input);
        if (u.includes('v24_onboarding_applications')) {
          return new Response(
            JSON.stringify([{ id: appId, owner_user_id: ownerId, form_id: 'OB03', form_slug: 'supplier', applicant_email: 'roar@example.com', workflow_status: 'draft', is_demo: false }]),
            { status: 200 }
          );
        }
        if (u.includes('v24_verification_documents') && init?.method === 'POST') {
          docInserted = true;
          return new Response(JSON.stringify([{ id: 'doc-1' }]), { status: 201 });
        }
        return new Response(JSON.stringify({}), { status: 201 });
      }) as typeof fetch);

      // Other user MUST get 403 TENANT_ACCESS_DENIED
      globalThis.fetch = mockAuthFetch(otherUserId, 'attacker@example.com');
      const bad = makeMockReqRes({
        method: 'POST',
        url: '/api/v1/onboarding/documents',
        headers: { authorization: `Bearer ${makeFakeJwt({ sub: otherUserId, aal: 'aal1' })}` },
        body: {
          applicationId: appId,
          storageBucket: 'private-verification-docs',
          storagePath: `${appId}/gpkd.pdf`,
          documentType: 'business_license',
          originalFilename: 'gpkd.pdf',
          mimeType: 'application/pdf',
          sizeBytes: 120000,
        },
      });
      await v24DocumentsHandler(bad.req, bad.res);
      assert.equal(bad.read().status, 403);
      assert.equal(bad.read().json.code, 'TENANT_ACCESS_DENIED');
      assert.equal(docInserted, false);

      // Real owner succeeds and persists metadata
      globalThis.fetch = mockAuthFetch(ownerId, 'roar@example.com');
      const good = makeMockReqRes({
        method: 'POST',
        url: '/api/v1/onboarding/documents',
        headers: { authorization: `Bearer ${makeFakeJwt({ sub: ownerId, aal: 'aal1' })}` },
        body: {
          applicationId: appId,
          storageBucket: 'private-verification-docs',
          storagePath: `${appId}/gpkd.webp`,
          documentType: 'business_license',
          originalFilename: 'gpkd.webp',
          mimeType: 'image/webp',
          sizeBytes: 85000,
        },
      });
      await v24DocumentsHandler(good.req, good.res);
      assert.equal(good.read().status, 201);
      assert.equal(docInserted, true);
    } finally {
      globalThis.fetch = origFetch;
      setV24OnboardingFetchForTests(null);
      for (const [k, v] of Object.entries(savedEnv)) {
        if (v === undefined) delete process.env[k];
        else process.env[k] = v;
      }
    }
  });

  await test('6. /api/v1/orders uses async JWT verification & claims enforces MFA AAL2 and blocks self-approval', () => {
    const ordersSrc = fs.readFileSync(path.resolve('api/v1/orders.ts'), 'utf8');
    assert.ok(ordersSrc.includes('await resolveRequestSessionAsync(req)'), 'orders.ts must use async JWT session verification');
    assert.ok(ordersSrc.includes("session.mode === 'DEMO_MODE'"), 'orders.ts must keep demoOnly honest per mode');

    const claimsSrc = fs.readFileSync(path.resolve('api/v1/directory/claims.ts'), 'utf8');
    assert.ok(claimsSrc.includes("authorizeAdminWithMfa(session, 'admin:manage', { requireAal2: true })"), 'claims.ts must enforce MFA AAL2');
    assert.ok(claimsSrc.includes('SELF_APPROVAL_BLOCKED'), 'claims.ts must block self-approval');
  });

  await test('7. /api/v1/ecosystem/membership honestly discloses simulatedOnly memory source', async () => {
    const req = { method: 'GET', query: { ecosystemOrgId: 'roar-test' }, body: {} } as unknown as Parameters<typeof ecosystemMembershipHandler>[0];
    let payload: Record<string, unknown> = {};
    const res = {
      setHeader() {},
      status() { return this; },
      json(obj: Record<string, unknown>) { payload = obj; },
    } as unknown as Parameters<typeof ecosystemMembershipHandler>[1];
    await ecosystemMembershipHandler(req, res);
    assert.equal(payload.simulatedOnly, true);
    assert.equal(payload.source, 'memory_simulation_pending_sync_table');
  });

  await test('8. Domain bizboxvietnam.com SEO, sitemap, robots, Google verification file & One-Time Setup docs exist', () => {
    const robots = fs.readFileSync(path.resolve('public/robots.txt'), 'utf8');
    assert.ok(robots.includes('https://bizboxvietnam.com/sitemap.xml'));
    assert.ok(robots.includes('Disallow: /business-hub'));

    const sitemap = fs.readFileSync(path.resolve('public/sitemap.xml'), 'utf8');
    assert.ok(sitemap.includes('https://bizboxvietnam.com/vi/onboarding'));
    assert.ok(sitemap.includes('https://bizboxvietnam.com/vi/wiki'));
    assert.ok(sitemap.includes('hreflang="ko"'));

    const html = fs.readFileSync(path.resolve('index.html'), 'utf8');
    assert.ok(html.includes('property="og:url" content="https://bizboxvietnam.com/"'));
    assert.ok(html.includes('"url": "https://bizboxvietnam.com"'));

    const routerSrc = fs.readFileSync(path.resolve('src/lib/router.ts'), 'utf8');
    assert.ok(routerSrc.includes('VITE_CANONICAL_BASE_URL'));
    assert.ok(routerSrc.includes("'business_hub'"));

    assert.ok(fs.existsSync(path.resolve('public/google95f1c32760f29c98.html')));
    assert.ok(fs.existsSync(path.resolve('docs/V25_ONE_TIME_SETUP_AND_DOMAIN_GUIDE.md')));
    assert.ok(fs.existsSync(path.resolve('docs/V25_PRODUCTION_READINESS_REPORT.md')));
  });

  await test('9. Additive Migration #16 SQL static security audit: zero DROP/GRANT ALL, private bucket, anti-self-approval & service_role RPC', () => {
    const sqlPath = path.resolve('supabase/migrations/20270102_v25_0_customer_zero_hardening.sql');
    assert.ok(fs.existsSync(sqlPath));
    const sql = fs.readFileSync(sqlPath, 'utf8');
    const active = sql.replace(/--.*$/gm, '');
    assert.ok(!/\bDROP\s+TABLE\b/i.test(active));
    assert.ok(!/\bTRUNCATE\b/i.test(active));
    assert.ok(!/\bGRANT\s+ALL\b/i.test(active));
    assert.ok(!/\bDISABLE\s+ROW\s+LEVEL\s+SECURITY\b/i.test(active));
    assert.ok(active.includes('chk_v25_no_self_approval'));
    assert.ok(active.includes('idx_v25_onboarding_unique_approved_tax'));
    assert.ok(active.includes('bizbox_v25_readiness_check'));
    assert.ok(active.includes("SET search_path = public, pg_temp"));
    assert.ok(active.includes('REVOKE ALL ON FUNCTION public.bizbox_v25_readiness_check() FROM PUBLIC'));
    assert.ok(active.includes('GRANT EXECUTE ON FUNCTION public.bizbox_v25_readiness_check() TO service_role'));
  });

  await test('10. Super Admin Command Center integrates Onboarding Review tab & preserves isDemoMode/Help/Wiki/Commercial', () => {
    const adminSrc = fs.readFileSync(path.resolve('src/modules/AdminCenter30View.tsx'), 'utf8');
    assert.ok(adminSrc.includes("tab === 'onboarding'"));
    assert.ok(adminSrc.includes('/api/v1/onboarding?view=review-queue'));

    const appSrc = fs.readFileSync(path.resolve('src/App.tsx'), 'utf8');
    assert.ok(appSrc.includes('isDemoMode()'));
    assert.ok(appSrc.includes('CommercialLandingView'));
    assert.ok(appSrc.includes('BusinessWikiView'));
    assert.ok(appSrc.includes('HelpPageView'));
  });

  console.log(`\nV26.1 Verification Summary: ${passed} passed, ${failed} failed.`);
  if (failed > 0) process.exit(1);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
