import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { setIdentityFetchForTests } from '../api/_shared/identityResolver.ts';
import {
  authorizeAction,
  authorizeAdminWithMfa,
  resolveRequestSessionAsync,
} from '../api/_shared/security.ts';
import authMeHandler from '../api/v1/auth/me.ts';
import demoResetHandler from '../api/v1/admin/demo-reset.ts';
import { getVersionPayload } from '../api/_shared/platformInfo.ts';
import { BIZBOX_MIGRATIONS_COUNT, BIZBOX_RELEASE_LABEL, BIZBOX_VERSION_CORE } from '../src/lib/releaseInfo.ts';

function makeFakeJwt(payload: Record<string, unknown>): string {
  const b64 = (obj: Record<string, unknown>) =>
    Buffer.from(JSON.stringify(obj), 'utf8')
      .toString('base64')
      .replace(/=+$/g, '')
      .replace(/\+/g, '-')
      .replace(/\//g, '_');
  return `${b64({ alg: 'HS256', typ: 'JWT' })}.${b64(payload)}.fakesig`;
}

function makeMockReq(headers: Record<string, string>, method = 'GET', url = '/'): IncomingMessage {
  return {
    method,
    url,
    headers: Object.fromEntries(Object.entries(headers).map(([k, v]) => [k.toLowerCase(), v])),
    socket: { remoteAddress: '127.0.0.1' },
  } as unknown as IncomingMessage;
}

function makeMockRes(): { res: ServerResponse; getStatus: () => number; getJson: () => Record<string, unknown> } {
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
    getJson: () => (body ? (JSON.parse(body) as Record<string, unknown>) : {}),
  };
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

function installSupabaseMock(opts: {
  userId: string;
  email: string;
  roleCode: string;
  orgId: string;
  orgSlug: string;
  orgName: string;
  permissions: string[];
  mfaVerified?: boolean;
  rejectToken?: boolean;
}) {
  setIdentityFetchForTests(async (input) => {
    const url = String(input);
    if (url.includes('/auth/v1/user')) {
      if (opts.rejectToken) {
        return new Response(JSON.stringify({ msg: 'Invalid JWT' }), { status: 401 });
      }
      return new Response(
        JSON.stringify({
          id: opts.userId,
          email: opts.email,
          email_confirmed_at: '2026-12-20T00:00:00Z',
          app_metadata: { provider: 'email' },
          user_metadata: { full_name: 'TIM Platform Owner' },
          factors: opts.mfaVerified
            ? [{ id: 'fac-totp-1', factor_type: 'totp', friendly_name: 'TIM Authenticator', status: 'verified' }]
            : [],
        }),
        { status: 200 }
      );
    }
    if (url.includes('/rest/v1/v14_user_profiles')) {
      return new Response(
        JSON.stringify([
          {
            id: opts.userId,
            email: opts.email,
            full_name: 'TIM Platform Owner',
            phone: null,
            avatar_url: null,
            preferred_locale: 'vi',
            country_code: 'VN',
            time_zone: 'Asia/Ho_Chi_Minh',
            status: 'active',
          },
        ]),
        { status: 200 }
      );
    }
    if (url.includes('/rest/v1/v14_organization_memberships')) {
      return new Response(
        JSON.stringify([
          {
            id: 'mem-1',
            org_id: opts.orgId,
            user_id: opts.userId,
            role_code: opts.roleCode,
            status: 'active',
          },
        ]),
        { status: 200 }
      );
    }
    if (url.includes('/rest/v1/v14_organizations')) {
      return new Response(
        JSON.stringify([
          {
            id: opts.orgId,
            slug: opts.orgSlug,
            legal_name: opts.orgName,
            trading_name: opts.orgName,
            tax_id: null,
            country_code: 'VN',
            org_type: 'platform',
            verification_status: 'verified',
            default_currency: 'VND',
          },
        ]),
        { status: 200 }
      );
    }
    if (url.includes('/rest/v1/v14_roles')) {
      return new Response(
        JSON.stringify([
          {
            code: opts.roleCode,
            display_name: opts.roleCode === 'super_admin' ? 'Super Admin' : 'Individual User',
            scope: opts.roleCode === 'super_admin' ? 'platform' : 'personal',
            permissions: opts.permissions,
          },
        ]),
        { status: 200 }
      );
    }
    return new Response(JSON.stringify([]), { status: 200 });
  });
}

async function run() {
  console.log('\n=== BIZBOX V22.3 Identity, RBAC, MFA (AAL2) & DEMO Isolation Suite ===\n');
  const prevEnv = {
    APP_MODE: process.env.APP_MODE,
    SUPABASE_URL: process.env.SUPABASE_URL,
    SUPABASE_ANON_KEY: process.env.SUPABASE_ANON_KEY,
    SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY,
  };

  process.env.APP_MODE = 'PRODUCTION_MODE';
  process.env.SUPABASE_URL = 'https://test-proj.supabase.co';
  process.env.SUPABASE_ANON_KEY = 'anon-test-key';
  process.env.SUPABASE_SERVICE_ROLE_KEY = 'service-test-key-never-exposed';

  try {
    // 1. Authoritative super_admin on bizbox-platform (never downgraded to Buyer)
    await test('1. Resolves active super_admin membership on bizbox-platform accurately (not Buyer)', async () => {
      installSupabaseMock({
        userId: 'user-tim-001',
        email: 'tim@bizbox.vn',
        roleCode: 'super_admin',
        orgId: 'org-platform-001',
        orgSlug: 'bizbox-platform',
        orgName: 'BIZBOX Platform',
        permissions: ['admin:manage', 'audit:read', 'directory:manage'],
        mfaVerified: true,
      });
      const token = makeFakeJwt({ sub: 'user-tim-001', aal: 'aal2', amr: [{ method: 'password' }, { method: 'totp' }] });
      const req = makeMockReq({ Authorization: `Bearer ${token}` });
      const session = await resolveRequestSessionAsync(req);
      assert.ok(session, 'Session should resolve');
      assert.equal(session.authenticated, true);
      assert.equal(session.role, 'platform_admin');
      assert.equal(session.roleCode, 'super_admin');
      assert.equal(session.orgSlug, 'bizbox-platform');
      assert.equal(session.isPlatformAdmin, true);
      assert.equal(session.aal, 'aal2');
      assert.equal(session.mfaSatisfied, true);
    });

    // 2. Forged/expired JWT rejected by Supabase Auth check
    await test('2. Rejects forged/invalid JWT when Supabase /auth/v1/user returns 401', async () => {
      installSupabaseMock({
        userId: 'user-forged',
        email: 'evil@example.com',
        roleCode: 'super_admin',
        orgId: 'org-platform-001',
        orgSlug: 'bizbox-platform',
        orgName: 'BIZBOX Platform',
        permissions: ['*'],
        rejectToken: true,
      });
      const fakeToken = makeFakeJwt({ sub: 'user-forged', aal: 'aal2', role: 'super_admin' });
      const req = makeMockReq({ Authorization: `Bearer ${fakeToken}` });
      const session = await resolveRequestSessionAsync(req);
      assert.equal(session, null);
    });

    // 3. MFA AAL2 enforcement blocks super_admin at aal1 and allows at aal2
    await test('3. authorizeAdminWithMfa blocks super_admin at aal1 (403 MFA_AAL2_REQUIRED) and allows at aal2', async () => {
      installSupabaseMock({
        userId: 'user-tim-001',
        email: 'tim@bizbox.vn',
        roleCode: 'super_admin',
        orgId: 'org-platform-001',
        orgSlug: 'bizbox-platform',
        orgName: 'BIZBOX Platform',
        permissions: ['admin:manage'],
        mfaVerified: false,
      });
      const aal1Token = makeFakeJwt({ sub: 'user-tim-001', aal: 'aal1', amr: ['password'] });
      const aal1Session = await resolveRequestSessionAsync(makeMockReq({ Authorization: `Bearer ${aal1Token}` }));
      const blocked = authorizeAdminWithMfa(aal1Session, 'admin:manage', { requireAal2: true });
      assert.equal(blocked.allowed, false);
      assert.equal(blocked.status, 403);
      assert.equal(blocked.code, 'MFA_AAL2_REQUIRED');

      const aal2Token = makeFakeJwt({ sub: 'user-tim-001', aal: 'aal2', amr: ['password', 'totp'] });
      const aal2Session = await resolveRequestSessionAsync(makeMockReq({ Authorization: `Bearer ${aal2Token}` }));
      const allowed = authorizeAdminWithMfa(aal2Session, 'admin:manage', { requireAal2: true });
      assert.equal(allowed.allowed, true);
      assert.equal(allowed.status, 200);
    });

    // 4. Cross-tenant x-bizbox-org-id denied for non-admin user
    await test('4. Non-admin cannot switch to another tenant via x-bizbox-org-id header', async () => {
      installSupabaseMock({
        userId: 'user-buyer-1',
        email: 'buyer@company.vn',
        roleCode: 'business_buyer',
        orgId: 'org-tenant-A',
        orgSlug: 'tenant-a',
        orgName: 'Company A',
        permissions: ['order:create'],
      });
      const token = makeFakeJwt({ sub: 'user-buyer-1', aal: 'aal1' });
      const req = makeMockReq({ Authorization: `Bearer ${token}`, 'x-bizbox-org-id': 'org-tenant-B' });
      const session = await resolveRequestSessionAsync(req);
      assert.ok(session);
      assert.equal(session.orgId, 'org-tenant-A');
      const authz = authorizeAction(session, 'org:read', 'org-tenant-B');
      assert.equal(authz.allowed, false);
      assert.equal(authz.status, 403);
      assert.equal(authz.code, 'TENANT_ISOLATION_DENIED');
    });

    // 5. PRODUCTION_MODE hard-blocks /api/v1/admin/demo-reset even with super_admin aal2
    await test('5. PRODUCTION_MODE hard-blocks /api/v1/admin/demo-reset with 403 DEMO_DISABLED_IN_PRODUCTION', async () => {
      installSupabaseMock({
        userId: 'user-tim-001',
        email: 'tim@bizbox.vn',
        roleCode: 'super_admin',
        orgId: 'org-platform-001',
        orgSlug: 'bizbox-platform',
        orgName: 'BIZBOX Platform',
        permissions: ['*'],
        mfaVerified: true,
      });
      const token = makeFakeJwt({ sub: 'user-tim-001', aal: 'aal2' });
      const req = makeMockReq({ Authorization: `Bearer ${token}` }, 'POST', '/api/v1/admin/demo-reset');
      const mock = makeMockRes();
      await demoResetHandler(req as IncomingMessage & { body?: Record<string, unknown> }, mock.res);
      assert.equal(mock.getStatus(), 403);
      assert.equal(mock.getJson().code, 'DEMO_DISABLED_IN_PRODUCTION');
    });

    // 6. Unauthenticated /api/v1/auth/me returns HTTP 401 in PRODUCTION_MODE
    await test('6. Unauthenticated GET /api/v1/auth/me returns HTTP 401 with zero secrets', async () => {
      const req = makeMockReq({}, 'GET', '/api/v1/auth/me');
      const mock = makeMockRes();
      await authMeHandler(req, mock.res);
      assert.equal(mock.getStatus(), 401);
      assert.equal(mock.getJson().authenticated, false);
      assert.ok(!JSON.stringify(mock.getJson()).includes('service-test-key'));
    });

    // 7. Self-escalation blocked when individual user sends fake demo role header
    await test('7. Individual user sending x-bizbox-demo-role cannot escalate to platform_admin', async () => {
      installSupabaseMock({
        userId: 'user-ind-1',
        email: 'member@example.com',
        roleCode: 'individual_user',
        orgId: 'org-ind-1',
        orgSlug: 'personal-1',
        orgName: 'Personal',
        permissions: [],
      });
      const token = makeFakeJwt({ sub: 'user-ind-1', aal: 'aal1' });
      const req = makeMockReq({
        Authorization: `Bearer ${token}`,
        'x-bizbox-demo-role': 'super_admin',
      });
      const session = await resolveRequestSessionAsync(req);
      assert.ok(session);
      assert.equal(session.isPlatformAdmin, false);
      assert.equal(session.role, 'viewer');
      const adminCheck = authorizeAdminWithMfa(session, 'admin:manage');
      assert.equal(adminCheck.allowed, false);
      assert.equal(adminCheck.status, 403);
    });

    // 8. Version parity 22.3.0 / V22.3 / 12 migrations + zero V21.1 banners in UI shell
    await test('8. Version parity is 22.3.0 / V22.3 / 12 migrations and zero V21.1 banners remain in Header/Footer', () => {
      const pkg = JSON.parse(fs.readFileSync(path.resolve('package.json'), 'utf8')) as { version: string };
      assert.equal(pkg.version, '22.3.0');
      assert.equal(BIZBOX_VERSION_CORE, '22.3.0');
      assert.equal(BIZBOX_RELEASE_LABEL, 'V22.3');
      assert.equal(BIZBOX_MIGRATIONS_COUNT, 12);
      const vp = getVersionPayload({ APP_MODE: 'PRODUCTION_MODE' });
      assert.equal(vp.version, '22.3.0');
      assert.equal(vp.migrationsCount, 12);

      const navSrc = fs.readFileSync(path.resolve('src/components/NavigationShell.tsx'), 'utf8');
      const footerSrc = fs.readFileSync(path.resolve('src/components/SiteFooter.tsx'), 'utf8');
      assert.ok(!navSrc.includes('V21.1'), 'NavigationShell.tsx must not contain outdated V21.1 banners');
      assert.ok(!footerSrc.includes('V21.1'), 'SiteFooter.tsx must not contain outdated V21.1 banners');
      assert.ok(navSrc.includes('V22.3'), 'NavigationShell.tsx should carry V22.3');
      assert.ok(footerSrc.includes('V22.3'), 'SiteFooter.tsx should carry V22.3');
    });
  } finally {
    setIdentityFetchForTests(null);
    for (const [k, v] of Object.entries(prevEnv)) {
      if (v === undefined) delete process.env[k];
      else process.env[k] = v;
    }
  }

  console.log(`\nResult: ${passed} passed, ${failed} failed\n`);
  if (failed > 0) process.exit(1);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
