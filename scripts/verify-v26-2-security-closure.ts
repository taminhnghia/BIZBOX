/**
 * BIZBOX 360 V26.2 — Final Security Closure Verification Suite
 *
 * Covers every finding closed by Migration #18:
 *  - Exact least-privilege ACL closure on all 17 V23/V24/V26 tables
 *  - v26_block_audit_mutation() EXECUTE revocation from PUBLIC/anon/auth/service_role
 *  - Live catalog queries in bizbox_v26_readiness_check() (no constant true flags)
 *  - Composite tenant-consistency FKs across revisions, domains, leads
 *  - DB & server-side independent reviewer enforcement on onboarding approvals
 *  - private-verification-docs bucket & storage.objects RLS policy checks
 *  - Consolidated dry-run (#14–#18) & post-rollback read-only SQL verification
 *  - 19/19 commercial flags strictly false & version/migration parity (26.2.0 / 18)
 */
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type { IncomingMessage, ServerResponse } from 'node:http';
import {
  BIZBOX_MIGRATIONS_COUNT,
  BIZBOX_RELEASE_LABEL,
  BIZBOX_VERSION_CORE,
} from '../src/lib/releaseInfo.ts';
import { getAllV26CommercialFlags } from '../src/lib/v26WebsiteFactoryEngine.ts';
import { canTransitionOnboardingStatus } from '../src/lib/v24OnboardingEngine.ts';
import { signSessionToken } from '../api/_shared/security.ts';
import { setV24OnboardingFetchForTests } from '../api/_shared/v24OnboardingStore.ts';
import onboardingHandler from '../api/v1/onboarding/index.ts';

let passed = 0;
async function check(name: string, fn: () => void | Promise<void>) {
  await fn();
  passed += 1;
  console.log(`PASS [${passed}] ${name}`);
}

const TABLES_RW = [
  'v23_business_interest_leads',
  'v23_ecosystem_org_links',
  'v23_ecosystem_memberships',
  'v24_onboarding_applications',
  'v24_verification_documents',
  'v24_rfq_negotiation_events',
  'v24_growth_crm_records',
  'v26_business_websites',
  'v26_website_domains',
  'v26_website_leads',
  'v26_website_entitlements',
  'v26_nexo_org_connections',
];

const TABLES_APPEND_ONLY = [
  'v23_ecosystem_events',
  'v24_application_audit_logs',
  'v24_ecosystem_connection_logs',
  'v26_website_revisions',
  'v26_website_audit_logs',
];

const HISTORICAL_HASHES: Record<string, string> = {
  'supabase/migrations/20261231_v23_0_commercial_membership.sql':
    '159123085d131aeade2a4019704aeb70dc788f753d97d1e1ed1dbe8d959592ee',
  'supabase/migrations/20270101_v24_0_business_ecosystem_activation.sql':
    'b8b61a45ce75421dd902868dbf5e879f65bc9410a5b1bf15284f81b16339923e',
  'supabase/migrations/20270102_v25_0_customer_zero_hardening.sql':
    '60d18ec8f63ee3e10bd6406ede19746f6384bd65b4b5dc97494afc9d8575cba6',
  'supabase/migrations/20270103_v26_0_website_factory_nexo.sql':
    'bdb9c555ea9c719a1fc36bf13f2d2da70febd6dc624bb6372106675fe1f98526',
};

function makeMockReq(opts: {
  method: string;
  url: string;
  headers?: Record<string, string>;
  body?: unknown;
}): IncomingMessage {
  const req = {
    method: opts.method,
    url: opts.url,
    headers: opts.headers ?? {},
    body: opts.body,
    socket: { remoteAddress: '127.0.0.1' },
  };
  return req as unknown as IncomingMessage;
}

function makeMockRes() {
  const r = {
    statusCode: 200,
    headers: {} as Record<string, string>,
    body: '',
    setHeader(k: string, v: string) {
      this.headers[k.toLowerCase()] = v;
    },
    end(chunk?: string) {
      if (chunk) this.body += chunk;
    },
  };
  return r;
}

async function main() {
  console.log('\n=== BIZBOX 360 V26.2 Final Security Closure Verification Suite ===\n');

  await check('1. Version parity (26.2.0 / V26.2 / 18 migrations) & all 19 commercial flags locked false', () => {
    const pkg = JSON.parse(fs.readFileSync('package.json', 'utf8')) as { version: string };
    assert.equal(pkg.version, '26.2.0');
    assert.equal(BIZBOX_VERSION_CORE, '26.2.0');
    assert.equal(BIZBOX_RELEASE_LABEL, 'V26.2');
    assert.equal(BIZBOX_MIGRATIONS_COUNT, 18);
    const sqlFiles = fs.readdirSync('supabase/migrations').filter((f) => f.endsWith('.sql'));
    assert.equal(sqlFiles.length, 18);

    const flags = getAllV26CommercialFlags();
    assert.equal(Object.keys(flags).length, 19);
    for (const [k, v] of Object.entries(flags)) {
      assert.equal(v, false, `Commercial flag ${k} must remain false`);
    }
  });

  await check('2. Historical migrations #14–#17 are completely unmodified (SHA-256 intact)', () => {
    for (const [relPath, expectedSha] of Object.entries(HISTORICAL_HASHES)) {
      const actual = crypto.createHash('sha256').update(fs.readFileSync(relPath)).digest('hex');
      assert.equal(actual, expectedSha, `Historical migration modified: ${relPath}`);
    }
  });

  const m18 = fs.readFileSync('supabase/migrations/20270104_v26_2_final_security_closure.sql', 'utf8');

  await check('3. Migration #18 is additive, non-destructive, and has zero embedded tx control', () => {
    const codeLines = m18.split(/\r?\n/).filter((l) => !l.trim().startsWith('--'));
    for (const line of codeLines) {
      assert.ok(!/\bDROP\s+TABLE\b/i.test(line), `Unexpected DROP TABLE: ${line}`);
      assert.ok(!/\bTRUNCATE\s+TABLE\b/i.test(line), `Unexpected TRUNCATE TABLE: ${line}`);
      assert.ok(!/\b(COMMIT|ROLLBACK|SAVEPOINT|START\s+TRANSACTION|BEGIN\s*;)\b/i.test(line), `Unexpected tx control: ${line}`);
    }
  });

  await check('4. Migration #18 revokes excess service_role grants and restores exact least privilege on all 17 tables', () => {
    assert.equal(TABLES_RW.length + TABLES_APPEND_ONLY.length, 17);
    for (const tbl of TABLES_RW) {
      assert.match(m18, new RegExp(`REVOKE ALL ON TABLE public\\.${tbl}\\s+FROM PUBLIC, anon, authenticated, service_role;`), `Missing REVOKE ALL on ${tbl}`);
      assert.match(m18, new RegExp(`GRANT SELECT, INSERT, UPDATE\\s+ON TABLE public\\.${tbl}\\s+TO service_role;`), `Missing RW GRANT on ${tbl}`);
      assert.match(m18, new RegExp(`ALTER TABLE public\\.${tbl}\\s+ENABLE ROW LEVEL SECURITY;`), `Missing RLS on ${tbl}`);
    }
    for (const tbl of TABLES_APPEND_ONLY) {
      assert.match(m18, new RegExp(`REVOKE ALL ON TABLE public\\.${tbl}\\s+FROM PUBLIC, anon, authenticated, service_role;`), `Missing REVOKE ALL on ${tbl}`);
      assert.match(m18, new RegExp(`GRANT SELECT, INSERT\\s+ON TABLE public\\.${tbl}\\s+TO service_role;`), `Missing append-only GRANT on ${tbl}`);
      assert.match(m18, new RegExp(`ALTER TABLE public\\.${tbl}\\s+ENABLE ROW LEVEL SECURITY;`), `Missing RLS on ${tbl}`);
    }
    const m18Code = m18.split(/\r?\n/).filter((l) => !l.trim().startsWith('--')).join('\n');
    assert.ok(!/\bGRANT\s+ALL\b/i.test(m18Code), 'Migration #18 must never use GRANT ALL');
    assert.ok(!/\bGRANT\b[^;]*\b(DELETE|TRUNCATE|REFERENCES|TRIGGER|MAINTAIN)\b/i.test(m18Code), 'Migration #18 must not grant destructive privileges');
  });

  await check('5. Migration #18 hardens v26_block_audit_mutation() & replaces hardcoded readiness booleans with catalog checks', () => {
    assert.ok(m18.includes('REVOKE ALL ON FUNCTION public.v26_block_audit_mutation() FROM PUBLIC, anon, authenticated, service_role;'));
    assert.ok(m18.includes('REVOKE ALL ON FUNCTION public.bizbox_v26_readiness_check() FROM PUBLIC, anon, authenticated;'));
    assert.ok(m18.includes('GRANT EXECUTE ON FUNCTION public.bizbox_v26_readiness_check() TO service_role;'));
    assert.ok(!m18.includes("'rls_expected', true"));
    assert.ok(!m18.includes("'auto_publish_locked_false', true"));
    assert.ok(!m18.includes("'live_billing_locked_false', true"));
    assert.ok(!m18.includes("'live_sync_locked_false', true"));
    assert.ok(m18.includes('MAINTAIN'));
    assert.ok(m18.includes('pg_policies'));
    assert.ok(m18.includes('pg_constraint'));
  });

  await check('6. Migration #18 enforces DB-level tenant composite FKs and independent reviewer guard', () => {
    for (const c of [
      'uq_v26_websites_id_org',
      'fk_v26_revisions_website_org',
      'fk_v26_domains_website_org',
      'fk_v26_leads_website_org',
      'chk_v26_2_independent_reviewer',
    ]) {
      assert.ok(m18.includes(c), `Missing constraint ${c}`);
    }
  });

  await check('7. Server-side canTransitionOnboardingStatus enforces independent reviewer rules', () => {
    const missingReviewer = canTransitionOnboardingStatus({
      from: 'under_review',
      to: 'approved',
      actorIsPlatformAdmin: true,
      actorMfaAal2: true,
      actorUserId: '',
      ownerUserId: '11111111-1111-4111-8111-111111111111',
      evidenceNote: 'Verified license document',
    });
    assert.equal(missingReviewer.allowed, false);
    assert.equal(missingReviewer.reasonCode, 'REVIEWER_REQUIRED');

    const selfApproval = canTransitionOnboardingStatus({
      from: 'under_review',
      to: 'approved',
      actorIsPlatformAdmin: true,
      actorMfaAal2: true,
      actorUserId: '11111111-1111-4111-8111-111111111111',
      ownerUserId: '11111111-1111-4111-8111-111111111111',
      evidenceNote: 'Verified license document',
    });
    assert.equal(selfApproval.allowed, false);
    assert.equal(selfApproval.reasonCode, 'SELF_APPROVAL_BLOCKED');

    const validIndependent = canTransitionOnboardingStatus({
      from: 'under_review',
      to: 'approved',
      actorIsPlatformAdmin: true,
      actorMfaAal2: true,
      actorUserId: '22222222-2222-4222-8222-222222222222',
      ownerUserId: '11111111-1111-4111-8111-111111111111',
      evidenceNote: 'Verified license document',
    });
    assert.equal(validIndependent.allowed, true);
  });

  await check('8. PATCH /api/v1/onboarding rejects non-UUID reviewer actorId in PRODUCTION_MODE', async () => {
    const prevMode = process.env.APP_MODE;
    const prevUrl = process.env.SUPABASE_URL;
    const prevKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    const prevSecret = process.env.SESSION_SIGNING_SECRET;
    process.env.APP_MODE = 'PRODUCTION_MODE';
    process.env.SUPABASE_URL = 'https://mock-v26-2.supabase.co';
    process.env.SUPABASE_SERVICE_ROLE_KEY = 'mock-service-role-key';
    process.env.SESSION_SIGNING_SECRET = 'mock-v26-2-signing-secret-32chars-min';
    const appId = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
    const ownerId = '11111111-1111-4111-8111-111111111111';

    setV24OnboardingFetchForTests(async (input: Parameters<typeof fetch>[0]) => {
      const u = String(input);
      if (u.includes('/v24_onboarding_applications')) {
        return new Response(JSON.stringify([{
          id: appId,
          idempotency_key: 'idem-1',
          owner_user_id: ownerId,
          form_id: 'OB01',
          form_slug: 'buyer',
          applicant_email: 'owner@example.vn',
          workflow_status: 'under_review',
          verification_provenance: 'self_declared',
          is_demo: false,
        }]), { status: 200, headers: { 'Content-Type': 'application/json' } });
      }
      return new Response(JSON.stringify({}), { status: 201, headers: { 'Content-Type': 'application/json' } });
    });

    try {
      const nonUuidAdminToken = signSessionToken({
        actorId: 'not-a-valid-uuid',
        orgId: '00000000-0000-4000-8000-000000000001',
        role: 'platform_admin',
        aal: 'aal2',
      });
      const res = makeMockRes();
      await onboardingHandler(
        makeMockReq({
          method: 'PATCH',
          url: '/api/v1/onboarding',
          headers: { authorization: `Bearer ${nonUuidAdminToken}` },
          body: { id: appId, workflowStatus: 'approved', reviewNote: 'Verified evidence OK' },
        }),
        res as unknown as ServerResponse
      );
      assert.equal(res.statusCode, 403);
      const data = JSON.parse(res.body) as { code: string };
      assert.equal(data.code, 'INVALID_REVIEWER_ID');
    } finally {
      setV24OnboardingFetchForTests(null);
      if (prevMode === undefined) delete process.env.APP_MODE; else process.env.APP_MODE = prevMode;
      if (prevUrl === undefined) delete process.env.SUPABASE_URL; else process.env.SUPABASE_URL = prevUrl;
      if (prevKey === undefined) delete process.env.SUPABASE_SERVICE_ROLE_KEY; else process.env.SUPABASE_SERVICE_ROLE_KEY = prevKey;
      if (prevSecret === undefined) delete process.env.SESSION_SIGNING_SECRET; else process.env.SESSION_SIGNING_SECRET = prevSecret;
    }
  });

  await check('9. private-verification-docs storage policies in V19.1 contain zero anon/PUBLIC access', () => {
    const v19 = fs.readFileSync('supabase/migrations/20261226_bizbox_v19_1_rls_and_storage_hardening.sql', 'utf8');
    assert.ok(v19.includes('CREATE POLICY storage_private_verif_select ON storage.objects'));
    assert.ok(v19.includes('CREATE POLICY storage_private_verif_insert ON storage.objects'));
    assert.ok(v19.includes('CREATE POLICY storage_private_verif_delete ON storage.objects'));
    const slice = v19.slice(v19.indexOf('storage_private_verif_select'), v19.indexOf('storage_private_fin_select'));
    assert.ok(!/TO\s+anon\b/i.test(slice), 'Must not grant storage policy to anon');
    assert.ok(!/TO\s+public\b/i.test(slice), 'Must not grant storage policy to public');
    assert.ok(!/FOR\s+UPDATE\b/i.test(slice), 'private-verification-docs should not allow arbitrary UPDATE');
  });

  await check('10. Consolidated dry-run #14–#18 SQL and post-rollback read-only check are valid & safe', () => {
    const dryRun = fs.readFileSync('BIZBOX_V26_2_DRY_RUN_14_18.sql', 'utf8');
    assert.ok(/^BEGIN;\s*$/m.test(dryRun));
    assert.ok(dryRun.includes("SET LOCAL lock_timeout = '5s';"));
    assert.ok(dryRun.includes("SET LOCAL statement_timeout = '60s';"));
    assert.ok(dryRun.trimEnd().endsWith('ROLLBACK;'));
    const commitLines = dryRun.split('\n').filter((l) => !l.trim().startsWith('--') && /\bCOMMIT\s*;/i.test(l));
    assert.equal(commitLines.length, 0);

    let last = -1;
    for (const mPath of [
      ...Object.keys(HISTORICAL_HASHES),
      'supabase/migrations/20270104_v26_2_final_security_closure.sql',
    ]) {
      const idx = dryRun.indexOf(fs.readFileSync(mPath, 'utf8'));
      assert.ok(idx > last, `Missing or out-of-order verbatim migration: ${mPath}`);
      last = idx;
    }

    const postCheck = fs.readFileSync('BIZBOX_V26_2_POST_ROLLBACK_CHECK.sql', 'utf8');
    const pcLines = postCheck.split('\n').filter((l) => !l.trim().startsWith('--'));
    for (const l of pcLines) {
      assert.ok(!/\b(INSERT|UPDATE|DELETE|DROP|ALTER|CREATE|TRUNCATE|GRANT|REVOKE|COMMIT|ROLLBACK|BEGIN)\b/i.test(l), `Post-rollback check must be read-only: ${l}`);
    }
  });

  console.log(`\n✅ V26.2 Final Security Closure suite PASSED: ${passed}/10`);
}

main().catch((err) => {
  console.error('❌ V26.2 verification failed:', err);
  process.exit(1);
});
