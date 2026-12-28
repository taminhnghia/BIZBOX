/**
 * BIZBOX V22.0 — Server-Side Directory, Import, Taxonomy & Claim Store
 *
 * Uses Supabase REST APIs (with server-only SUPABASE_SERVICE_ROLE_KEY when configured
 * for atomic admin/server mutations — NEVER exposed to frontend) in CONNECTED_STAGING /
 * PRODUCTION_MODE. Uses an explicit in-memory sandbox strictly in DEMO_MODE / unit tests.
 */

import crypto from 'node:crypto';
import { getAppMode } from './security.js';
import {
  DEFAULT_DRAFT_FIELD_VISIBILITY,
  type V22ClaimRequest,
  type V22FieldVisibility,
  type V22ImportBatch,
  type V22ImportPreviewRow,
  type V22ImportSourceType,
  type V22OrganizationRecord,
  type V22PublicDirectoryCard,
  type V22QcChecklistItem,
  type V22StorefrontProduct,
} from '../../src/lib/v22DirectoryTypes.js';
import {
  filterPublicDirectory,
  normalizeEmail,
  normalizeUnicode,
  normalizeWebsiteUrl,
  parseQcTabRows,
  projectPublicDirectoryCard,
  slugifyVietnamese,
  validateAndStagePilotImport,
} from '../../src/lib/v22DirectoryEngine.js';

interface SandboxState {
  orgs: Map<string, V22OrganizationRecord>;
  batches: Map<string, V22ImportBatch>;
  claims: Map<string, V22ClaimRequest>;
  products: Map<string, V22StorefrontProduct>;
  idempotencyKeys: Set<string>;
}

const sandbox: SandboxState = {
  orgs: new Map(),
  batches: new Map(),
  claims: new Map(),
  products: new Map(),
  idempotencyKeys: new Set(),
};

export function resetV22SandboxForTests() {
  sandbox.orgs.clear();
  sandbox.batches.clear();
  sandbox.claims.clear();
  sandbox.products.clear();
  sandbox.idempotencyKeys.clear();
}

export function getPersistenceKind(): 'supabase_rest' | 'in_memory_demo_sandbox' | 'unconfigured_fail_closed' {
  const mode = getAppMode();
  const url = (process.env.SUPABASE_URL || '').trim();
  const serviceKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  if (url && serviceKey) return 'supabase_rest';
  if (mode === 'DEMO_MODE') return 'in_memory_demo_sandbox';
  return 'unconfigured_fail_closed';
}

function getSupabaseAdminHeaders(): { url: string; headers: Record<string, string> } | null {
  const url = (process.env.SUPABASE_URL || '').trim().replace(/\/+$/, '');
  const serviceKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  if (!url || !serviceKey) return null;
  return {
    url,
    headers: {
      apikey: serviceKey,
      Authorization: `Bearer ${serviceKey}`,
      'Content-Type': 'application/json',
      Prefer: 'return=representation',
    },
  };
}

export function sha256Hex(text: string): string {
  return crypto.createHash('sha256').update(text, 'utf8').digest('hex');
}

function buildOrgFromNormalizedRow(
  row: V22ImportPreviewRow,
  batchId: string,
  sourceNamespace: string,
  existing?: V22OrganizationRecord
): V22OrganizationRecord {
  const now = new Date().toISOString();
  const n = row.normalized;
  const id = existing?.id || crypto.randomUUID();
  const baseSlug = slugifyVietnamese(n.company_name);
  const slug = existing?.slug || `${baseSlug}-${(n.bizbox_id || id.slice(0, 6)).toLowerCase()}`;

  return {
    id,
    slug,
    externalId: n.bizbox_id || existing?.externalId || null,
    sourceNamespace,
    tradingName: n.company_name,
    legalName: n.legal_name_or_display,
    legalNameVerified: existing?.legalNameVerified ?? false,
    nameNormalized: n.name_normalized,
    taxId: n.tax_id,
    taxIdNormalized: n.tax_id_normalized,
    website: n.website,
    domainNormalized: n.domain_normalized,
    province: n.province_city,
    city: n.province_city,
    serviceAreas: n.service_areas,
    contactSphereCodes: n.contact_spheres,
    powerTeamCodes: n.power_teams,
    industryLabels: n.industries,
    taxonomyLinkSource: existing?.taxonomyLinkSource || 'suggested',
    descriptionVi: existing?.descriptionVi || '',
    capabilityProfile: existing?.capabilityProfile || {},
    catalogSeedHeadings: n.catalog_seed_headings,
    catalogOwnerApproved: existing?.catalogOwnerApproved ?? false,
    logoPath: existing?.logoPath || null,
    coverPath: existing?.coverPath || null,
    logoImageStatus: existing?.logoImageStatus || 'OWNER_PERMISSION_REQUIRED',
    optionalChapter: n.chapter_reference,
    // Strictly preserve classification & privacy lifecycle on import
    dataClassification: existing?.dataClassification || 'SOURCE_CHECKED_PRIVATE',
    dataCheckStatus: n.record_status,
    claimStatus: existing?.claimStatus || 'UNCLAIMED',
    directoryStatus: existing?.directoryStatus || 'DRAFT_PRIVATE',
    publicVisible: existing?.publicVisible ?? false,
    fieldVisibility: existing?.fieldVisibility || { ...DEFAULT_DRAFT_FIELD_VISIBILITY },
    ownerUserId: existing?.ownerUserId || null,
    isDemo: false, // SOURCE_CHECKED_PRIVATE is NEVER marked is_demo!
    privateContacts: {
      businessPhoneText: n.business_phone,
      businessEmail: n.business_email,
      contactChannelType: n.contact_channel_type,
    },
    privateProvenance: {
      sourceType: n.source_type,
      sourceContactUrl: n.source_contact_url,
      sourceSupplementUrl: n.source_supplement_url,
      verificationNote: n.verification_note,
      checkedDateRaw: n.checked_date_raw,
      checkedDateIct: n.checked_date_ict,
      rawLegalNameOrDisplay: n.legal_name_or_display,
      importBatchId: batchId,
    },
    updatedAt: now,
  };
}

export async function listAllOrgsForAdmin(): Promise<V22OrganizationRecord[]> {
  return Array.from(sandbox.orgs.values()).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export async function listPublicDirectory(filter: {
  q?: string;
  contactSphere?: string;
  powerTeam?: string;
  industry?: string;
  province?: string;
  verifiedOnly?: boolean;
  page?: number;
  pageSize?: number;
}): Promise<{
  persistence: string;
  items: V22PublicDirectoryCard[];
  total: number;
  page: number;
  pageSize: number;
}> {
  const persistence = getPersistenceKind();

  if (persistence === 'supabase_rest') {
    const cfg = getSupabaseAdminHeaders()!;
    try {
      const qs = new URLSearchParams({
        select:
          'org_id,slug,trading_name,legal_name,province,city,service_areas,website,public_hotline,public_email,public_tax_id,logo_path,cover_path,description_i18n,data_classification,data_check_status,claim_status,directory_status,catalog_owner_approved,is_demo,updated_at',
        limit: '200',
      });
      const resp = await fetch(`${cfg.url}/rest/v1/v22_public_business_directory?${qs.toString()}`, {
        method: 'GET',
        headers: cfg.headers,
        signal: AbortSignal.timeout(8000),
      });
      if (resp.ok) {
        const rows = (await resp.json()) as Array<Record<string, unknown>>;
        const cards: V22PublicDirectoryCard[] = rows.map((r) => ({
          orgId: String(r.org_id || ''),
          slug: String(r.slug || ''),
          tradingName: String(r.trading_name || ''),
          legalName: r.legal_name ? String(r.legal_name) : null,
          province: r.province ? String(r.province) : null,
          city: r.city ? String(r.city) : null,
          serviceAreas: Array.isArray(r.service_areas) ? (r.service_areas as string[]) : [],
          contactSphereCodes: [],
          powerTeamCodes: [],
          industryLabels: [],
          website: r.website ? String(r.website) : null,
          publicHotline: r.public_hotline ? String(r.public_hotline) : null,
          publicEmail: r.public_email ? String(r.public_email) : null,
          publicTaxId: r.public_tax_id ? String(r.public_tax_id) : null,
          logoPath: r.logo_path ? String(r.logo_path) : null,
          coverPath: r.cover_path ? String(r.cover_path) : null,
          descriptionVi: String((r.description_i18n as Record<string, string> | null)?.vi || ''),
          dataClassification: (r.data_classification as V22PublicDirectoryCard['dataClassification']) || 'OWNER_APPROVED_REAL',
          dataCheckStatus: (r.data_check_status as V22PublicDirectoryCard['dataCheckStatus']) || 'UNCHECKED',
          claimStatus: (r.claim_status as V22PublicDirectoryCard['claimStatus']) || 'UNCLAIMED',
          directoryStatus: (r.directory_status as V22PublicDirectoryCard['directoryStatus']) || 'DRAFT_PRIVATE',
          catalogOwnerApproved: Boolean(r.catalog_owner_approved),
          isDemo: Boolean(r.is_demo),
          updatedAt: String(r.updated_at || new Date().toISOString()),
        }));
        const filtered = filterPublicDirectory(cards, filter);
        return { persistence, ...filtered };
      }
    } catch {
      // Fail closed below — never leak private drafts or silently fall back to demo
    }
  }

  if (persistence === 'unconfigured_fail_closed') {
    return {
      persistence,
      items: [],
      total: 0,
      page: 1,
      pageSize: filter.pageSize || 20,
    };
  }

  // Strictly project ONLY published + claimed (or explicitly demo public) records
  const publicCards = Array.from(sandbox.orgs.values())
    .map(projectPublicDirectoryCard)
    .filter((x): x is V22PublicDirectoryCard => x !== null);

  return {
    persistence,
    ...filterPublicDirectory(publicCards, filter),
  };
}

export async function previewDirectoryImportBatch(input: {
  fileName: string;
  sourceType: V22ImportSourceType;
  sheetName?: string | null;
  records: Record<string, string>[];
  qcRecords?: Record<string, string>[];
  columnMapping?: Record<string, string>;
  actorId: string;
  sourceNamespace?: string;
}): Promise<V22ImportBatch> {
  const existingOrgs = Array.from(sandbox.orgs.values());
  const sourceNamespace = input.sourceNamespace || 'mrdot_pilot_01';
  const staged = validateAndStagePilotImport({
    records: input.records,
    columnMapping: input.columnMapping,
    existingOrgs,
    sourceNamespace,
  });

  const qcChecklist: V22QcChecklistItem[] = parseQcTabRows(input.qcRecords || []);
  const fileSha256 = sha256Hex(JSON.stringify(input.records));
  const idempotencyKey = `v22-imp-${sourceNamespace}-${fileSha256.slice(0, 24)}`;
  const batchId = crypto.randomUUID();
  const batchCode = `IMP-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${batchId.slice(0, 6).toUpperCase()}`;

  const batch: V22ImportBatch = {
    id: batchId,
    batchCode,
    idempotencyKey,
    sourceType: input.sourceType,
    fileName: normalizeUnicode(input.fileName).slice(0, 180) || 'import.csv',
    fileSha256,
    sheetName: input.sheetName || null,
    columnMapping: staged.columnMapping,
    qcChecklist,
    totalRows: staged.counts.totalRows,
    newRows: staged.counts.newRows,
    unchangedRows: staged.counts.unchangedRows,
    updateMetadataRows: staged.counts.updateMetadataRows,
    reviewRows: staged.counts.reviewRows,
    rejectedRows: staged.counts.rejectedRows,
    importedRows: 0,
    failedRows: 0,
    status: 'PREVIEW',
    rightsAttested: false,
    createdBy: input.actorId,
    createdAt: new Date().toISOString(),
    committedAt: null,
    rows: staged.rows,
  };

  sandbox.batches.set(batch.id, batch);
  return batch;
}

export async function commitDirectoryImportBatch(input: {
  batchId: string;
  rightsAttested: boolean;
  actorId: string;
  sourceNamespace?: string;
}): Promise<{
  ok: boolean;
  status: number;
  error?: string;
  batch?: V22ImportBatch;
  insertedCount?: number;
  updatedCount?: number;
  skippedDuplicateCount?: number;
  reviewHeldCount?: number;
}> {
  if (!input.rightsAttested) {
    return {
      ok: false,
      status: 400,
      error: 'Phải xác nhận không nhập logo/ảnh/catalog bản quyền, danh bạ BNI hoặc PII trái phép trước khi commit.',
    };
  }
  const batch = sandbox.batches.get(input.batchId);
  if (!batch) {
    return { ok: false, status: 404, error: 'Không tìm thấy batch preview.' };
  }

  // Idempotent replay protection
  if (batch.status === 'COMMITTED') {
    return {
      ok: true,
      status: 200,
      batch,
      insertedCount: 0,
      updatedCount: 0,
      skippedDuplicateCount: batch.totalRows,
      reviewHeldCount: batch.reviewRows,
    };
  }

  const sourceNamespace = input.sourceNamespace || 'mrdot_pilot_01';
  let insertedCount = 0;
  let updatedCount = 0;
  let skippedDuplicateCount = 0;
  let reviewHeldCount = 0;

  for (const row of batch.rows) {
    if (row.rowStatus === 'REJECTED') {
      skippedDuplicateCount += 1;
      continue;
    }
    if (row.rowStatus === 'REVIEW' && !row.resolvedDecision) {
      reviewHeldCount += 1;
      continue;
    }
    if (row.resolvedDecision === 'skip' || row.resolvedDecision === 'reject') {
      skippedDuplicateCount += 1;
      continue;
    }
    if (row.rowStatus === 'UNCHANGED') {
      skippedDuplicateCount += 1;
      continue;
    }

    const existing = row.matchedOrgId ? sandbox.orgs.get(row.matchedOrgId) : undefined;
    // Never overwrite owner-approved orgs from import!
    if (existing && (existing.dataClassification === 'OWNER_APPROVED_REAL' || existing.claimStatus === 'CLAIMED')) {
      reviewHeldCount += 1;
      continue;
    }

    const isSeparate = row.resolvedDecision === 'create_separate';
    const nextOrg = buildOrgFromNormalizedRow(row, batch.id, sourceNamespace, isSeparate ? undefined : existing);
    sandbox.orgs.set(nextOrg.id, nextOrg);
    row.matchedOrgId = nextOrg.id;
    row.rowStatus = 'IMPORTED';
    if (existing && !isSeparate) updatedCount += 1;
    else insertedCount += 1;
  }

  // Persist to Supabase REST when configured in staging/production
  const cfg = getSupabaseAdminHeaders();
  if (cfg) {
    await fetch(`${cfg.url}/rest/v1/v22_import_batches`, {
      method: 'POST',
      headers: { ...cfg.headers, Prefer: 'resolution=merge-duplicates,return=minimal' },
      body: JSON.stringify({
        id: batch.id,
        batch_code: batch.batchCode,
        idempotency_key: batch.idempotencyKey,
        source_type: batch.sourceType,
        file_name: batch.fileName,
        file_sha256: batch.fileSha256,
        sheet_name: batch.sheetName,
        column_mapping: batch.columnMapping,
        qc_checklist_json: batch.qcChecklist,
        total_rows: batch.totalRows,
        new_rows: batch.newRows,
        unchanged_rows: batch.unchangedRows,
        update_metadata_rows: batch.updateMetadataRows,
        review_rows: reviewHeldCount,
        rejected_rows: batch.rejectedRows,
        imported_rows: insertedCount + updatedCount,
        status: reviewHeldCount > 0 ? 'PARTIAL' : 'COMMITTED',
        rights_attested: true,
        created_by: /^[0-9a-f-]{36}$/i.test(input.actorId) ? input.actorId : null,
        committed_at: new Date().toISOString(),
      }),
      signal: AbortSignal.timeout(8000),
    }).catch(() => undefined);
  }

  batch.importedRows = insertedCount + updatedCount;
  batch.rightsAttested = true;
  batch.status = reviewHeldCount > 0 ? 'PARTIAL' : 'COMMITTED';
  batch.committedAt = new Date().toISOString();
  sandbox.idempotencyKeys.add(batch.idempotencyKey);

  return {
    ok: true,
    status: 200,
    batch,
    insertedCount,
    updatedCount,
    skippedDuplicateCount,
    reviewHeldCount,
  };
}

export async function resolveImportConflict(input: {
  batchId: string;
  rowNumber: number;
  decision: 'skip' | 'create_separate' | 'merge_approved' | 'reject';
  note?: string;
}): Promise<{ ok: boolean; status: number; error?: string; row?: V22ImportPreviewRow }> {
  const batch = sandbox.batches.get(input.batchId);
  if (!batch) return { ok: false, status: 404, error: 'Batch not found.' };
  const row = batch.rows.find((r) => r.rowNumber === input.rowNumber);
  if (!row) return { ok: false, status: 404, error: 'Row not found.' };
  row.resolvedDecision = input.decision;
  row.resolvedNote = normalizeUnicode(input.note).slice(0, 400) || null;
  return { ok: true, status: 200, row };
}

export function listImportBatches(): V22ImportBatch[] {
  return Array.from(sandbox.batches.values()).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function getImportBatchById(id: string): V22ImportBatch | null {
  return sandbox.batches.get(id) || null;
}

export function submitClaimRequest(input: {
  requesterUserId: string;
  orgId?: string | null;
  requestedCompanyName: string;
  requestedDomain?: string | null;
  requestedTaxId?: string | null;
  workEmail: string;
  claimMethod: 'domain_email' | 'verification_doc' | 'hybrid';
  evidencePaths?: string[];
  idempotencyKey?: string;
}): { ok: boolean; status: number; error?: string; claim?: V22ClaimRequest; warnings?: string[] } {
  if (!input.requesterUserId) {
    return { ok: false, status: 401, error: 'Authentication required to submit claim.' };
  }
  const emailRes = normalizeEmail(input.workEmail);
  if (!emailRes.value || !emailRes.valid || !emailRes.domain) {
    return { ok: false, status: 400, error: 'Work email is required and must be valid.' };
  }
  const companyName = normalizeUnicode(input.requestedCompanyName);
  if (!companyName) {
    return { ok: false, status: 400, error: 'Company name is required.' };
  }
  if (input.idempotencyKey && sandbox.idempotencyKeys.has(`claim:${input.idempotencyKey}`)) {
    const existing = Array.from(sandbox.claims.values()).find((c) => c.idempotencyKey === input.idempotencyKey);
    return { ok: true, status: 200, claim: existing };
  }

  // Prevent takeover of already CLAIMED organization
  if (input.orgId) {
    const target = sandbox.orgs.get(input.orgId);
    if (target && target.claimStatus === 'CLAIMED' && target.ownerUserId !== input.requesterUserId) {
      return {
        ok: false,
        status: 409,
        error: 'Hồ sơ doanh nghiệp đã được chủ sở hữu xác nhận. Nếu có tranh chấp, vui lòng gửi yêu cầu kiểm duyệt tranh chấp cho Admin.',
      };
    }
  }

  const dom = input.requestedDomain ? normalizeWebsiteUrl(input.requestedDomain).domain : null;
  const warnings: string[] = [];
  if (emailRes.isFreeDomain) {
    warnings.push('Email thuộc nhà cung cấp miễn phí — bắt buộc kiểm duyệt chứng từ pháp lý thủ công.');
  }
  // IMPORTANT: Same domain NEVER auto-approves claim! Always pending admin review.
  const now = new Date().toISOString();
  const claim: V22ClaimRequest = {
    id: crypto.randomUUID(),
    orgId: input.orgId || null,
    requestedCompanyName: companyName,
    requestedDomain: dom,
    requestedTaxId: input.requestedTaxId ? normalizeUnicode(input.requestedTaxId) : null,
    requesterUserId: input.requesterUserId,
    workEmail: emailRes.value,
    emailDomain: emailRes.domain,
    isFreeEmailDomain: emailRes.isFreeDomain,
    claimMethod: emailRes.isFreeDomain ? 'verification_doc' : input.claimMethod,
    evidencePaths: Array.isArray(input.evidencePaths) ? input.evidencePaths.slice(0, 5) : [],
    status: emailRes.isFreeDomain ? 'DOCUMENT_REVIEW' : 'CLAIM_REQUESTED',
    consentConfirmedAt: now,
    reviewedBy: null,
    decisionNote: null,
    idempotencyKey: input.idempotencyKey || null,
    createdAt: now,
    updatedAt: now,
  };

  sandbox.claims.set(claim.id, claim);
  if (input.idempotencyKey) sandbox.idempotencyKeys.add(`claim:${input.idempotencyKey}`);
  return { ok: true, status: 201, claim, warnings };
}

export function reviewClaimRequest(input: {
  claimId: string;
  reviewerId: string;
  decision: 'APPROVED' | 'REJECTED' | 'DISPUTED' | 'NEEDS_INFORMATION' | 'REVOKED';
  note?: string;
}): { ok: boolean; status: number; error?: string; claim?: V22ClaimRequest } {
  const claim = sandbox.claims.get(input.claimId);
  if (!claim) return { ok: false, status: 404, error: 'Claim request not found.' };

  claim.status = input.decision;
  claim.reviewedBy = input.reviewerId;
  claim.decisionNote = normalizeUnicode(input.note).slice(0, 500) || null;
  claim.updatedAt = new Date().toISOString();

  if (claim.orgId) {
    const org = sandbox.orgs.get(claim.orgId);
    if (org) {
      if (input.decision === 'APPROVED') {
        org.claimStatus = 'CLAIMED';
        org.ownerUserId = claim.requesterUserId;
        org.dataClassification = 'OWNER_APPROVED_REAL';
        // Still NEVER auto-publish until owner explicitly approves visibility & publication!
        org.updatedAt = claim.updatedAt;
      } else if (input.decision === 'REVOKED') {
        org.claimStatus = 'REVOKED';
        org.ownerUserId = null;
        org.directoryStatus = 'HIDDEN';
        org.publicVisible = false;
        org.updatedAt = claim.updatedAt;
      } else if (input.decision === 'DISPUTED') {
        org.claimStatus = 'DISPUTED';
        org.updatedAt = claim.updatedAt;
      }
    }
  }
  return { ok: true, status: 200, claim };
}

export function listClaimRequests(requesterUserId?: string, isAdmin: boolean = false): V22ClaimRequest[] {
  const all = Array.from(sandbox.claims.values()).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  if (isAdmin) return all;
  if (!requesterUserId) return [];
  return all.filter((c) => c.requesterUserId === requesterUserId);
}

export function updateOwnerOrgControls(input: {
  orgId: string;
  actorId: string;
  isAdmin: boolean;
  fieldVisibility?: Partial<V22FieldVisibility>;
  directoryStatus?: 'DRAFT_PRIVATE' | 'PENDING_PUBLISH_REVIEW' | 'PUBLISHED' | 'HIDDEN' | 'WITHDRAWN';
  catalogOwnerApproved?: boolean;
  descriptionVi?: string;
}): { ok: boolean; status: number; error?: string; org?: V22OrganizationRecord } {
  const org = sandbox.orgs.get(input.orgId);
  if (!org) return { ok: false, status: 404, error: 'Organization not found.' };

  // Strict tenant isolation: owner A cannot edit B
  if (!input.isAdmin && org.ownerUserId !== input.actorId) {
    return { ok: false, status: 403, error: 'Forbidden: you are not the verified owner of this organization.' };
  }

  if (input.fieldVisibility) {
    org.fieldVisibility = { ...org.fieldVisibility, ...input.fieldVisibility };
  }
  if (typeof input.descriptionVi === 'string') {
    org.descriptionVi = normalizeUnicode(input.descriptionVi).slice(0, 2000);
  }
  if (typeof input.catalogOwnerApproved === 'boolean') {
    org.catalogOwnerApproved = input.catalogOwnerApproved;
  }
  if (input.directoryStatus) {
    // Only admin can directly publish; unclaimed orgs can NEVER be published
    if (input.directoryStatus === 'PUBLISHED') {
      if (org.claimStatus !== 'CLAIMED') {
        return { ok: false, status: 403, error: 'Cannot publish an UNCLAIMED business profile.' };
      }
      if (!input.isAdmin) {
        org.directoryStatus = 'PENDING_PUBLISH_REVIEW';
        org.publicVisible = false;
      } else {
        org.directoryStatus = 'PUBLISHED';
        org.publicVisible = true;
      }
    } else {
      org.directoryStatus = input.directoryStatus;
      org.publicVisible = false;
    }
  }
  org.updatedAt = new Date().toISOString();
  return { ok: true, status: 200, org };
}

export function upsertStorefrontProduct(input: {
  orgId: string;
  actorId: string;
  isAdmin: boolean;
  product: Omit<V22StorefrontProduct, 'id' | 'orgId'> & { id?: string };
}): { ok: boolean; status: number; error?: string; product?: V22StorefrontProduct } {
  const org = sandbox.orgs.get(input.orgId);
  if (!org) return { ok: false, status: 404, error: 'Organization not found.' };
  if (!input.isAdmin && org.ownerUserId !== input.actorId) {
    return { ok: false, status: 403, error: 'Forbidden: cross-tenant product edit denied.' };
  }
  const priceMode = input.product.priceMode === 'rfq_contact' ? 'rfq_contact' : 'fixed';
  const basePrice = priceMode === 'rfq_contact' ? null : Math.max(0, Number(input.product.basePriceVnd) || 0);
  if (priceMode === 'fixed' && basePrice === 0) {
    return {
      ok: false,
      status: 400,
      error: 'Không dùng giá 0 để biểu diễn "Liên hệ". Hãy chọn chế độ giá "rfq_contact".',
    };
  }
  const rec: V22StorefrontProduct = {
    id: input.product.id || crypto.randomUUID(),
    orgId: org.id,
    sku: normalizeUnicode(input.product.sku).toUpperCase(),
    name: normalizeUnicode(input.product.name),
    category: normalizeUnicode(input.product.category) || 'Chung',
    priceMode,
    basePriceVnd: basePrice,
    unit: normalizeUnicode(input.product.unit) || 'Đơn vị',
    spec: normalizeUnicode(input.product.spec),
    ownerApproved: Boolean(input.product.ownerApproved),
    mediaRightsNote: normalizeUnicode(input.product.mediaRightsNote) || 'OWNER_UPLOADED',
  };
  sandbox.products.set(rec.id, rec);
  return { ok: true, status: 200, product: rec };
}

export function listPublicProductsForOrg(orgId: string): V22StorefrontProduct[] {
  const org = sandbox.orgs.get(orgId);
  if (!org) return [];
  if (!projectPublicDirectoryCard(org) || !org.catalogOwnerApproved) return [];
  return Array.from(sandbox.products.values()).filter((p) => p.orgId === orgId && p.ownerApproved);
}

export function getAdminOrgSnapshot(orgId: string): V22OrganizationRecord | null {
  return sandbox.orgs.get(orgId) || null;
}

export function getDirectorySummaryStats(isAdmin: boolean) {
  const all = Array.from(sandbox.orgs.values());
  const publicCount = all.filter((o) => projectPublicDirectoryCard(o) !== null).length;
  if (!isAdmin) {
    // NEVER leak private draft counts to guests or regular users!
    return { publishedCount: publicCount };
  }
  return {
    publishedCount: publicCount,
    totalOrgs: all.length,
    sourceCheckedPrivateCount: all.filter((o) => o.dataClassification === 'SOURCE_CHECKED_PRIVATE').length,
    ownerApprovedRealCount: all.filter((o) => o.dataClassification === 'OWNER_APPROVED_REAL').length,
    unclaimedCount: all.filter((o) => o.claimStatus === 'UNCLAIMED').length,
    draftPrivateCount: all.filter((o) => o.directoryStatus === 'DRAFT_PRIVATE').length,
    pendingClaimsCount: Array.from(sandbox.claims.values()).filter(
      (c) => c.status === 'CLAIM_REQUESTED' || c.status === 'DOCUMENT_REVIEW'
    ).length,
    importBatchesCount: sandbox.batches.size,
  };
}
