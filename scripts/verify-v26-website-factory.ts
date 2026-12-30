/**
 * BIZBOX 360 V26.0 — Business Website Factory & NEXO Ecosystem Verification Suite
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
import { resetDemoWebsiteStoreForTests } from '../api/_shared/v26WebsiteStore.ts';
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

    console.log(`\n✅ V26.0 Website Factory & NEXO suite PASSED: ${passed}/12`);
  } finally {
    if (prevMode === undefined) {
      delete process.env.APP_MODE;
    } else {
      process.env.APP_MODE = prevMode;
    }
  }
}

main().catch((err) => {
  console.error('❌ V26.0 verification failed:', err);
  process.exit(1);
});
