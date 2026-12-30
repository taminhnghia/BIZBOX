import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { setIdentityFetchForTests } from '../api/_shared/identityResolver.ts';
import { setAdminOpsFetchForTests } from '../api/_shared/adminOps.ts';
import adminOverviewHandler from '../api/v1/admin/overview.ts';
import adminMasterDataHandler from '../api/v1/admin/master-data.ts';
import adminAuditHandler from '../api/v1/admin/audit.ts';
import directoryHandler from '../api/v1/directory/index.ts';
import { getReadinessPayloadAsync, getVersionPayload } from '../api/_shared/platformInfo.ts';
import {
  LocalDemoRepositoryAdapter,
  SupabasePostgresAdapter,
  createActiveRepositoryAdapter,
} from '../src/lib/db/repositoryAdapters.ts';
import {
  BIZBOX_MIGRATIONS_COUNT,
  BIZBOX_RELEASE_LABEL,
  BIZBOX_VERSION_CORE,
} from '../src/lib/releaseInfo.ts';
import { lockRuntimeModeFromServer } from '../src/lib/runtimeMode.ts';

function makeFakeJwt(payload: Record<string, unknown>): string {
  const b64 = (obj: Record<string, unknown>) =>
    Buffer.from(JSON.stringify(obj), 'utf8')
      .toString('base64')
      .replace(/=+$/g, '')
      .replace(/\+/g, '-')
      .replace(/\//g, '_');
  return `${b64({ alg: 'HS256', typ: 'JWT' })}.${b64(payload)}.fakesig`;
}

function makeMockReq(
  headers: Record<string, string>,
  method = 'GET',
  url = '/',
  body?: Record<string, unknown>
): IncomingMessage & { body?: Record<string, unknown> } {
  return {
    method,
    url,
    body,
    headers: Object.fromEntries(Object.entries(headers).map(([k, v]) => [k.toLowerCase(), v])),
    socket: { remoteAddress: '127.0.0.1' },
  } as unknown as IncomingMessage & { body?: Record<string, unknown> };
}

function makeMockRes(): {
  res: ServerResponse;
  getStatus: () => number;
  getBody: () => string;
  getJson: () => Record<string, unknown>;
} {
  let body = '';
  const res = {
    statusCode: 200,
    setHeader: () => res,
    getHeader: () => undefined,
    end: (chunk?: string | Buffer) => {
      if (chunk) body += chunk.toString();
      return res;
    },
  } as unknown as ServerResponse;
  return {
    res,
    getStatus: () => res.statusCode,
    getBody: () => body,
    getJson: () => (body ? (JSON.parse(body) as Record<string, unknown>) : {}),
  };
}

function installIdentityMock(opts: { aal: 'aal1' | 'aal2'; roleCode?: string; userId?: string }) {
  const userId = opts.userId || '11111111-1111-4111-8111-111111111111';
  const roleCode = opts.roleCode || 'super_admin';
  const orgId = '22222222-2222-4222-8222-222222222222';
  setIdentityFetchForTests(async (input) => {
    const u = String(input);
    if (u.includes('/auth/v1/user')) {
      return new Response(
        JSON.stringify({
          id: userId,
          email: 'admin@bizbox.invalid',
          app_metadata: { provider: 'email' },
          user_metadata: { full_name: 'Platform Admin' },
          factors: opts.aal === 'aal2' ? [{ id: 'f-1', factor_type: 'totp', status: 'verified' }] : [],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }
    if (u.includes('/v14_user_profiles')) {
      return new Response(
        JSON.stringify([{ id: userId, email: 'admin@bizbox.invalid', full_name: 'Platform Admin', status: 'active' }]),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }
    if (u.includes('/v14_organization_memberships')) {
      return new Response(
        JSON.stringify([{ id: 'mem-1', org_id: orgId, user_id: userId, role_code: roleCode, status: 'active' }]),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }
    if (u.includes('/v14_organizations')) {
      return new Response(
        JSON.stringify([{ id: orgId, slug: 'bizbox-platform', legal_name: 'BIZBOX 360', trading_name: 'BIZBOX 360', org_type: 'platform', verification_status: 'verified' }]),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }
    if (u.includes('/v14_roles')) {
      return new Response(
        JSON.stringify([{ code: roleCode, name_vi: 'Siêu quản trị', name_en: 'Super Admin', scope: 'platform', requires_mfa: true, permissions: ['*'] }]),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }
    return new Response(JSON.stringify({ error: 'unexpected url' }), { status: 500 });
  });
}

let passed = 0;
let failed = 0;

async function test(name: string, fn: () => Promise<void> | void) {
  try {
    await fn();
    passed += 1;
    console.log(`  PASS  ${name}`);
  } catch (err) {
    failed += 1;
    console.error(`  FAIL  ${name}`);
    console.error(`        ${err instanceof Error ? err.message : String(err)}`);
  }
}

async function main() {
  console.log('\n=== BIZBOX V22.4 Production Operations, Admin Center & Security Suite ===\n');

  const prevEnv: Record<string, string | undefined> = {
    APP_MODE: process.env.APP_MODE,
    SUPABASE_URL: process.env.SUPABASE_URL,
    SUPABASE_ANON_KEY: process.env.SUPABASE_ANON_KEY,
    SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY,
    SESSION_SIGNING_KEY: process.env.SESSION_SIGNING_KEY,
    VITE_APP_MODE: process.env.VITE_APP_MODE,
  };

  try {
    process.env.APP_MODE = 'PRODUCTION_MODE';
    process.env.SUPABASE_URL = 'https://dknrnzxwgqkfdtscrqkv.supabase.co';
    process.env.SUPABASE_ANON_KEY = 'anon_test_only_key_not_real';
    process.env.SUPABASE_SERVICE_ROLE_KEY = 'sb_secret_test_only_key_not_real';
    process.env.SESSION_SIGNING_KEY = 'z'.repeat(48);

    const aal1Token = makeFakeJwt({ sub: '11111111-1111-4111-8111-111111111111', aal: 'aal1', role: 'authenticated', exp: Math.floor(Date.now() / 1000) + 3600 });
    const aal2Token = makeFakeJwt({ sub: '11111111-1111-4111-8111-111111111111', aal: 'aal2', role: 'authenticated', exp: Math.floor(Date.now() / 1000) + 3600 });

    // 1. Unified repository adapter blocks DEMO localStorage outside DEMO_MODE
    await test('1. Repository adapter selects SupabasePostgresAdapter and blocks LocalDemoRepositoryAdapter in PRODUCTION_MODE', async () => {
      lockRuntimeModeFromServer('PRODUCTION_MODE');
      const active = createActiveRepositoryAdapter();
      assert.equal(active.engine, 'SupabasePostgresAdapter');
      assert.equal(active.mode, 'PRODUCTION_MODE');
      assert.equal(active.isLiveDatabase, false, 'Without VITE_SUPABASE_URL, must report not connected (fail closed)');
      const demoAdapter = new LocalDemoRepositoryAdapter();
      const rd = await demoAdapter.readTenantRecord({ orgId: 'org-1', actorId: 'u1', role: 'admin' }, 'test', 'k', 'fallback');
      const wr = await demoAdapter.writeTenantRecord({ orgId: 'org-1', actorId: 'u1', role: 'admin' }, 'test', 'k', 'v');
      assert.equal(rd.ok, false);
      assert.equal(rd.status, 403);
      assert.equal(wr.ok, false);
      assert.equal(wr.status, 403);
      const sb = new SupabasePostgresAdapter('https://example.supabase.co', 'PRODUCTION_MODE');
      assert.equal(sb.isLiveDatabase, true);
      const unauthWrite = await sb.writeTenantRecord({ orgId: 'org-1', actorId: 'u1', role: 'buyer' }, 'orgs', '1', {});
      assert.equal(unauthWrite.ok, false);
      assert.equal(unauthWrite.status, 401);
    });

    // 2. GET /api/v1/admin/overview unauthenticated -> 401
    await test('2. GET /api/v1/admin/overview rejects unauthenticated requests with 401', async () => {
      installIdentityMock({ aal: 'aal2' });
      const { res, getStatus } = makeMockRes();
      await adminOverviewHandler(makeMockReq({}, 'GET', '/api/v1/admin/overview'), res);
      assert.equal(getStatus(), 401);
    });

    // 3. GET /api/v1/admin/overview at AAL1 -> 403 MFA_AAL2_REQUIRED
    await test('3. GET /api/v1/admin/overview enforces MFA AAL2 for platform_admin', async () => {
      installIdentityMock({ aal: 'aal1' });
      const { res, getStatus, getJson } = makeMockRes();
      await adminOverviewHandler(makeMockReq({ authorization: `Bearer ${aal1Token}` }, 'GET', '/api/v1/admin/overview'), res);
      assert.equal(getStatus(), 403);
      assert.equal(getJson().code, 'MFA_AAL2_REQUIRED');
    });

    // 4. GET /api/v1/admin/overview at AAL2 -> 200 live RPC counts
    await test('4. GET /api/v1/admin/overview returns live RPC statistics at AAL2', async () => {
      installIdentityMock({ aal: 'aal2' });
      setAdminOpsFetchForTests(async (input) => {
        const u = String(input);
        if (u.includes('/rpc/v22_4_admin_overview_stats')) {
          return new Response(
            JSON.stringify({
              generatedAt: '2026-12-28T00:00:00Z',
              organizationsTotal: 25,
              organizationsPublic: 5,
              organizationsPendingReview: 2,
              organizationsDraftPrivate: 18,
              organizationsClaimed: 3,
              organizationsDemo: 20,
              organizationsReal: 5,
              usersTotal: 4,
              membershipsActive: 6,
              rolesTotal: 5,
              productsTotal: 12,
              servicesTotal: 8,
              officesTotal: 3,
              contactSpheresTotal: 4,
              powerTeamsTotal: 7,
              importBatchesTotal: 2,
              importBatchesPreview: 1,
              claimsTotal: 1,
              claimsPending: 1,
              auditLogsTotal: 19,
            }),
            { status: 200, headers: { 'Content-Type': 'application/json' } }
          );
        }
        return new Response('[]', { status: 404 });
      });
      const { res, getStatus, getJson } = makeMockRes();
      await adminOverviewHandler(makeMockReq({ authorization: `Bearer ${aal2Token}` }, 'GET', '/api/v1/admin/overview'), res);
      assert.equal(getStatus(), 200);
      const json = getJson();
      assert.equal(json.source, 'rpc_v22_4');
      assert.equal((json.stats as Record<string, unknown>).organizationsTotal, 25);
      assert.equal((json.stats as Record<string, unknown>).auditLogsTotal, 19);
    });

    // 5. GET /api/v1/admin/overview falls back only to real postgrest_counts when RPC missing
    await test('5. GET /api/v1/admin/overview falls back to live postgrest_counts when migration #13 RPC is missing', async () => {
      installIdentityMock({ aal: 'aal2' });
      setAdminOpsFetchForTests(async (input) => {
        const u = String(input);
        if (u.includes('/rpc/v22_4_admin_overview_stats')) {
          return new Response(JSON.stringify({ code: 'PGRST202', message: 'function not found' }), { status: 404 });
        }
        return new Response('[]', {
          status: 200,
          headers: { 'Content-Range': '0-0/7', 'Content-Type': 'application/json' },
        });
      });
      const { res, getStatus, getJson } = makeMockRes();
      await adminOverviewHandler(makeMockReq({ authorization: `Bearer ${aal2Token}` }, 'GET', '/api/v1/admin/overview'), res);
      assert.equal(getStatus(), 200);
      const json = getJson();
      assert.equal(json.source, 'postgrest_counts');
      assert.equal((json.stats as Record<string, unknown>).organizationsTotal, 7);
      assert.equal((json.stats as Record<string, unknown>).rolesTotal, 7);
    });

    // 6. GET /api/v1/admin/overview fails closed (503) when DB errors — zero fake numbers
    await test('6. GET /api/v1/admin/overview fails closed (503) on DB failure with zero fake counts', async () => {
      installIdentityMock({ aal: 'aal2' });
      setAdminOpsFetchForTests(async () => new Response(JSON.stringify({ error: 'db down' }), { status: 500 }));
      const { res, getStatus, getJson } = makeMockRes();
      await adminOverviewHandler(makeMockReq({ authorization: `Bearer ${aal2Token}` }, 'GET', '/api/v1/admin/overview'), res);
      assert.equal(getStatus(), 503);
      assert.equal(getJson().ok, false);
      assert.equal(getJson().stats, undefined);
    });

    // 7. Master Data CRUD: MFA gate, allowlisted fields, CSV export & audit log persistence
    await test('7. /api/v1/admin/master-data enforces MFA AAL2, strips disallowed fields, exports safe CSV & writes audit log', async () => {
      installIdentityMock({ aal: 'aal1' });
      const r1 = makeMockRes();
      await adminMasterDataHandler(makeMockReq({ authorization: `Bearer ${aal1Token}` }, 'GET', '/api/v1/admin/master-data?domain=organizations'), r1.res);
      assert.equal(r1.getStatus(), 403);
      assert.equal(r1.getJson().code, 'MFA_AAL2_REQUIRED');

      installIdentityMock({ aal: 'aal2' });
      const patchCapture: { body: Record<string, unknown> | null } = { body: null };
      let auditInserted = false;
      setAdminOpsFetchForTests(async (input, init) => {
        const u = String(input);
        const method = (init?.method || 'GET').toUpperCase();
        if (u.includes('/v14_audit_logs') && method === 'POST') {
          auditInserted = true;
          return new Response('', { status: 201 });
        }
        if (u.includes('/v14_organizations') && method === 'GET') {
          return new Response(
            JSON.stringify([{ id: 'org-1', slug: 'acme', legal_name: '=SUM(1,1) Acme', trading_name: 'Acme', verification_status: 'pending', directory_status: 'draft_private', is_demo: false }]),
            { status: 200, headers: { 'Content-Range': '0-0/1', 'Content-Type': 'application/json' } }
          );
        }
        if (u.includes('/v14_organizations') && method === 'PATCH') {
          patchCapture.body = JSON.parse(String(init?.body || '{}')) as Record<string, unknown>;
          return new Response(JSON.stringify([{ id: 'org-1', directory_status: 'published_public' }]), {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
          });
        }
        return new Response('[]', { status: 200, headers: { 'Content-Range': '0-0/0' } });
      });

      const rCsv = makeMockRes();
      await adminMasterDataHandler(
        makeMockReq({ authorization: `Bearer ${aal2Token}` }, 'GET', '/api/v1/admin/master-data?domain=organizations&format=csv'),
        rCsv.res
      );
      assert.equal(rCsv.getStatus(), 200);
      assert.ok(rCsv.getBody().startsWith('\uFEFF'), 'CSV export must start with UTF-8 BOM');
      assert.ok(rCsv.getBody().includes("'=SUM(1,1) Acme"), 'CSV export must neutralize spreadsheet formulas');

      const orgUuid = '33333333-3333-4333-8333-333333333333';
      const rPatch = makeMockRes();
      await adminMasterDataHandler(
        makeMockReq(
          { authorization: `Bearer ${aal2Token}` },
          'PATCH',
          '/api/v1/admin/master-data?domain=organizations',
          {
            id: orgUuid,
            patch: {
              directory_status: 'published_public',
              is_demo: false, // disallowed field
              __proto__: { polluted: true },
            },
          }
        ),
        rPatch.res
      );
      assert.equal(rPatch.getStatus(), 200);
      assert.equal(patchCapture.body?.directory_status, 'published_public');
      assert.equal(Object.prototype.hasOwnProperty.call(patchCapture.body || {}, 'is_demo'), false);
      assert.equal(auditInserted, true, 'Mutation must append to persistent v14_audit_logs');
    });

    // 8. GET /api/v1/admin/audit queries real v14_audit_logs and fails closed (503) on error
    await test('8. GET /api/v1/admin/audit reads persistent v14_audit_logs and fails closed on DB error', async () => {
      installIdentityMock({ aal: 'aal2' });
      setAdminOpsFetchForTests(async (input) => {
        if (String(input).includes('/v14_audit_logs')) {
          return new Response(
            JSON.stringify([{ id: 'aud-1', action: 'MASTER_DATA_UPDATE', outcome: 'allowed', created_at: '2026-12-28T00:00:00Z' }]),
            { status: 200, headers: { 'Content-Range': '0-0/1', 'Content-Type': 'application/json' } }
          );
        }
        return new Response('[]', { status: 200 });
      });
      const okRes = makeMockRes();
      await adminAuditHandler(makeMockReq({ authorization: `Bearer ${aal2Token}` }, 'GET', '/api/v1/admin/audit?limit=10'), okRes.res);
      assert.equal(okRes.getStatus(), 200);
      assert.equal(okRes.getJson().source, 'supabase_v14_audit_logs');
      assert.equal(okRes.getJson().total, 1);

      setAdminOpsFetchForTests(async () => new Response('boom', { status: 502 }));
      const failRes = makeMockRes();
      await adminAuditHandler(makeMockReq({ authorization: `Bearer ${aal2Token}` }, 'GET', '/api/v1/admin/audit?limit=10'), failRes.res);
      assert.equal(failRes.getStatus(), 503);
    });

    // 9. /api/v1/directory?view=admin-private enforces MFA AAL2
    await test('9. /api/v1/directory?view=admin-private blocks platform_admin at AAL1 with MFA_AAL2_REQUIRED', async () => {
      installIdentityMock({ aal: 'aal1' });
      const { res, getStatus, getJson } = makeMockRes();
      await directoryHandler(
        makeMockReq({ authorization: `Bearer ${aal1Token}` }, 'GET', '/api/v1/directory?view=admin-private'),
        res
      );
      assert.equal(getStatus(), 403);
      assert.equal(getJson().code, 'MFA_AAL2_REQUIRED');
    });

    // 10. Migration #13 least-privilege SQL verification
    await test('10. Migration #13 enforces least-privilege grants, zero GRANT ALL, keeps RLS enabled, guards RPC', () => {
      const sqlPath = path.resolve('supabase/migrations/20261231_v22_4_production_ops_hardening.sql');
      assert.ok(fs.existsSync(sqlPath), 'Migration #13 file must exist');
      const sql = fs.readFileSync(sqlPath, 'utf8');
      const sqlNoComments = sql.replace(/--.*$/gm, '');
      assert.ok(sqlNoComments.includes('v22_4_admin_overview_stats'), 'Must define v22_4_admin_overview_stats RPC');
      assert.ok(sqlNoComments.includes('REVOKE ALL'), 'Must revoke broad privileges');
      assert.match(sqlNoComments, /SECURITY\s+INVOKER/i, 'RPC must use caller privileges');
      assert.doesNotMatch(sqlNoComments, /SECURITY\s+DEFINER|\bcurrent_user\b/i, 'No definer or owner bypass');
      assert.match(sqlNoComments, /REVOKE ALL ON FUNCTION public\.v22_4_admin_overview_stats\(\) FROM PUBLIC, anon, authenticated;/i);
      assert.match(sqlNoComments, /GRANT EXECUTE ON FUNCTION public\.v22_4_admin_overview_stats\(\) TO service_role;/i);
      assert.ok(!/\bGRANT\s+ALL\b/i.test(sqlNoComments), 'Must never use GRANT ALL');
      assert.ok(!/DISABLE\s+ROW\s+LEVEL\s+SECURITY/i.test(sqlNoComments), 'Must never disable RLS');
    });

    await test('Connected /admin routes to unified live center; empty demo plan cannot crash', () => {
      const app = fs.readFileSync(path.resolve('src/App.tsx'), 'utf8');
      const legacy = fs.readFileSync(path.resolve('src/modules/AdminView.tsx'), 'utf8');
      assert.match(app, /case 'admin':[\s\S]*?isDemoMode\(\) \? <AdminView \/> : <AdminCenter30View \/>/);
      assert.match(legacy, /if \(!y2031\) \{[\s\S]*?return \([\s\S]*?const takeRate2031 = y2031\.gmv/);
    });

    await test('Readiness includes each blocker once when database is not configured', async () => {
      const { payload } = await getReadinessPayloadAsync({ env: { APP_MODE: 'DEMO_MODE' }, bypassCache: true });
      assert.equal(payload.blockers.filter((code) => code === 'DATABASE_NOT_CONFIGURED').length, 1);
      assert.equal(new Set(payload.blockers).size, payload.blockers.length);
      assert.equal(payload.readyForProduction, false);
    });

    // 11. Version parity & zero stale V10.1/V11.0/V22.3.1 labels in core UI views
    await test('11. Version parity 26.2.0 / V26.2 / 18 migrations and zero stale banners in core UI modules', () => {
      const pkg = JSON.parse(fs.readFileSync(path.resolve('package.json'), 'utf8')) as { version: string };
      assert.equal(pkg.version, '26.2.0');
      assert.equal(BIZBOX_VERSION_CORE, '26.2.0');
      assert.equal(BIZBOX_RELEASE_LABEL, 'V26.2');
      assert.equal(BIZBOX_MIGRATIONS_COUNT, 18);
      const vp = getVersionPayload({ APP_MODE: 'PRODUCTION_MODE' });
      assert.equal(vp.version, '26.2.0');
      assert.equal(vp.migrationsCount, 18);

      const uiFiles = [
        'src/components/NavigationShell.tsx',
        'src/components/SiteFooter.tsx',
        'src/modules/AdminCenter30View.tsx',
        'src/modules/AdminDataStudioView.tsx',
        'src/modules/GovernanceSecurityView.tsx',
        'src/modules/SpheresPowerTeamsView.tsx',
      ];
      for (const rel of uiFiles) {
        const content = fs.readFileSync(path.resolve(rel), 'utf8');
        for (const stale of ['V22.3.1', 'V21.1', 'V10.1', 'V11.0', 'V22.0']) {
          assert.ok(!content.includes(stale), `${rel} must not contain stale version banner "${stale}"`);
        }
        assert.ok(content.includes('V26.2'), `${rel} must carry V26.2`);
      }
    });
  } finally {
    setIdentityFetchForTests(null);
    setAdminOpsFetchForTests(null);
    for (const [k, v] of Object.entries(prevEnv)) {
      if (v === undefined) delete process.env[k];
      else process.env[k] = v;
    }
  }

  console.log(`\nResult: ${passed} passed, ${failed} failed\n`);
  if (failed > 0) process.exit(1);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
