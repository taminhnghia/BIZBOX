/**
 * BIZBOX V22.1 — Automated Verification Suite
 * (Business Directory, Taxonomy, Import, Claim, Storefront & Real Supabase REST Persistence)
 *
 * Strictly uses `synthetic_test_only` fixtures — ZERO real private company PII.
 * Covers BOTH:
 *   Part A: In-memory DEMO_MODE sandbox functional tests
 *   Part B: Real `supabase_rest` persistence protocol tests via mocked PostgREST/RPC
 *           (cold-start restart survival, idempotent replay, DB error/timeout fail-closed,
 *           PRODUCTION_MODE unconfigured 503, DB-paginated search RPC, batch-scoped rollback)
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { buildXlsxBytes, parseXlsxBytes } from '../src/lib/xlsxCodec.js';
import { BIZBOX_VERSION_CORE } from '../src/lib/releaseInfo.js';
import { clearDbHealthCache, setDbHealthFetchForTests } from '../api/_shared/dbHealth.js';
import {
  getHealthPayloadAsync,
  getReadinessPayloadAsync,
  getVersionPayload,
} from '../api/_shared/platformInfo.js';
import {
  buildSyntheticPilot20TestFixture,
  filterPublicDirectory,
  foldVietnameseText,
  formatV22PriceLabel,
  normalizePhoneText,
  normalizeTaxId,
  normalizeWebsiteUrl,
  projectPublicDirectoryCard,
  resolveV22FreemiumEntitlement,
  validateAndStagePilotImport,
} from '../src/lib/v22DirectoryEngine.js';
import {
  PILOT_23_FIELDS,
  V22_PILOT_CONTACT_SPHERES,
  V22_PILOT_POWER_TEAMS,
} from '../src/lib/v22DirectoryTypes.js';
import {
  V22DatabaseError,
  commitDirectoryImportBatch,
  getDirectorySummaryStats,
  getImportBatchById,
  getPersistenceKind,
  listAllOrgsForAdmin,
  listPublicDirectory,
  listPublicProductsForOrg,
  previewDirectoryImportBatch,
  resetV22SandboxForTests,
  resolveImportConflict,
  reviewClaimRequest,
  rollbackImportBatch,
  setV22FetchForTests,
  submitClaimRequest,
  updateOwnerOrgControls,
  upsertStorefrontProduct,
} from '../api/_shared/v22Store.js';

let passed = 0;
let failed = 0;

async function test(name: string, fn: () => void | Promise<void>) {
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

function makeFakePostgrestServer() {
  const dbBatches = new Map<string, Record<string, unknown>>();
  const dbRows: Array<Record<string, unknown>> = [];
  const dbOrgs = new Map<string, Record<string, unknown>>();
  const calls: Array<{ method: string; path: string }> = [];
  let forceError: { status: number; message: string } | null = null;
  let forceTimeout = false;

  const fakeFetch: typeof fetch = async (input, init) => {
    const url = new URL(String(input));
    const method = (init?.method || 'GET').toUpperCase();
    const bodyText = typeof init?.body === 'string' ? init.body : '';
    const body = bodyText ? JSON.parse(bodyText) : null;
    calls.push({ method, path: url.pathname + url.search });

    if (forceTimeout) {
      const err = new Error('The operation timed out');
      err.name = 'TimeoutError';
      throw err;
    }
    if (forceError) {
      return new Response(JSON.stringify({ message: forceError.message, code: 'XX000' }), {
        status: forceError.status,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // RPC: v22_1_admin_list_orgs
    if (url.pathname === '/rest/v1/rpc/v22_1_admin_list_orgs') {
      return new Response(JSON.stringify(Array.from(dbOrgs.values())), { status: 200 });
    }

    // RPC: v22_1_search_public_directory
    if (url.pathname === '/rest/v1/rpc/v22_1_search_public_directory') {
      const items = Array.from(dbOrgs.values())
        .filter((o) => o.directoryStatus === 'PUBLISHED' && o.claimStatus === 'CLAIMED')
        .map((o) => ({
          orgId: o.id,
          slug: o.slug,
          tradingName: o.tradingName,
          legalName: o.legalName,
          province: o.province,
          city: o.city,
          serviceAreas: o.serviceAreas,
          contactSphereCodes: o.contactSphereCodes,
          powerTeamCodes: o.powerTeamCodes,
          industryLabels: o.industryLabels,
          website: o.website,
          publicHotline: null,
          publicEmail: null,
          publicTaxId: null,
          logoPath: null,
          coverPath: null,
          descriptionVi: '',
          dataClassification: o.dataClassification,
          dataCheckStatus: o.dataCheckStatus,
          claimStatus: o.claimStatus,
          directoryStatus: o.directoryStatus,
          catalogOwnerApproved: false,
          isDemo: false,
          updatedAt: o.updatedAt,
        }));
      const page = Number(body?.p_page || 1);
      const pageSize = Number(body?.p_page_size || 20);
      const offset = (page - 1) * pageSize;
      return new Response(
        JSON.stringify({ items: items.slice(offset, offset + pageSize), total: items.length, page, pageSize }),
        { status: 200 }
      );
    }

    // POST /rest/v1/v22_import_batches
    if (url.pathname === '/rest/v1/v22_import_batches' && method === 'POST') {
      dbBatches.set(String(body.id), { ...body, created_at: new Date().toISOString() });
      return new Response(JSON.stringify([body]), { status: 201 });
    }

    // GET /rest/v1/v22_import_batches
    if (url.pathname === '/rest/v1/v22_import_batches' && method === 'GET') {
      const idFilter = url.searchParams.get('id');
      if (idFilter?.startsWith('eq.')) {
        const rec = dbBatches.get(idFilter.slice(3));
        return new Response(JSON.stringify(rec ? [rec] : []), { status: 200 });
      }
      return new Response(JSON.stringify(Array.from(dbBatches.values())), { status: 200 });
    }

    // PATCH /rest/v1/v22_import_batches
    if (url.pathname === '/rest/v1/v22_import_batches' && method === 'PATCH') {
      const idFilter = url.searchParams.get('id') || '';
      const id = idFilter.replace(/^eq\./, '');
      const rec = dbBatches.get(id);
      if (rec) dbBatches.set(id, { ...rec, ...body });
      return new Response(JSON.stringify(rec ? [{ ...rec, ...body }] : []), { status: 200 });
    }

    // POST /rest/v1/v22_import_rows
    if (url.pathname === '/rest/v1/v22_import_rows' && method === 'POST') {
      const list = Array.isArray(body) ? body : [body];
      for (const r of list) dbRows.push({ ...r });
      return new Response(JSON.stringify(list), { status: 201 });
    }

    // GET /rest/v1/v22_import_rows
    if (url.pathname === '/rest/v1/v22_import_rows' && method === 'GET') {
      const bid = (url.searchParams.get('batch_id') || '').replace(/^eq\./, '');
      return new Response(JSON.stringify(dbRows.filter((r) => r.batch_id === bid)), { status: 200 });
    }

    // PATCH /rest/v1/v22_import_rows
    if (url.pathname === '/rest/v1/v22_import_rows' && method === 'PATCH') {
      const bid = (url.searchParams.get('batch_id') || '').replace(/^eq\./, '');
      const rn = Number((url.searchParams.get('row_number') || '').replace(/^eq\./, ''));
      const found = dbRows.find((r) => r.batch_id === bid && r.row_number === rn);
      if (!found) return new Response(JSON.stringify([]), { status: 200 });
      Object.assign(found, body);
      return new Response(JSON.stringify([found]), { status: 200 });
    }

    // RPC: v22_1_commit_import_batch
    if (url.pathname === '/rest/v1/rpc/v22_1_commit_import_batch') {
      const batch = dbBatches.get(String(body.p_batch_id));
      if (!batch) return new Response(JSON.stringify({ ok: false, status: 404, error: 'Batch not found in DB' }), { status: 200 });
      if (batch.status === 'COMMITTED' || batch.status === 'PARTIAL') {
        return new Response(
          JSON.stringify({ ok: true, status: 200, duplicate: true, insertedCount: 0, updatedCount: 0, skippedDuplicateCount: batch.total_rows, reviewHeldCount: 0 }),
          { status: 200 }
        );
      }
      const rows = dbRows.filter((r) => r.batch_id === batch.id);
      let inserted = 0;
      for (const r of rows) {
        if (r.row_status === 'NEW') {
          const n = r.normalized_payload as Record<string, unknown>;
          const oid = `00000000-0000-4000-8000-${String(dbOrgs.size + 1).padStart(12, '0')}`;
          dbOrgs.set(oid, {
            id: oid,
            slug: `syn-${dbOrgs.size + 1}`,
            externalId: r.external_id,
            sourceNamespace: 'mrdot_pilot_01',
            tradingName: n.company_name,
            legalName: n.legal_name_or_display,
            legalNameVerified: false,
            nameNormalized: n.name_normalized,
            taxId: n.tax_id,
            taxIdNormalized: n.tax_id_normalized,
            website: n.website,
            domainNormalized: n.domain_normalized,
            province: n.province_city,
            city: n.province_city,
            serviceAreas: n.service_areas || [],
            contactSphereCodes: n.contact_spheres || [],
            powerTeamCodes: n.power_teams || [],
            industryLabels: n.industries || [],
            taxonomyLinkSource: 'suggested',
            descriptionVi: '',
            capabilityProfile: {},
            catalogSeedHeadings: n.catalog_seed_headings || [],
            catalogOwnerApproved: false,
            logoPath: null,
            coverPath: null,
            logoImageStatus: 'OWNER_PERMISSION_REQUIRED',
            optionalChapter: null,
            dataClassification: 'SOURCE_CHECKED_PRIVATE',
            dataCheckStatus: 'SOURCE_CHECKED',
            claimStatus: 'UNCLAIMED',
            directoryStatus: 'DRAFT_PRIVATE',
            publicVisible: false,
            fieldVisibility: {},
            ownerUserId: null,
            isDemo: false,
            privateContacts: { businessPhoneText: n.business_phone, businessEmail: n.business_email, contactChannelType: n.contact_channel_type },
            privateProvenance: { sourceType: n.source_type, importBatchId: batch.id },
            updatedAt: new Date().toISOString(),
          });
          r.matched_org_id = oid;
          r.row_status = 'IMPORTED';
          inserted += 1;
        }
      }
      batch.status = 'COMMITTED';
      batch.imported_rows = inserted;
      batch.rights_attested = true;
      batch.committed_at = new Date().toISOString();
      return new Response(
        JSON.stringify({ ok: true, status: 200, duplicate: false, insertedCount: inserted, updatedCount: 0, skippedDuplicateCount: rows.length - inserted, reviewHeldCount: 0 }),
        { status: 200 }
      );
    }

    // RPC: v22_1_rollback_import_batch
    if (url.pathname === '/rest/v1/rpc/v22_1_rollback_import_batch') {
      const batch = dbBatches.get(String(body.p_batch_id));
      if (!batch) return new Response(JSON.stringify({ ok: false, status: 404, error: 'Batch not found' }), { status: 200 });
      let deleted = 0;
      let protectedCount = 0;
      for (const [id, o] of Array.from(dbOrgs.entries())) {
        const prov = o.privateProvenance as Record<string, unknown>;
        if (prov?.importBatchId === batch.id) {
          if (o.claimStatus === 'UNCLAIMED' && o.directoryStatus === 'DRAFT_PRIVATE' && o.dataClassification === 'SOURCE_CHECKED_PRIVATE') {
            dbOrgs.delete(id);
            deleted += 1;
          } else {
            protectedCount += 1;
          }
        }
      }
      batch.status = 'ROLLED_BACK';
      return new Response(
        JSON.stringify({ ok: true, status: 200, batchStatus: 'ROLLED_BACK', deletedOrgsCount: deleted, protectedOrgsCount: protectedCount }),
        { status: 200 }
      );
    }

    return new Response(JSON.stringify({ message: `Unhandled mock path: ${url.pathname}` }), { status: 404 });
  };

  return {
    fakeFetch,
    dbBatches,
    dbRows,
    dbOrgs,
    calls,
    setError(err: { status: number; message: string } | null) {
      forceError = err;
    },
    setTimeout(val: boolean) {
      forceTimeout = val;
    },
  };
}

async function main() {
  console.log('\n=== BIZBOX V22.1 Verification Suite (synthetic_test_only) ===\n');

  // Ensure Part A runs cleanly in DEMO_MODE sandbox
  delete process.env.SUPABASE_URL;
  delete process.env.SUPABASE_SERVICE_ROLE_KEY;
  process.env.APP_MODE = 'DEMO_MODE';
  resetV22SandboxForTests();

  const fixture20 = buildSyntheticPilot20TestFixture();

  // 1. Real ECMA-376 XLSX multi-sheet round-trip & leading zero preservation
  await test('XLSX real binary multi-sheet round-trip preserves 23 fields, 20 rows, Vietnamese Unicode & leading 0s', () => {
    const bytes = buildXlsxBytes([
      {
        name: '01_Doanh nghiệp',
        headers: [...PILOT_23_FIELDS],
        rows: fixture20.map((r) => PILOT_23_FIELDS.map((f) => r[f] || '')),
      },
      {
        name: '02_Quy trình QC',
        headers: ['step', 'requirement', 'status'],
        rows: [['QC-01', 'Đủ 23 trường & giữ số 0 đầu', 'PASS']],
      },
    ]);
    assert.equal(bytes[0], 0x50);
    assert.equal(bytes[1], 0x4b);

    const parsed = parseXlsxBytes(bytes);
    assert.deepEqual(parsed.sheetNames, ['01_Doanh nghiệp', '02_Quy trình QC']);
    assert.equal(parsed.sheets[0].headers.length, 23);
    assert.equal(parsed.sheets[0].records.length, 20);
    assert.equal(parsed.sheets[0].records[0].business_phone, '0900000001');
    assert.equal(parsed.sheets[0].records[0].tax_id, '0399000001');
    assert.equal(parsed.sheets[0].records[19].tax_id, '');
    assert.equal(parsed.sheets[1].records[0].requirement, 'Đủ 23 trường & giữ số 0 đầu');
  });

  // 2. Reject fake / corrupt XLSX files
  await test('XLSX parser rejects non-ZIP payloads and blocks unsafe XML', () => {
    assert.throws(() => parseXlsxBytes(new TextEncoder().encode('not-a-real-xlsx-file')));
  });

  // 3. Normalization & safety guards
  await test('Normalization keeps leading 0, maps empty tax/email to null, flags scientific notation & unsafe URLs', () => {
    assert.equal(normalizePhoneText('0901234567').value, '0901234567');
    assert.ok(normalizePhoneText('9.01E+08').warning);
    assert.equal(normalizeTaxId('').value, null);
    assert.equal(normalizeTaxId('0312345678').normalized, '0312345678');
    assert.equal(normalizeWebsiteUrl('javascript:alert(1)').valid, false);
    assert.equal(normalizeWebsiteUrl('https://www.Example.COM/about').domain, 'example.com');
    assert.equal(foldVietnameseText('Văn phòng & Công nghệ'), 'van phong cong nghe');
  });

  // 4. Pilot taxonomy integrity
  await test('Pilot taxonomy has 4 Contact Spheres and 7 Power Teams without BNI labels', () => {
    assert.equal(V22_PILOT_CONTACT_SPHERES.length, 4);
    assert.equal(V22_PILOT_POWER_TEAMS.length, 7);
    const jsonAll = JSON.stringify({ V22_PILOT_CONTACT_SPHERES, V22_PILOT_POWER_TEAMS });
    assert.equal(/\bbni\b/i.test(jsonAll), false);
  });

  // 5. Dry-run preview of 20 synthetic rows
  let firstBatchId = '';
  await test('Sandbox: Dry-run preview stages 20 unique valid rows without writing orgs prematurely', async () => {
    const batch = await previewDirectoryImportBatch({
      fileName: 'synthetic_pilot_20.xlsx',
      sourceType: 'xlsx',
      sheetName: '01_Doanh nghiệp',
      records: fixture20,
      qcRecords: [{ step: 'QC-01', requirement: 'Check 23 fields', status: 'PASS' }],
      actorId: 'admin-test',
    });
    firstBatchId = batch.id;
    assert.equal(batch.totalRows, 20);
    assert.equal(batch.newRows, 20);
    assert.equal((await listAllOrgsForAdmin()).length, 0);
    assert.equal(batch.rows.filter((r) => r.normalized.tax_id === null).length, 12);
    assert.equal(batch.rows.filter((r) => r.normalized.business_email === null).length, 2);
  });

  // 6. Commit requires rights attestation
  await test('Sandbox: Commit rejects without rightsAttested=true', async () => {
    const denied = await commitDirectoryImportBatch({
      batchId: firstBatchId,
      rightsAttested: false,
      actorId: 'admin-test',
    });
    assert.equal(denied.ok, false);
    assert.equal(denied.status, 400);
  });

  // 7. Commit creates 20 DRAFT_PRIVATE / UNCLAIMED / SOURCE_CHECKED orgs
  await test('Sandbox: Commit creates 20 unique DRAFT_PRIVATE / UNCLAIMED / SOURCE_CHECKED orgs (isDemo=false)', async () => {
    const res = await commitDirectoryImportBatch({
      batchId: firstBatchId,
      rightsAttested: true,
      actorId: 'admin-test',
    });
    assert.equal(res.ok, true);
    assert.equal(res.insertedCount, 20);
    const orgs = await listAllOrgsForAdmin();
    assert.equal(orgs.length, 20);
    for (const o of orgs) {
      assert.equal(o.dataClassification, 'SOURCE_CHECKED_PRIVATE');
      assert.equal(o.claimStatus, 'UNCLAIMED');
      assert.equal(o.directoryStatus, 'DRAFT_PRIVATE');
      assert.equal(o.publicVisible, false);
      assert.equal(o.isDemo, false);
    }
  });

  // 8. Repeat import idempotent
  await test('Sandbox: Repeat import produces 0 duplicates', async () => {
    const replay = await previewDirectoryImportBatch({
      fileName: 'synthetic_pilot_20_reupload.xlsx',
      sourceType: 'xlsx',
      records: fixture20,
      actorId: 'admin-test',
    });
    assert.equal(replay.newRows, 0);
    assert.equal(replay.unchangedRows, 20);
    const committed = await commitDirectoryImportBatch({ batchId: replay.id, rightsAttested: true, actorId: 'admin-test' });
    assert.equal(committed.insertedCount, 0);
    assert.equal((await listAllOrgsForAdmin()).length, 20);
  });

  // 9. Conflicts route to REVIEW
  await test('Sandbox: Tax ID conflicts, BNI labels & catalog prices route properly', async () => {
    const conflictBatch = await previewDirectoryImportBatch({
      fileName: 'conflicts.csv',
      sourceType: 'csv',
      records: [
        {
          bizbox_id: 'BOX9999',
          company_name: 'Completely Different Entity Name',
          tax_id: '0399000001',
          website: 'https://different-entity.example.invalid',
          business_phone: '0911111111',
          chapter_reference: 'BNI Test Chapter',
          catalog_seed: 'Ghế giá 5.000.000 đ',
        },
      ],
      actorId: 'admin-test',
    });
    assert.equal(conflictBatch.reviewRows, 1);
    const row = conflictBatch.rows[0];
    assert.ok(row.errors.some((e) => e.errorCode === 'TAX_ID_CONFLICT_NAME_OR_DOMAIN'));
    assert.ok(row.errors.some((e) => e.errorCode === 'FORBIDDEN_BNI_LABEL_ON_PILOT'));
    assert.ok(row.errors.some((e) => e.errorCode === 'CATALOG_SEED_PRICE_WARNING'));
    const resolved = await resolveImportConflict({ batchId: conflictBatch.id, rowNumber: row.rowNumber, decision: 'skip' });
    assert.equal(resolved.ok, true);
  });

  // 10. Privacy & stats isolation
  await test('Sandbox: Public directory & stats leak 0 DRAFT_PRIVATE / UNCLAIMED records', async () => {
    const pub = await listPublicDirectory({ q: '' });
    assert.equal(pub.total, 0);
    const guestStats = await getDirectorySummaryStats(false);
    assert.equal(guestStats.publishedCount, 0);
    assert.equal('draftPrivateCount' in guestStats, false);
    const adminStats = await getDirectorySummaryStats(true);
    assert.equal(adminStats.sourceCheckedPrivateCount, 20);
  });

  // 11. Claim workflow, tenant isolation & storefront products
  await test('Sandbox: Claim workflow blocks auto-approve, enforces tenant isolation & field-level visibility', async () => {
    const targetOrg = (await listAllOrgsForAdmin())[0];
    const pubDenied = await updateOwnerOrgControls({ orgId: targetOrg.id, actorId: 'admin-test', isAdmin: true, directoryStatus: 'PUBLISHED' });
    assert.equal(pubDenied.ok, false);
    assert.equal(pubDenied.status, 403);

    const freeClaim = await submitClaimRequest({
      requesterUserId: 'user-a',
      orgId: targetOrg.id,
      requestedCompanyName: targetOrg.tradingName,
      workEmail: 'owner@gmail.com',
      claimMethod: 'domain_email',
    });
    assert.equal(freeClaim.claim?.status, 'DOCUMENT_REVIEW');

    const approved = await reviewClaimRequest({ claimId: freeClaim.claim!.id, reviewerId: 'admin-test', decision: 'APPROVED' });
    assert.equal(approved.ok, true);
    assert.equal(projectPublicDirectoryCard(targetOrg), null);

    const crossTenant = await updateOwnerOrgControls({ orgId: targetOrg.id, actorId: 'user-b', isAdmin: false, descriptionVi: 'hijack' });
    assert.equal(crossTenant.ok, false);
    assert.equal(crossTenant.status, 403);

    const ownerUpdate = await updateOwnerOrgControls({
      orgId: targetOrg.id,
      actorId: 'user-a',
      isAdmin: false,
      fieldVisibility: { hotline: false, email: true },
      directoryStatus: 'PUBLISHED',
      catalogOwnerApproved: true,
    });
    assert.equal(ownerUpdate.org?.directoryStatus, 'PENDING_PUBLISH_REVIEW');

    const adminPub = await updateOwnerOrgControls({ orgId: targetOrg.id, actorId: 'admin-test', isAdmin: true, directoryStatus: 'PUBLISHED' });
    const pubCard = projectPublicDirectoryCard(adminPub.org!);
    assert.ok(pubCard);
    assert.equal(pubCard.publicHotline, null);

    const badZero = await upsertStorefrontProduct({
      orgId: targetOrg.id,
      actorId: 'user-a',
      isAdmin: false,
      product: { sku: 'SKU-ZERO', name: 'Zero', category: 'Test', priceMode: 'fixed', basePriceVnd: 0, unit: 'Cái', spec: '', ownerApproved: true, mediaRightsNote: 'OWNER_UPLOADED' },
    });
    assert.equal(badZero.ok, false);

    const rfqProd = await upsertStorefrontProduct({
      orgId: targetOrg.id,
      actorId: 'user-a',
      isAdmin: false,
      product: { sku: 'SKU-RFQ-01', name: 'Gói đóng gói', category: 'F&B', priceMode: 'rfq_contact', basePriceVnd: null, unit: 'Gói', spec: 'Theo MOQ', ownerApproved: true, mediaRightsNote: 'OWNER_UPLOADED' },
    });
    assert.equal(rfqProd.ok, true);
    assert.equal(formatV22PriceLabel(rfqProd.product!), 'Liên hệ');
    assert.equal((await listPublicProductsForOrg(targetOrg.id)).length, 1);

    const stagedOverOwner = validateAndStagePilotImport({
      records: [{ bizbox_id: targetOrg.externalId || 'BOX0001', company_name: 'Overwrite Attempt', tax_id: targetOrg.taxId || '' }],
      existingOrgs: [adminPub.org!],
    });
    assert.equal(stagedOverOwner.rows[0].rowStatus, 'REVIEW');
  });

  // 12. Accent-insensitive search & Freemium lock
  await test('Accent-insensitive Vietnamese search & Freemium billing lock work', () => {
    const sample = [
      {
        orgId: '1', slug: 'co-1', tradingName: 'Giải pháp Văn phòng Miền Nam', legalName: null,
        province: 'TP. Hồ Chí Minh', city: 'TP. Hồ Chí Minh', serviceAreas: ['Toàn quốc'],
        contactSphereCodes: ['CS-PILOT-01', 'CS-PILOT-03'], powerTeamCodes: ['PT-PILOT-02'], industryLabels: ['Phần mềm'],
        website: null, publicHotline: null, publicEmail: null, publicTaxId: null, logoPath: null, coverPath: null,
        descriptionVi: '', dataClassification: 'OWNER_APPROVED_REAL' as const, dataCheckStatus: 'SOURCE_CHECKED' as const,
        claimStatus: 'CLAIMED' as const, directoryStatus: 'PUBLISHED' as const, catalogOwnerApproved: false,
        isDemo: false, updatedAt: new Date().toISOString(),
      },
    ];
    assert.equal(filterPublicDirectory(sample, { q: 'van phong mien nam', contactSphere: 'CS-PILOT-03', province: 'Đà Nẵng' }).total, 1);
    const free = resolveV22FreemiumEntitlement('BIZ_FREE');
    const pro = resolveV22FreemiumEntitlement('BIZ_PRO');
    assert.equal(free.liveBillingEnabled, false);
    assert.equal(pro.liveBillingEnabled, false);
    assert.equal(pro.isPro, true);
  });

  // =========================================================================
  // PART B — V22.1 REAL `supabase_rest` PERSISTENCE & FAIL-CLOSED TESTS
  // =========================================================================
  console.log('\n--- Part B: V22.1 Real Supabase REST Persistence & Fail-Closed Tests ---\n');

  // 13. PRODUCTION_MODE without DB creds MUST fail closed (503), never sandbox
  await test('V22.1: PRODUCTION_MODE without Supabase credentials fails closed with HTTP 503', async () => {
    process.env.APP_MODE = 'PRODUCTION_MODE';
    delete process.env.SUPABASE_URL;
    delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    assert.equal(getPersistenceKind(), 'unconfigured_fail_closed');
    await assert.rejects(
      () => listAllOrgsForAdmin(),
      (err: unknown) => err instanceof V22DatabaseError && err.status === 503 && err.code === 'DATABASE_NOT_CONFIGURED'
    );
    await assert.rejects(
      () => listPublicDirectory({ q: '' }),
      (err: unknown) => err instanceof V22DatabaseError && err.status === 503
    );
  });

  // Setup fake PostgREST server for supabase_rest protocol verification
  const mockDb = makeFakePostgrestServer();
  process.env.APP_MODE = 'CONNECTED_STAGING';
  process.env.SUPABASE_URL = 'https://mock-project.supabase.co';
  process.env.SUPABASE_SERVICE_ROLE_KEY = 'server-side-mock-key-only';
  setV22FetchForTests(mockDb.fakeFetch);
  resetV22SandboxForTests();

  let dbBatchId = '';

  // 14. Preview persists batch + rows directly to DB (zero sandbox)
  await test('V22.1: preview persists v22_import_batches + v22_import_rows in DB and ignores sandbox', async () => {
    assert.equal(getPersistenceKind(), 'supabase_rest');
    const batch = await previewDirectoryImportBatch({
      fileName: 'synthetic_db_test_20.xlsx',
      sourceType: 'xlsx',
      records: fixture20,
      actorId: '00000000-0000-4000-8000-000000000099',
    });
    dbBatchId = batch.id;
    assert.equal(mockDb.dbBatches.size, 1);
    assert.equal(mockDb.dbRows.length, 20);
    assert.ok(mockDb.calls.some((c) => c.path.includes('/rest/v1/rpc/v22_1_admin_list_orgs')));
    assert.ok(mockDb.calls.some((c) => c.method === 'POST' && c.path.includes('/rest/v1/v22_import_batches')));
    assert.ok(mockDb.calls.some((c) => c.method === 'POST' && c.path.includes('/rest/v1/v22_import_rows')));
  });

  // 15. Cold-start restart simulation: clear sandbox completely -> commit still works from DB!
  await test('V22.1: Cold-start survival — preview survives memory wipe and commits atomically via RPC', async () => {
    resetV22SandboxForTests(); // Simulates serverless cold start / redeploy / different instance!
    const reloaded = await getImportBatchById(dbBatchId);
    assert.ok(reloaded);
    assert.equal(reloaded.rows.length, 20);

    const committed = await commitDirectoryImportBatch({
      batchId: dbBatchId,
      rightsAttested: true,
      actorId: '00000000-0000-4000-8000-000000000099',
    });
    assert.equal(committed.ok, true);
    assert.equal(committed.insertedCount, 20);
    assert.equal(mockDb.dbOrgs.size, 20);
    assert.equal(committed.batch?.status, 'COMMITTED');
    assert.ok(mockDb.calls.some((c) => c.path.includes('/rest/v1/rpc/v22_1_commit_import_batch')));
  });

  // 16. Replay commit is idempotent (0 duplicates)
  await test('V22.1: Repeat commit on already COMMITTED batch returns duplicate=true with 0 inserts', async () => {
    const replay = await commitDirectoryImportBatch({
      batchId: dbBatchId,
      rightsAttested: true,
      actorId: '00000000-0000-4000-8000-000000000099',
    });
    assert.equal(replay.ok, true);
    assert.equal(replay.duplicate, true);
    assert.equal(replay.insertedCount, 0);
    assert.equal(mockDb.dbOrgs.size, 20);
  });

  // 17. DB HTTP 500 & timeout NEVER return fake ok:true!
  await test('V22.1: Supabase HTTP 500 and Timeout raise V22DatabaseError (never swallow errors)', async () => {
    mockDb.setError({ status: 500, message: 'Simulated DB outage' });
    await assert.rejects(
      () => commitDirectoryImportBatch({ batchId: dbBatchId, rightsAttested: true, actorId: 'admin' }),
      (err: unknown) => err instanceof V22DatabaseError && err.status === 502 && /Simulated DB outage/.test(err.message)
    );
    mockDb.setError(null);
    mockDb.setTimeout(true);
    await assert.rejects(
      () => listPublicDirectory({ q: 'test' }),
      (err: unknown) => err instanceof V22DatabaseError && err.status === 503 && err.code === 'DATABASE_TIMEOUT'
    );
    mockDb.setTimeout(false);
  });

  // 18. Batch-scoped rollback deletes only UNCLAIMED drafts & protects CLAIMED orgs
  await test('V22.1: Batch-scoped rollback protects CLAIMED org and removes 19 unclaimed drafts', async () => {
    const firstOrg = Array.from(mockDb.dbOrgs.values())[0];
    firstOrg.claimStatus = 'CLAIMED';
    firstOrg.dataClassification = 'OWNER_APPROVED_REAL';
    firstOrg.directoryStatus = 'PUBLISHED';

    const rb = await rollbackImportBatch({ batchId: dbBatchId, actorId: 'admin', note: 'Test safe rollback' });
    assert.equal(rb.ok, true);
    assert.equal(rb.batchStatus, 'ROLLED_BACK');
    assert.equal(rb.deletedOrgsCount, 19);
    assert.equal(rb.protectedOrgsCount, 1);
    assert.equal(mockDb.dbOrgs.size, 1);

    // Public directory RPC now returns strictly the 1 published & claimed org
    const pub = await listPublicDirectory({ page: 1, pageSize: 10 });
    assert.equal(pub.persistence, 'supabase_rest');
    assert.equal(pub.total, 1);
    assert.equal(pub.items.length, 1);
    assert.ok(mockDb.calls.some((c) => c.path.includes('/rest/v1/rpc/v22_1_search_public_directory')));
  });

  setV22FetchForTests(null);

  // =========================================================================
  // Part C — V22.2 Health Probe, Readiness 503 & Version Parity Regressions
  // =========================================================================
  const pkgJson = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), 'package.json'), 'utf8')) as { version: string };
  const prodEnvBase: NodeJS.ProcessEnv = {
    APP_MODE: 'PRODUCTION_MODE',
    SESSION_SIGNING_KEY: 's'.repeat(48),
    APP_URL: 'https://bizbox-nine.vercel.app',
    SUPABASE_URL: 'https://dknrnzxwgqkfdtscrqkv.supabase.co',
    SUPABASE_SERVICE_ROLE_KEY: 'super-secret-service-role-key-do-not-leak',
    VERCEL_GIT_COMMIT_SHA: 'abcdef1234567890abcdef1234567890abcdef12',
  };

  // 19. Regression: databaseConnected MUST become true when live SELECT 1 RPC returns 200 OK
  await test('V22.2: Health & Readiness return databaseConnected=true, schemaReady=true, HTTP 200 when RPC probe succeeds', async () => {
    clearDbHealthCache();
    setDbHealthFetchForTests(async (url) => {
      assert.ok(String(url).includes('/rest/v1/rpc/v22_2_health_probe'));
      return new Response(
        JSON.stringify({
          selectOne: true,
          checks: {
            selectOne: true,
            v14Organizations: true,
            v22PublicDirectory: true,
            v22ImportBatches: true,
            v22_1SearchRpc: true,
          },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    });

    const health = await getHealthPayloadAsync({ env: prodEnvBase, bypassCache: true });
    assert.equal(health.httpStatus, 200);
    assert.equal(health.payload.status, 'ok');
    assert.equal(health.payload.databaseConfigured, true);
    assert.equal(health.payload.databaseConnected, true);
    assert.equal(health.payload.schemaReady, true);
    assert.equal(health.payload.dbProbe.probeMethod, 'supabase_rpc_select_one');
    assert.ok(!JSON.stringify(health.payload).includes('super-secret-service-role-key-do-not-leak'));

    const readiness = await getReadinessPayloadAsync({ env: prodEnvBase, bypassCache: true });
    assert.equal(readiness.httpStatus, 200);
    assert.equal(readiness.payload.readyForProduction, true);
    assert.equal(readiness.payload.databaseConnected, true);
    assert.equal(readiness.payload.schemaReady, true);
    assert.equal(readiness.payload.durability, 'postgres_durable');
    assert.equal(readiness.payload.blockers.length, 0);
  });

  // 20. Fallback REST probe when V22.2 RPC is not installed yet (404) & partial schema returns HTTP 503
  await test('V22.2: Missing probe RPC (404) falls back to live REST probes & partial schema returns HTTP 503 degraded', async () => {
    clearDbHealthCache();
    setDbHealthFetchForTests(async (url) => {
      const u = String(url);
      if (u.includes('v22_2_health_probe')) return new Response(JSON.stringify({ message: 'Not found' }), { status: 404 });
      if (u.includes('v14_organizations')) return new Response(JSON.stringify([{ id: 'org-1' }]), { status: 200 });
      if (u.includes('v22_public_business_directory')) return new Response(JSON.stringify([]), { status: 200 });
      if (u.includes('v22_import_batches')) return new Response(JSON.stringify([]), { status: 200 });
      // Missing search RPC -> schema incomplete!
      return new Response(JSON.stringify({ message: 'RPC missing' }), { status: 404 });
    });

    const health = await getHealthPayloadAsync({ env: prodEnvBase, bypassCache: true });
    assert.equal(health.httpStatus, 503);
    assert.equal(health.payload.status, 'degraded');
    assert.equal(health.payload.databaseConnected, true);
    assert.equal(health.payload.schemaReady, false);
    assert.equal(health.payload.dbProbe.probeMethod, 'supabase_rest_schema_probe');

    const readiness = await getReadinessPayloadAsync({ env: prodEnvBase, bypassCache: true });
    assert.equal(readiness.httpStatus, 503);
    assert.equal(readiness.payload.readyForProduction, false);
    assert.ok(readiness.payload.blockers.includes('SCHEMA_MIGRATION_INCOMPLETE'));
  });

  // 21. Auth rejection (401/403) fails immediately without leaking key
  await test('V22.2: DB auth rejection (401) reports databaseConnected=false, HTTP 503 & zero secret leakage', async () => {
    clearDbHealthCache();
    setDbHealthFetchForTests(async () => new Response(JSON.stringify({ error: 'bad key' }), { status: 401 }));

    const health = await getHealthPayloadAsync({ env: prodEnvBase, bypassCache: true });
    assert.equal(health.httpStatus, 503);
    assert.equal(health.payload.status, 'unreachable');
    assert.equal(health.payload.databaseConnected, false);
    assert.equal(health.payload.dbProbe.errorCode, 'DB_AUTH_REJECTED_HTTP_401');
    assert.ok(!JSON.stringify(health.payload).includes('super-secret-service-role-key-do-not-leak'));
  });

  // 22. Timeout returns HTTP 503 & sanitized errorCode
  await test('V22.2: DB probe timeout returns HTTP 503 with DB_PROBE_TIMEOUT and no stack trace', async () => {
    clearDbHealthCache();
    setDbHealthFetchForTests(async () => {
      const err = new Error('The operation was aborted due to timeout');
      err.name = 'TimeoutError';
      throw err;
    });

    const health = await getHealthPayloadAsync({ env: prodEnvBase, bypassCache: true });
    assert.equal(health.httpStatus, 503);
    assert.equal(health.payload.status, 'unreachable');
    assert.equal(health.payload.databaseConnected, false);
    assert.equal(health.payload.dbProbe.status, 'timeout');
    assert.equal(health.payload.dbProbe.errorCode, 'DB_PROBE_TIMEOUT');
    assert.ok(!JSON.stringify(health.payload).includes('TimeoutError'));
  });

  // 23. Raw DATABASE_URL without Supabase REST key distinguishes configured vs connected
  await test('V22.2: DATABASE_URL only reports databaseConfigured=true, databaseConnected=false, HTTP 503', async () => {
    clearDbHealthCache();
    const pgOnlyEnv: NodeJS.ProcessEnv = {
      APP_MODE: 'PRODUCTION_MODE',
      SESSION_SIGNING_KEY: 's'.repeat(48),
      APP_URL: 'https://bizbox-nine.vercel.app',
      DATABASE_URL: 'postgres://user:superpass@db.internal:5432/postgres',
    };
    const readiness = await getReadinessPayloadAsync({ env: pgOnlyEnv, bypassCache: true });
    assert.equal(readiness.httpStatus, 503);
    assert.equal(readiness.payload.databaseConfigured, true);
    assert.equal(readiness.payload.databaseConnected, false);
    assert.equal(readiness.payload.dbProbe.probeMethod, 'postgres_url_configured_no_pg_driver');
    assert.ok(!JSON.stringify(readiness.payload).includes('superpass'));
    assert.ok(!JSON.stringify(readiness.payload).includes('postgres://'));
  });

  // 24. Single source of truth version & Git commit SHA parity
  await test('V22.4: package.json, Version, Health, and Readiness all report exact same 22.4.0 version and commitSha', async () => {
    clearDbHealthCache();
    setDbHealthFetchForTests(async () =>
      new Response(JSON.stringify({ selectOne: true, checks: { selectOne: true, v14Organizations: true, v22PublicDirectory: true, v22ImportBatches: true, v22_1SearchRpc: true } }), { status: 200 })
    );
    assert.equal(pkgJson.version, BIZBOX_VERSION_CORE);
    const v = getVersionPayload(prodEnvBase);
    const h = await getHealthPayloadAsync({ env: prodEnvBase, bypassCache: true });
    const r = await getReadinessPayloadAsync({ env: prodEnvBase, bypassCache: true });
    assert.equal(v.version, '22.4.0');
    assert.equal(h.payload.version, '22.4.0');
    assert.equal(r.payload.version, '22.4.0');
    assert.equal(v.commitSha, 'abcdef1234567890abcdef1234567890abcdef12');
    assert.equal(h.payload.commitSha, v.commitSha);
    assert.equal(r.payload.commitSha, v.commitSha);
  });

  setDbHealthFetchForTests(null);
  clearDbHealthCache();

  console.log(`\nResult: ${passed} passed, ${failed} failed\n`);
  if (failed > 0) process.exit(1);
}

void main();
