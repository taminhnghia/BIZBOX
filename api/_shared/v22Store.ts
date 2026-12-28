/**
 * BIZBOX V22.1 — Server-Side Directory, Import, Taxonomy & Claim Store
 *
 * Production / Staging persistence contract:
 *  - When SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY are configured -> ALL reads/writes
 *    execute directly against Supabase PostgreSQL REST + atomic RPC transactions.
 *    ZERO sandbox reads, ZERO silent catch-and-swallow, ZERO fake ok:true on DB errors.
 *  - When mode !== 'DEMO_MODE' and Supabase credentials are missing -> fails closed
 *    with HTTP 503 (never falls back to in-memory sandbox).
 *  - In-memory sandbox is strictly isolated to DEMO_MODE / local unit tests.
 */

import crypto from 'node:crypto';
import { getAppMode } from './security.js';
import {
  DEFAULT_DRAFT_FIELD_VISIBILITY,
  type V22ClaimRequest,
  type V22ClaimStatus,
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

export type V22PersistenceKind =
  | 'supabase_rest'
  | 'in_memory_demo_sandbox'
  | 'unconfigured_fail_closed';

export class V22DatabaseError extends Error {
  readonly status: number;
  readonly code: string;
  constructor(message: string, status = 502, code = 'DATABASE_ERROR') {
    super(message);
    this.name = 'V22DatabaseError';
    this.status = status;
    this.code = code;
  }
}

type FetchFn = typeof fetch;
let fetchOverride: FetchFn | null = null;
export function setV22FetchForTests(fn: FetchFn | null) {
  fetchOverride = fn;
}
function getFetch(): FetchFn {
  return fetchOverride ?? globalThis.fetch;
}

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

export function getPersistenceKind(): V22PersistenceKind {
  const mode = getAppMode();
  const url = (process.env.SUPABASE_URL || '').trim();
  const serviceKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  if (url && serviceKey) return 'supabase_rest';
  if (mode === 'DEMO_MODE') return 'in_memory_demo_sandbox';
  return 'unconfigured_fail_closed';
}

interface SupabaseCfg {
  url: string;
  headers: Record<string, string>;
}

function getSupabaseAdminConfig(): SupabaseCfg | null {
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

function requirePersistence(): { kind: 'supabase_rest'; cfg: SupabaseCfg } | { kind: 'in_memory_demo_sandbox' } {
  const kind = getPersistenceKind();
  if (kind === 'supabase_rest') {
    return { kind, cfg: getSupabaseAdminConfig()! };
  }
  if (kind === 'in_memory_demo_sandbox') {
    return { kind };
  }
  throw new V22DatabaseError(
    'DATABASE_NOT_CONFIGURED: SUPABASE_URL và SUPABASE_SERVICE_ROLE_KEY là bắt buộc trong CONNECTED_STAGING / PRODUCTION_MODE.',
    503,
    'DATABASE_NOT_CONFIGURED'
  );
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
function asUuidOrNull(value?: string | null): string | null {
  return value && UUID_RE.test(value.trim()) ? value.trim() : null;
}

async function sbRequest<T = unknown>(
  cfg: SupabaseCfg,
  path: string,
  init: {
    method?: string;
    body?: unknown;
    prefer?: string;
    timeoutMs?: number;
  } = {}
): Promise<T> {
  const headers: Record<string, string> = { ...cfg.headers };
  if (init.prefer) headers.Prefer = init.prefer;

  let resp: Response;
  try {
    resp = await getFetch()(`${cfg.url}${path}`, {
      method: init.method || 'GET',
      headers,
      body: init.body !== undefined ? JSON.stringify(init.body) : undefined,
      signal: AbortSignal.timeout(init.timeoutMs ?? 12000),
    });
  } catch (err) {
    const isTimeout =
      err instanceof Error && (err.name === 'TimeoutError' || err.name === 'AbortError' || /timeout|abort/i.test(err.message));
    throw new V22DatabaseError(
      isTimeout
        ? 'DATABASE_TIMEOUT: Yêu cầu Supabase vượt quá thời gian chờ.'
        : `DATABASE_UNREACHABLE: ${err instanceof Error ? err.message : 'Network error'}`,
      503,
      isTimeout ? 'DATABASE_TIMEOUT' : 'DATABASE_UNREACHABLE'
    );
  }

  const rawText = await resp.text();
  let parsed: unknown = null;
  if (rawText) {
    try {
      parsed = JSON.parse(rawText);
    } catch {
      parsed = rawText;
    }
  }

  if (!resp.ok) {
    const errObj = parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : null;
    const msg =
      (errObj && typeof errObj.message === 'string' && errObj.message) ||
      (errObj && typeof errObj.error === 'string' && errObj.error) ||
      `Supabase HTTP ${resp.status}`;
    const pgCode = errObj && typeof errObj.code === 'string' ? errObj.code : `HTTP_${resp.status}`;
    const status =
      resp.status === 409 || pgCode === '23505'
        ? 409
        : resp.status === 404
          ? 404
          : resp.status >= 400 && resp.status < 500
            ? resp.status
            : 502;
    throw new V22DatabaseError(msg, status, pgCode);
  }

  return parsed as T;
}

export function sha256Hex(text: string): string {
  return crypto.createHash('sha256').update(text, 'utf8').digest('hex');
}

function mapDbBatch(row: Record<string, unknown>, rows: V22ImportPreviewRow[] = []): V22ImportBatch {
  return {
    id: String(row.id || ''),
    batchCode: String(row.batch_code || ''),
    idempotencyKey: String(row.idempotency_key || ''),
    sourceType: (row.source_type as V22ImportSourceType) || 'xlsx',
    fileName: String(row.file_name || ''),
    fileSha256: String(row.file_sha256 || ''),
    sheetName: row.sheet_name ? String(row.sheet_name) : null,
    columnMapping: (row.column_mapping as Record<string, string>) || {},
    qcChecklist: Array.isArray(row.qc_checklist_json) ? (row.qc_checklist_json as V22QcChecklistItem[]) : [],
    totalRows: Number(row.total_rows || 0),
    newRows: Number(row.new_rows || 0),
    unchangedRows: Number(row.unchanged_rows || 0),
    updateMetadataRows: Number(row.update_metadata_rows || 0),
    reviewRows: Number(row.review_rows || 0),
    rejectedRows: Number(row.rejected_rows || 0),
    importedRows: Number(row.imported_rows || 0),
    failedRows: Number(row.failed_rows || 0),
    status: (row.status as V22ImportBatch['status']) || 'PREVIEW',
    rightsAttested: Boolean(row.rights_attested),
    createdBy: String(row.created_by || ''),
    createdAt: String(row.created_at || new Date().toISOString()),
    committedAt: row.committed_at ? String(row.committed_at) : null,
    rows,
  };
}

function mapDbImportRow(r: Record<string, unknown>): V22ImportPreviewRow {
  return {
    rowNumber: Number(r.row_number || 0),
    externalId: r.external_id ? String(r.external_id) : null,
    rowFingerprint: String(r.row_fingerprint || ''),
    dedupeKey: r.dedupe_key ? String(r.dedupe_key) : null,
    matchedOrgId: r.matched_org_id ? String(r.matched_org_id) : null,
    rowStatus: (r.row_status as V22ImportPreviewRow['rowStatus']) || 'NEW',
    raw: (r.raw_payload as Record<string, string>) || {},
    normalized: r.normalized_payload as V22ImportPreviewRow['normalized'],
    errors: Array.isArray(r.errors_json) ? (r.errors_json as V22ImportPreviewRow['errors']) : [],
    resolvedDecision: (r.resolved_decision as V22ImportPreviewRow['resolvedDecision']) || null,
    resolvedNote: r.resolved_note ? String(r.resolved_note) : null,
  };
}

function mapDbClaim(r: Record<string, unknown>): V22ClaimRequest {
  return {
    id: String(r.id || ''),
    orgId: r.org_id ? String(r.org_id) : null,
    requestedCompanyName: String(r.requested_company_name || ''),
    requestedDomain: r.requested_domain ? String(r.requested_domain) : null,
    requestedTaxId: r.requested_tax_id ? String(r.requested_tax_id) : null,
    requesterUserId: String(r.requester_user_id || ''),
    workEmail: String(r.work_email || ''),
    emailDomain: String(r.email_domain || ''),
    isFreeEmailDomain: Boolean(r.is_free_email_domain),
    claimMethod: (r.claim_method as V22ClaimRequest['claimMethod']) || 'domain_email',
    evidencePaths: Array.isArray(r.evidence_paths) ? (r.evidence_paths as string[]) : [],
    status: (r.status as V22ClaimStatus) || 'CLAIM_REQUESTED',
    consentConfirmedAt: String(r.consent_confirmed_at || r.created_at || new Date().toISOString()),
    reviewedBy: r.reviewed_by ? String(r.reviewed_by) : null,
    decisionNote: r.decision_note ? String(r.decision_note) : null,
    idempotencyKey: r.idempotency_key ? String(r.idempotency_key) : null,
    createdAt: String(r.created_at || new Date().toISOString()),
    updatedAt: String(r.updated_at || new Date().toISOString()),
  };
}

function mapDbProduct(r: Record<string, unknown>): V22StorefrontProduct {
  const titleObj = (r.title_i18n as Record<string, string> | null) || {};
  const descObj = (r.description_i18n as Record<string, string> | null) || {};
  return {
    id: String(r.id || ''),
    orgId: String(r.org_id || ''),
    sku: String(r.sku || ''),
    name: String(titleObj.vi || titleObj.en || r.sku || ''),
    category: String(r.channel || 'trading'),
    priceMode: r.price_mode === 'rfq_contact' || r.base_price_vnd === null ? 'rfq_contact' : 'fixed',
    basePriceVnd: r.base_price_vnd === null || r.base_price_vnd === undefined ? null : Number(r.base_price_vnd),
    unit: 'Đơn vị',
    spec: String(descObj.vi || ''),
    ownerApproved: Boolean(r.owner_approved),
    mediaRightsNote: String(r.media_rights_note || 'OWNER_UPLOADED'),
  };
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
    dataClassification: existing?.dataClassification || 'SOURCE_CHECKED_PRIVATE',
    dataCheckStatus: n.record_status,
    claimStatus: existing?.claimStatus || 'UNCLAIMED',
    directoryStatus: existing?.directoryStatus || 'DRAFT_PRIVATE',
    publicVisible: existing?.publicVisible ?? false,
    fieldVisibility: existing?.fieldVisibility || { ...DEFAULT_DRAFT_FIELD_VISIBILITY },
    ownerUserId: existing?.ownerUserId || null,
    isDemo: false,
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

export async function listAllOrgsForAdmin(limit = 500, offset = 0): Promise<V22OrganizationRecord[]> {
  const mode = requirePersistence();
  if (mode.kind === 'supabase_rest') {
    const rows = await sbRequest<V22OrganizationRecord[]>(
      mode.cfg,
      '/rest/v1/rpc/v22_1_admin_list_orgs',
      {
        method: 'POST',
        body: { p_limit: Math.min(1000, Math.max(1, limit)), p_offset: Math.max(0, offset) },
      }
    );
    return Array.isArray(rows) ? rows : [];
  }
  return Array.from(sandbox.orgs.values())
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .slice(offset, offset + limit);
}

export async function listPublicDirectory(filter: {
  q?: string;
  contactSphere?: string;
  powerTeam?: string;
  industry?: string;
  province?: string;
  verifiedOnly?: boolean;
  sort?: 'updated_desc' | 'name_asc' | 'name_desc';
  page?: number;
  pageSize?: number;
}): Promise<{
  persistence: V22PersistenceKind;
  items: V22PublicDirectoryCard[];
  total: number;
  page: number;
  pageSize: number;
}> {
  const mode = requirePersistence();
  const page = Math.max(1, Number(filter.page || 1));
  const pageSize = Math.min(100, Math.max(1, Number(filter.pageSize || 20)));

  if (mode.kind === 'supabase_rest') {
    const rpcRes = await sbRequest<{
      items?: V22PublicDirectoryCard[];
      total?: number;
      page?: number;
      pageSize?: number;
    }>(mode.cfg, '/rest/v1/rpc/v22_1_search_public_directory', {
      method: 'POST',
      body: {
        p_q: filter.q || '',
        p_contact_sphere: filter.contactSphere || 'all',
        p_power_team: filter.powerTeam || 'all',
        p_industry: filter.industry || 'all',
        p_province: filter.province || 'all',
        p_verified_only: Boolean(filter.verifiedOnly),
        p_sort: filter.sort || 'updated_desc',
        p_page: page,
        p_page_size: pageSize,
      },
    });
    return {
      persistence: mode.kind,
      items: Array.isArray(rpcRes?.items) ? rpcRes.items : [],
      total: Number(rpcRes?.total || 0),
      page: Number(rpcRes?.page || page),
      pageSize: Number(rpcRes?.pageSize || pageSize),
    };
  }

  const publicCards = Array.from(sandbox.orgs.values())
    .map(projectPublicDirectoryCard)
    .filter((x): x is V22PublicDirectoryCard => x !== null);

  return {
    persistence: mode.kind,
    ...filterPublicDirectory(publicCards, { ...filter, page, pageSize }),
  };
}

export async function getPublicCompanyDetail(slugOrId: string): Promise<{
  company: V22PublicDirectoryCard;
  products: V22StorefrontProduct[];
} | null> {
  const clean = slugOrId.trim();
  if (!clean) return null;
  const mode = requirePersistence();

  if (mode.kind === 'supabase_rest') {
    const isUuid = UUID_RE.test(clean);
    const qs = new URLSearchParams({
      select:
        'org_id,slug,trading_name,legal_name,province,city,service_areas,website,public_hotline,public_email,public_tax_id,logo_path,cover_path,description_i18n,data_classification,data_check_status,claim_status,directory_status,catalog_owner_approved,is_demo,updated_at',
      limit: '1',
    });
    qs.set(isUuid ? 'org_id' : 'slug', `eq.${clean}`);
    const rows = await sbRequest<Array<Record<string, unknown>>>(
      mode.cfg,
      `/rest/v1/v22_public_business_directory?${qs.toString()}`
    );
    if (!Array.isArray(rows) || rows.length === 0) return null;
    const r = rows[0];
    const company: V22PublicDirectoryCard = {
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
    };
    const products = company.catalogOwnerApproved ? await listPublicProductsForOrg(company.orgId) : [];
    return { company, products };
  }

  const rawOrg = Array.from(sandbox.orgs.values()).find((o) => o.id === clean || o.slug === clean);
  if (!rawOrg) return null;
  const company = projectPublicDirectoryCard(rawOrg);
  if (!company) return null;
  const products = await listPublicProductsForOrg(company.orgId);
  return { company, products };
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
  const mode = requirePersistence();
  const sourceNamespace = input.sourceNamespace || 'mrdot_pilot_01';

  // Strictly pull existing orgs from REAL database in supabase_rest mode (never sandbox!)
  const existingOrgs = await listAllOrgsForAdmin(1000, 0);
  const staged = validateAndStagePilotImport({
    records: input.records,
    columnMapping: input.columnMapping,
    existingOrgs,
    sourceNamespace,
  });

  const qcChecklist: V22QcChecklistItem[] = parseQcTabRows(input.qcRecords || []);
  const fileSha256 = sha256Hex(JSON.stringify(input.records));
  const batchId = crypto.randomUUID();
  const batchCode = `IMP-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${batchId.slice(0, 6).toUpperCase()}`;
  const idempotencyKey = `v22-imp-${sourceNamespace}-${fileSha256.slice(0, 16)}-${batchId.slice(0, 8)}`;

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

  if (mode.kind === 'supabase_rest') {
    await sbRequest(mode.cfg, '/rest/v1/v22_import_batches', {
      method: 'POST',
      body: {
        id: batch.id,
        batch_code: batch.batchCode,
        idempotency_key: batch.idempotencyKey,
        source_type: batch.sourceType,
        source_namespace: sourceNamespace,
        file_name: batch.fileName,
        file_sha256: batch.fileSha256,
        sheet_name: batch.sheetName,
        column_mapping: batch.columnMapping,
        qc_checklist_json: batch.qcChecklist,
        total_rows: batch.totalRows,
        new_rows: batch.newRows,
        unchanged_rows: batch.unchangedRows,
        update_metadata_rows: batch.updateMetadataRows,
        review_rows: batch.reviewRows,
        rejected_rows: batch.rejectedRows,
        imported_rows: 0,
        status: 'PREVIEW',
        rights_attested: false,
        created_by: asUuidOrNull(input.actorId),
      },
    });

    // Persist staged rows so preview survives reloads, cold starts, logouts & redeploys
    const rowPayload = batch.rows.map((r) => ({
      batch_id: batch.id,
      row_number: r.rowNumber,
      external_id: r.externalId,
      row_fingerprint: r.rowFingerprint,
      dedupe_key: r.dedupeKey,
      matched_org_id: asUuidOrNull(r.matchedOrgId),
      row_status: r.rowStatus,
      raw_payload: r.raw,
      normalized_payload: r.normalized,
      errors_json: r.errors,
    }));

    try {
      if (rowPayload.length > 0) {
        await sbRequest(mode.cfg, '/rest/v1/v22_import_rows', {
          method: 'POST',
          body: rowPayload,
        });
      }
    } catch (err) {
      // Mark batch FAILED honestly if staging rows could not be persisted
      await sbRequest(mode.cfg, `/rest/v1/v22_import_batches?id=eq.${encodeURIComponent(batch.id)}`, {
        method: 'PATCH',
        body: { status: 'FAILED', failed_rows: rowPayload.length },
      }).catch(() => undefined);
      throw err;
    }

    return batch;
  }

  sandbox.batches.set(batch.id, batch);
  return batch;
}

export async function listImportBatches(): Promise<V22ImportBatch[]> {
  const mode = requirePersistence();
  if (mode.kind === 'supabase_rest') {
    const rows = await sbRequest<Array<Record<string, unknown>>>(
      mode.cfg,
      '/rest/v1/v22_import_batches?select=*&order=created_at.desc&limit=100'
    );
    return Array.isArray(rows) ? rows.map((r) => mapDbBatch(r, [])) : [];
  }
  return Array.from(sandbox.batches.values()).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function getImportBatchById(id: string): Promise<V22ImportBatch | null> {
  const mode = requirePersistence();
  if (mode.kind === 'supabase_rest') {
    const batches = await sbRequest<Array<Record<string, unknown>>>(
      mode.cfg,
      `/rest/v1/v22_import_batches?id=eq.${encodeURIComponent(id)}&select=*&limit=1`
    );
    if (!Array.isArray(batches) || batches.length === 0) return null;
    const rows = await sbRequest<Array<Record<string, unknown>>>(
      mode.cfg,
      `/rest/v1/v22_import_rows?batch_id=eq.${encodeURIComponent(id)}&select=*&order=row_number.asc`
    );
    return mapDbBatch(batches[0], Array.isArray(rows) ? rows.map(mapDbImportRow) : []);
  }
  return sandbox.batches.get(id) || null;
}

export async function resolveImportConflict(input: {
  batchId: string;
  rowNumber: number;
  decision: 'skip' | 'create_separate' | 'merge_approved' | 'reject';
  note?: string;
  actorId?: string;
}): Promise<{ ok: boolean; status: number; error?: string; row?: V22ImportPreviewRow }> {
  const mode = requirePersistence();
  const safeNote = normalizeUnicode(input.note).slice(0, 400) || null;

  if (mode.kind === 'supabase_rest') {
    const updated = await sbRequest<Array<Record<string, unknown>>>(
      mode.cfg,
      `/rest/v1/v22_import_rows?batch_id=eq.${encodeURIComponent(input.batchId)}&row_number=eq.${input.rowNumber}`,
      {
        method: 'PATCH',
        body: {
          resolved_decision: input.decision,
          resolved_note: safeNote,
          resolved_by: asUuidOrNull(input.actorId),
          resolved_at: new Date().toISOString(),
        },
      }
    );
    if (!Array.isArray(updated) || updated.length === 0) {
      return { ok: false, status: 404, error: 'Không tìm thấy dòng preview trong database.' };
    }
    return { ok: true, status: 200, row: mapDbImportRow(updated[0]) };
  }

  const batch = sandbox.batches.get(input.batchId);
  if (!batch) return { ok: false, status: 404, error: 'Batch not found.' };
  const row = batch.rows.find((r) => r.rowNumber === input.rowNumber);
  if (!row) return { ok: false, status: 404, error: 'Row not found.' };
  row.resolvedDecision = input.decision;
  row.resolvedNote = safeNote;
  return { ok: true, status: 200, row };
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
  duplicate?: boolean;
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

  const mode = requirePersistence();
  const sourceNamespace = input.sourceNamespace || 'mrdot_pilot_01';

  if (mode.kind === 'supabase_rest') {
    const rpcRes = await sbRequest<{
      ok: boolean;
      status: number;
      error?: string;
      duplicate?: boolean;
      insertedCount?: number;
      updatedCount?: number;
      skippedDuplicateCount?: number;
      reviewHeldCount?: number;
    }>(mode.cfg, '/rest/v1/rpc/v22_1_commit_import_batch', {
      method: 'POST',
      body: {
        p_batch_id: input.batchId,
        p_actor_id: asUuidOrNull(input.actorId),
        p_source_namespace: sourceNamespace,
        p_rights_attested: true,
      },
      timeoutMs: 25000,
    });
    if (!rpcRes || rpcRes.ok === false) {
      return {
        ok: false,
        status: Number(rpcRes?.status || 500),
        error: rpcRes?.error || 'Atomic DB commit failed.',
      };
    }
    // Read-back verification from Supabase so API never returns stale memory state
    const verifiedBatch = await getImportBatchById(input.batchId);
    return {
      ok: true,
      status: Number(rpcRes.status || 200),
      duplicate: Boolean(rpcRes.duplicate),
      batch: verifiedBatch || undefined,
      insertedCount: Number(rpcRes.insertedCount || 0),
      updatedCount: Number(rpcRes.updatedCount || 0),
      skippedDuplicateCount: Number(rpcRes.skippedDuplicateCount || 0),
      reviewHeldCount: Number(rpcRes.reviewHeldCount || 0),
    };
  }

  // DEMO_MODE / unit-test sandbox path
  const batch = sandbox.batches.get(input.batchId);
  if (!batch) {
    return { ok: false, status: 404, error: 'Không tìm thấy batch preview.' };
  }
  if (batch.status === 'ROLLED_BACK') {
    return { ok: false, status: 409, error: 'Batch này đã được rollback.' };
  }
  if (batch.status === 'COMMITTED' || batch.status === 'PARTIAL') {
    return {
      ok: true,
      status: 200,
      duplicate: true,
      batch,
      insertedCount: 0,
      updatedCount: 0,
      skippedDuplicateCount: batch.totalRows,
      reviewHeldCount: batch.reviewRows,
    };
  }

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

  batch.importedRows = insertedCount + updatedCount;
  batch.rightsAttested = true;
  batch.status = reviewHeldCount > 0 ? 'PARTIAL' : 'COMMITTED';
  batch.committedAt = new Date().toISOString();
  sandbox.idempotencyKeys.add(batch.idempotencyKey);

  return {
    ok: true,
    status: 200,
    duplicate: false,
    batch,
    insertedCount,
    updatedCount,
    skippedDuplicateCount,
    reviewHeldCount,
  };
}

export async function rollbackImportBatch(input: {
  batchId: string;
  actorId: string;
  note?: string;
}): Promise<{
  ok: boolean;
  status: number;
  error?: string;
  batchStatus?: string;
  deletedOrgsCount?: number;
  protectedOrgsCount?: number;
}> {
  const mode = requirePersistence();
  if (mode.kind === 'supabase_rest') {
    const rpcRes = await sbRequest<{
      ok: boolean;
      status: number;
      error?: string;
      batchStatus?: string;
      deletedOrgsCount?: number;
      protectedOrgsCount?: number;
    }>(mode.cfg, '/rest/v1/rpc/v22_1_rollback_import_batch', {
      method: 'POST',
      body: {
        p_batch_id: input.batchId,
        p_actor_id: asUuidOrNull(input.actorId),
        p_note: normalizeUnicode(input.note || 'Admin batch rollback').slice(0, 500),
      },
    });
    return {
      ok: Boolean(rpcRes?.ok),
      status: Number(rpcRes?.status || 200),
      error: rpcRes?.error,
      batchStatus: rpcRes?.batchStatus,
      deletedOrgsCount: Number(rpcRes?.deletedOrgsCount || 0),
      protectedOrgsCount: Number(rpcRes?.protectedOrgsCount || 0),
    };
  }

  const batch = sandbox.batches.get(input.batchId);
  if (!batch) return { ok: false, status: 404, error: 'Batch not found.' };
  if (batch.status === 'ROLLED_BACK') {
    return { ok: true, status: 200, batchStatus: 'ROLLED_BACK', deletedOrgsCount: 0, protectedOrgsCount: 0 };
  }
  let deleted = 0;
  let protectedCount = 0;
  for (const [orgId, org] of Array.from(sandbox.orgs.entries())) {
    if (org.privateProvenance.importBatchId === input.batchId) {
      if (org.dataClassification === 'SOURCE_CHECKED_PRIVATE' && org.claimStatus === 'UNCLAIMED' && org.directoryStatus === 'DRAFT_PRIVATE') {
        sandbox.orgs.delete(orgId);
        deleted += 1;
      } else {
        protectedCount += 1;
      }
    }
  }
  batch.status = 'ROLLED_BACK';
  return { ok: true, status: 200, batchStatus: 'ROLLED_BACK', deletedOrgsCount: deleted, protectedOrgsCount: protectedCount };
}

export async function submitClaimRequest(input: {
  requesterUserId: string;
  orgId?: string | null;
  requestedCompanyName: string;
  requestedDomain?: string | null;
  requestedTaxId?: string | null;
  workEmail: string;
  claimMethod: 'domain_email' | 'verification_doc' | 'hybrid';
  evidencePaths?: string[];
  idempotencyKey?: string;
}): Promise<{ ok: boolean; status: number; error?: string; claim?: V22ClaimRequest; warnings?: string[] }> {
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

  const mode = requirePersistence();
  const dom = input.requestedDomain ? normalizeWebsiteUrl(input.requestedDomain).domain : null;
  const warnings: string[] = [];
  if (emailRes.isFreeDomain) {
    warnings.push('Email thuộc nhà cung cấp miễn phí — bắt buộc kiểm duyệt chứng từ pháp lý thủ công.');
  }

  if (mode.kind === 'supabase_rest') {
    if (input.idempotencyKey) {
      const existing = await sbRequest<Array<Record<string, unknown>>>(
        mode.cfg,
        `/rest/v1/v22_business_claim_requests?idempotency_key=eq.${encodeURIComponent(input.idempotencyKey)}&limit=1`
      );
      if (Array.isArray(existing) && existing.length > 0) {
        return { ok: true, status: 200, claim: mapDbClaim(existing[0]), warnings };
      }
    }
    if (input.orgId) {
      const targetRows = await sbRequest<Array<Record<string, unknown>>>(
        mode.cfg,
        `/rest/v1/v14_organizations?id=eq.${encodeURIComponent(input.orgId)}&select=id,claim_status&limit=1`
      );
      if (Array.isArray(targetRows) && targetRows.length > 0 && targetRows[0].claim_status === 'CLAIMED') {
        const mems = await sbRequest<Array<Record<string, unknown>>>(
          mode.cfg,
          `/rest/v1/v14_organization_memberships?org_id=eq.${encodeURIComponent(input.orgId)}&user_id=eq.${encodeURIComponent(input.requesterUserId)}&status=eq.active&limit=1`
        );
        if (!Array.isArray(mems) || mems.length === 0) {
          return {
            ok: false,
            status: 409,
            error: 'Hồ sơ doanh nghiệp đã được chủ sở hữu xác nhận. Nếu có tranh chấp, vui lòng gửi yêu cầu kiểm duyệt tranh chấp cho Admin.',
          };
        }
      }
    }

    const inserted = await sbRequest<Array<Record<string, unknown>>>(
      mode.cfg,
      '/rest/v1/v22_business_claim_requests',
      {
        method: 'POST',
        body: {
          org_id: asUuidOrNull(input.orgId),
          requested_company_name: companyName,
          requested_domain: dom,
          requested_tax_id: input.requestedTaxId ? normalizeUnicode(input.requestedTaxId) : null,
          requester_user_id: input.requesterUserId,
          work_email: emailRes.value,
          email_domain: emailRes.domain,
          is_free_email_domain: emailRes.isFreeDomain,
          claim_method: emailRes.isFreeDomain ? 'verification_doc' : input.claimMethod,
          evidence_paths: Array.isArray(input.evidencePaths) ? input.evidencePaths.slice(0, 5) : [],
          status: emailRes.isFreeDomain ? 'DOCUMENT_REVIEW' : 'CLAIM_REQUESTED',
          idempotency_key: input.idempotencyKey || null,
        },
      }
    );
    return { ok: true, status: 201, claim: mapDbClaim(inserted[0]), warnings };
  }

  // DEMO_MODE sandbox path
  if (input.idempotencyKey && sandbox.idempotencyKeys.has(`claim:${input.idempotencyKey}`)) {
    const existing = Array.from(sandbox.claims.values()).find((c) => c.idempotencyKey === input.idempotencyKey);
    return { ok: true, status: 200, claim: existing, warnings };
  }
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

export async function reviewClaimRequest(input: {
  claimId: string;
  reviewerId: string;
  decision: 'APPROVED' | 'REJECTED' | 'DISPUTED' | 'NEEDS_INFORMATION' | 'REVOKED';
  note?: string;
}): Promise<{ ok: boolean; status: number; error?: string; claim?: V22ClaimRequest }> {
  const mode = requirePersistence();
  if (mode.kind === 'supabase_rest') {
    const rpcRes = await sbRequest<{
      ok: boolean;
      status: number;
      error?: string;
      claim?: Record<string, unknown>;
    }>(mode.cfg, '/rest/v1/rpc/v22_1_review_claim_request', {
      method: 'POST',
      body: {
        p_claim_id: input.claimId,
        p_reviewer_id: asUuidOrNull(input.reviewerId),
        p_decision: input.decision,
        p_note: normalizeUnicode(input.note).slice(0, 500) || null,
      },
    });
    if (!rpcRes || rpcRes.ok === false) {
      return { ok: false, status: Number(rpcRes?.status || 500), error: rpcRes?.error || 'Claim review failed.' };
    }
    return {
      ok: true,
      status: 200,
      claim: rpcRes.claim ? mapDbClaim(rpcRes.claim) : undefined,
    };
  }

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

export async function listClaimRequests(requesterUserId?: string, isAdmin = false): Promise<V22ClaimRequest[]> {
  const mode = requirePersistence();
  if (mode.kind === 'supabase_rest') {
    const qs = new URLSearchParams({ select: '*', order: 'created_at.desc', limit: '200' });
    if (!isAdmin) {
      if (!requesterUserId) return [];
      qs.set('requester_user_id', `eq.${requesterUserId}`);
    }
    const rows = await sbRequest<Array<Record<string, unknown>>>(
      mode.cfg,
      `/rest/v1/v22_business_claim_requests?${qs.toString()}`
    );
    return Array.isArray(rows) ? rows.map(mapDbClaim) : [];
  }
  const all = Array.from(sandbox.claims.values()).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  if (isAdmin) return all;
  if (!requesterUserId) return [];
  return all.filter((c) => c.requesterUserId === requesterUserId);
}

async function assertOrgOwnershipInDb(cfg: SupabaseCfg, orgId: string, actorId: string, isAdmin: boolean) {
  const orgRows = await sbRequest<Array<Record<string, unknown>>>(
    cfg,
    `/rest/v1/v14_organizations?id=eq.${encodeURIComponent(orgId)}&select=id,claim_status,directory_status,data_classification&limit=1`
  );
  if (!Array.isArray(orgRows) || orgRows.length === 0) {
    return { ok: false as const, status: 404, error: 'Organization not found.' };
  }
  if (!isAdmin) {
    const memRows = await sbRequest<Array<Record<string, unknown>>>(
      cfg,
      `/rest/v1/v14_organization_memberships?org_id=eq.${encodeURIComponent(orgId)}&user_id=eq.${encodeURIComponent(actorId)}&status=eq.active&role_code=in.(business_owner,org_admin)&limit=1`
    );
    if (!Array.isArray(memRows) || memRows.length === 0) {
      return { ok: false as const, status: 403, error: 'Forbidden: you are not the verified owner of this organization.' };
    }
  }
  return { ok: true as const, org: orgRows[0] };
}

export async function updateOwnerOrgControls(input: {
  orgId: string;
  actorId: string;
  isAdmin: boolean;
  fieldVisibility?: Partial<V22FieldVisibility>;
  directoryStatus?: 'DRAFT_PRIVATE' | 'PENDING_PUBLISH_REVIEW' | 'PUBLISHED' | 'HIDDEN' | 'WITHDRAWN';
  catalogOwnerApproved?: boolean;
  descriptionVi?: string;
}): Promise<{ ok: boolean; status: number; error?: string; org?: V22OrganizationRecord }> {
  const mode = requirePersistence();

  if (mode.kind === 'supabase_rest') {
    const check = await assertOrgOwnershipInDb(mode.cfg, input.orgId, input.actorId, input.isAdmin);
    if (!check.ok) return check;

    const orgPatch: Record<string, unknown> = { updated_at: new Date().toISOString() };
    const profilePatch: Record<string, unknown> = { updated_at: new Date().toISOString() };

    if (input.fieldVisibility) {
      const existingProf = await sbRequest<Array<Record<string, unknown>>>(
        mode.cfg,
        `/rest/v1/v14_business_profiles?org_id=eq.${encodeURIComponent(input.orgId)}&select=field_visibility&limit=1`
      );
      const currentVis = (existingProf[0]?.field_visibility as V22FieldVisibility) || DEFAULT_DRAFT_FIELD_VISIBILITY;
      profilePatch.field_visibility = { ...currentVis, ...input.fieldVisibility };
    }
    if (typeof input.descriptionVi === 'string') {
      profilePatch.description_i18n = { vi: normalizeUnicode(input.descriptionVi).slice(0, 2000) };
    }
    if (typeof input.catalogOwnerApproved === 'boolean') {
      profilePatch.catalog_owner_approved = input.catalogOwnerApproved;
    }
    if (input.directoryStatus) {
      if (input.directoryStatus === 'PUBLISHED') {
        if (check.org.claim_status !== 'CLAIMED') {
          return { ok: false, status: 403, error: 'Cannot publish an UNCLAIMED business profile.' };
        }
        if (!input.isAdmin) {
          orgPatch.directory_status = 'PENDING_PUBLISH_REVIEW';
          profilePatch.public_visible = false;
        } else {
          orgPatch.directory_status = 'PUBLISHED';
          profilePatch.public_visible = true;
        }
      } else {
        orgPatch.directory_status = input.directoryStatus;
        profilePatch.public_visible = false;
      }
    }

    await sbRequest(mode.cfg, `/rest/v1/v14_business_profiles?org_id=eq.${encodeURIComponent(input.orgId)}`, {
      method: 'PATCH',
      body: profilePatch,
    });
    await sbRequest(mode.cfg, `/rest/v1/v14_organizations?id=eq.${encodeURIComponent(input.orgId)}`, {
      method: 'PATCH',
      body: orgPatch,
    });

    const refreshed = await getAdminOrgSnapshot(input.orgId);
    return { ok: true, status: 200, org: refreshed || undefined };
  }

  const org = sandbox.orgs.get(input.orgId);
  if (!org) return { ok: false, status: 404, error: 'Organization not found.' };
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

export async function upsertStorefrontProduct(input: {
  orgId: string;
  actorId: string;
  isAdmin: boolean;
  product: Omit<V22StorefrontProduct, 'id' | 'orgId'> & { id?: string };
}): Promise<{ ok: boolean; status: number; error?: string; product?: V22StorefrontProduct }> {
  const priceMode = input.product.priceMode === 'rfq_contact' ? 'rfq_contact' : 'fixed';
  const basePrice = priceMode === 'rfq_contact' ? null : Math.max(0, Number(input.product.basePriceVnd) || 0);
  if (priceMode === 'fixed' && basePrice === 0) {
    return {
      ok: false,
      status: 400,
      error: 'Không dùng giá 0 để biểu diễn "Liên hệ". Hãy chọn chế độ giá "rfq_contact".',
    };
  }

  const mode = requirePersistence();
  const sku = normalizeUnicode(input.product.sku).toUpperCase();
  const name = normalizeUnicode(input.product.name);
  const spec = normalizeUnicode(input.product.spec);
  const rights = normalizeUnicode(input.product.mediaRightsNote) || 'OWNER_UPLOADED';

  if (mode.kind === 'supabase_rest') {
    const check = await assertOrgOwnershipInDb(mode.cfg, input.orgId, input.actorId, input.isAdmin);
    if (!check.ok) return check;
    const slug = `${slugifyVietnamese(name)}-${slugifyVietnamese(sku)}-${input.orgId.slice(0, 6)}`;
    const rows = await sbRequest<Array<Record<string, unknown>>>(mode.cfg, '/rest/v1/v14_products', {
      method: 'POST',
      prefer: 'resolution=merge-duplicates,return=representation',
      body: {
        org_id: input.orgId,
        sku,
        slug,
        channel: 'trading',
        title_i18n: { vi: name },
        description_i18n: { vi: spec },
        price_mode: priceMode,
        base_price_vnd: basePrice,
        owner_approved: Boolean(input.product.ownerApproved),
        media_rights_note: rights,
        moderation_status: input.product.ownerApproved ? 'approved' : 'draft',
      },
    });
    return { ok: true, status: 200, product: mapDbProduct(rows[0]) };
  }

  const org = sandbox.orgs.get(input.orgId);
  if (!org) return { ok: false, status: 404, error: 'Organization not found.' };
  if (!input.isAdmin && org.ownerUserId !== input.actorId) {
    return { ok: false, status: 403, error: 'Forbidden: cross-tenant product edit denied.' };
  }
  const rec: V22StorefrontProduct = {
    id: input.product.id || crypto.randomUUID(),
    orgId: org.id,
    sku,
    name,
    category: normalizeUnicode(input.product.category) || 'Chung',
    priceMode,
    basePriceVnd: basePrice,
    unit: normalizeUnicode(input.product.unit) || 'Đơn vị',
    spec,
    ownerApproved: Boolean(input.product.ownerApproved),
    mediaRightsNote: rights,
  };
  sandbox.products.set(rec.id, rec);
  return { ok: true, status: 200, product: rec };
}

export async function listPublicProductsForOrg(orgId: string): Promise<V22StorefrontProduct[]> {
  const mode = requirePersistence();
  if (mode.kind === 'supabase_rest') {
    const dirRows = await sbRequest<Array<Record<string, unknown>>>(
      mode.cfg,
      `/rest/v1/v22_public_business_directory?org_id=eq.${encodeURIComponent(orgId)}&select=org_id,catalog_owner_approved&limit=1`
    );
    if (!Array.isArray(dirRows) || dirRows.length === 0 || !dirRows[0].catalog_owner_approved) {
      return [];
    }
    const rows = await sbRequest<Array<Record<string, unknown>>>(
      mode.cfg,
      `/rest/v1/v14_products?org_id=eq.${encodeURIComponent(orgId)}&owner_approved=eq.true&moderation_status=eq.approved&select=*`
    );
    return Array.isArray(rows) ? rows.map(mapDbProduct) : [];
  }

  const org = sandbox.orgs.get(orgId);
  if (!org || !projectPublicDirectoryCard(org) || !org.catalogOwnerApproved) return [];
  return Array.from(sandbox.products.values()).filter((p) => p.orgId === orgId && p.ownerApproved);
}

export async function getAdminOrgSnapshot(orgId: string): Promise<V22OrganizationRecord | null> {
  const mode = requirePersistence();
  if (mode.kind === 'supabase_rest') {
    const all = await listAllOrgsForAdmin(500, 0);
    return all.find((o) => o.id === orgId || o.slug === orgId) || null;
  }
  return sandbox.orgs.get(orgId) || Array.from(sandbox.orgs.values()).find((o) => o.slug === orgId) || null;
}

export async function getDirectorySummaryStats(isAdmin: boolean): Promise<Record<string, number>> {
  const mode = requirePersistence();
  if (mode.kind === 'supabase_rest') {
    const pub = await listPublicDirectory({ page: 1, pageSize: 1 });
    if (!isAdmin) return { publishedCount: pub.total };
    const [allOrgs, batches, claims] = await Promise.all([
      listAllOrgsForAdmin(1000, 0),
      listImportBatches(),
      listClaimRequests(undefined, true),
    ]);
    return {
      publishedCount: pub.total,
      totalOrgs: allOrgs.length,
      sourceCheckedPrivateCount: allOrgs.filter((o) => o.dataClassification === 'SOURCE_CHECKED_PRIVATE').length,
      ownerApprovedRealCount: allOrgs.filter((o) => o.dataClassification === 'OWNER_APPROVED_REAL').length,
      unclaimedCount: allOrgs.filter((o) => o.claimStatus === 'UNCLAIMED').length,
      draftPrivateCount: allOrgs.filter((o) => o.directoryStatus === 'DRAFT_PRIVATE').length,
      pendingClaimsCount: claims.filter((c) => c.status === 'CLAIM_REQUESTED' || c.status === 'DOCUMENT_REVIEW').length,
      importBatchesCount: batches.length,
    };
  }

  const all = Array.from(sandbox.orgs.values());
  const publicCount = all.filter((o) => projectPublicDirectoryCard(o) !== null).length;
  if (!isAdmin) {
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
