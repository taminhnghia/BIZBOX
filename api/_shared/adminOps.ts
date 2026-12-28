/**
 * BIZBOX V22.4 — Server-Side Unified Admin Operations & Master Data Store
 *
 * Strict production guarantees:
 *  - In CONNECTED_STAGING / PRODUCTION_MODE, ALL reads/writes execute against real
 *    Supabase PostgreSQL via PostgREST/RPC with explicit timeout & error propagation.
 *  - ZERO fallback to DEMO, mock counts, or in-memory buffers on database errors.
 *  - Never leaks SUPABASE_SERVICE_ROLE_KEY, tokens, or stack traces.
 *  - Every privileged mutation appends an entry to public.v14_audit_logs (best-effort
 *    on top of structured response warning when audit write fails).
 */

import { getAppMode } from './security.js';
import { BIZBOX_VERSION_CORE, BIZBOX_RELEASE_LABEL } from '../../src/lib/releaseInfo.js';

export type AdminEntityDomain =
  | 'organizations'
  | 'users'
  | 'memberships'
  | 'roles'
  | 'products'
  | 'services'
  | 'offices'
  | 'contact_spheres'
  | 'power_teams'
  | 'import_batches'
  | 'claims'
  | 'audit_logs';

export interface AdminDomainSpec {
  key: AdminEntityDomain;
  table: string;
  select: string;
  searchColumn: string;
  orderBy: string;
  writable: boolean;
  allowedPatchFields: string[];
  allowedInsertFields: string[];
  labelVi: string;
  labelEn: string;
}

export const ADMIN_DOMAIN_SPECS: Record<AdminEntityDomain, AdminDomainSpec> = {
  organizations: {
    key: 'organizations',
    table: 'v14_organizations',
    select:
      'id,slug,legal_name,trading_name,tax_id,country_code,org_type,verification_status,directory_status,claim_status,data_classification,is_demo,default_currency,created_at,updated_at',
    searchColumn: 'legal_name',
    orderBy: 'updated_at.desc',
    writable: true,
    allowedPatchFields: ['legal_name', 'trading_name', 'tax_id', 'verification_status', 'directory_status', 'default_currency'],
    allowedInsertFields: [],
    labelVi: 'Doanh nghiệp & Tổ chức',
    labelEn: 'Organizations & Companies',
  },
  users: {
    key: 'users',
    table: 'v14_user_profiles',
    select: 'id,email,full_name,phone,preferred_locale,country_code,time_zone,status,created_at,updated_at',
    searchColumn: 'email',
    orderBy: 'created_at.desc',
    writable: false,
    allowedPatchFields: [],
    allowedInsertFields: [],
    labelVi: 'Người dùng',
    labelEn: 'Users',
  },
  memberships: {
    key: 'memberships',
    table: 'v14_organization_memberships',
    select: 'id,org_id,user_id,role_code,status,created_at,updated_at',
    searchColumn: 'role_code',
    orderBy: 'created_at.desc',
    writable: false,
    allowedPatchFields: [],
    allowedInsertFields: [],
    labelVi: 'Thành viên tổ chức',
    labelEn: 'Organization Memberships',
  },
  roles: {
    key: 'roles',
    table: 'v14_roles',
    select: 'code,name_vi,name_en,scope,requires_mfa,permissions',
    searchColumn: 'code',
    orderBy: 'code.asc',
    writable: false,
    allowedPatchFields: [],
    allowedInsertFields: [],
    labelVi: 'Phân quyền & Vai trò',
    labelEn: 'Roles & Permissions',
  },
  products: {
    key: 'products',
    table: 'v14_products',
    select: 'id,org_id,sku,slug,channel,title_i18n,base_price_vnd,vat_rate_pct,moq,moderation_status,owner_approved,price_mode,updated_at',
    searchColumn: 'sku',
    orderBy: 'updated_at.desc',
    writable: true,
    allowedPatchFields: ['moderation_status', 'owner_approved', 'base_price_vnd', 'price_mode', 'moq'],
    allowedInsertFields: [],
    labelVi: 'Sản phẩm B2B',
    labelEn: 'B2B Products',
  },
  services: {
    key: 'services',
    table: 'v14_service_listings',
    select: 'id,org_id,slug,title_i18n,pricing_model,base_price_vnd,service_areas,moderation_status,updated_at',
    searchColumn: 'slug',
    orderBy: 'updated_at.desc',
    writable: true,
    allowedPatchFields: ['moderation_status', 'pricing_model', 'base_price_vnd'],
    allowedInsertFields: [],
    labelVi: 'Dịch vụ doanh nghiệp',
    labelEn: 'Business Services',
  },
  offices: {
    key: 'offices',
    table: 'v14_office_listings',
    select: 'id,org_id,slug,title,status,monthly_rent_vnd,city,updated_at',
    searchColumn: 'title',
    orderBy: 'updated_at.desc',
    writable: true,
    allowedPatchFields: ['status', 'monthly_rent_vnd', 'city'],
    allowedInsertFields: [],
    labelVi: 'Văn phòng & Không gian',
    labelEn: 'Offices & Workspaces',
  },
  contact_spheres: {
    key: 'contact_spheres',
    table: 'v22_contact_spheres',
    select: 'id,code,slug,names_i18n,description_i18n,aliases,is_pilot_group,is_active,sort_order,updated_at',
    searchColumn: 'code',
    orderBy: 'sort_order.asc',
    writable: true,
    allowedPatchFields: ['names_i18n', 'description_i18n', 'aliases', 'is_active', 'sort_order'],
    allowedInsertFields: ['code', 'slug', 'names_i18n', 'description_i18n', 'aliases', 'is_pilot_group', 'is_active', 'sort_order'],
    labelVi: 'Contact Spheres',
    labelEn: 'Contact Spheres',
  },
  power_teams: {
    key: 'power_teams',
    table: 'v22_power_teams',
    select: 'id,code,slug,names_i18n,target_scenario_i18n,aliases,is_pilot_group,is_active,sort_order,updated_at',
    searchColumn: 'code',
    orderBy: 'sort_order.asc',
    writable: true,
    allowedPatchFields: ['names_i18n', 'target_scenario_i18n', 'aliases', 'is_active', 'sort_order'],
    allowedInsertFields: ['code', 'slug', 'names_i18n', 'target_scenario_i18n', 'aliases', 'is_pilot_group', 'is_active', 'sort_order'],
    labelVi: 'Power Teams',
    labelEn: 'Power Teams',
  },
  import_batches: {
    key: 'import_batches',
    table: 'v22_import_batches',
    select:
      'id,batch_code,source_type,source_namespace,file_name,total_rows,new_rows,review_rows,rejected_rows,imported_rows,failed_rows,status,rights_attested,created_at,committed_at',
    searchColumn: 'file_name',
    orderBy: 'created_at.desc',
    writable: false,
    allowedPatchFields: [],
    allowedInsertFields: [],
    labelVi: 'Lô nhập dữ liệu',
    labelEn: 'Import Batches',
  },
  claims: {
    key: 'claims',
    table: 'v22_business_claim_requests',
    select:
      'id,org_id,requested_company_name,requested_domain,requested_tax_id,work_email,email_domain,is_free_email_domain,claim_method,status,decision_note,created_at,updated_at',
    searchColumn: 'requested_company_name',
    orderBy: 'created_at.desc',
    writable: false,
    allowedPatchFields: [],
    allowedInsertFields: [],
    labelVi: 'Yêu cầu Claim DN',
    labelEn: 'Business Claim Requests',
  },
  audit_logs: {
    key: 'audit_logs',
    table: 'v14_audit_logs',
    select: 'id,org_id,actor_user_id,actor_role,action,resource_type,resource_id,outcome,metadata_redacted,created_at',
    searchColumn: 'action',
    orderBy: 'created_at.desc',
    writable: false,
    allowedPatchFields: [],
    allowedInsertFields: [],
    labelVi: 'Nhật ký kiểm toán',
    labelEn: 'Audit Logs',
  },
};

export interface AdminOverviewStats {
  generatedAt: string;
  organizationsTotal: number;
  organizationsPublic: number;
  organizationsPendingReview: number;
  organizationsDraftPrivate: number;
  organizationsClaimed: number;
  organizationsDemo: number;
  organizationsReal: number;
  usersTotal: number;
  membershipsActive: number;
  rolesTotal: number;
  productsTotal: number;
  servicesTotal: number;
  officesTotal: number;
  contactSpheresTotal: number;
  powerTeamsTotal: number;
  importBatchesTotal: number;
  importBatchesPreview: number;
  claimsTotal: number;
  claimsPending: number;
  auditLogsTotal: number;
}

export class AdminOpsError extends Error {
  readonly status: number;
  readonly code: string;
  readonly failingStep?: string;
  constructor(message: string, status = 503, code = 'ADMIN_DB_ERROR', failingStep?: string) {
    super(message);
    this.name = 'AdminOpsError';
    this.status = status;
    this.code = code;
    this.failingStep = failingStep;
  }
}

type FetchFn = typeof fetch;
let adminOpsFetchOverride: FetchFn | null = null;
export function setAdminOpsFetchForTests(fn: FetchFn | null) {
  adminOpsFetchOverride = fn;
}
function getFetch(): FetchFn {
  return adminOpsFetchOverride ?? globalThis.fetch;
}

function sanitizeMessage(msg: string): string {
  return msg
    .replace(/Bearer\s+[A-Za-z0-9._-]+/gi, 'Bearer [REDACTED]')
    .replace(/eyJ[A-Za-z0-9._-]+/g, '[JWT_REDACTED]')
    .replace(/sb_secret_[A-Za-z0-9_-]+/g, '[SECRET_REDACTED]')
    .slice(0, 320);
}

function getSupabaseCfg(env: NodeJS.ProcessEnv = process.env): { url: string; serviceKey: string } {
  const url = (env.SUPABASE_URL || '').trim().replace(/\/+$/, '');
  const serviceKey = (env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  if (!url || !serviceKey) {
    throw new AdminOpsError(
      'Server SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY is missing. Live admin operations fail closed.',
      503,
      'ADMIN_SUPABASE_NOT_CONFIGURED',
      'config'
    );
  }
  return { url, serviceKey };
}

async function sbFetch(
  cfg: { url: string; serviceKey: string },
  path: string,
  init: { method?: string; body?: unknown; prefer?: string; timeoutMs?: number } = {},
  step = 'database'
): Promise<{ status: number; headers: Headers; data: unknown }> {
  const headers: Record<string, string> = {
    apikey: cfg.serviceKey,
    Authorization: `Bearer ${cfg.serviceKey}`,
    'Content-Type': 'application/json',
  };
  if (init.prefer) headers.Prefer = init.prefer;

  let resp: Response;
  try {
    resp = await getFetch()(`${cfg.url}${path}`, {
      method: init.method || 'GET',
      headers,
      body: init.body !== undefined ? JSON.stringify(init.body) : undefined,
      signal: AbortSignal.timeout(init.timeoutMs ?? 10000),
    });
  } catch (err) {
    const isTimeout = err instanceof Error && (err.name === 'TimeoutError' || err.name === 'AbortError');
    throw new AdminOpsError(
      isTimeout ? 'Supabase request timed out.' : 'Unable to reach Supabase database.',
      503,
      isTimeout ? 'ADMIN_DB_TIMEOUT' : 'ADMIN_DB_UNREACHABLE',
      step
    );
  }

  const raw = await resp.text();
  let parsed: unknown = null;
  if (raw) {
    try {
      parsed = JSON.parse(raw);
    } catch {
      throw new AdminOpsError('Supabase returned an invalid JSON response.', 503, 'ADMIN_DB_INVALID_JSON', step);
    }
  }

  if (!resp.ok) {
    const obj = parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : null;
    const msg =
      (obj && typeof obj.message === 'string' && obj.message) ||
      (obj && typeof obj.error === 'string' && obj.error) ||
      `Supabase HTTP ${resp.status}`;
    const code = obj && typeof obj.code === 'string' ? obj.code : `UPSTREAM_HTTP_${resp.status}`;
    const mappedStatus = resp.status >= 400 && resp.status < 500 && resp.status !== 401 && resp.status !== 403 ? resp.status : 503;
    throw new AdminOpsError(sanitizeMessage(msg), mappedStatus, code, step);
  }

  return { status: resp.status, headers: resp.headers, data: parsed };
}

function parseContentRangeTotal(header: string | null, fallbackLength: number): number {
  if (!header) return fallbackLength;
  const slash = header.lastIndexOf('/');
  if (slash === -1) return fallbackLength;
  const num = Number(header.slice(slash + 1));
  return Number.isFinite(num) && num >= 0 ? num : fallbackLength;
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function recordDbAuditEvent(params: {
  orgId?: string | null;
  actorUserId?: string | null;
  actorRole?: string | null;
  action: string;
  resourceType: string;
  resourceId?: string | null;
  outcome: 'allowed' | 'denied' | 'error' | 'simulated';
  metadata?: Record<string, unknown>;
  env?: NodeJS.ProcessEnv;
}): Promise<boolean> {
  if (getAppMode() === 'DEMO_MODE') return false;
  try {
    const cfg = getSupabaseCfg(params.env);
    await sbFetch(
      cfg,
      '/rest/v1/v14_audit_logs',
      {
        method: 'POST',
        prefer: 'return=minimal',
        body: {
          org_id: params.orgId && UUID_RE.test(params.orgId) ? params.orgId : null,
          actor_user_id: params.actorUserId && UUID_RE.test(params.actorUserId) ? params.actorUserId : null,
          actor_role: params.actorRole || 'platform_admin',
          action: String(params.action).slice(0, 80),
          resource_type: String(params.resourceType).slice(0, 80),
          resource_id: params.resourceId ? String(params.resourceId).slice(0, 120) : null,
          outcome: params.outcome,
          metadata_redacted: params.metadata ?? {},
        },
        timeoutMs: 5000,
      },
      'audit_write'
    );
    return true;
  } catch {
    return false;
  }
}

async function countTable(
  cfg: { url: string; serviceKey: string },
  table: string,
  filter = '',
  step = table
): Promise<number> {
  const qs = filter ? `${filter}&select=id&limit=1` : 'select=id&limit=1';
  // For v14_roles (primary key is code, not id)
  const safeQs = table === 'v14_roles' ? (filter ? `${filter}&select=code&limit=1` : 'select=code&limit=1') : qs;
  const res = await sbFetch(cfg, `/rest/v1/${table}?${safeQs}`, { prefer: 'count=exact' }, step);
  const arr = Array.isArray(res.data) ? res.data : [];
  return parseContentRangeTotal(res.headers.get('content-range'), arr.length);
}

export async function fetchAdminOverviewStats(env: NodeJS.ProcessEnv = process.env): Promise<{
  stats: AdminOverviewStats;
  source: 'rpc_v22_4' | 'postgrest_counts';
  version: string;
  releaseLabel: string;
}> {
  const cfg = getSupabaseCfg(env);

  // Try atomic RPC first; fall back ONLY to real PostgREST exact counts (never mock data!)
  try {
    const rpc = await sbFetch(cfg, '/rest/v1/rpc/v22_4_admin_overview_stats', { method: 'POST', body: {} }, 'overview_rpc');
    if (rpc.data && typeof rpc.data === 'object' && !Array.isArray(rpc.data)) {
      return {
        stats: rpc.data as AdminOverviewStats,
        source: 'rpc_v22_4',
        version: BIZBOX_VERSION_CORE,
        releaseLabel: BIZBOX_RELEASE_LABEL,
      };
    }
  } catch (err) {
    // Only fall back to live PostgREST exact counts if RPC #13 has not yet been applied (404 / PGRST202)
    const isMissingRpc =
      err instanceof AdminOpsError && (err.code === 'PGRST202' || err.code === '42883' || err.status === 404);
    if (!isMissingRpc) throw err;
  }

  const [
    organizationsTotal,
    organizationsPublic,
    organizationsPendingReview,
    organizationsDraftPrivate,
    organizationsClaimed,
    organizationsDemo,
    organizationsReal,
    usersTotal,
    membershipsActive,
    rolesTotal,
    productsTotal,
    servicesTotal,
    officesTotal,
    contactSpheresTotal,
    powerTeamsTotal,
    importBatchesTotal,
    importBatchesPreview,
    claimsTotal,
    claimsPending,
    auditLogsTotal,
  ] = await Promise.all([
    countTable(cfg, 'v14_organizations'),
    countTable(cfg, 'v14_organizations', 'directory_status=eq.PUBLISHED'),
    countTable(cfg, 'v14_organizations', 'directory_status=eq.PENDING_PUBLISH_REVIEW'),
    countTable(cfg, 'v14_organizations', 'directory_status=eq.DRAFT_PRIVATE'),
    countTable(cfg, 'v14_organizations', 'claim_status=eq.CLAIMED'),
    countTable(cfg, 'v14_organizations', 'is_demo=eq.true'),
    countTable(cfg, 'v14_organizations', 'is_demo=eq.false'),
    countTable(cfg, 'v14_user_profiles'),
    countTable(cfg, 'v14_organization_memberships', 'status=eq.active'),
    countTable(cfg, 'v14_roles'),
    countTable(cfg, 'v14_products'),
    countTable(cfg, 'v14_service_listings'),
    countTable(cfg, 'v14_office_listings'),
    countTable(cfg, 'v22_contact_spheres', 'is_active=eq.true'),
    countTable(cfg, 'v22_power_teams', 'is_active=eq.true'),
    countTable(cfg, 'v22_import_batches'),
    countTable(cfg, 'v22_import_batches', 'status=eq.PREVIEW'),
    countTable(cfg, 'v22_business_claim_requests'),
    countTable(cfg, 'v22_business_claim_requests', 'status=in.(CLAIM_REQUESTED,DOCUMENT_REVIEW,NEEDS_INFORMATION,DISPUTED)'),
    countTable(cfg, 'v14_audit_logs'),
  ]);

  return {
    stats: {
      generatedAt: new Date().toISOString(),
      organizationsTotal,
      organizationsPublic,
      organizationsPendingReview,
      organizationsDraftPrivate,
      organizationsClaimed,
      organizationsDemo,
      organizationsReal,
      usersTotal,
      membershipsActive,
      rolesTotal,
      productsTotal,
      servicesTotal,
      officesTotal,
      contactSpheresTotal,
      powerTeamsTotal,
      importBatchesTotal,
      importBatchesPreview,
      claimsTotal,
      claimsPending,
      auditLogsTotal,
    },
    source: 'postgrest_counts',
    version: BIZBOX_VERSION_CORE,
    releaseLabel: BIZBOX_RELEASE_LABEL,
  };
}

export async function listAdminMasterData(params: {
  domain: AdminEntityDomain;
  q?: string;
  statusFilter?: string;
  demoFilter?: 'all' | 'real' | 'demo';
  page?: number;
  pageSize?: number;
  env?: NodeJS.ProcessEnv;
}): Promise<{
  domain: AdminEntityDomain;
  rows: Record<string, unknown>[];
  total: number;
  page: number;
  pageSize: number;
}> {
  const spec = ADMIN_DOMAIN_SPECS[params.domain];
  if (!spec) {
    throw new AdminOpsError('Unsupported master data domain.', 400, 'INVALID_DOMAIN', 'domain');
  }
  const cfg = getSupabaseCfg(params.env);
  const page = Math.max(1, Math.floor(Number(params.page || 1)));
  const pageSize = Math.min(100, Math.max(1, Math.floor(Number(params.pageSize || 25))));
  const offset = (page - 1) * pageSize;

  const qs = new URLSearchParams({
    select: spec.select,
    order: spec.orderBy,
    limit: String(pageSize),
    offset: String(offset),
  });

  const cleanQ = (params.q || '').trim().replace(/[*(),]/g, '').slice(0, 80);
  if (cleanQ) {
    qs.set(spec.searchColumn, `ilike.*${cleanQ}*`);
  }

  const cleanStatus = (params.statusFilter || '').trim().replace(/[^a-zA-Z0-9_]/g, '').slice(0, 40);
  if (cleanStatus && cleanStatus !== 'all') {
    if (params.domain === 'organizations') qs.set('directory_status', `eq.${cleanStatus}`);
    else if (params.domain === 'products' || params.domain === 'services') qs.set('moderation_status', `eq.${cleanStatus}`);
    else if (params.domain === 'offices' || params.domain === 'import_batches' || params.domain === 'claims' || params.domain === 'memberships') {
      qs.set('status', `eq.${cleanStatus}`);
    } else if (params.domain === 'audit_logs') qs.set('outcome', `eq.${cleanStatus}`);
  }

  if (params.domain === 'organizations') {
    if (params.demoFilter === 'real') qs.set('is_demo', 'eq.false');
    else if (params.demoFilter === 'demo') qs.set('is_demo', 'eq.true');
  }

  const res = await sbFetch(cfg, `/rest/v1/${spec.table}?${qs.toString()}`, { prefer: 'count=exact' }, spec.table);
  const rows = Array.isArray(res.data) ? (res.data as Record<string, unknown>[]) : [];
  const total = parseContentRangeTotal(res.headers.get('content-range'), rows.length);

  return { domain: params.domain, rows, total, page, pageSize };
}

function pickAllowed(input: Record<string, unknown>, allowed: string[]): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const k of allowed) {
    if (k === '__proto__' || k === 'constructor' || k === 'prototype') continue;
    if (Object.prototype.hasOwnProperty.call(input, k) && input[k] !== undefined) {
      out[k] = input[k];
    }
  }
  return out;
}

export async function createAdminMasterDataRecord(params: {
  domain: AdminEntityDomain;
  payload: Record<string, unknown>;
  env?: NodeJS.ProcessEnv;
}): Promise<Record<string, unknown>> {
  const spec = ADMIN_DOMAIN_SPECS[params.domain];
  if (!spec || spec.allowedInsertFields.length === 0) {
    throw new AdminOpsError(`Direct creation is not enabled for domain "${params.domain}".`, 400, 'DOMAIN_CREATE_NOT_ALLOWED', 'domain');
  }
  const clean = pickAllowed(params.payload, spec.allowedInsertFields);
  if (!clean.code || !clean.slug) {
    throw new AdminOpsError('Fields "code" and "slug" are required.', 400, 'VALIDATION_ERROR', 'payload');
  }
  const cfg = getSupabaseCfg(params.env);
  const res = await sbFetch(
    cfg,
    `/rest/v1/${spec.table}`,
    {
      method: 'POST',
      prefer: 'return=representation',
      body: clean,
    },
    spec.table
  );
  const arr = Array.isArray(res.data) ? (res.data as Record<string, unknown>[]) : [];
  if (arr.length === 0) {
    throw new AdminOpsError('Database insert did not return the saved record.', 503, 'INSERT_UNCONFIRMED', spec.table);
  }
  return arr[0];
}

export async function updateAdminMasterDataRecord(params: {
  domain: AdminEntityDomain;
  id: string;
  patch: Record<string, unknown>;
  env?: NodeJS.ProcessEnv;
}): Promise<Record<string, unknown>> {
  const spec = ADMIN_DOMAIN_SPECS[params.domain];
  if (!spec || !spec.writable || spec.allowedPatchFields.length === 0) {
    throw new AdminOpsError(`Direct update is not allowed for domain "${params.domain}".`, 400, 'DOMAIN_UPDATE_NOT_ALLOWED', 'domain');
  }
  const id = (params.id || '').trim();
  if (!UUID_RE.test(id)) {
    throw new AdminOpsError('Valid UUID record id is required.', 400, 'INVALID_ID', 'id');
  }
  const clean = pickAllowed(params.patch, spec.allowedPatchFields);
  if (Object.keys(clean).length === 0) {
    throw new AdminOpsError('No writable fields provided.', 400, 'EMPTY_PATCH', 'patch');
  }
  clean.updated_at = new Date().toISOString();

  const cfg = getSupabaseCfg(params.env);
  const res = await sbFetch(
    cfg,
    `/rest/v1/${spec.table}?id=eq.${encodeURIComponent(id)}`,
    {
      method: 'PATCH',
      prefer: 'return=representation',
      body: clean,
    },
    spec.table
  );
  const arr = Array.isArray(res.data) ? (res.data as Record<string, unknown>[]) : [];
  if (arr.length === 0) {
    throw new AdminOpsError('Record not found or update rejected.', 404, 'RECORD_NOT_FOUND', spec.table);
  }
  return arr[0];
}

export async function listAdminAuditLogsFromDb(params: {
  limit?: number;
  outcome?: string;
  env?: NodeJS.ProcessEnv;
}): Promise<{ rows: Record<string, unknown>[]; total: number }> {
  const res = await listAdminMasterData({
    domain: 'audit_logs',
    statusFilter: params.outcome,
    page: 1,
    pageSize: Math.min(200, Math.max(1, params.limit ?? 50)),
    env: params.env,
  });
  return { rows: res.rows, total: res.total };
}
