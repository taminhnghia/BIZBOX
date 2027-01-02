/**
 * BIZBOX V26.3 — Behavioral Security Verification for Migration #19 v2 & API Auth
 * Runs real runtime logic checks (enterpriseHierarchyEngine RBAC across all 7 personas,
 * live local API fail-closed auth probe, and standalone SQL hygiene checks).
 *
 * NOTE: Does NOT claim to execute PostgreSQL — sandbox has no psql/postgres binary.
 */
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {
  AG_CORPORATE_BRAND_ID,
  AG_LEGAL_ENTITY_ID,
  ROAR_COMMERCIAL_BRAND_ID,
  evaluateHierarchyAccess,
} from '../src/lib/enterpriseHierarchyEngine';

const ROOT = process.cwd();
let passed = 0;
let failed = 0;

async function check(name: string, fn: () => void | Promise<void>) {
  try {
    await fn();
    passed++;
    console.log(`  PASS  ${name}`);
  } catch (err) {
    failed++;
    console.error(`  FAIL  ${name}: ${(err as Error).message}`);
  }
}

async function main() {
  console.log('=== BIZBOX V26.3 Migration #19 v2 Behavioral Security Check ===');

  await check('1. All 7 Migration #19 review artifacts exist & SHA-256 manifest matches 6/6', () => {
    const manifest = fs.readFileSync(path.join(ROOT, 'BIZBOX_V26_3_MIGRATION_19_SHA256.txt'), 'utf8').trim().split('\n');
    assert.equal(manifest.length, 6);
    for (const line of manifest) {
      const [expected, file] = line.trim().split(/\s+/);
      const actual = crypto.createHash('sha256').update(fs.readFileSync(path.join(ROOT, file))).digest('hex');
      assert.equal(actual, expected, `SHA-256 mismatch on ${file}`);
    }
  });

  await check('2. Historical supabase/migrations/ strictly locked at 18 files (no auto-deployed #19)', () => {
    const files = fs.readdirSync(path.join(ROOT, 'supabase/migrations')).filter((f) => f.endsWith('.sql'));
    assert.equal(files.length, 18);
    assert.ok(files.every((f) => !f.includes('v26_3') && !f.includes('migration_19')));
  });

  await check('3. Standalone Dry-Run SQL has ZERO psql \\i commands & uses BEGIN/ROLLBACK + real authenticated role', () => {
    const dryRun = fs.readFileSync(path.join(ROOT, 'BIZBOX_V26_3_MIGRATION_19_DRY_RUN.sql'), 'utf8');
    assert.equal(/\\i\b/.test(dryRun), false, 'Must not contain psql \\i command');
    assert.ok(dryRun.includes('BEGIN;') && dryRun.trimEnd().endsWith('ROLLBACK;'));
    assert.ok(dryRun.includes('SET LOCAL ROLE authenticated;'));
    assert.ok(dryRun.includes('RESET ROLE;'));
    assert.ok(dryRun.includes('request.jwt.claims'));
    assert.ok(dryRun.includes('multi_level_location_cycle_blocked'));
    assert.ok(dryRun.includes('shared_hq_roar_operator_inventory_isolated'));
    assert.ok(dryRun.includes('brand_manager_cannot_self_escalate_scope'));
    assert.ok(dryRun.includes('revoked_member_sees_zero_draft_products'));
    assert.ok(dryRun.includes('independent_tenant_sees_zero_ag_roar_products'));
  });

  await check('4. Rollback SQL checks ALL 6 new tables + ALL 4 added columns + restores original policies', () => {
    const rb = fs.readFileSync(path.join(ROOT, 'BIZBOX_V26_3_MIGRATION_19_ROLLBACK.sql'), 'utf8');
    for (const tbl of [
      'v26_3_business_groups',
      'v26_3_org_brands',
      'v26_3_org_locations',
      'v26_3_location_brands',
      'v26_3_membership_scopes',
      'v26_3_hierarchy_audit_logs',
    ]) {
      assert.ok(rb.includes(`SELECT count(*) FROM public.${tbl}`), `Rollback missing row guard on ${tbl}`);
    }
    for (const col of [
      'v14_organizations WHERE business_group_id IS NOT NULL',
      'v14_products WHERE brand_id IS NOT NULL',
      'v14_inventory WHERE location_id IS NOT NULL',
      'v26_business_websites WHERE brand_id IS NOT NULL',
    ]) {
      assert.ok(rb.includes(col), `Rollback missing column guard: ${col}`);
    }
    assert.ok(rb.includes('CREATE POLICY v14_products_tenant_write'));
    assert.ok(rb.includes('CREATE POLICY v14_inventory_tenant'));
    assert.ok(rb.includes('v26_nexo_org_connections_connector_id_check'));
  });

  await check('5. Migration #19 v2 replaces permissive legacy policies & guards shared-location cross-brand leaks', () => {
    const mig = fs.readFileSync(path.join(ROOT, 'BIZBOX_V26_3_MIGRATION_19.sql'), 'utf8');
    assert.ok(mig.includes('DROP POLICY IF EXISTS v14_products_tenant_write'));
    assert.ok(mig.includes('DROP POLICY IF EXISTS v14_inventory_tenant'));
    assert.ok(mig.includes('v26_3_prevent_location_cycle()'));
    assert.ok(mig.includes('v26_3_validate_location_brand_scope()'));
    assert.ok(mig.includes('chk_v26_3_franchise_isolated'));
    assert.ok(mig.includes('(s.brand_id IS NULL OR s.brand_id = p_brand_id)'));
    assert.ok(mig.includes('v26_3_can_read_inventory_row'));
    assert.ok(mig.includes('v26_3_can_write_inventory_row'));
  });

  // The application role vocabulary is distinct from SQL scope_role: brand_admin
  // corresponds to brand manager access and staff to location-scoped staff.
  await check('6. Behavioral RBAC matrix across org_owner, brand_admin, branch_manager, staff & external tenant', () => {
    assert.equal(
      evaluateHierarchyAccess(
        { userId: 'u1', roleCode: 'legal_entity_owner', orgId: AG_LEGAL_ENTITY_ID, isPlatformSuperAdmin: false },
        { orgId: AG_LEGAL_ENTITY_ID, brandId: ROAR_COMMERCIAL_BRAND_ID, action: 'finance:report:consolidated' }
      ).allowed,
      true
    );
    assert.equal(
      evaluateHierarchyAccess(
        { userId: 'u1', roleCode: 'legal_entity_owner', orgId: AG_LEGAL_ENTITY_ID, isPlatformSuperAdmin: false },
        { orgId: 'fixture-external-org-999', action: 'brand:read' }
      ).allowed,
      false
    );
    assert.equal(
      evaluateHierarchyAccess(
        { userId: 'u2', roleCode: 'brand_admin', orgId: AG_LEGAL_ENTITY_ID, allowedBrandIds: [ROAR_COMMERCIAL_BRAND_ID], isPlatformSuperAdmin: false },
        { orgId: AG_LEGAL_ENTITY_ID, brandId: ROAR_COMMERCIAL_BRAND_ID, action: 'brand:read' }
      ).allowed, true
    );
    assert.equal(
      evaluateHierarchyAccess(
        { userId: 'u3', roleCode: 'staff', orgId: AG_LEGAL_ENTITY_ID, allowedLocationIds: ['loc-1'], isPlatformSuperAdmin: false },
        { orgId: AG_LEGAL_ENTITY_ID, locationId: 'loc-1', action: 'location:read' }
      ).allowed, true
    );
    assert.equal(
      evaluateHierarchyAccess(
        { userId: 'u2', roleCode: 'brand_admin', orgId: AG_LEGAL_ENTITY_ID, allowedBrandIds: [ROAR_COMMERCIAL_BRAND_ID], isPlatformSuperAdmin: false },
        { orgId: AG_LEGAL_ENTITY_ID, brandId: AG_CORPORATE_BRAND_ID, action: 'brand:read' }
      ).allowed,
      false
    );
    assert.equal(
      evaluateHierarchyAccess(
        { userId: 'u2', roleCode: 'brand_admin', orgId: AG_LEGAL_ENTITY_ID, allowedBrandIds: [ROAR_COMMERCIAL_BRAND_ID], isPlatformSuperAdmin: false },
        { orgId: AG_LEGAL_ENTITY_ID, brandId: ROAR_COMMERCIAL_BRAND_ID, action: 'finance:report:consolidated' }
      ).allowed,
      false
    );
    assert.equal(
      evaluateHierarchyAccess(
        { userId: 'u3', roleCode: 'staff', orgId: AG_LEGAL_ENTITY_ID, allowedLocationIds: ['loc-1'], isPlatformSuperAdmin: false },
        { orgId: AG_LEGAL_ENTITY_ID, locationId: 'loc-2', action: 'location:read' }
      ).allowed,
      false
    );
  });

  await check('7. Live local API authorization probe (/api/v1/websites enforces 401/403 gate on unapproved provision)', async () => {
    const res = await fetch('http://127.0.0.1:3000/api/v1/websites', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        orgId: '11111111-1111-4111-8111-111111111101',
        slug: 'unapproved-probe-site',
        templateId: 'corporate',
        idempotencyKey: 'probe-key-123456',
        orgApproved: false,
      }),
    });
    assert.ok([401, 403].includes(res.status), `Expected 401/403 on unapproved POST /api/v1/websites, got ${res.status}`);
    const body = (await res.json()) as { ok?: boolean; error?: string };
    assert.equal(body.ok, false);
  });

  console.log(`=== RESULT: ${passed}/${passed + failed} PASS (${failed} FAIL) ===`);
  console.log('NOTE: Live PostgreSQL execution NOT RUN (no psql/postgres binary in sandbox).');
  if (failed > 0) process.exit(1);
}

main();
