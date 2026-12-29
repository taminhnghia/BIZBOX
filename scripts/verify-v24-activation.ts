/**
 * BIZBOX 360 V24.0 — Business Ecosystem Activation Verification Suite
 *
 * Tests all V24 domain engines, security guards, APIs, SQL migration #15 static
 * audit, 5-language dictionary parity, 16-flag commercial lock, and ROAR Coffee
 * Customer Zero isolation. Zero skipped or placeholder tests.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import type { IncomingMessage, ServerResponse } from 'node:http';
import {
  ROAR_COFFEE_CUSTOMER_ZERO_STEPS,
  UNIVERSAL_ONBOARDING_FORMS_20,
  canTransitionOnboardingStatus,
  detectOnboardingDuplicates,
  getOnboardingFormBySlug,
  validateOnboardingSubmission,
  validateVerificationDocumentMeta,
} from '../src/lib/v24OnboardingEngine.ts';
import {
  calculateRfqLandedCost,
  computeGrowthCrmKpis,
  getAllV24CommercialFlags,
  resolveTimConnectRegistry,
} from '../src/lib/v24EcosystemEngine.ts';
import { V24_I18N } from '../src/lib/v24I18n.ts';
import { parseRoute } from '../src/lib/router.ts';
import v24OnboardingHandler from '../api/v1/onboarding/index.ts';
import v24OnboardingDocumentsHandler from '../api/v1/onboarding/documents.ts';
import v24EcosystemConnectHandler from '../api/v1/ecosystem/connect.ts';
import { resetDemoOnboardingStoreForTests } from '../api/_shared/v24OnboardingStore.ts';
import { setIdentityFetchForTests } from '../api/_shared/identityResolver.ts';

function makeMockReq(
  method: string,
  url: string,
  body?: Record<string, unknown>,
  headers: Record<string, string> = {}
): IncomingMessage {
  return {
    method,
    url,
    body,
    headers: Object.fromEntries(Object.entries(headers).map(([k, v]) => [k.toLowerCase(), v])),
    socket: { remoteAddress: '127.0.0.1' },
  } as unknown as IncomingMessage;
}

function makeMockRes() {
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

function makeFakeJwt(payload: Record<string, unknown>): string {
  const b64 = (obj: Record<string, unknown>) =>
    Buffer.from(JSON.stringify(obj), 'utf8').toString('base64url');
  return `${b64({ alg: 'HS256', typ: 'JWT' })}.${b64(payload)}.fakesig`;
}

let passed = 0;
let failed = 0;

async function test(name: string, fn: () => void | Promise<void>) {
  try {
    await fn();
    passed += 1;
    console.log(`PASS  ${name}`);
  } catch (err) {
    failed += 1;
    console.error(`FAIL  ${name}`);
    console.error(`      ${err instanceof Error ? err.message : String(err)}`);
  }
}

async function run() {
  console.log('\n=== BIZBOX V24.0 Business Ecosystem Activation Verification Suite ===\n');

  await test('1. All 20 Universal Onboarding forms (OB01–OB20) exist with 5-language metadata & zero auto-privileges', () => {
    assert.equal(UNIVERSAL_ONBOARDING_FORMS_20.length, 20);
    const ids = new Set<string>();
    const slugs = new Set<string>();
    for (const f of UNIVERSAL_ONBOARDING_FORMS_20) {
      assert.ok(/^OB(0[1-9]|1[0-9]|20)$/.test(f.formId));
      assert.ok(!ids.has(f.formId), `Duplicate formId ${f.formId}`);
      assert.ok(!slugs.has(f.slug), `Duplicate slug ${f.slug}`);
      ids.add(f.formId);
      slugs.add(f.slug);
      assert.equal(f.autoGrantsAdmin, false);
      assert.equal(f.autoGrantsCommercial, false);
      assert.equal(f.defaultProvenance, 'self_declared');
      for (const loc of ['vi', 'en', 'zh', 'ja', 'ko'] as const) {
        assert.ok(f.title[loc].trim().length >= 2);
        assert.ok(f.summary[loc].trim().length >= 5);
      }
      assert.notEqual(parseRoute(f.targetWorkspaceRoute).name, 'not_found', `Invalid target route ${f.targetWorkspaceRoute}`);
    }
    assert.ok(getOnboardingFormBySlug('food-beverage-supplier')?.formId === 'OB12');
  });

  await test('2. Onboarding validation rejects bad emails, missing required fields & privilege keys', () => {
    const bad = validateOnboardingSubmission({ formId: 'OB03', applicantEmail: 'bad' }, 'submit');
    assert.equal(bad.ok, false);
    assert.ok(bad.errors.includes('INVALID_EMAIL'));
    assert.ok(bad.errors.includes('LEGAL_NAME_REQUIRED'));

    const ok = validateOnboardingSubmission(
      {
        formId: 'OB03',
        applicantEmail: 'owner@example.com',
        legalName: 'Cong ty Thu Nghiem ABC',
        taxId: '0312 345 678',
        payload: {
          primarySpecialty: 'Van phong pham',
          monthlyCapacity: '500 don/thang',
          serviceArea: 'TP.HCM',
          isPlatformAdmin: 'true',
          role: 'super_admin',
          verified: 'true',
        },
      },
      'submit'
    );
    assert.equal(ok.ok, true);
    assert.equal(ok.sanitized?.normalizedTaxId, '0312345678');
    assert.equal(ok.sanitized?.autoGrantsAdmin, false);
    assert.equal(ok.sanitized?.autoGrantsCommercial, false);
    assert.equal(ok.sanitized?.verificationProvenance, 'self_declared');
    assert.equal('isPlatformAdmin' in (ok.sanitized?.payload ?? {}), false);
    assert.equal('role' in (ok.sanitized?.payload ?? {}), false);
    assert.equal('verified' in (ok.sanitized?.payload ?? {}), false);
  });

  await test('3. Deduplication catches matching tax ID, email, and business slug', () => {
    const dup = detectOnboardingDuplicates(
      [{ id: 'app-1', normalizedTaxId: '0312345678', applicantEmail: 'a@example.com', businessSlug: 'abc-co' }],
      { normalizedTaxId: '0312-345-678', applicantEmail: 'a@example.com', businessSlug: 'abc-co' }
    );
    assert.equal(dup.hasDuplicate, true);
    assert.ok(dup.reasons.includes('tax_id'));
    assert.ok(dup.reasons.includes('email'));
    assert.ok(dup.reasons.includes('slug'));
  });

  await test('4. Verification workflow enforces platform_admin, MFA AAL2, evidence note & blocks self-approval', () => {
    const skipReview = canTransitionOnboardingStatus({
      from: 'submitted',
      to: 'approved',
      actorIsPlatformAdmin: true,
      actorMfaAal2: true,
      evidenceNote: 'Attempted skip',
    });
    assert.equal(skipReview.allowed, false);
    assert.equal(skipReview.reasonCode, 'INVALID_STATUS_TRANSITION');

    const nonAdmin = canTransitionOnboardingStatus({
      from: 'under_review',
      to: 'approved',
      actorIsPlatformAdmin: false,
      actorMfaAal2: true,
      evidenceNote: 'Looks good',
    });
    assert.equal(nonAdmin.allowed, false);
    assert.equal(nonAdmin.reasonCode, 'PLATFORM_ADMIN_REQUIRED');

    const aal1 = canTransitionOnboardingStatus({
      from: 'under_review',
      to: 'approved',
      actorIsPlatformAdmin: true,
      actorMfaAal2: false,
      evidenceNote: 'Looks good',
    });
    assert.equal(aal1.allowed, false);
    assert.equal(aal1.reasonCode, 'MFA_AAL2_REQUIRED');

    const selfApp = canTransitionOnboardingStatus({
      from: 'under_review',
      to: 'approved',
      actorIsPlatformAdmin: true,
      actorMfaAal2: true,
      actorUserId: 'u-1',
      ownerUserId: 'u-1',
      evidenceNote: 'Self approving',
    });
    assert.equal(selfApp.allowed, false);
    assert.equal(selfApp.reasonCode, 'SELF_APPROVAL_BLOCKED');

    const noEvidence = canTransitionOnboardingStatus({
      from: 'under_review',
      to: 'approved',
      actorIsPlatformAdmin: true,
      actorMfaAal2: true,
      actorUserId: 'admin-1',
      ownerUserId: 'u-2',
      evidenceNote: '',
    });
    assert.equal(noEvidence.allowed, false);
    assert.equal(noEvidence.reasonCode, 'REVIEW_EVIDENCE_REQUIRED');

    const allowed = canTransitionOnboardingStatus({
      from: 'under_review',
      to: 'approved',
      actorIsPlatformAdmin: true,
      actorMfaAal2: true,
      actorUserId: 'admin-1',
      ownerUserId: 'u-2',
      evidenceNote: 'Verified GPKD #0312345678 against registry',
    });
    assert.equal(allowed.allowed, true);
  });

  await test('5. Private verification document validator blocks wrong bucket, path traversal, executables & >10MB', () => {
    const badBucket = validateVerificationDocumentMeta({
      applicationId: 'app-1',
      storageBucket: 'public-product-media',
      storagePath: 'onboarding/gpkd.pdf',
      documentType: 'business_license',
      originalFilename: 'gpkd.pdf',
      mimeType: 'application/pdf',
      sizeBytes: 1024,
    });
    assert.equal(badBucket.ok, false);

    const traversal = validateVerificationDocumentMeta({
      applicationId: 'app-1',
      storageBucket: 'private-verification-docs',
      storagePath: '../secret/gpkd.pdf',
      documentType: 'business_license',
      originalFilename: 'gpkd.pdf',
      mimeType: 'application/pdf',
      sizeBytes: 1024,
    });
    assert.equal(traversal.ok, false);

    const exe = validateVerificationDocumentMeta({
      applicationId: 'app-1',
      storageBucket: 'private-verification-docs',
      storagePath: 'onboarding/payload.exe',
      documentType: 'business_license',
      originalFilename: 'payload.exe',
      mimeType: 'application/pdf',
      sizeBytes: 1024,
    });
    assert.equal(exe.ok, false);

    const ok = validateVerificationDocumentMeta({
      applicationId: 'app-1',
      storageBucket: 'private-verification-docs',
      storagePath: 'onboarding/ob03/gpkd.pdf',
      documentType: 'business_license',
      originalFilename: 'gpkd.pdf',
      mimeType: 'application/pdf',
      sizeBytes: 512000,
    });
    assert.equal(ok.ok, true);
  });

  await test('6. RFQ landed-cost calculation and Growth CRM real-only KPIs are deterministic', () => {
    const rfq = calculateRfqLandedCost({
      lines: [
        { sku: 'A', name: 'Coffee', quantity: 10, unitPrice: 200000 },
        { sku: 'B', name: 'Paper', quantity: 5, unitPrice: 100000 },
      ],
      taxRatePercent: 10,
      shippingAmount: 50000,
      discountAmount: 500000,
      validUntilIso: '2099-01-01T00:00:00.000Z',
    });
    assert.equal(rfq.subtotal, 2500000);
    assert.equal(rfq.discountAmount, 500000);
    assert.equal(rfq.taxAmount, 200000);
    assert.equal(rfq.totalLandedCost, 2250000);
    assert.equal(rfq.isValid, true);
    assert.equal(rfq.commercialSettlementActive, false);

    const emptyKpi = computeGrowthCrmKpis([]);
    assert.equal(emptyKpi.totalRecords, 0);
    assert.equal(emptyKpi.pipelineValueVnd, 0);
    assert.equal(emptyKpi.conversionRatePercent, null);
    assert.equal(emptyKpi.livePayoutEnabled, false);
  });

  await test('7. TIM Ecosystem Connect reports Not Configured honestly & all 16 commercial flags remain false', () => {
    const reg = resolveTimConnectRegistry({});
    assert.ok(reg.length >= 7);
    assert.ok(reg.every((s) => s.connectionState === 'not_configured'));
    const flags = getAllV24CommercialFlags();
    assert.equal(Object.keys(flags).length, 16);
    for (const [k, v] of Object.entries(flags)) {
      assert.equal(v, false, `Commercial flag ${k} must remain false`);
    }
  });

  await test('8. V24 API handlers enforce DEMO isolation, Production 401/403 MFA AAL2 fail-closed & document validation', async () => {
    const prevMode = process.env.APP_MODE;
    try {
      process.env.APP_MODE = 'DEMO_MODE';
      resetDemoOnboardingStoreForTests();

      const rForms = makeMockRes();
      await v24OnboardingHandler(makeMockReq('GET', '/api/v1/onboarding?view=forms'), rForms.res);
      assert.equal(rForms.getStatus(), 200);
      assert.equal(rForms.getJson().count, 20);

      const rDemoPost = makeMockRes();
      await v24OnboardingHandler(
        makeMockReq('POST', '/api/v1/onboarding', {
          formId: 'OB12',
          applicantEmail: 'roar-test@example.com',
          legalName: 'ROAR Test Fixture',
          taxId: '0999888777',
          submitMode: 'draft',
        }),
        rDemoPost.res
      );
      assert.equal(rDemoPost.getStatus(), 201);
      assert.equal(rDemoPost.getJson().simulated, true);

      const rBadDoc = makeMockRes();
      await v24OnboardingDocumentsHandler(
        makeMockReq('POST', '/api/v1/onboarding/documents', {
          applicationId: 'x',
          storagePath: '../evil.exe',
          originalFilename: 'evil.exe',
          mimeType: 'application/octet-stream',
          sizeBytes: 99999999,
        }),
        rBadDoc.res
      );
      assert.equal(rBadDoc.getStatus(), 400);

      const rEco = makeMockRes();
      v24EcosystemConnectHandler(makeMockReq('GET', '/api/v1/ecosystem/connect'), rEco.res);
      assert.equal(rEco.getStatus(), 200);
      assert.equal(rEco.getJson().connectedCount, 0);
      assert.equal(rEco.getJson().secretsExposed, false);

      // PRODUCTION_MODE unauthenticated -> 401
      process.env.APP_MODE = 'PRODUCTION_MODE';
      const rUnauth = makeMockRes();
      await v24OnboardingHandler(makeMockReq('GET', '/api/v1/onboarding'), rUnauth.res);
      assert.equal(rUnauth.getStatus(), 401);

      // PRODUCTION_MODE AAL1 admin review queue -> 403
      const userId = '11111111-1111-4111-8111-111111111111';
      const orgId = '22222222-2222-4222-8222-222222222222';
      setIdentityFetchForTests(async (input) => {
        const u = String(input);
        if (u.includes('/auth/v1/user')) {
          return new Response(JSON.stringify({ id: userId, email: 'a@b.test', factors: [] }), { status: 200 });
        }
        if (u.includes('/v14_user_profiles')) {
          return new Response(JSON.stringify([{ id: userId, email: 'a@b.test', full_name: 'Admin', status: 'active' }]), { status: 200 });
        }
        if (u.includes('/v14_organization_memberships')) {
          return new Response(JSON.stringify([{ id: 'm1', org_id: orgId, user_id: userId, role_code: 'super_admin', status: 'active' }]), { status: 200 });
        }
        if (u.includes('/v14_organizations')) {
          return new Response(JSON.stringify([{ id: orgId, slug: 'bizbox-platform', legal_name: 'BIZBOX', trading_name: 'BIZBOX', org_type: 'platform', verification_status: 'verified' }]), { status: 200 });
        }
        if (u.includes('/v14_roles')) {
          return new Response(JSON.stringify([{ code: 'super_admin', name_vi: 'Siêu quản trị', name_en: 'Super Admin', scope: 'platform', requires_mfa: true, permissions: ['*'] }]), { status: 200 });
        }
        return new Response('[]', { status: 404 });
      });
      const prevUrl = process.env.SUPABASE_URL;
      const prevAnon = process.env.SUPABASE_ANON_KEY;
      const prevSvc = process.env.SUPABASE_SERVICE_ROLE_KEY;
      const prevSign = process.env.SESSION_SIGNING_KEY;
      process.env.SUPABASE_URL = 'https://dknrnzxwgqkfdtscrqkv.supabase.co';
      process.env.SUPABASE_ANON_KEY = 'anon_test_only_not_real';
      process.env.SUPABASE_SERVICE_ROLE_KEY = 'sb_secret_test_only';
      process.env.SESSION_SIGNING_KEY = 'x'.repeat(48);
      const aal1Jwt = makeFakeJwt({ sub: userId, aal: 'aal1', role: 'authenticated', exp: Math.floor(Date.now() / 1000) + 3600 });
      const rAal1 = makeMockRes();
      await v24OnboardingHandler(
        makeMockReq('GET', '/api/v1/onboarding?view=review-queue', undefined, { authorization: `Bearer ${aal1Jwt}` }),
        rAal1.res
      );
      assert.equal(rAal1.getStatus(), 403);
      process.env.SUPABASE_URL = prevUrl;
      process.env.SUPABASE_ANON_KEY = prevAnon;
      process.env.SUPABASE_SERVICE_ROLE_KEY = prevSvc;
      process.env.SESSION_SIGNING_KEY = prevSign;
    } finally {
      setIdentityFetchForTests(null);
      if (prevMode === undefined) delete process.env.APP_MODE;
      else process.env.APP_MODE = prevMode;
    }
  });

  await test('9. Migration #15 SQL dry-run static audit: additive, RLS enabled, least privilege, zero DROP/GRANT ALL', () => {
    const sqlPath = path.resolve('supabase/migrations/20270101_v24_0_business_ecosystem_activation.sql');
    assert.ok(fs.existsSync(sqlPath), 'Migration #15 file must exist');
    const sql = fs.readFileSync(sqlPath, 'utf8');
    const active = sql.replace(/--.*$/gm, '');
    assert.ok(!/\bDROP\s+TABLE\b/i.test(active));
    assert.ok(!/\bTRUNCATE\b/i.test(active));
    assert.ok(!/\bGRANT\s+ALL\b/i.test(active));
    assert.ok(!/\bDISABLE\s+ROW\s+LEVEL\s+SECURITY\b/i.test(active));
    assert.ok((active.match(/ENABLE\s+ROW\s+LEVEL\s+SECURITY/gi) || []).length >= 6);
    assert.ok(sql.includes('v24_onboarding_applications'));
    assert.ok(sql.includes('v24_verification_documents'));
    assert.ok(sql.includes('v24_application_audit_logs'));
    assert.ok(sql.includes('v24_rfq_negotiation_events'));
    assert.ok(sql.includes('v24_growth_crm_records'));
    assert.ok(sql.includes('v24_ecosystem_connection_logs'));
  });

  await test('10. 5-language V24_I18N parity, new routes, ROAR Coffee isolation & preserved V23/GitHub safeguards', () => {
    const keysVi = Object.keys(V24_I18N.vi).sort();
    for (const loc of ['en', 'zh', 'ja', 'ko'] as const) {
      assert.deepEqual(Object.keys(V24_I18N[loc]).sort(), keysVi, `V24_I18N key drift in ${loc}`);
    }
    assert.equal(parseRoute('/onboarding').name, 'onboarding');
    assert.equal(parseRoute('/dang-ky-doanh-nghiep').name, 'onboarding');
    assert.equal(parseRoute('/onboarding/food-beverage-supplier').name, 'onboarding_form');
    assert.equal(parseRoute('/business-hub').name, 'business_hub');
    assert.equal(parseRoute('/gioi-thieu').name, 'about');
    assert.equal(parseRoute('/wiki').name, 'wiki');
    assert.equal(parseRoute('/help').name, 'help');
    assert.ok(ROAR_COFFEE_CUSTOMER_ZERO_STEPS.every((s) => s.isolatedDemoFixture && !s.touchesRealRoarRecord));

    const appTsx = fs.readFileSync(path.resolve('src/App.tsx'), 'utf8');
    assert.ok(appTsx.includes("import { isDemoMode } from './lib/runtimeMode';"));
    assert.ok(appTsx.includes('<CommercialLandingView />'));
    assert.ok(appTsx.includes('<BusinessWikiView />'));
    assert.ok(appTsx.includes('<HelpPageView />'));
    assert.ok(appTsx.includes('{isDemoMode() ? <AdminView /> : <AdminCenter30View />}'));
  });

  console.log(`\nV24.0 Verification Summary: ${passed} passed, ${failed} failed.`);
  if (failed > 0) process.exit(1);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
