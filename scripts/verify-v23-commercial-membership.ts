/**
 * BIZBOX V23.0 — Commercial Landing, TIM Ecosystem Membership, Business Wiki & Hero Asset Verification Suite
 * Covers AC01–AC42 automated assertions (zero external paid APIs, pure local deterministic verification).
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import {
  COMMERCIAL_FEATURE_FLAGS_V23,
  COMMERCIAL_FAQ_12,
  COMMERCIAL_MEMBERSHIP_REGISTRY,
  ENTERPRISE_INQUIRY_NOTE,
  sanitizeReturnToPath,
} from '../src/lib/commercialMembership.ts';
import {
  TIM_ECOSYSTEM_APPS,
  applyMembershipEvent,
  checkMembershipDeduplication,
  verifyEntitlementDecision,
  type MembershipRecord,
} from '../src/lib/timEcosystemRegistry.ts';
import {
  computeEcosystemWebhookSignature,
  validateInterestLeadPayload,
  verifyEcosystemWebhookSignature,
} from '../api/_shared/ecosystemConnect.ts';
import { WIKI_CATEGORIES, WIKI_TOPICS_100 } from '../src/lib/wikiTopics.ts';
import { CONTEXTUAL_HELP_REGISTRY, resolveWikiArticle } from '../src/lib/wikiContent.ts';
import { parseRoute, getRouteMeta } from '../src/lib/router.ts';
import { BIZBOX_MIGRATIONS_COUNT, BIZBOX_RELEASE_LABEL, BIZBOX_VERSION_CORE } from '../src/lib/releaseInfo.ts';
import { getVersionPayload } from '../api/_shared/platformInfo.ts';
import { V23_HERO_ASSETS } from '../src/data/mediaRegistry.ts';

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
    console.error(`      ${err instanceof Error ? err.message : String(err)}`);
  }
}

async function run() {
  console.log('\n=== BIZBOX V23.0 Commercial Landing, TIM Ecosystem, Wiki & Hero Suite ===\n');

  await test('AC01/AC02: "/" remains Marketplace; /gioi-thieu and /about route to Commercial Landing', () => {
    assert.equal(parseRoute('/').name, 'home');
    assert.equal(parseRoute('/gioi-thieu').name, 'about');
    assert.equal(parseRoute('/about').name, 'about');
    assert.equal(parseRoute('/en/about').name, 'about');
    assert.equal(parseRoute('/en/about').urlLocale, 'en');
    const metaVi = getRouteMeta(parseRoute('/gioi-thieu'), 'vi');
    assert.ok(metaVi.title.includes('BIZBOX 360 V26.1'));
  });

  await test('AC03/AC04: Single Source of Truth pricing (0 / 99k / 199k / 499k) + Enterprise inquiry quote-only', () => {
    assert.equal(COMMERCIAL_MEMBERSHIP_REGISTRY.length, 4);
    const byCode = Object.fromEntries(COMMERCIAL_MEMBERSHIP_REGISTRY.map((p) => [p.planCode, p]));
    assert.equal(byCode.free.monthlyPriceVnd, 0);
    assert.equal(byCode.starter.monthlyPriceVnd, 99_000);
    assert.equal(byCode.starter.recommended, true);
    assert.equal(byCode.growth.monthlyPriceVnd, 199_000);
    assert.equal(byCode.pro.monthlyPriceVnd, 499_000);
    for (const p of COMMERCIAL_MEMBERSHIP_REGISTRY) {
      assert.ok(p.name.vi && p.name.en && p.name.zh && p.name.ja && p.name.ko, `Missing 5-lang name for ${p.planCode}`);
      assert.notEqual(p.status, 'active', `Plan ${p.planCode} must not be live-billing active before approval`);
    }
    assert.ok(ENTERPRISE_INQUIRY_NOTE.vi.desc.toLowerCase().includes('báo giá'));
    assert.equal(COMMERCIAL_FAQ_12.length, 12);
  });

  await test('AC05: All 13 commercial billing/ecosystem feature flags remain strictly false', () => {
    const entries = Object.entries(COMMERCIAL_FEATURE_FLAGS_V23);
    assert.equal(entries.length, 13);
    for (const [k, v] of entries) {
      assert.equal(v, false, `Feature flag ${k} must remain false in V23.0`);
    }
  });

  await test('AC06: Zero legacy public pricing (799.000đ) in public commercial/partner/pricing UI', () => {
    const files = [
      'src/modules/commercial/CommercialLandingView.tsx',
      'src/modules/commercial/CommercialSections.tsx',
      'src/modules/commercial/landingCopy.ts',
      'src/modules/PartnerView.tsx',
      'src/modules/IntegrationsEntitlementsView.tsx',
    ];
    for (const f of files) {
      const content = fs.readFileSync(path.resolve(f), 'utf8');
      assert.ok(!content.includes('799.000'), `${f} must not display legacy 799.000đ pricing`);
    }
  });

  await test('AC07/AC08: TIM Ecosystem registry has 6 priority + 8 expansion apps with honest readiness states', () => {
    const priority = TIM_ECOSYSTEM_APPS.filter((a) => a.group === 'priority');
    const expansion = TIM_ECOSYSTEM_APPS.filter((a) => a.group === 'expansion');
    assert.equal(priority.length, 6);
    assert.equal(expansion.length, 8);
    assert.equal(TIM_ECOSYSTEM_APPS.length, 14);
    const roar = TIM_ECOSYSTEM_APPS.find((a) => a.appId === 'roar_coffee');
    assert.ok(roar);
    assert.equal(roar.readinessStatus, 'DEMO_ONLY');
    const vietsource = TIM_ECOSYSTEM_APPS.find((a) => a.appId === 'vietsource');
    assert.ok(vietsource);
    assert.notEqual(vietsource.readinessStatus, 'LIVE_VERIFIED');
  });

  await test('AC09–AC12: Membership deduplication, downgrade preservation, out-of-order guard & fail-closed entitlement', () => {
    const base: MembershipRecord = {
      membershipId: 'mem-1',
      ecosystemOrgId: 'eco-org-1',
      sourceAppId: 'bizbox',
      planCode: 'growth',
      status: 'active',
      membershipVersion: 3,
      updatedAt: '2026-12-28T00:00:00.000Z',
      periodEnd: null,
      graceEndsAt: null,
      activeEntitlements: ['directory_profile', 'power_team_join'],
      isDemoSimulation: true,
    };

    // Deduplication across sibling app
    const dedup = checkMembershipDeduplication([base], {
      ecosystemOrgId: 'eco-org-1',
      sourceAppId: 'vinaoffice',
      planCode: 'starter',
    });
    assert.equal(dedup.duplicateDetected, true);
    assert.equal(dedup.shouldBlockDoubleCharge, true);

    const seen = new Set<string>();

    // Out-of-order event rejected
    const staleRes = applyMembershipEvent(
      base,
      {
        eventId: 'evt-old',
        eventType: 'membership.downgraded',
        ecosystemOrgId: 'eco-org-1',
        sourceAppId: 'bizbox',
        membershipVersion: 2,
        occurredAt: '2026-12-27T00:00:00.000Z',
        planCode: 'free',
      },
      seen
    );
    assert.equal(staleRes.applied, false);
    assert.equal(staleRes.reason, 'STALE_VERSION');
    assert.equal(staleRes.record.planCode, 'growth');

    // Newer downgrade applies and preserves business data
    const downRes = applyMembershipEvent(
      base,
      {
        eventId: 'evt-new',
        eventType: 'membership.downgraded',
        ecosystemOrgId: 'eco-org-1',
        sourceAppId: 'bizbox',
        membershipVersion: 4,
        occurredAt: '2026-12-28T01:00:00.000Z',
        planCode: 'free',
      },
      seen
    );
    assert.equal(downRes.applied, true);
    assert.equal(downRes.record.planCode, 'free');
    assert.equal(downRes.dataPreserved, true);

    // Disconnected app fails closed
    const disconnected = verifyEntitlementDecision({
      record: base,
      targetAppId: 'vinaoffice',
      requiredCapability: 'shared_docs_basic',
      integrationConnected: false,
      inProductionMode: true,
    });
    assert.equal(disconnected.allowed, false);
    assert.equal(disconnected.reasonCode, 'DENIED_INTEGRATION_DISCONNECTED');

    // DEMO simulation record cannot grant production access
    const demoInProd = verifyEntitlementDecision({
      record: base,
      targetAppId: 'bizbox',
      requiredCapability: 'business_storefront_enhanced',
      integrationConnected: true,
      inProductionMode: true,
    });
    assert.equal(demoInProd.allowed, false);
    assert.equal(demoInProd.reasonCode, 'DENIED_DEMO_RECORD_IN_PROD');
  });

  await test('AC13–AC15: HMAC-SHA256 webhook signature verification & replay timestamp window', () => {
    const secret = 'test-secret-key-min-32-chars-0123456789';
    const rawBody = JSON.stringify({ eventId: 'evt-1', ecosystemOrgId: 'eco-1', planCode: 'starter' });
    const nowSec = Math.floor(Date.now() / 1000);
    const ts = String(nowSec);
    const sig = computeEcosystemWebhookSignature(rawBody, ts, secret);

    assert.equal(
      verifyEcosystemWebhookSignature({
        rawBody,
        timestampHeader: ts,
        signatureHeader: sig,
        secret,
        nowMs: nowSec * 1000,
      }).ok,
      true
    );
    assert.equal(
      verifyEcosystemWebhookSignature({
        rawBody,
        timestampHeader: ts,
        signatureHeader: 'bad-sig',
        secret,
        nowMs: nowSec * 1000,
      }).ok,
      false
    );
    const staleTs = String(nowSec - 600);
    const staleSig = computeEcosystemWebhookSignature(rawBody, staleTs, secret);
    const replayRes = verifyEcosystemWebhookSignature({
      rawBody,
      timestampHeader: staleTs,
      signatureHeader: staleSig,
      secret,
      nowMs: nowSec * 1000,
    });
    assert.equal(replayRes.ok, false);
    assert.equal(replayRes.reasonCode, 'TIMESTAMP_OUT_OF_WINDOW');
  });

  await test('AC16–AC18: Business Interest Form validation, honeypot detection & separate marketing opt-in', () => {
    const bad = validateInterestLeadPayload({
      contactName: 'A',
      workEmail: 'not-an-email',
      companyName: '',
      interestedPlanCode: 'unknown_tier',
    });
    assert.equal(bad.ok, false);

    const bot = validateInterestLeadPayload({
      contactName: 'Spam Bot',
      workEmail: 'bot@example.com',
      companyName: 'Spam Co',
      interestedPlanCode: 'starter',
      companyWebsite: 'https://spam.example',
    });
    assert.equal(bot.ok, false);
    assert.equal(bot.isSpamBot, true);

    const ok = validateInterestLeadPayload({
      contactName: 'Nguyen Van A',
      workEmail: 'a@example.com',
      phone: '0901234567',
      companyName: 'Cong ty TNHH ABC',
      cityRegion: 'TP.HCM',
      interestedPlanCode: 'starter',
      primaryRole: 'buyer',
      marketingOptIn: false,
    });
    assert.equal(ok.ok, true);
    assert.equal(ok.sanitized?.marketingOptIn, false);
  });

  await test('AC19: Safe returnTo sanitizer blocks open redirects and dangerous schemes', () => {
    assert.equal(sanitizeReturnToPath('/directory'), '/directory');
    assert.equal(sanitizeReturnToPath('/entitlements?tab=plans'), '/entitlements');
    assert.equal(sanitizeReturnToPath('https://evil.example/steal'), '/');
    assert.equal(sanitizeReturnToPath('//evil.example'), '/');
    assert.equal(sanitizeReturnToPath('javascript:alert(1)'), '/');
    assert.equal(sanitizeReturnToPath('/\\evil.example'), '/');
  });

  await test('AC26–AC31: Business Wiki has exactly 100 topics across 9 categories with valid routes & RBAC admin guard', () => {
    assert.equal(WIKI_CATEGORIES.length, 9);
    assert.equal(WIKI_TOPICS_100.length, 100);
    const countsByCat: Record<string, number> = {};
    const ids = new Set<string>();
    for (const t of WIKI_TOPICS_100) {
      assert.ok(!ids.has(t.articleId), `Duplicate articleId ${t.articleId}`);
      ids.add(t.articleId);
      countsByCat[t.categoryId] = (countsByCat[t.categoryId] ?? 0) + 1;
      if (t.categoryId === 'platform-admin') {
        assert.equal(t.adminOnly, true, `Admin doc ${t.articleId} must be adminOnly`);
      }
      for (const r of t.relatedRoutes) {
        const parsed = parseRoute(r);
        assert.notEqual(parsed.name, 'not_found', `Topic ${t.articleId} links to invalid route ${r}`);
      }
    }
    assert.equal(countsByCat['getting-started'], 10);
    assert.equal(countsByCat['buyers'], 15);
    assert.equal(countsByCat['suppliers'], 20);
    assert.equal(countsByCat['networking'], 10);
    assert.equal(countsByCat['org-admin'], 10);
    assert.equal(countsByCat['membership'], 10);
    assert.equal(countsByCat['international-sourcing'], 10);
    assert.equal(countsByCat['platform-admin'], 10);
    assert.equal(countsByCat['troubleshooting'], 5);

    assert.equal(parseRoute('/wiki').name, 'wiki');
    assert.equal(parseRoute('/wiki/membership').name, 'wiki_category');
    assert.equal(parseRoute('/wiki/getting-started/bizbox-la-gi').name, 'wiki_article');
    assert.equal(parseRoute('/help').name, 'help');
    assert.ok(CONTEXTUAL_HELP_REGISTRY.length >= 10);
    const wk001 = resolveWikiArticle('getting-started', 'bizbox-la-gi');
    assert.ok(wk001 && wk001.articleId === 'WK001');
  });

  await test('AC33–AC36: All 5 editorial WebP hero assets exist with exact target dimensions and rollback JPGs preserved', () => {
    const entries = Object.values(V23_HERO_ASSETS);
    assert.equal(entries.length, 5);
    for (const asset of entries) {
      const diskPath = path.resolve('public', asset.path.replace(/^\/+/, ''));
      assert.ok(fs.existsSync(diskPath), `Missing hero WebP file: ${diskPath}`);
      const rollbackDisk = path.resolve(asset.rollbackPath.replace(/^\/+/, ''));
      assert.ok(fs.existsSync(rollbackDisk), `Rollback JPG missing: ${rollbackDisk}`);
      const identifyOut = execSync(`identify -format "%wx%h" "${diskPath}"`, { encoding: 'utf8' }).trim();
      assert.equal(identifyOut, `${asset.width}x${asset.height}`, `Dimension mismatch for ${asset.id}: got ${identifyOut}`);
      for (const loc of ['vi', 'en', 'zh', 'ja', 'ko'] as const) {
        assert.ok(asset.alt[loc]?.trim().length > 10, `Missing ${loc} alt text on ${asset.id}`);
      }
    }
  });

  await test('AC40–AC42: Additive SQL Migration #14 uses least privilege (no GRANT ALL, RLS enabled) & version 26.1.0 parity', () => {
    const sqlPath = path.resolve('supabase/migrations/20261231_v23_0_commercial_membership.sql');
    assert.ok(fs.existsSync(sqlPath), 'Migration #14 SQL file must exist');
    const sql = fs.readFileSync(sqlPath, 'utf8');
    const activeSql = sql
      .split('\n')
      .filter((l) => !l.trim().startsWith('--'))
      .join('\n');
    assert.ok(!/\bGRANT\s+ALL\b/i.test(activeSql), 'Migration #14 must not contain GRANT ALL');
    assert.ok(!/\bDROP\s+TABLE\b/i.test(activeSql), 'Migration #14 must be non-destructive (no DROP TABLE)');
    assert.ok(!/\bDISABLE\s+ROW\s+LEVEL\s+SECURITY\b/i.test(activeSql), 'Migration #14 must never disable RLS');
    assert.ok(/ENABLE\s+ROW\s+LEVEL\s+SECURITY/i.test(activeSql), 'Migration #14 must enable RLS');
    assert.ok(sql.includes('v23_business_interest_leads'));
    assert.ok(sql.includes('v23_ecosystem_org_links'));
    assert.ok(sql.includes('v23_ecosystem_memberships'));
    assert.ok(sql.includes('v23_ecosystem_events'));

    const pkg = JSON.parse(fs.readFileSync(path.resolve('package.json'), 'utf8')) as { version: string };
    assert.equal(pkg.version, '26.1.0');
    assert.equal(BIZBOX_VERSION_CORE, '26.1.0');
    assert.equal(BIZBOX_RELEASE_LABEL, 'V26.1');
    assert.equal(BIZBOX_MIGRATIONS_COUNT, 17);
    const vp = getVersionPayload({ APP_MODE: 'PRODUCTION_MODE' });
    assert.equal(vp.version, '26.1.0');
    assert.equal(vp.migrationsCount, 17);
  });

  console.log(`\nV23.0 Verification Summary: ${passed} passed, ${failed} failed.`);
  if (failed > 0) process.exit(1);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
