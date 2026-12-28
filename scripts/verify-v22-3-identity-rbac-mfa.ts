import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { setIdentityFetchForTests } from '../api/_shared/identityResolver.ts';
import {
  authorizeAction,
  authorizeAdminWithMfa,
  resolveRequestSessionAsync,
  resolveRequestSessionResultAsync,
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

interface MockOpts {
  userId: string;
  email: string;
  roleCode: string;
  orgId: string;
  orgSlug: string;
  orgName: string;
  permissions: string[];
  mfaVerified?: boolean;
  requiresMfa?: boolean;
  rejectToken?: boolean;
  rolesStatus?: number;
  rolesBody?: unknown;
  membershipsStatus?: number;
  membershipsBody?: unknown;
  orgsStatus?: number;
  orgsBody?: unknown;
  profileStatus?: number;
  profileBody?: unknown;
  onRequestUrl?: (url: string) => void;
}

function installSupabaseMock(opts: MockOpts) {
  setIdentityFetchForTests(async (input) => {
    const url = String(input);
    opts.onRequestUrl?.(url);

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
          user_metadata: { full_name: 'Platform Owner Account' },
          factors: opts.mfaVerified
            ? [{ id: 'fac-totp-1', factor_type: 'totp', friendly_name: 'Authenticator', status: 'verified' }]
            : [],
        }),
        { status: 200 }
      );
    }
    if (url.includes('/rest/v1/v14_user_profiles')) {
      if (opts.profileStatus && opts.profileStatus >= 400) {
        return new Response(JSON.stringify(opts.profileBody ?? { message: 'Profile read failed' }), {
          status: opts.profileStatus,
        });
      }
      return new Response(
        JSON.stringify(
          opts.profileBody ?? [
            {
              id: opts.userId,
              email: opts.email,
              full_name: 'Platform Owner Account',
              phone: null,
              avatar_url: null,
              preferred_locale: 'vi',
              country_code: 'VN',
              time_zone: 'Asia/Ho_Chi_Minh',
              status: 'active',
            },
          ]
        ),
        { status: 200 }
      );
    }
    if (url.includes('/rest/v1/v14_organization_memberships')) {
      if (opts.membershipsStatus && opts.membershipsStatus >= 400) {
        return new Response(JSON.stringify(opts.membershipsBody ?? { message: 'RLS denied on memberships' }), {
          status: opts.membershipsStatus,
        });
      }
      return new Response(
        JSON.stringify(
          opts.membershipsBody ?? [
            {
              id: 'mem-1',
              org_id: opts.orgId,
              user_id: opts.userId,
              role_code: opts.roleCode,
              status: 'active',
            },
          ]
        ),
        { status: 200 }
      );
    }
    if (url.includes('/rest/v1/v14_organizations')) {
      if (opts.orgsStatus && opts.orgsStatus >= 400) {
        return new Response(JSON.stringify(opts.orgsBody ?? { message: 'Org read failed' }), {
          status: opts.orgsStatus,
        });
      }
      return new Response(
        JSON.stringify(
          opts.orgsBody ?? [
            {
              id: opts.orgId,
              slug: opts.orgSlug,
              legal_name: opts.orgName,
              trading_name: opts.orgName,
              tax_id: null,
              country_code: 'VN',
              org_type: opts.orgSlug === 'bizbox-platform' ? 'platform' : 'business',
              verification_status: 'verified',
              default_currency: 'VND',
            },
          ]
        ),
        { status: 200 }
      );
    }
    if (url.includes('/rest/v1/v14_roles')) {
      if (opts.rolesStatus && opts.rolesStatus >= 400) {
        return new Response(JSON.stringify(opts.rolesBody ?? { code: '42703', message: 'column v14_roles.display_name does not exist' }), {
          status: opts.rolesStatus,
        });
      }
      return new Response(
        JSON.stringify(
          opts.rolesBody ?? [
            {
              code: opts.roleCode,
              name_vi: opts.roleCode === 'super_admin' ? 'Quản trị viên cấp cao' : 'Người dùng cá nhân',
              name_en: opts.roleCode === 'super_admin' ? 'Super Admin' : 'Individual User',
              scope: opts.roleCode === 'super_admin' ? 'platform' : 'personal',
              requires_mfa: opts.requiresMfa ?? opts.roleCode === 'super_admin',
              permissions: opts.permissions,
            },
          ]
        ),
        { status: 200 }
      );
    }
    return new Response(JSON.stringify([]), { status: 200 });
  });
}

async function run() {
  console.log('\n=== BIZBOX V22.3.1 Identity, RBAC, Fail-Closed & MFA (AAL2) Suite ===\n');
  const prevEnv = {
    APP_MODE: process.env.APP_MODE,
    SUPABASE_URL: process.env.SUPABASE_URL,
    SUPABASE_ANON_KEY: process.env.SUPABASE_ANON_KEY,
    SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY,
  };

  process.env.APP_MODE = 'PRODUCTION_MODE';
  process.env.SUPABASE_URL = 'https://test-proj.supabase.co';
  process.env.SUPABASE_ANON_KEY = 'anon-test-key';
  process.env.SUPABASE_SERVICE_ROLE_KEY = makeFakeJwt({ ref: 'test-proj', role: 'service_role' });

  try {
    // 1. Authoritative super_admin on bizbox-platform using exact v14_roles columns (name_vi, name_en, requires_mfa)
    await test('1. Resolves super_admin on bizbox-platform using exact v14_roles schema (name_vi, name_en, requires_mfa; NO display_name)', async () => {
      const requestedRoleUrls: string[] = [];
      installSupabaseMock({
        userId: 'user-owner-001',
        email: 'owner@bizbox.example',
        roleCode: 'super_admin',
        orgId: 'org-platform-001',
        orgSlug: 'bizbox-platform',
        orgName: 'BIZBOX 360',
        permissions: ['admin:manage', 'audit:read', 'directory:manage'],
        mfaVerified: true,
        requiresMfa: true,
        onRequestUrl: (url) => {
          if (url.includes('/rest/v1/v14_roles')) requestedRoleUrls.push(url);
        },
      });
      const token = makeFakeJwt({
        sub: 'user-owner-001',
        iss: 'https://test-proj.supabase.co/auth/v1',
        aal: 'aal2',
        amr: [{ method: 'password' }, { method: 'totp' }],
      });
      const req = makeMockReq({ Authorization: `Bearer ${token}` }, 'GET', '/api/v1/auth/me');
      const mock = makeMockRes();
      await authMeHandler(req, mock.res);
      assert.equal(mock.getStatus(), 200);
      const body = mock.getJson();
      assert.equal(body.authenticated, true);
      assert.equal(body.serverRole, 'platform_admin');
      assert.equal(body.effectiveRoleCode, 'super_admin');
      assert.equal(body.platformOrgSlug, 'bizbox-platform');
      assert.equal(body.platformOrgName, 'BIZBOX 360');
      assert.equal(body.isPlatformAdmin, true);
      assert.equal(body.aal, 'aal2');
      assert.equal(body.mfaSatisfied, true);
      assert.equal(body.mfaState, 'verified_aal2');
      assert.ok(requestedRoleUrls.length === 1, 'Expected exactly one v14_roles query');
      assert.ok(requestedRoleUrls[0].includes('name_vi,name_en'), 'Must select name_vi,name_en');
      assert.ok(requestedRoleUrls[0].includes('requires_mfa'), 'Must select requires_mfa');
      assert.ok(!requestedRoleUrls[0].includes('display_name'), 'Must NEVER query nonexistent display_name column');
      assert.equal(body.secretsExposed, false);
      assert.ok(!JSON.stringify(body).includes(process.env.SUPABASE_SERVICE_ROLE_KEY!), 'Must not leak service key');
      assert.ok(!JSON.stringify(body).includes('fakesig'), 'Must not leak JWT signature');
      assert.equal((body.diagnostics as Record<string, unknown>)?.restAuthMode, 'service_role');
    });

    // 2. Distinguishes granted super_admin authority vs unverified MFA AAL1
    await test('2. Separates granted super_admin authority from MFA AAL1 verification and blocks admin actions', async () => {
      installSupabaseMock({
        userId: 'user-owner-001',
        email: 'owner@bizbox.example',
        roleCode: 'super_admin',
        orgId: 'org-platform-001',
        orgSlug: 'bizbox-platform',
        orgName: 'BIZBOX 360',
        permissions: ['admin:manage'],
        mfaVerified: false,
        requiresMfa: true,
      });
      const aal1Token = makeFakeJwt({
        sub: 'user-owner-001',
        iss: 'https://test-proj.supabase.co/auth/v1',
        aal: 'aal1',
        amr: ['password'],
      });
      const mock = makeMockRes();
      await authMeHandler(makeMockReq({ Authorization: `Bearer ${aal1Token}` }, 'GET', '/api/v1/auth/me'), mock.res);
      assert.equal(mock.getStatus(), 200);
      const body = mock.getJson();
      assert.equal(body.isPlatformAdmin, true, 'Granted admin authority must still be recognized at aal1');
      assert.equal(body.effectiveRoleCode, 'super_admin');
      assert.equal(body.platformOrgSlug, 'bizbox-platform');
      assert.equal(body.aal, 'aal1');
      assert.equal(body.mfaSatisfied, false, 'MFA assurance must be false at aal1');
      assert.equal(body.mfaState, 'admin_mfa_required_aal1');

      const aal1Session = await resolveRequestSessionAsync(makeMockReq({ Authorization: `Bearer ${aal1Token}` }));
      const blocked = authorizeAdminWithMfa(aal1Session, 'admin:manage', { requireAal2: true });
      assert.equal(blocked.allowed, false);
      assert.equal(blocked.status, 403);
      assert.equal(blocked.code, 'MFA_AAL2_REQUIRED');

      const aal2Token = makeFakeJwt({
        sub: 'user-owner-001',
        iss: 'https://test-proj.supabase.co/auth/v1',
        aal: 'aal2',
        amr: ['password', 'totp'],
      });
      const aal2Session = await resolveRequestSessionAsync(makeMockReq({ Authorization: `Bearer ${aal2Token}` }));
      const allowed = authorizeAdminWithMfa(aal2Session, 'admin:manage', { requireAal2: true });
      assert.equal(allowed.allowed, true);
      assert.equal(allowed.status, 200);
    });

    // 3. Forged/expired JWT rejected by Supabase Auth check (401)
    await test('3. Rejects forged/invalid JWT when Supabase /auth/v1/user returns 401', async () => {
      installSupabaseMock({
        userId: 'user-forged',
        email: 'evil@example.com',
        roleCode: 'super_admin',
        orgId: 'org-platform-001',
        orgSlug: 'bizbox-platform',
        orgName: 'BIZBOX 360',
        permissions: ['*'],
        rejectToken: true,
      });
      const fakeToken = makeFakeJwt({ sub: 'user-forged', aal: 'aal2', role: 'super_admin' });
      const res = await resolveRequestSessionResultAsync(makeMockReq({ Authorization: `Bearer ${fakeToken}` }));
      assert.equal(res.status, 401);
      assert.equal(res.session, null);
    });

    // 4. FAIL-CLOSED: v14_roles HTTP 400 (bad column/schema error) returns HTTP 503, NEVER individual_user
    await test('4. FAIL-CLOSED: v14_roles HTTP 400 returns HTTP 503 failingStep=roles (never falls back to individual_user)', async () => {
      installSupabaseMock({
        userId: 'user-owner-001',
        email: 'owner@bizbox.example',
        roleCode: 'super_admin',
        orgId: 'org-platform-001',
        orgSlug: 'bizbox-platform',
        orgName: 'BIZBOX 360',
        permissions: ['admin:manage'],
        rolesStatus: 400,
      });
      const token = makeFakeJwt({ sub: 'user-owner-001', iss: 'https://test-proj.supabase.co/auth/v1', aal: 'aal1' });
      const mock = makeMockRes();
      await authMeHandler(makeMockReq({ Authorization: `Bearer ${token}` }, 'GET', '/api/v1/auth/me'), mock.res);
      assert.equal(mock.getStatus(), 503);
      const body = mock.getJson();
      assert.equal(body.code, 'IDENTITY_AUTHORIZATION_VERIFICATION_FAILED');
      assert.equal(body.failingStep, 'roles');
      assert.notEqual(body.effectiveRoleCode, 'individual_user');
    });

    // 5. FAIL-CLOSED: v14_organization_memberships HTTP 403/500 returns HTTP 503, NEVER empty []
    await test('5. FAIL-CLOSED: v14_organization_memberships HTTP 403 returns HTTP 503 failingStep=memberships', async () => {
      installSupabaseMock({
        userId: 'user-owner-001',
        email: 'owner@bizbox.example',
        roleCode: 'super_admin',
        orgId: 'org-platform-001',
        orgSlug: 'bizbox-platform',
        orgName: 'BIZBOX 360',
        permissions: ['admin:manage'],
        membershipsStatus: 403,
      });
      const token = makeFakeJwt({ sub: 'user-owner-001', iss: 'https://test-proj.supabase.co/auth/v1', aal: 'aal1' });
      const mock = makeMockRes();
      await authMeHandler(makeMockReq({ Authorization: `Bearer ${token}` }, 'GET', '/api/v1/auth/me'), mock.res);
      assert.equal(mock.getStatus(), 503);
      const body = mock.getJson();
      assert.equal(body.code, 'IDENTITY_AUTHORIZATION_VERIFICATION_FAILED');
      assert.equal(body.failingStep, 'memberships');
    });

    // 6. FAIL-CLOSED: missing organization metadata row returns HTTP 503 failingStep=organizations
    await test('6. FAIL-CLOSED: missing v14_organizations row for active membership returns HTTP 503 failingStep=organizations', async () => {
      installSupabaseMock({
        userId: 'user-owner-001',
        email: 'owner@bizbox.example',
        roleCode: 'super_admin',
        orgId: 'org-platform-001',
        orgSlug: 'bizbox-platform',
        orgName: 'BIZBOX 360',
        permissions: ['admin:manage'],
        orgsBody: [],
      });
      const token = makeFakeJwt({ sub: 'user-owner-001', iss: 'https://test-proj.supabase.co/auth/v1', aal: 'aal1' });
      const mock = makeMockRes();
      await authMeHandler(makeMockReq({ Authorization: `Bearer ${token}` }, 'GET', '/api/v1/auth/me'), mock.res);
      assert.equal(mock.getStatus(), 503);
      const body = mock.getJson();
      assert.equal(body.code, 'IDENTITY_AUTHORIZATION_VERIFICATION_FAILED');
      assert.equal(body.failingStep, 'organizations');
    });

    // 7. FAIL-CLOSED: SUPABASE_SERVICE_ROLE_KEY belonging to wrong Supabase project ref
    await test('7. FAIL-CLOSED: SUPABASE_SERVICE_ROLE_KEY project mismatch returns HTTP 503 SERVICE_KEY_PROJECT_MISMATCH', async () => {
      const savedKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
      process.env.SUPABASE_SERVICE_ROLE_KEY = makeFakeJwt({ ref: 'wrong-other-project', role: 'service_role' });
      try {
        installSupabaseMock({
          userId: 'user-owner-001',
          email: 'owner@bizbox.example',
          roleCode: 'super_admin',
          orgId: 'org-platform-001',
          orgSlug: 'bizbox-platform',
          orgName: 'BIZBOX 360',
          permissions: ['admin:manage'],
        });
        const token = makeFakeJwt({ sub: 'user-owner-001', iss: 'https://test-proj.supabase.co/auth/v1', aal: 'aal2' });
        const mock = makeMockRes();
        await authMeHandler(makeMockReq({ Authorization: `Bearer ${token}` }, 'GET', '/api/v1/auth/me'), mock.res);
        assert.equal(mock.getStatus(), 503);
        const body = mock.getJson();
        assert.equal(body.code, 'SERVICE_KEY_PROJECT_MISMATCH');
        assert.equal(body.failingStep, 'service_key');
      } finally {
        process.env.SUPABASE_SERVICE_ROLE_KEY = savedKey;
      }
    });

    // 8. Cross-tenant x-bizbox-org-id denied for non-admin user
    await test('8. Non-admin cannot switch to another tenant via x-bizbox-org-id header', async () => {
      installSupabaseMock({
        userId: 'user-buyer-1',
        email: 'buyer@company.vn',
        roleCode: 'business_buyer',
        orgId: 'org-tenant-A',
        orgSlug: 'tenant-a',
        orgName: 'Company A',
        permissions: ['order:create'],
        requiresMfa: false,
      });
      const token = makeFakeJwt({ sub: 'user-buyer-1', iss: 'https://test-proj.supabase.co/auth/v1', aal: 'aal1' });
      const req = makeMockReq({ Authorization: `Bearer ${token}`, 'x-bizbox-org-id': 'org-tenant-B' });
      const session = await resolveRequestSessionAsync(req);
      assert.ok(session);
      assert.equal(session.orgId, 'org-tenant-A');
      const authz = authorizeAction(session, 'org:read', 'org-tenant-B');
      assert.equal(authz.allowed, false);
      assert.equal(authz.status, 403);
      assert.equal(authz.code, 'TENANT_ISOLATION_DENIED');
    });

    // 9. PRODUCTION_MODE hard-blocks /api/v1/admin/demo-reset even with super_admin aal2
    await test('9. PRODUCTION_MODE hard-blocks /api/v1/admin/demo-reset with 403 DEMO_DISABLED_IN_PRODUCTION', async () => {
      installSupabaseMock({
        userId: 'user-owner-001',
        email: 'owner@bizbox.example',
        roleCode: 'super_admin',
        orgId: 'org-platform-001',
        orgSlug: 'bizbox-platform',
        orgName: 'BIZBOX 360',
        permissions: ['*'],
        mfaVerified: true,
      });
      const token = makeFakeJwt({ sub: 'user-owner-001', iss: 'https://test-proj.supabase.co/auth/v1', aal: 'aal2' });
      const req = makeMockReq({ Authorization: `Bearer ${token}` }, 'POST', '/api/v1/admin/demo-reset');
      const mock = makeMockRes();
      await demoResetHandler(req as IncomingMessage & { body?: Record<string, unknown> }, mock.res);
      assert.equal(mock.getStatus(), 403);
      assert.equal(mock.getJson().code, 'DEMO_DISABLED_IN_PRODUCTION');
    });

    // 10. Unauthenticated /api/v1/auth/me returns HTTP 401 in PRODUCTION_MODE
    await test('10. Unauthenticated GET /api/v1/auth/me returns HTTP 401 with zero secrets', async () => {
      const req = makeMockReq({}, 'GET', '/api/v1/auth/me');
      const mock = makeMockRes();
      await authMeHandler(req, mock.res);
      assert.equal(mock.getStatus(), 401);
      assert.equal(mock.getJson().authenticated, false);
      assert.ok(!JSON.stringify(mock.getJson()).includes(process.env.SUPABASE_SERVICE_ROLE_KEY!));
    });

    // 11. Self-escalation blocked when individual user sends fake demo role header
    await test('11. Individual user sending x-bizbox-demo-role cannot escalate to platform_admin', async () => {
      installSupabaseMock({
        userId: 'user-ind-1',
        email: 'member@example.com',
        roleCode: 'individual_user',
        orgId: 'org-ind-1',
        orgSlug: 'personal-1',
        orgName: 'Personal',
        permissions: [],
        requiresMfa: false,
      });
      const token = makeFakeJwt({ sub: 'user-ind-1', iss: 'https://test-proj.supabase.co/auth/v1', aal: 'aal1' });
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

    // 12. No hardcoded TIM account/email/UUID & zero nonexistent display_name references in runtime identity code
    await test('12. Zero hardcoded account overrides and zero v14_roles.display_name references in resolver/client/RPC', () => {
      const files = [
        'api/_shared/identityResolver.ts',
        'src/lib/supabaseClient.ts',
        'src/context/AuthContext.tsx',
        'supabase/migrations/20261231_v22_3_rbac_mfa_and_demo_lock.sql',
      ];
      for (const f of files) {
        const src = fs.readFileSync(path.resolve(f), 'utf8');
        assert.ok(!/tim@bizbox/i.test(src), `${f} must not hardcode TIM email`);
        assert.ok(!/r\.display_name/.test(src), `${f} must not reference nonexistent r.display_name`);
        assert.ok(!/select=[^"'`]*display_name/.test(src), `${f} must not select nonexistent display_name`);
      }
      const sqlSrc = fs.readFileSync(path.resolve('supabase/migrations/20261231_v22_3_rbac_mfa_and_demo_lock.sql'), 'utf8');
      assert.ok(sqlSrc.includes('r.name_vi'), 'SQL RPC must select r.name_vi');
      assert.ok(sqlSrc.includes('r.name_en'), 'SQL RPC must select r.name_en');
      assert.ok(sqlSrc.includes('r.requires_mfa'), 'SQL RPC must select r.requires_mfa');
    });

    // 13. Version parity 22.3.1 / V22.3.1 / 12 migrations + zero V21.1 banners in UI shell
    await test('13. Version parity is 22.3.1 / V22.3.1 / 12 migrations and zero V21.1 banners remain in Header/Footer', () => {
      const pkg = JSON.parse(fs.readFileSync(path.resolve('package.json'), 'utf8')) as { version: string };
      assert.equal(pkg.version, '22.3.1');
      assert.equal(BIZBOX_VERSION_CORE, '22.3.1');
      assert.equal(BIZBOX_RELEASE_LABEL, 'V22.3.1');
      assert.equal(BIZBOX_MIGRATIONS_COUNT, 12);
      const vp = getVersionPayload({ APP_MODE: 'PRODUCTION_MODE' });
      assert.equal(vp.version, '22.3.1');
      assert.equal(vp.migrationsCount, 12);

      const navSrc = fs.readFileSync(path.resolve('src/components/NavigationShell.tsx'), 'utf8');
      const footerSrc = fs.readFileSync(path.resolve('src/components/SiteFooter.tsx'), 'utf8');
      assert.ok(!navSrc.includes('V21.1'), 'NavigationShell.tsx must not contain outdated V21.1 banners');
      assert.ok(!footerSrc.includes('V21.1'), 'SiteFooter.tsx must not contain outdated V21.1 banners');
      assert.ok(navSrc.includes('V22.3.1'), 'NavigationShell.tsx should carry V22.3.1');
      assert.ok(footerSrc.includes('V22.3.1'), 'SiteFooter.tsx should carry V22.3.1');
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
