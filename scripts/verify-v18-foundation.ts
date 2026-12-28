/**
 * BIZBOX 360 V19.1.0 — Production Foundation, Security, Payment & Integration Verification Suite
 * Clearly labeled MOCK / UNIT / CONTRACT checks (NOT live external service tests).
 *
 * Usage: npx tsx scripts/verify-v18-foundation.ts
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import type { IncomingMessage } from 'node:http';
import {
  refreshSupabaseSession,
  revokeSupabaseSession,
  verifySupabaseAccessToken,
  V14_AUTH_SQL_BLUEPRINTS,
} from '../api/_shared/supabaseAdapter.ts';
import {
  assertOrderOwnershipForPayment,
  generateUniquePayosOrderCode,
  reconcilePayosWebhookAmount,
  recordWebhookEventDurable,
  signPayosData,
  V14_PAYMENT_SQL_BLUEPRINTS,
  verifyPayosWebhookSignature,
  type DurableSqlRunner,
} from '../api/_shared/payosAdapter.ts';
import {
  buildIntegrationRegistry,
  testIntegrationConnection,
  toCanonicalIntegrationStatus,
  toV19IntegrationStatus,
} from '../api/_shared/integrationRegistry.ts';
import { authorizeAction, resolveRequestSession, signSessionToken, verifySessionToken } from '../api/_shared/security.ts';
import { getDurablePersistenceBundle, getV122DomainRepository } from '../api/_shared/durableStores.ts';
import { getVersionPayload } from '../api/_shared/platformInfo.ts';
import { dispatchTransactionalEmail } from '../api/_shared/emailAdapter.ts';
import { BRAND_ENCYCLOPEDIA } from '../src/data/businessUniverseEntities.ts';
import { SUPPLIER_CLASSIFICATIONS } from '../src/lib/b2bCommerceEngine.ts';

let passed = 0;
let failed = 0;

async function check(name: string, fn: () => void | Promise<void>) {
  try {
    await fn();
    passed += 1;
    console.log(`PASS [V18]: ${name}`);
  } catch (err) {
    failed += 1;
    console.error(`FAIL [V18]: ${name} -> ${err instanceof Error ? err.message : String(err)}`);
  }
}

async function run() {
  // 1. Auth fail-closed checks (unconfigured Supabase)
  await check('Supabase Auth verify/refresh/revoke fail closed when unconfigured', async () => {
    const emptyEnv = {} as NodeJS.ProcessEnv;
    const v = await verifySupabaseAccessToken('fake-token', emptyEnv);
    assert.equal(v.ok, false);
    assert.equal(v.status, 503);
    const r = await refreshSupabaseSession('fake-refresh', emptyEnv);
    assert.equal(r.ok, false);
    assert.equal(r.status, 503);
    const o = await revokeSupabaseSession('fake-token', emptyEnv);
    assert.equal(o.ok, false);
    assert.equal(o.status, 503);
    assert.ok(V14_AUTH_SQL_BLUEPRINTS.checkOrgMembership.includes('v14_organization_memberships'));
  });

  // 2. Non-demo session isolation — never falls back to demo or trusts forged headers
  await check('Non-demo session rejects forged headers and invalid Bearer tokens', () => {
    const prev = process.env.APP_MODE;
    process.env.APP_MODE = 'PRODUCTION_MODE';
    try {
      const noAuth = { headers: { 'x-bizbox-org-id': 'org-victim', 'x-bizbox-demo-role': 'platform_admin' } } as unknown as IncomingMessage;
      assert.equal(resolveRequestSession(noAuth), null);
      const badAuth = { headers: { authorization: 'Bearer invalid.token.here' } } as unknown as IncomingMessage;
      assert.equal(resolveRequestSession(badAuth), null);
      assert.equal(verifySessionToken('tampered.signature'), null);
    } finally {
      if (prev === undefined) delete process.env.APP_MODE;
      else process.env.APP_MODE = prev;
    }
  });

  // 3. Tenant isolation & cross-organization RBAC denial
  await check('Tenant isolation denies cross-organization access (403) and enforces order ownership', () => {
    const tok = signSessionToken({ actorId: 'user-a', orgId: 'org-a', role: 'org_admin' });
    const session = verifySessionToken(tok);
    assert.ok(session);
    assert.equal(authorizeAction(session, 'order:create', 'org-a').allowed, true);
    const cross = authorizeAction(session, 'order:create', 'org-b');
    assert.equal(cross.allowed, false);
    assert.equal(cross.status, 403);
    const payCross = assertOrderOwnershipForPayment({ orderOrgId: 'org-b', sessionOrgId: 'org-a', sessionRole: 'buyer' });
    assert.equal(payCross.allowed, false);
    assert.equal(payCross.status, 403);
    const payOwn = assertOrderOwnershipForPayment({ orderOrgId: 'org-a', sessionOrgId: 'org-a', sessionRole: 'buyer' });
    assert.equal(payOwn.allowed, true);
    const payAdmin = assertOrderOwnershipForPayment({ orderOrgId: 'org-b', sessionOrgId: 'org-a', sessionRole: 'platform_admin' });
    assert.equal(payAdmin.allowed, true);
  });

  // 4. PayOS HMAC signature verification + tampered amount reconciliation
  await check('PayOS verifies valid HMAC, rejects invalid HMAC, and catches AMOUNT_MISMATCH', () => {
    const secret = 'test-only-payos-checksum-key-not-real';
    const data = { orderCode: 123456, amount: 9700000, reference: 'REF001', description: 'BIZBOX' };
    const sig = signPayosData(data, secret);
    assert.equal(verifyPayosWebhookSignature({ code: '00', desc: 'success', data, signature: sig }, secret).ok, true);
    const tampered = { ...data, amount: 1000 };
    assert.equal(verifyPayosWebhookSignature({ code: '00', desc: 'success', data: tampered, signature: sig }, secret).ok, false);
    assert.equal(reconcilePayosWebhookAmount(9700000, 9700000).ok, true);
    const mismatch = reconcilePayosWebhookAmount(1000, 9700000);
    assert.equal(mismatch.ok, false);
    assert.equal(mismatch.reason, 'AMOUNT_MISMATCH');
    const zeroAmt = reconcilePayosWebhookAmount(0, 9700000);
    assert.equal(zeroAmt.ok, false);
    assert.equal(zeroAmt.reason, 'INVALID_WEBHOOK_AMOUNT');
  });

  // 5. Unique deterministic PayOS orderCode
  await check('generateUniquePayosOrderCode produces deterministic safe positive integers', () => {
    const c1 = generateUniquePayosOrderCode('ord-uuid-001');
    const c2 = generateUniquePayosOrderCode('ord-uuid-001');
    const c3 = generateUniquePayosOrderCode('ord-uuid-002');
    assert.equal(c1, c2);
    assert.notEqual(c1, c3);
    assert.ok(Number.isSafeInteger(c1) && c1 > 0);
  });

  // 6. Durable PostgreSQL webhook deduplication contract (mock SQL runner simulating UNIQUE constraint)
  await check('Durable webhook ledger rejects duplicate (provider, event_id) replays', async () => {
    const seen = new Set<string>();
    const mockDb: DurableSqlRunner = {
      async query(sql, params) {
        assert.ok(sql.includes('v14_webhook_events'));
        assert.ok(sql.includes('ON CONFLICT'));
        const key = `${String(params[0])}:${String(params[1])}`;
        if (seen.has(key)) return { rows: [] };
        seen.add(key);
        return { rows: [{ id: 'mock-uuid-1' }] as unknown as never[] };
      },
    };
    const first = await recordWebhookEventDurable(mockDb, {
      provider: 'payos',
      eventId: '123456:REF001',
      signatureValid: true,
      rawPayload: '{"code":"00"}',
    });
    const second = await recordWebhookEventDurable(mockDb, {
      provider: 'payos',
      eventId: '123456:REF001',
      signatureValid: true,
      rawPayload: '{"code":"00"}',
    });
    assert.equal(first.duplicate, false);
    assert.equal(second.duplicate, true);
    assert.ok(V14_PAYMENT_SQL_BLUEPRINTS.markPaymentAndOrderPaidAtomic.includes('verified_server_side = TRUE'));
  });

  // 7. Durable DB stores fail closed outside DEMO_MODE
  await check('Durable transaction/deletion/domain repositories fail closed outside DEMO_MODE', async () => {
    const bundle = getDurablePersistenceBundle('CONNECTED_STAGING');
    assert.equal(bundle.durability, 'postgres_durable');
    await assert.rejects(() => bundle.transactionStore.listByOrg('org-x'), /DATABASE_UNAVAILABLE/);
    const domain = getV122DomainRepository('PRODUCTION_MODE');
    assert.equal(domain.failClosedOutsideDemo, true);
    await assert.rejects(() => domain.queryOrThrow('insertCommerceRfq', []), /DATABASE_UNAVAILABLE/);
  });

  // 8. Integration Control Center canonical 5 statuses & zero false CONNECTED
  await check('Integration Control never reports CONNECTED solely from env vars and exposes zero secrets', async () => {
    const fakeEnv = {
      APP_MODE: 'CONNECTED_STAGING',
      SENTRY_DSN: 'https://fake@sentry.invalid/123',
      TURNSTILE_SITE_KEY: 'test-site',
      TURNSTILE_SECRET_KEY: 'test-secret',
    } as NodeJS.ProcessEnv;
    const cards = buildIntegrationRegistry(fakeEnv);
    const sentry = cards.find((c) => c.key === 'sentry');
    const supabase = cards.find((c) => c.key === 'supabase-database');
    const gemini = cards.find((c) => c.key === 'gemini');
    assert.ok(sentry && supabase && gemini);
    assert.equal(sentry.canonicalStatus, 'CONFIGURED'); // NOT CONNECTED!
    assert.equal(sentry.v19Status, 'CONFIGURED_UNVERIFIED');
    assert.equal(supabase.canonicalStatus, 'NOT_CONFIGURED');
    assert.equal(supabase.v19Status, 'NOT_CONFIGURED');
    assert.equal(gemini.canonicalStatus, 'DISABLED');
    assert.equal(gemini.v19Status, 'DISABLED');
    const serialized = JSON.stringify(cards);
    assert.ok(!serialized.includes('test-secret'));
    assert.ok(!serialized.includes('fake@sentry.invalid'));
    assert.equal(toCanonicalIntegrationStatus('verification_pending'), 'CONFIGURED');
    assert.equal(toCanonicalIntegrationStatus('restricted'), 'DISABLED');
    assert.equal(toV19IntegrationStatus('connection_failed'), 'FAILED');
    assert.equal(toV19IntegrationStatus('verification_pending'), 'CONFIGURED_UNVERIFIED');
    const ping = await testIntegrationConnection('sentry', fakeEnv);
    assert.notEqual(ping.status, 'connected');
  });

  // 9. Payment failure / service disconnect returns honest failure
  await check('Integration test returns connection_failed on unknown key and not_configured on missing env', async () => {
    const unknown = await testIntegrationConnection('nonexistent-service', {} as NodeJS.ProcessEnv);
    assert.equal(unknown.ok, false);
    assert.equal(unknown.status, 'connection_failed');
    const missing = await testIntegrationConnection('supabase-database', {} as NodeJS.ProcessEnv);
    assert.equal(missing.ok, false);
    assert.equal(missing.status, 'not_configured');
  });

  // 10. V22.3.1 non-sensitive version metadata endpoint contract
  await check('Version endpoint returns non-sensitive release metadata for all 3 modes', () => {
    const demo = getVersionPayload({ APP_MODE: 'DEMO_MODE' });
    assert.equal(demo.version, '22.3.1-demo');
    assert.equal(demo.coreVersion, '22.3.1');
    assert.equal(demo.releaseLabel, 'V22.3.1');
    assert.equal(demo.releaseStage, 'DEMO_RELEASE_READY');
    assert.equal(demo.nodeEngine, '22.x');
    assert.equal(demo.migrationsCount, 12);
    assert.equal(demo.secretsExposed, false);
    assert.equal(demo.featureFlagsEnabledCount, 0);
    const staging = getVersionPayload({ APP_MODE: 'CONNECTED_STAGING', SESSION_SIGNING_KEY: 'x'.repeat(40), STAGING_DATABASE_URL: 'postgres://fake' });
    assert.equal(staging.version, '22.3.1-staging');
    assert.equal(staging.releaseStage, 'CONNECTED_STAGING');
    assert.ok(!JSON.stringify(staging).includes('postgres://fake'));
    assert.ok(!JSON.stringify(staging).includes('xxxxxxxx'));
    const prod = getVersionPayload({ APP_MODE: 'PRODUCTION_MODE', SESSION_SIGNING_KEY: 'y'.repeat(40), DATABASE_URL: 'postgres://prod', APP_URL: 'https://example.invalid' });
    assert.equal(prod.version, '22.3.1');
    assert.equal(prod.releaseStage, 'PRODUCTION');
  });

  // 11. Pilot merchant guard: ROAR Coffee must stay PENDING_VERIFICATION / unverified
  await check('Pilot merchant ROAR Coffee remains PENDING_VERIFICATION and mallVerified: false', () => {
    const roar = BRAND_ENCYCLOPEDIA.find((b) => b.id === 'brand-roar-coffee');
    assert.ok(roar);
    assert.equal(roar.classification, 'PENDING_VERIFICATION');
    assert.equal(roar.mallVerified, false);
  });

  // 12. Supplier class separation & Integration Control envScope accuracy
  await check('Supplier classes separate manufacturers from traders and Integration Control tags envScope accurately', () => {
    assert.ok(SUPPLIER_CLASSIFICATIONS.includes('original_manufacturer'));
    assert.ok(SUPPLIER_CLASSIFICATIONS.includes('trading_company'));
    assert.equal(SUPPLIER_CLASSIFICATIONS.length, 8);
    const cards = buildIntegrationRegistry({});
    const db = cards.find((c) => c.key === 'supabase-database');
    const auth = cards.find((c) => c.key === 'supabase-auth');
    const ga = cards.find((c) => c.key === 'google-analytics');
    assert.equal(db?.envScope, 'server_only');
    assert.equal(auth?.envScope, 'mixed');
    assert.equal(ga?.envScope, 'client_public');
  });

  // 13. V19.1 email DEMO_MODE suppression guard
  await check('Resend email adapter suppresses real outbound sends during DEMO_MODE', async () => {
    const res = await dispatchTransactionalEmail({
      to: 'test@example.invalid',
      template: 'order_confirmation',
      locale: 'vi',
      env: { APP_MODE: 'DEMO_MODE', EMAIL_PROVIDER: 'resend', RESEND_API_KEY: 're_fake_key', EMAIL_FROM: 'noreply@example.invalid' },
    });
    assert.equal(res.ok, false);
    assert.equal(res.status, 'queued_demo_suppressed');
    assert.equal(res.error, 'DEMO_MODE_EMAIL_SUPPRESSED');
  });

  // 14. V19.1 static SQL migration hardening check (non-destructive, UUID cast, search_path, 3 storage buckets)
  await check('V19.1 SQL migration is non-destructive, fixes V11 UUID=TEXT, sets search_path, and covers 3 buckets', () => {
    const v11 = fs.readFileSync(path.join(process.cwd(), 'supabase/migrations/20261223_bizbox_v11_schema.sql'), 'utf8');
    const v19 = fs.readFileSync(path.join(process.cwd(), 'supabase/migrations/20261226_bizbox_v19_1_rls_and_storage_hardening.sql'), 'utf8');
    const activeLines = v19
      .split('\n')
      .filter((l) => !l.trim().startsWith('--'))
      .join('\n');
    assert.ok(!/\bDROP\s+TABLE\b/i.test(activeLines), 'V19.1 migration must not contain DROP TABLE');
    assert.ok(!/\bTRUNCATE\b/i.test(activeLines), 'V19.1 migration must not contain TRUNCATE');
    assert.ok(!/\bDISABLE\s+ROW\s+LEVEL\s+SECURITY\b/i.test(activeLines), 'V19.1 migration must not disable RLS');
    assert.ok(v11.includes('org_id::text = public.bizbox_current_org_id()'), 'V11 must cast audit_logs.org_id::text');
    assert.ok(v11.includes("-> 'app_metadata' ->> 'bizbox_role'"), 'V11 must read app_metadata, not top-level role');
    assert.ok(v19.includes('org_id::text = public.bizbox_current_org_id()'), 'V19.1 must cast audit_logs.org_id::text');
    assert.ok(v19.includes("SET search_path = ''"), 'V19.1 SECURITY DEFINER helpers must set empty search_path');
    assert.ok(v19.includes('public-product-media'), 'Missing public-product-media storage policy');
    assert.ok(v19.includes('private-verification-docs'), 'Missing private-verification-docs storage policy');
    assert.ok(v19.includes('private-financial-docs'), 'Missing private-financial-docs storage policy');
    assert.ok(v19.includes("CHECK (preferred_locale IN ('vi', 'en', 'zh', 'ja', 'ko'))"), 'V19.1 must add ko locale');
  });

  // 15. V19.2 single authoritative SQL file & staging example check
  await check('V19.2 BIZBOX_FINAL_SECURITY.sql revokes PUBLIC/anon execute, avoids GUCs, and keeps staging template secret-free', () => {
    const sql = fs.readFileSync(path.join(process.cwd(), 'BIZBOX_FINAL_SECURITY.sql'), 'utf8');
    const active = sql
      .split('\n')
      .filter((l) => !l.trim().startsWith('--'))
      .join('\n');
    assert.ok(!/\bDROP\s+TABLE\b|\bTRUNCATE\b|\bDISABLE\s+ROW\s+LEVEL\s+SECURITY\b|\bDELETE\s+FROM\b/i.test(active));
    assert.ok(!/current_setting\s*\(\s*'app\./i.test(active), 'Must not rely on app.* session GUCs');
    assert.ok(!/user_metadata/i.test(active), 'Must never trust client-editable user_metadata');
    assert.ok(active.includes('REVOKE ALL ON FUNCTION public.bizbox_current_org_id() FROM anon'));
    assert.ok(active.includes('bizbox_is_active_member_of_org'));
    assert.ok(active.includes('bizbox_guard_privileged_columns'));
    assert.ok(active.includes("NOT LIKE '%..%'"));
    const stagingExample = fs.readFileSync(path.join(process.cwd(), 'BIZBOX-staging.env.example'), 'utf8');
    assert.ok(stagingExample.includes('FEATURE_LIVE_PAYMENTS=false'));
    assert.ok(stagingExample.includes('APP_MODE=CONNECTED_STAGING'));
  });

  console.log(`\nV19.1.0 Production Foundation Verification (MOCK/UNIT/CONTRACT): ${passed} passed, ${failed} failed.`);
  process.exit(failed > 0 ? 1 : 0);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
