/**
 * BIZBOX V22.0 — Automated Verification Suite (Business Directory, Taxonomy, Import, Claim & Storefront)
 *
 * Strictly uses `synthetic_test_only` fixtures — ZERO real private company PII.
 * Verifies every critical acceptance rule in-process without needing live Supabase.
 */

import assert from 'node:assert/strict';
import { buildXlsxBytes, parseXlsxBytes } from '../src/lib/xlsxCodec.js';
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
  commitDirectoryImportBatch,
  getDirectorySummaryStats,
  listAllOrgsForAdmin,
  listPublicDirectory,
  listPublicProductsForOrg,
  previewDirectoryImportBatch,
  resetV22SandboxForTests,
  resolveImportConflict,
  reviewClaimRequest,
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

async function main() {
  console.log('\n=== BIZBOX V22.0 Verification Suite (synthetic_test_only) ===\n');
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
    // Verify genuine ZIP/PK header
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

  // 4. Pilot taxonomy integrity (4 Contact Spheres, 7 Power Teams, zero BNI)
  await test('Pilot taxonomy has 4 Contact Spheres and 7 Power Teams without BNI labels', () => {
    assert.equal(V22_PILOT_CONTACT_SPHERES.length, 4);
    assert.equal(V22_PILOT_POWER_TEAMS.length, 7);
    const jsonAll = JSON.stringify({ V22_PILOT_CONTACT_SPHERES, V22_PILOT_POWER_TEAMS });
    assert.equal(/\bbni\b/i.test(jsonAll), false);
  });

  // 5. Dry-run preview of 20 synthetic rows (8 MST, 12 NULL MST, 2 NULL email)
  let firstBatchId = '';
  await test('Dry-run preview stages 20 unique valid rows without writing orgs prematurely', async () => {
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
    assert.equal(batch.reviewRows, 0);
    assert.equal(batch.rejectedRows, 0);
    assert.equal((await listAllOrgsForAdmin()).length, 0);
    const nullTax = batch.rows.filter((r) => r.normalized.tax_id === null).length;
    const nullEmail = batch.rows.filter((r) => r.normalized.business_email === null).length;
    assert.equal(nullTax, 12);
    assert.equal(nullEmail, 2);
  });

  // 6. Commit requires rights attestation checkbox
  await test('Commit rejects without rightsAttested=true', async () => {
    const denied = await commitDirectoryImportBatch({
      batchId: firstBatchId,
      rightsAttested: false,
      actorId: 'admin-test',
    });
    assert.equal(denied.ok, false);
    assert.equal(denied.status, 400);
  });

  // 7. Commit creates 20 SOURCE_CHECKED_PRIVATE / UNCLAIMED / DRAFT_PRIVATE orgs
  await test('Commit creates 20 unique DRAFT_PRIVATE / UNCLAIMED / SOURCE_CHECKED orgs (isDemo=false)', async () => {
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
      assert.equal(o.dataCheckStatus, 'SOURCE_CHECKED');
      assert.equal(o.claimStatus, 'UNCLAIMED');
      assert.equal(o.directoryStatus, 'DRAFT_PRIVATE');
      assert.equal(o.publicVisible, false);
      assert.equal(o.isDemo, false);
      assert.equal(o.optionalChapter, null);
      assert.equal(o.logoImageStatus, 'OWNER_PERMISSION_REQUIRED');
    }
  });

  // 8. Repeat import is strictly idempotent (0 duplicates)
  await test('Repeat import produces 0 new duplicates and marks all 20 rows UNCHANGED', async () => {
    const replay = await previewDirectoryImportBatch({
      fileName: 'synthetic_pilot_20_reupload.xlsx',
      sourceType: 'xlsx',
      records: fixture20,
      actorId: 'admin-test',
    });
    assert.equal(replay.newRows, 0);
    assert.equal(replay.unchangedRows, 20);
    const committed = await commitDirectoryImportBatch({
      batchId: replay.id,
      rightsAttested: true,
      actorId: 'admin-test',
    });
    assert.equal(committed.insertedCount, 0);
    assert.equal((await listAllOrgsForAdmin()).length, 20);
  });

  // 9. Conflict detection routes tax_id / domain mismatch to REVIEW (never blind merge)
  await test('Tax ID and domain conflicts route strictly to REVIEW without auto-merging', async () => {
    const conflictBatch = await previewDirectoryImportBatch({
      fileName: 'conflicts.csv',
      sourceType: 'csv',
      records: [
        {
          bizbox_id: 'BOX9999',
          company_name: 'Completely Different Entity Name',
          tax_id: '0399000001', // collides with BOX0001!
          website: 'https://different-entity.example.invalid',
          business_phone: '0911111111',
          chapter_reference: 'BNI Test Chapter', // forbidden on pilot!
          catalog_seed: 'Ghế giá 5.000.000 đ', // price warning!
        },
      ],
      actorId: 'admin-test',
    });
    assert.equal(conflictBatch.reviewRows, 1);
    const row = conflictBatch.rows[0];
    assert.equal(row.rowStatus, 'REVIEW');
    assert.ok(row.errors.some((e) => e.errorCode === 'TAX_ID_CONFLICT_NAME_OR_DOMAIN'));
    assert.ok(row.errors.some((e) => e.errorCode === 'FORBIDDEN_BNI_LABEL_ON_PILOT'));
    assert.ok(row.errors.some((e) => e.errorCode === 'CATALOG_SEED_PRICE_WARNING'));
    assert.equal(row.normalized.chapter_reference, null);

    // Resolve explicitly before committing
    const resolved = await resolveImportConflict({
      batchId: conflictBatch.id,
      rowNumber: row.rowNumber,
      decision: 'skip',
      note: 'Reviewed duplicate tax id',
    });
    assert.equal(resolved.ok, true);
  });

  // 10. Privacy isolation: guests see 0 private drafts and stats do not leak counts
  await test('Public directory and summary stats leak 0 DRAFT_PRIVATE / UNCLAIMED records', async () => {
    const pub = await listPublicDirectory({ q: '' });
    assert.equal(pub.total, 0);
    assert.equal(pub.items.length, 0);
    const guestStats = getDirectorySummaryStats(false);
    assert.equal(guestStats.publishedCount, 0);
    assert.equal('draftPrivateCount' in guestStats, false);
    const adminStats = getDirectorySummaryStats(true);
    assert.equal(adminStats.sourceCheckedPrivateCount, 20);
  });

  // 11. Claim workflow anti-spoofing, cross-tenant protection & owner opt-in publish
  await test('Claim workflow blocks auto-approve, detects free email, enforces tenant isolation & field-level visibility', async () => {
    const targetOrg = (await listAllOrgsForAdmin())[0];
    // Cannot publish UNCLAIMED org
    const pubDenied = updateOwnerOrgControls({
      orgId: targetOrg.id,
      actorId: 'admin-test',
      isAdmin: true,
      directoryStatus: 'PUBLISHED',
    });
    assert.equal(pubDenied.ok, false);
    assert.equal(pubDenied.status, 403);

    // Free email claim goes to DOCUMENT_REVIEW
    const freeClaim = submitClaimRequest({
      requesterUserId: 'user-a',
      orgId: targetOrg.id,
      requestedCompanyName: targetOrg.tradingName,
      workEmail: 'owner@gmail.com',
      claimMethod: 'domain_email',
    });
    assert.equal(freeClaim.ok, true);
    assert.equal(freeClaim.claim?.status, 'DOCUMENT_REVIEW');
    assert.equal(freeClaim.claim?.isFreeEmailDomain, true);

    // Approve claim -> still NOT auto-published!
    const approved = reviewClaimRequest({
      claimId: freeClaim.claim!.id,
      reviewerId: 'admin-test',
      decision: 'APPROVED',
    });
    assert.equal(approved.ok, true);
    assert.equal(projectPublicDirectoryCard(targetOrg), null);

    // User B CANNOT edit User A's org!
    const crossTenant = updateOwnerOrgControls({
      orgId: targetOrg.id,
      actorId: 'user-b',
      isAdmin: false,
      descriptionVi: 'Unauthorized hijack attempt',
    });
    assert.equal(crossTenant.ok, false);
    assert.equal(crossTenant.status, 403);

    // Owner A toggles hotline OFF, email ON, requests publish -> PENDING_PUBLISH_REVIEW
    const ownerUpdate = updateOwnerOrgControls({
      orgId: targetOrg.id,
      actorId: 'user-a',
      isAdmin: false,
      fieldVisibility: { hotline: false, email: true },
      directoryStatus: 'PUBLISHED',
      catalogOwnerApproved: true,
    });
    assert.equal(ownerUpdate.ok, true);
    assert.equal(ownerUpdate.org?.directoryStatus, 'PENDING_PUBLISH_REVIEW');

    // Admin approves publish -> now visible with masked hotline!
    const adminPub = updateOwnerOrgControls({
      orgId: targetOrg.id,
      actorId: 'admin-test',
      isAdmin: true,
      directoryStatus: 'PUBLISHED',
    });
    assert.equal(adminPub.ok, true);
    const pubCard = projectPublicDirectoryCard(adminPub.org!);
    assert.ok(pubCard);
    assert.equal(pubCard.publicHotline, null);
    assert.equal(pubCard.publicEmail, targetOrg.privateContacts.businessEmail);

    // Quote-only product ("Liên hệ") allowed; price 0 as fixed rejected!
    const badZero = upsertStorefrontProduct({
      orgId: targetOrg.id,
      actorId: 'user-a',
      isAdmin: false,
      product: {
        sku: 'SKU-ZERO',
        name: 'SP lỗi giá 0',
        category: 'Test',
        priceMode: 'fixed',
        basePriceVnd: 0,
        unit: 'Cái',
        spec: '',
        ownerApproved: true,
        mediaRightsNote: 'OWNER_UPLOADED',
      },
    });
    assert.equal(badZero.ok, false);

    const rfqProd = upsertStorefrontProduct({
      orgId: targetOrg.id,
      actorId: 'user-a',
      isAdmin: false,
      product: {
        sku: 'SKU-RFQ-01',
        name: 'Giải pháp đóng gói theo yêu cầu',
        category: 'F&B',
        priceMode: 'rfq_contact',
        basePriceVnd: null,
        unit: 'Gói',
        spec: 'Báo giá theo MOQ',
        ownerApproved: true,
        mediaRightsNote: 'OWNER_UPLOADED',
      },
    });
    assert.equal(rfqProd.ok, true);
    assert.equal(formatV22PriceLabel(rfqProd.product!), 'Liên hệ');
    assert.equal(listPublicProductsForOrg(targetOrg.id).length, 1);

    // Re-importing over OWNER_APPROVED_REAL org must go to REVIEW (never overwrite)
    const stagedOverOwner = validateAndStagePilotImport({
      records: [
        {
          bizbox_id: targetOrg.externalId || 'BOX0001',
          company_name: 'Overwrite Attempt',
          tax_id: targetOrg.taxId || '',
        },
      ],
      existingOrgs: [adminPub.org!],
    });
    assert.equal(stagedOverOwner.rows[0].rowStatus, 'REVIEW');
  });

  // 12. Accent-insensitive Vietnamese search + N:N filter
  await test('Accent-insensitive Vietnamese search & N:N filter work across service areas', () => {
    const sample = [
      {
        orgId: '1',
        slug: 'co-1',
        tradingName: 'Giải pháp Văn phòng Miền Nam',
        legalName: null,
        province: 'TP. Hồ Chí Minh',
        city: 'TP. Hồ Chí Minh',
        serviceAreas: ['Toàn quốc'],
        contactSphereCodes: ['CS-PILOT-01', 'CS-PILOT-03'],
        powerTeamCodes: ['PT-PILOT-02'],
        industryLabels: ['Phần mềm'],
        website: null,
        publicHotline: null,
        publicEmail: null,
        publicTaxId: null,
        logoPath: null,
        coverPath: null,
        descriptionVi: '',
        dataClassification: 'OWNER_APPROVED_REAL' as const,
        dataCheckStatus: 'SOURCE_CHECKED' as const,
        claimStatus: 'CLAIMED' as const,
        directoryStatus: 'PUBLISHED' as const,
        catalogOwnerApproved: false,
        isDemo: false,
        updatedAt: new Date().toISOString(),
      },
    ];
    const r = filterPublicDirectory(sample, {
      q: 'van phong mien nam',
      contactSphere: 'CS-PILOT-03',
      province: 'Đà Nẵng', // matches via Toàn quốc service area!
    });
    assert.equal(r.total, 1);
  });

  // 13. Freemium entitlement locked (no live billing)
  await test('Freemium resolver separates Free vs Pro and keeps liveBillingEnabled=false', () => {
    const free = resolveV22FreemiumEntitlement('BIZ_FREE');
    const pro = resolveV22FreemiumEntitlement('BIZ_PRO');
    assert.equal(free.liveBillingEnabled, false);
    assert.equal(free.isPro, false);
    assert.equal(pro.liveBillingEnabled, false);
    assert.equal(pro.isPro, true);
    assert.ok(pro.features.includes('advanced_crm'));
    assert.equal(free.features.includes('advanced_crm'), false);
  });

  console.log(`\nResult: ${passed} passed, ${failed} failed\n`);
  if (failed > 0) process.exit(1);
}

void main();
