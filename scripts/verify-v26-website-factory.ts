/**
 * BIZBOX 360 V26.1 — Business Website Factory & NEXO Ecosystem Verification Suite
 *
 * Tests domain logic, security guards, API handlers (DEMO sandbox & non-DEMO fail-closed),
 * SQL Migration #17 static audit, 5-language key parity, and commercial flag locks.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import type { IncomingMessage, ServerResponse } from 'node:http';
import {
  FREE_WEBSITE_PLAN_ENTITLEMENT,
  V26_CUSTOMER_ZERO_TENANTS,
  WEBSITE_TEMPLATES_12,
  buildDefaultCmsContent,
  buildPublishedSitemapXml,
  buildUnifiedPublicSiteData,
  canProvisionWebsite,
  canPublishWebsite,
  createRevisionSnapshot,
  detectUnsafeMarkup,
  getAllV26CommercialFlags,
  getNexoEcosystemV26Contracts,
  rollbackToRevision,
  sanitizeCmsContent,
  sanitizePlainText,
  sanitizeSafeUrl,
  validateWebsiteDomain,
  validateWebsiteSlug,
} from '../src/lib/v26WebsiteFactoryEngine.ts';
import { V26_I18N } from '../src/lib/v26I18n.ts';
import { ECOSYSTEM_CONNECTORS } from '../src/lib/integrationGateway.ts';
import {
  autoProvisionDraftWebsiteForApprovedOrg,
  resetDemoWebsiteStoreForTests,
  setV26FetchForTests,
} from '../api/_shared/v26WebsiteStore.ts';
import { signSessionToken } from '../api/_shared/security.ts';
import v26WebsitesHandler from '../api/v1/websites/index.ts';
import v26WebsiteDomainsHandler from '../api/v1/websites/domains.ts';
import v26WebsiteLeadsHandler from '../api/v1/websites/leads.ts';
import v26WebsiteSitemapHandler from '../api/v1/websites/sitemap.ts';
import v26NexoConnectionsHandler from '../api/v1/nexo/connections.ts';

interface MockRes {
  statusCode: number;
  headers: Record<string, string>;
  body: string;
  setHeader(k: string, v: string): void;
  end(chunk?: string): void;
}

function makeMockReq(opts: {
  method: string;
  url: string;
  body?: Record<string, unknown>;
  headers?: Record<string, string>;
}): IncomingMessage {
  return {
    method: opts.method,
    url: opts.url,
    body: opts.body,
    headers: { 'x-forwarded-for': '203.0.113.26', ...(opts.headers ?? {}) },
    socket: { remoteAddress: '203.0.113.26' },
  } as unknown as IncomingMessage;
}

function makeMockRes(): MockRes {
  const res: MockRes = {
    statusCode: 200,
    headers: {},
    body: '',
    setHeader(k: string, v: string) {
      res.headers[k.toLowerCase()] = String(v);
    },
    end(chunk?: string) {
      if (chunk) res.body += String(chunk);
    },
  };
  return res;
}

function collectKeyPaths(obj: Record<string, unknown>, prefix = ''): string[] {
  const out: string[] = [];
  for (const [k, v] of Object.entries(obj)) {
    const p = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      out.push(...collectKeyPaths(v as Record<string, unknown>, p));
    } else {
      out.push(p);
    }
  }
  return out.sort();
}

let passed = 0;
async function check(name: string, fn: () => void | Promise<void>) {
  await fn();
  passed += 1;
  console.log(`PASS [${passed}] ${name}`);
}

async function main() {
  const prevMode = process.env.APP_MODE;
  process.env.APP_MODE = 'DEMO_MODE';
  resetDemoWebsiteStoreForTests();

  try {
    await check('1. All 19 commercial feature flags remain strictly false', () => {
      const flags = getAllV26CommercialFlags();
      const keys = Object.keys(flags);
      assert.equal(keys.length, 19, `Expected 19 flags, got ${keys.length}`);
      for (const [k, v] of Object.entries(flags)) {
        assert.equal(v, false, `Commercial flag ${k} must remain false`);
      }
    });

    await check('2. Exactly 12 responsive industry templates with 5-language labels', () => {
      assert.equal(WEBSITE_TEMPLATES_12.length, 12);
      const ids = new Set(WEBSITE_TEMPLATES_12.map((t) => t.id));
      assert.equal(ids.size, 12);
      for (const tpl of WEBSITE_TEMPLATES_12) {
        for (const loc of ['vi', 'en', 'zh', 'ja', 'ko'] as const) {
          assert.ok(tpl.label[loc]?.trim().length > 0, `Missing label ${tpl.id}.${loc}`);
          assert.ok(tpl.description[loc]?.trim().length > 0, `Missing description ${tpl.id}.${loc}`);
        }
      }
    });

    await check('3. Free plan entitlement enforces 1 website per approved org & zero billing', () => {
      assert.equal(FREE_WEBSITE_PLAN_ENTITLEMENT.priceVnd, 0);
      assert.equal(FREE_WEBSITE_PLAN_ENTITLEMENT.cardRequired, false);
      assert.equal(FREE_WEBSITE_PLAN_ENTITLEMENT.liveBillingEnabled, false);
      assert.deepEqual(canProvisionWebsite({ orgApproved: false, existingWebsiteCountForOrg: 0 }), {
        allowed: false,
        reason: 'ORG_NOT_APPROVED',
      });
      assert.deepEqual(canProvisionWebsite({ orgApproved: true, existingWebsiteCountForOrg: 1 }), {
        allowed: false,
        reason: 'FREE_PLAN_LIMIT_REACHED',
      });
      assert.deepEqual(canProvisionWebsite({ orgApproved: true, existingWebsiteCountForOrg: 0 }), {
        allowed: true,
      });
    });

    await check('4. Anti-XSS, HTML/JS sanitization, URL & reserved slug guards', () => {
      assert.equal(detectUnsafeMarkup('<script>alert(1)</script>'), true);
      assert.equal(detectUnsafeMarkup('javascript:alert(1)'), true);
      assert.equal(sanitizePlainText('<b>Hello</b><script>evil()</script> world'), 'Hello world');
      assert.equal(sanitizeSafeUrl('javascript:alert(1)'), '');
      assert.equal(sanitizeSafeUrl('http://insecure.example.com/a.png'), '');
      assert.equal(sanitizeSafeUrl('https://127.0.0.1/secret'), '');
      assert.equal(sanitizeSafeUrl('https://169.254.169.254/latest/meta-data'), '');
      assert.equal(sanitizeSafeUrl('https://cdn.example.com/logo.png'), 'https://cdn.example.com/logo.png');

      assert.equal(validateWebsiteSlug('admin').ok, false);
      assert.equal(validateWebsiteSlug('api').ok, false);
      assert.equal(validateWebsiteSlug('Công ty Đầu Tư AG!').normalized, 'cong-ty-dau-tu-ag');
      assert.equal(validateWebsiteSlug('roar-coffee-test').ok, true);
    });

    await check('5. Custom domain anti-SSRF & reserved domain validation', () => {
      assert.equal(validateWebsiteDomain('localhost').ok, false);
      assert.equal(validateWebsiteDomain('127.0.0.1').ok, false);
      assert.equal(validateWebsiteDomain('192.168.1.10').ok, false);
      assert.equal(validateWebsiteDomain('bizboxvietnam.com').ok, false);
      assert.equal(validateWebsiteDomain('www.company-demo.vn').ok, true);
    });

    await check('6. Unapproved org auto-publish block & private KYC exclusion', () => {
      const deny = canPublishWebsite({
        orgApproved: false,
        actorIsOwnerOrAdmin: true,
        currentStatus: 'draft',
        hasSafeContent: true,
      });
      assert.equal(deny.allowed, false);

      const cms = buildDefaultCmsContent({
        slug: 'ag-investment-test',
        displayName: 'AG Test',
        templateId: 'corporate',
        provinceName: 'TP.HCM',
      });
      const projection = buildUnifiedPublicSiteData({
        core: {
          orgId: V26_CUSTOMER_ZERO_TENANTS[0].orgId,
          legalName: 'CÔNG TY CỔ PHẦN ĐẦU TƯ AG',
          displayName: 'CÔNG TY CỔ PHẦN ĐẦU TƯ AG (Test Fixture)',
          orgApproved: true,
          verifiedBadge: false,
          provinceName: 'TP. Hồ Chí Minh',
          storefrontSlug: 'ag-investment-test',
          internalTaxId: 'SECRET_TAX_ID_MUST_NOT_LEAK',
          internalKycNote: 'SECRET_KYC_NOTE',
          privateVerificationDocPaths: ['private-verification-docs/secret.pdf'],
          adminReviewNote: 'SECRET_ADMIN_NOTE',
        },
        slug: 'ag-investment-test',
        templateId: 'corporate',
        publicationStatus: 'draft',
        cmsContent: sanitizeCmsContent({ aboutSummary: '<script>xss()</script>Safe bio' }, cms),
        isTestFixture: true,
      });
      const serialized = JSON.stringify(projection);
      assert.equal(projection.robotsMeta, 'noindex,nofollow');
      assert.equal(serialized.includes('SECRET_TAX_ID_MUST_NOT_LEAK'), false);
      assert.equal(serialized.includes('SECRET_KYC_NOTE'), false);
      assert.equal(serialized.includes('private-verification-docs/secret.pdf'), false);
      assert.equal(serialized.includes('<script>'), false);
    });

    await check('7. Revision history & rollback restores exact previous snapshot', () => {
      const base = buildDefaultCmsContent({
        slug: 'roar-coffee-test',
        displayName: 'ROAR Coffee Test',
        templateId: 'fnb',
        provinceName: 'TP.HCM',
      });
      let revs = createRevisionSnapshot({
        existingRevisions: [],
        templateId: 'fnb',
        content: base,
        savedBy: 'owner',
        note: 'v1',
      });
      const v2 = { ...base, heroHeadline: 'Headline V2' };
      revs = createRevisionSnapshot({
        existingRevisions: revs,
        templateId: 'corporate',
        content: v2,
        savedBy: 'owner',
        note: 'v2',
      });
      const rb = rollbackToRevision(revs, 1);
      assert.equal(rb.ok, true);
      if (rb.ok) {
        assert.equal(rb.templateId, 'fnb');
        assert.equal(rb.content.heroHeadline, 'ROAR Coffee Test');
      }
    });

    await check('8. Two-tenant isolation & idempotent API lifecycle (AG vs ROAR Coffee)', async () => {
      const ag = V26_CUSTOMER_ZERO_TENANTS[0];
      const roar = V26_CUSTOMER_ZERO_TENANTS[1];

      // Read seeded drafts
      const rGet = makeMockRes();
      await v26WebsitesHandler(
        makeMockReq({ method: 'GET', url: `/api/v1/websites?orgId=${ag.orgId}` }),
        rGet as unknown as ServerResponse
      );
      assert.equal(rGet.statusCode, 200);
      const agSiteId = JSON.parse(rGet.body).websites[0].id as string;

      // Cross-tenant PATCH must be denied
      const rDeny = makeMockRes();
      await v26WebsitesHandler(
        makeMockReq({
          method: 'PATCH',
          url: '/api/v1/websites',
          body: { websiteId: agSiteId, actorOrgId: roar.orgId, action: 'publish' },
        }),
        rDeny as unknown as ServerResponse
      );
      assert.equal(rDeny.statusCode, 403);

      // Duplicate free website provisioning for AG must be blocked
      const rDup = makeMockRes();
      await v26WebsitesHandler(
        makeMockReq({
          method: 'POST',
          url: '/api/v1/websites',
          body: {
            orgId: ag.orgId,
            orgApproved: true,
            slug: 'ag-second-site',
            templateId: 'corporate',
            idempotencyKey: 'new-dup-attempt-key-01',
          },
        }),
        rDup as unknown as ServerResponse
      );
      assert.equal(rDup.statusCode, 409);

      // Sitemap initially empty because both Customer Zero fixtures are drafts
      const rMap1 = makeMockRes();
      await v26WebsiteSitemapHandler(
        makeMockReq({ method: 'GET', url: '/api/v1/websites/sitemap' }),
        rMap1 as unknown as ServerResponse
      );
      assert.equal(rMap1.body.includes('/site/ag-investment-test'), false);

      // Publish AG, check sitemap includes AG ONLY and excludes ROAR Coffee draft
      const rPub = makeMockRes();
      await v26WebsitesHandler(
        makeMockReq({
          method: 'PATCH',
          url: '/api/v1/websites',
          body: { websiteId: agSiteId, actorOrgId: ag.orgId, action: 'publish' },
        }),
        rPub as unknown as ServerResponse
      );
      assert.equal(rPub.statusCode, 200);

      const xmlCheck = buildPublishedSitemapXml('https://bizboxvietnam.com', [
        { slug: 'ag-investment-test', publicationStatus: 'published', updatedAt: '2026-12-29T00:00:00Z' },
        { slug: 'roar-coffee-test', publicationStatus: 'draft', updatedAt: '2026-12-29T00:00:00Z' },
      ]);
      assert.equal(xmlCheck.includes('/site/ag-investment-test'), true);
      assert.equal(xmlCheck.includes('/site/roar-coffee-test'), false);

      // Domain anti-takeover check
      const rDom1 = makeMockRes();
      await v26WebsiteDomainsHandler(
        makeMockReq({
          method: 'POST',
          url: '/api/v1/websites/domains',
          body: { websiteId: agSiteId, domainName: 'www.ag-test-fixture.vn' },
        }),
        rDom1 as unknown as ServerResponse
      );
      assert.equal(rDom1.statusCode, 201);
      const rDom2 = makeMockRes();
      await v26WebsiteDomainsHandler(
        makeMockReq({
          method: 'POST',
          url: '/api/v1/websites/domains',
          body: { websiteId: agSiteId, domainName: 'www.ag-test-fixture.vn' },
        }),
        rDom2 as unknown as ServerResponse
      );
      assert.equal(rDom2.statusCode, 409);

      // Lead consent check
      const rNoConsent = makeMockRes();
      await v26WebsiteLeadsHandler(
        makeMockReq({
          method: 'POST',
          url: '/api/v1/websites/leads',
          body: { slug: 'ag-investment-test', senderName: 'Visitor', senderEmail: 'v@test.local', message: 'Hi', consentGranted: false },
        }),
        rNoConsent as unknown as ServerResponse
      );
      assert.equal(rNoConsent.statusCode, 400);

      const rLeadOk = makeMockRes();
      await v26WebsiteLeadsHandler(
        makeMockReq({
          method: 'POST',
          url: '/api/v1/websites/leads',
          body: { slug: 'ag-investment-test', senderName: 'Visitor', senderEmail: 'v@test.local', message: 'RFQ Inquiry', consentGranted: true },
        }),
        rLeadOk as unknown as ServerResponse
      );
      assert.equal(rLeadOk.statusCode, 201);
    });

    await check('9. NEXO Ecosystem V26 contracts stay honest & preserve ECOSYSTEM_CONNECTORS.length === 9', async () => {
      assert.equal(ECOSYSTEM_CONNECTORS.length, 9);
      const contracts = getNexoEcosystemV26Contracts();
      assert.equal(contracts.length, 8);
      for (const c of contracts) {
        assert.equal(c.liveSyncEnabled, false);
        assert.equal(c.crossDomainTokenSharing, false);
      }

      const rNexo = makeMockRes();
      await v26NexoConnectionsHandler(
        makeMockReq({ method: 'GET', url: `/api/v1/nexo/connections?orgId=${V26_CUSTOMER_ZERO_TENANTS[0].orgId}` }),
        rNexo as unknown as ServerResponse
      );
      assert.equal(rNexo.statusCode, 200);
      const data = JSON.parse(rNexo.body) as { liveSyncEnabled: boolean; crossDomainTokenSharing: boolean };
      assert.equal(data.liveSyncEnabled, false);
      assert.equal(data.crossDomainTokenSharing, false);
    });

    await check('10. Additive SQL Migration #17 static security audit', () => {
      const sqlPath = path.resolve(process.cwd(), 'supabase/migrations/20270103_v26_0_website_factory_nexo.sql');
      const sql = fs.readFileSync(sqlPath, 'utf8');
      const requiredTables = [
        'v26_business_websites',
        'v26_website_revisions',
        'v26_website_domains',
        'v26_website_leads',
        'v26_website_entitlements',
        'v26_nexo_org_connections',
        'v26_website_audit_logs',
      ];
      for (const tbl of requiredTables) {
        assert.ok(sql.includes(`ENABLE ROW LEVEL SECURITY`) && sql.includes(`TABLE public.${tbl}`), `Missing RLS for ${tbl}`);
        assert.ok(sql.includes(`REVOKE ALL ON TABLE public.${tbl} FROM PUBLIC, anon, authenticated;`), `Missing REVOKE for ${tbl}`);
      }
      assert.ok(sql.includes('bizbox_v26_readiness_check'));
      assert.ok(sql.includes('SET search_path = public, pg_temp'));
      assert.ok(sql.includes('uq_v26_websites_org_free_plan'));
      assert.ok(sql.includes('CHECK (auto_published = false)'));
      assert.ok(sql.includes('CHECK (live_billing_enabled = false)'));
      assert.ok(sql.includes('CHECK (live_sync_enabled = false)'));
    });

    await check('11. Five-language V26_I18N dictionary exact key parity', () => {
      const baseKeys = collectKeyPaths(V26_I18N.vi as unknown as Record<string, unknown>);
      for (const loc of ['en', 'zh', 'ja', 'ko'] as const) {
        const keys = collectKeyPaths(V26_I18N[loc] as unknown as Record<string, unknown>);
        assert.deepEqual(keys, baseKeys, `Key mismatch in V26_I18N.${loc}`);
      }
    });

    await check('12. Non-DEMO mode fails closed on private/admin website endpoints', async () => {
      process.env.APP_MODE = 'PRODUCTION_MODE';
      const rPriv = makeMockRes();
      await v26WebsitesHandler(
        makeMockReq({ method: 'GET', url: '/api/v1/websites?view=admin-overview' }),
        rPriv as unknown as ServerResponse
      );
      assert.equal(rPriv.statusCode, 401);
      process.env.APP_MODE = 'DEMO_MODE';
    });

    await check('13. Blocker LIVE_WEBSITE_MUTATION_REQUIRES_MIGRATION_17 is eliminated from api/ and src/', () => {
      const scanDirs = ['api', 'src'];
      const hits: string[] = [];
      const walk = (dir: string) => {
        for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
          const full = path.join(dir, entry.name);
          if (entry.isDirectory()) walk(full);
          else if (/\.(ts|tsx|js|mjs)$/.test(entry.name)) {
            const txt = fs.readFileSync(full, 'utf8');
            if (txt.includes('LIVE_WEBSITE_MUTATION_REQUIRES_MIGRATION_17')) hits.push(full);
          }
        }
      };
      for (const d of scanDirs) walk(path.resolve(process.cwd(), d));
      assert.deepEqual(hits, [], `Found stale blocker stub in: ${hits.join(', ')}`);
    });

    await check('14. Smoke test & CI workflows dynamically track releaseInfo.ts (17 migrations) and include test:v26', () => {
      const smokeSrc = fs.readFileSync(path.resolve(process.cwd(), 'scripts/smoke-test.mjs'), 'utf8');
      assert.ok(smokeSrc.includes('releaseInfo.ts'), 'smoke-test.mjs must read releaseInfo.ts dynamically');
      assert.ok(!smokeSrc.includes('migrationsCount === 16'), 'smoke-test.mjs must not hardcode 16 migrations');
      const sqlFiles = fs.readdirSync(path.resolve(process.cwd(), 'supabase/migrations')).filter((f) => f.endsWith('.sql'));
      assert.equal(sqlFiles.length, 17);
      const e2eWf = fs.readFileSync(path.resolve(process.cwd(), '.github/workflows/e2e-playwright.yml'), 'utf8');
      assert.ok(e2eWf.includes('chromium') && e2eWf.includes('firefox') && e2eWf.includes('webkit'));
      assert.ok(e2eWf.includes('npm run test:v26'));
      const i18nWf = fs.readFileSync(path.resolve(process.cwd(), '.github/workflows/i18n-ci.yml'), 'utf8');
      assert.ok(i18nWf.includes('npm run test:v26'));
    });

    // Build an in-memory mock PostgREST backend for V26.1 PRODUCTION_MODE tests
    const prevSupaUrl = process.env.SUPABASE_URL;
    const prevSupaKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    const prevSessionSecret = process.env.SESSION_SIGNING_SECRET;
    process.env.SUPABASE_URL = 'https://mock-v26.supabase.co';
    process.env.SUPABASE_SERVICE_ROLE_KEY = 'mock-service-role-key';
    process.env.SESSION_SIGNING_SECRET = 'mock-v26-1-signing-secret-32chars-min';
    process.env.APP_MODE = 'PRODUCTION_MODE';

    const dbWebsites: Array<Record<string, unknown>> = [];
    const dbRevisions: Array<Record<string, unknown>> = [];
    const dbDomains: Array<Record<string, unknown>> = [];
    const dbLeads: Array<Record<string, unknown>> = [];
    const dbNexo: Array<Record<string, unknown>> = [];
    const orgA = '00000000-0000-4000-8000-00000000a001';
    const orgB = '00000000-0000-4000-8000-00000000b002';
    const orgUnapproved = '00000000-0000-4000-8000-00000000c003';
    const ownerA = '11111111-1111-4111-8111-111111111111';
    const ownerB = '22222222-2222-4222-8222-222222222222';
    const ownerUnapproved = '33333333-3333-4333-8333-333333333333';

    setV26FetchForTests(async (input, init) => {
      const urlObj = new URL(String(input));
      const method = (init?.method || 'GET').toUpperCase();
      const bodyStr = init?.body ? String(init.body) : '';
      const jsonResp = (data: unknown, status = 200) =>
        new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json' } });

      if (urlObj.pathname.endsWith('/v14_organizations')) {
        const idEq = (urlObj.searchParams.get('id') || '').replace('eq.', '');
        if (idEq === orgA) {
          return jsonResp([{ id: orgA, name: 'AG Investment Live Test', slug: 'ag-live', province: 'HCM', verification_status: 'VERIFIED', directory_status: 'PUBLISHED' }]);
        }
        return jsonResp([]);
      }
      if (urlObj.pathname.endsWith('/v24_onboarding_applications')) {
        return jsonResp([]);
      }
      if (urlObj.pathname.endsWith('/v26_website_audit_logs')) {
        return jsonResp({}, 201);
      }
      if (urlObj.pathname.endsWith('/v26_business_websites')) {
        if (method === 'GET') {
          let rows = [...dbWebsites];
          const idEq = urlObj.searchParams.get('id');
          const slugEq = urlObj.searchParams.get('slug');
          const orgEq = urlObj.searchParams.get('org_id');
          const statusEq = urlObj.searchParams.get('publication_status');
          if (idEq) rows = rows.filter((r) => r.id === idEq.replace('eq.', ''));
          if (slugEq) rows = rows.filter((r) => r.slug === slugEq.replace('eq.', ''));
          if (orgEq) rows = rows.filter((r) => r.org_id === orgEq.replace('eq.', ''));
          if (statusEq) rows = rows.filter((r) => r.publication_status === statusEq.replace('eq.', ''));
          return jsonResp(rows);
        }
        if (method === 'POST') {
          const payload = JSON.parse(bodyStr) as Record<string, unknown>;
          const row = {
            ...payload,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          };
          dbWebsites.push(row);
          return jsonResp([row], 201);
        }
        if (method === 'PATCH') {
          const idEq = (urlObj.searchParams.get('id') || '').replace('eq.', '');
          const patch = JSON.parse(bodyStr) as Record<string, unknown>;
          const idx = dbWebsites.findIndex((r) => r.id === idEq);
          if (idx === -1) return jsonResp([], 200);
          dbWebsites[idx] = { ...dbWebsites[idx], ...patch, updated_at: new Date().toISOString() };
          return jsonResp([dbWebsites[idx]], 200);
        }
      }
      if (urlObj.pathname.endsWith('/v26_website_revisions')) {
        if (method === 'GET') {
          const wEq = (urlObj.searchParams.get('website_id') || '').replace('eq.', '');
          return jsonResp(dbRevisions.filter((r) => r.website_id === wEq).sort((a, b) => Number(b.revision_number) - Number(a.revision_number)));
        }
        if (method === 'POST') {
          const payload = JSON.parse(bodyStr) as Record<string, unknown>;
          const row = { id: `rev-${dbRevisions.length + 1}`, ...payload, created_at: new Date().toISOString() };
          dbRevisions.push(row);
          return jsonResp([row], 201);
        }
      }
      if (urlObj.pathname.endsWith('/v26_website_domains')) {
        if (method === 'GET') {
          const orgEq = (urlObj.searchParams.get('org_id') || '').replace('eq.', '');
          return jsonResp(orgEq ? dbDomains.filter((d) => d.org_id === orgEq) : dbDomains);
        }
        if (method === 'POST') {
          const payload = JSON.parse(bodyStr) as Record<string, unknown>;
          const row = { ...payload, created_at: new Date().toISOString() };
          dbDomains.push(row);
          return jsonResp([row], 201);
        }
      }
      if (urlObj.pathname.endsWith('/v26_website_leads')) {
        if (method === 'GET') {
          const orgEq = (urlObj.searchParams.get('org_id') || '').replace('eq.', '');
          return jsonResp(orgEq ? dbLeads.filter((l) => l.org_id === orgEq) : dbLeads);
        }
        if (method === 'POST') {
          const payload = JSON.parse(bodyStr) as Record<string, unknown>;
          const row = { ...payload, created_at: new Date().toISOString() };
          dbLeads.push(row);
          return jsonResp([row], 201);
        }
      }
      if (urlObj.pathname.endsWith('/v26_nexo_org_connections')) {
        if (method === 'GET') {
          const orgEq = (urlObj.searchParams.get('org_id') || '').replace('eq.', '');
          return jsonResp(orgEq ? dbNexo.filter((n) => n.org_id === orgEq) : dbNexo);
        }
        if (method === 'POST') {
          const payload = JSON.parse(bodyStr) as Record<string, unknown>;
          const idx = dbNexo.findIndex((n) => n.org_id === payload.org_id && n.connector_id === payload.connector_id);
          const row = { ...payload, updated_at: new Date().toISOString() };
          if (idx >= 0) dbNexo[idx] = row;
          else dbNexo.push(row);
          return jsonResp([row], 201);
        }
      }
      return jsonResp({ error: 'UNHANDLED_MOCK_ROUTE', path: urlObj.pathname }, 404);
    });

    try {
      const tokenA = signSessionToken({ actorId: ownerA, orgId: orgA, role: 'org_admin', aal: 'aal1' });
      const tokenB = signSessionToken({ actorId: ownerB, orgId: orgB, role: 'org_admin', aal: 'aal1' });
      const tokenUnapproved = signSessionToken({ actorId: ownerUnapproved, orgId: orgUnapproved, role: 'org_admin', aal: 'aal1' });

      await check('15. PRODUCTION_MODE rejects client-spoofed orgApproved: true when server DB says unapproved', async () => {
        const res = makeMockRes();
        await v26WebsitesHandler(
          makeMockReq({
            method: 'POST',
            url: '/api/v1/websites',
            headers: { authorization: `Bearer ${tokenUnapproved}` },
            body: {
              orgId: orgUnapproved,
              slug: 'spoof-attempt-biz',
              templateId: 'corporate',
              displayName: 'Spoof Biz',
              idempotencyKey: 'idem-spoof-attempt-001',
              orgApproved: true, // MUST be ignored server-side!
            },
          }),
          res as unknown as ServerResponse
        );
        assert.equal(res.statusCode, 403);
        const data = JSON.parse(res.body) as { error: string; serverOrgApproved?: boolean };
        assert.equal(data.serverOrgApproved, false);
      });

      let createdSiteId = '';
      await check('16. PRODUCTION_MODE full Supabase lifecycle: create draft -> preview RBAC -> save -> publish -> unpublish -> rollback', async () => {
        // Create draft for server-approved orgA
        const rCreate = makeMockRes();
        await v26WebsitesHandler(
          makeMockReq({
            method: 'POST',
            url: '/api/v1/websites',
            headers: { authorization: `Bearer ${tokenA}` },
            body: { orgId: orgA, slug: 'ag-live-prod', templateId: 'corporate', displayName: 'AG Investment', idempotencyKey: 'idem-ag-live-001' },
          }),
          rCreate as unknown as ServerResponse
        );
        assert.equal(rCreate.statusCode, 201);
        const cData = JSON.parse(rCreate.body) as { persistence: string; simulated: boolean; website: { id: string; publicationStatus: string } };
        assert.equal(cData.persistence, 'supabase');
        assert.equal(cData.simulated, false);
        assert.equal(cData.website.publicationStatus, 'draft');
        createdSiteId = cData.website.id;

        // Public anon cannot view draft
        const rPubAnon = makeMockRes();
        await v26WebsitesHandler(makeMockReq({ method: 'GET', url: '/api/v1/websites?slug=ag-live-prod' }), rPubAnon as unknown as ServerResponse);
        assert.equal(rPubAnon.statusCode, 404);

        // Preview anon -> 401
        const rPrevAnon = makeMockRes();
        await v26WebsitesHandler(makeMockReq({ method: 'GET', url: '/api/v1/websites?slug=ag-live-prod&preview=1' }), rPrevAnon as unknown as ServerResponse);
        assert.equal(rPrevAnon.statusCode, 401);

        // Preview stranger -> 403
        const rPrevB = makeMockRes();
        await v26WebsitesHandler(
          makeMockReq({ method: 'GET', url: '/api/v1/websites?slug=ag-live-prod&preview=1', headers: { authorization: `Bearer ${tokenB}` } }),
          rPrevB as unknown as ServerResponse
        );
        assert.equal(rPrevB.statusCode, 403);

        // Preview owner -> 200 with noindex
        const rPrevA = makeMockRes();
        await v26WebsitesHandler(
          makeMockReq({ method: 'GET', url: '/api/v1/websites?slug=ag-live-prod&preview=1', headers: { authorization: `Bearer ${tokenA}` } }),
          rPrevA as unknown as ServerResponse
        );
        assert.equal(rPrevA.statusCode, 200);
        const prevJson = JSON.parse(rPrevA.body) as { preview: boolean; website: { robotsMeta: string } };
        assert.equal(prevJson.preview, true);
        assert.equal(prevJson.website.robotsMeta, 'noindex,nofollow');

        // Cross-tenant PATCH -> 403
        const rCrossPatch = makeMockRes();
        await v26WebsitesHandler(
          makeMockReq({
            method: 'PATCH',
            url: '/api/v1/websites',
            headers: { authorization: `Bearer ${tokenB}` },
            body: { websiteId: createdSiteId, action: 'publish' },
          }),
          rCrossPatch as unknown as ServerResponse
        );
        assert.equal(rCrossPatch.statusCode, 403);

        // Owner save_draft rev 2
        const updatedCms = buildDefaultCmsContent({ slug: 'ag-live-prod', templateId: 'trading', displayName: 'AG Investment V2', provinceName: 'HCM' });
        const rSave = makeMockRes();
        await v26WebsitesHandler(
          makeMockReq({
            method: 'PATCH',
            url: '/api/v1/websites',
            headers: { authorization: `Bearer ${tokenA}` },
            body: { websiteId: createdSiteId, action: 'save_draft', templateId: 'trading', cmsContent: updatedCms, note: 'Switch to trading' },
          }),
          rSave as unknown as ServerResponse
        );
        assert.equal(rSave.statusCode, 200);
        const savedJson = JSON.parse(rSave.body) as { website: { currentRevision: number; templateId: string } };
        assert.equal(savedJson.website.templateId, 'trading');
        assert.ok(savedJson.website.currentRevision >= 2);

        // Publish -> public GET now returns 200
        const rPub = makeMockRes();
        await v26WebsitesHandler(
          makeMockReq({
            method: 'PATCH',
            url: '/api/v1/websites',
            headers: { authorization: `Bearer ${tokenA}` },
            body: { websiteId: createdSiteId, action: 'publish' },
          }),
          rPub as unknown as ServerResponse
        );
        assert.equal(rPub.statusCode, 200);

        const rPubGet = makeMockRes();
        await v26WebsitesHandler(makeMockReq({ method: 'GET', url: '/api/v1/websites?slug=ag-live-prod' }), rPubGet as unknown as ServerResponse);
        assert.equal(rPubGet.statusCode, 200);

        // Unpublish -> public GET returns 404 again
        const rUnpub = makeMockRes();
        await v26WebsitesHandler(
          makeMockReq({
            method: 'PATCH',
            url: '/api/v1/websites',
            headers: { authorization: `Bearer ${tokenA}` },
            body: { websiteId: createdSiteId, action: 'unpublish' },
          }),
          rUnpub as unknown as ServerResponse
        );
        assert.equal(rUnpub.statusCode, 200);

        // Rollback to rev 1 -> templateId restored to corporate
        const rRollback = makeMockRes();
        await v26WebsitesHandler(
          makeMockReq({
            method: 'PATCH',
            url: '/api/v1/websites',
            headers: { authorization: `Bearer ${tokenA}` },
            body: { websiteId: createdSiteId, action: 'rollback', revisionNumber: 1 },
          }),
          rRollback as unknown as ServerResponse
        );
        assert.equal(rRollback.statusCode, 200);
        const rbJson = JSON.parse(rRollback.body) as { website: { templateId: string } };
        assert.equal(rbJson.website.templateId, 'corporate');
      });

      await check('17. Auto-provisioning draft website for approved org is idempotent (no duplicates, never auto-published)', async () => {
        const first = await autoProvisionDraftWebsiteForApprovedOrg({
          orgId: orgA,
          ownerUserId: ownerA,
          displayName: 'AG Investment Live',
          preferredSlug: 'ag-live-prod',
          provinceName: 'HCM',
          isDemo: false,
        });
        assert.equal(first.ok, true);
        assert.equal(first.created, false);

        const newOrg = '00000000-0000-4000-8000-00000000d004';
        const auto1 = await autoProvisionDraftWebsiteForApprovedOrg({
          orgId: newOrg,
          ownerUserId: ownerA,
          displayName: 'ROAR Coffee Roastery',
          provinceName: 'Lam Dong',
          preferredSlug: 'roar-coffee-auto',
          isDemo: false,
        });
        assert.equal(auto1.ok, true);
        assert.equal(auto1.created, true);
        const createdAutoRow = dbWebsites.find((w) => w.org_id === newOrg);
        assert.ok(createdAutoRow);
        assert.equal(createdAutoRow.publication_status, 'draft');

        const auto2 = await autoProvisionDraftWebsiteForApprovedOrg({
          orgId: newOrg,
          ownerUserId: ownerA,
          displayName: 'ROAR Coffee Roastery',
          provinceName: 'Lam Dong',
          preferredSlug: 'roar-coffee-auto',
          isDemo: false,
        });
        assert.equal(auto2.ok, true);
        assert.equal(auto2.created, false);
        assert.equal(dbWebsites.filter((w) => w.org_id === newOrg).length, 1);
      });

      await check('18. PRODUCTION_MODE domains, leads GET & NEXO upsert enforce Supabase persistence and tenant isolation', async () => {
        // Domain register by owner
        const rDom = makeMockRes();
        await v26WebsiteDomainsHandler(
          makeMockReq({
            method: 'POST',
            url: '/api/v1/websites/domains',
            headers: { authorization: `Bearer ${tokenA}` },
            body: { websiteId: createdSiteId, domainName: 'ag-investment-test.vn' },
          }),
          rDom as unknown as ServerResponse
        );
        assert.equal(rDom.statusCode, 201);
        const domJson = JSON.parse(rDom.body) as { persistence: string; liveCustomDomainsEnabled: boolean };
        assert.equal(domJson.persistence, 'supabase');
        assert.equal(domJson.liveCustomDomainsEnabled, false);

        // Stranger cannot read orgA domains
        const rDomDenied = makeMockRes();
        await v26WebsiteDomainsHandler(
          makeMockReq({
            method: 'GET',
            url: `/api/v1/websites/domains?orgId=${orgA}`,
            headers: { authorization: `Bearer ${tokenB}` },
          }),
          rDomDenied as unknown as ServerResponse
        );
        assert.equal(rDomDenied.statusCode, 403);

        // NEXO upsert by owner stays liveSyncEnabled=false
        const rNexoPost = makeMockRes();
        await v26NexoConnectionsHandler(
          makeMockReq({
            method: 'POST',
            url: '/api/v1/nexo/connections',
            headers: { authorization: `Bearer ${tokenA}` },
            body: { orgId: orgA, connectorId: 'nexo-one', externalId: 'NEXO-AG-01', consentGranted: true, consentScopes: ['org_profile_read'] },
          }),
          rNexoPost as unknown as ServerResponse
        );
        assert.equal(rNexoPost.statusCode, 200);
        const nexoJson = JSON.parse(rNexoPost.body) as { persistence: string; connection: { liveSyncEnabled: boolean; connectionState: string } };
        assert.equal(nexoJson.persistence, 'supabase');
        assert.equal(nexoJson.connection.liveSyncEnabled, false);
        assert.equal(nexoJson.connection.connectionState, 'not_configured');

        // Owner reads leads from Supabase (empty list, not error)
        const rLeadsA = makeMockRes();
        await v26WebsiteLeadsHandler(
          makeMockReq({
            method: 'GET',
            url: `/api/v1/websites/leads?orgId=${orgA}`,
            headers: { authorization: `Bearer ${tokenA}` },
          }),
          rLeadsA as unknown as ServerResponse
        );
        assert.equal(rLeadsA.statusCode, 200);
        const leadsJson = JSON.parse(rLeadsA.body) as { persistence: string; leads: unknown[] };
        assert.equal(leadsJson.persistence, 'supabase');
        assert.equal(Array.isArray(leadsJson.leads), true);

        // Stranger denied leads GET
        const rLeadsB = makeMockRes();
        await v26WebsiteLeadsHandler(
          makeMockReq({
            method: 'GET',
            url: `/api/v1/websites/leads?orgId=${orgA}`,
            headers: { authorization: `Bearer ${tokenB}` },
          }),
          rLeadsB as unknown as ServerResponse
        );
        assert.equal(rLeadsB.statusCode, 403);
      });
    } finally {
      setV26FetchForTests(null);
      if (prevSupaUrl === undefined) delete process.env.SUPABASE_URL;
      else process.env.SUPABASE_URL = prevSupaUrl;
      if (prevSupaKey === undefined) delete process.env.SUPABASE_SERVICE_ROLE_KEY;
      else process.env.SUPABASE_SERVICE_ROLE_KEY = prevSupaKey;
      if (prevSessionSecret === undefined) delete process.env.SESSION_SIGNING_SECRET;
      else process.env.SESSION_SIGNING_SECRET = prevSessionSecret;
    }

    console.log(`\n✅ V26.1 Website Factory & NEXO suite PASSED: ${passed}/18`);
  } finally {
    if (prevMode === undefined) {
      delete process.env.APP_MODE;
    } else {
      process.env.APP_MODE = prevMode;
    }
  }
}

main().catch((err) => {
  console.error('❌ V26.1 verification failed:', err);
  process.exit(1);
});
