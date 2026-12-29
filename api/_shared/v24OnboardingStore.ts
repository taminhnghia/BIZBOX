/**
 * BIZBOX 360 V24.0 — Shared Onboarding & Verification Server Store
 *
 * - Strictly isolates DEMO_MODE in-memory sandbox from Production Supabase.
 * - Fails closed outside DEMO_MODE when Supabase credentials are absent or DB fails.
 * - Uses service_role REST only on the server; never exposes keys to client.
 * - Always strips disallowed privilege escalation keys.
 */
import crypto from 'node:crypto';
import type { OnboardingWorkflowStatus, VerificationProvenance } from '../../src/lib/v24OnboardingEngine.ts';
import type { Locale } from '../../src/data/types.ts';

export interface StoredOnboardingApplication {
  id: string;
  idempotencyKey: string;
  ownerUserId: string | null;
  formId: string;
  formSlug: string;
  applicantEmail: string;
  legalName: string;
  brandName: string;
  normalizedTaxId: string | null;
  provinceCode: string;
  businessSlug: string | null;
  claimTargetOrgId: string | null;
  isClaimRequest: boolean;
  workflowStatus: OnboardingWorkflowStatus;
  verificationProvenance: VerificationProvenance;
  autoGrantedAdmin: false;
  autoGrantedCommercial: false;
  locale: Locale;
  payload: Record<string, string | number>;
  reviewNote: string | null;
  reviewedBy: string | null;
  reviewedAt: string | null;
  isDemo: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface StoredDocumentMeta {
  id: string;
  applicationId: string;
  ownerUserId: string | null;
  storageBucket: 'private-verification-docs';
  storagePath: string;
  documentType: string;
  originalFilename: string;
  mimeType: string;
  sizeBytes: number;
  sha256Checksum: string | null;
  reviewStatus: 'self_declared' | 'checked' | 'verified' | 'rejected';
  isDemo: boolean;
  createdAt: string;
}

type FetchFn = typeof fetch;
let testFetchOverride: FetchFn | null = null;
export function setV24OnboardingFetchForTests(fn: FetchFn | null) {
  testFetchOverride = fn;
}
function getFetch(): FetchFn {
  return testFetchOverride ?? fetch;
}

// Strictly DEMO_MODE-only in-memory collections
const demoApplications = new Map<string, StoredOnboardingApplication>();
const demoDocuments: StoredDocumentMeta[] = [];

export function resetDemoOnboardingStoreForTests() {
  demoApplications.clear();
  demoDocuments.length = 0;
}

export function listDemoOnboardingApplications(): StoredOnboardingApplication[] {
  return [...demoApplications.values()].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export function getDemoOnboardingApplication(id: string): StoredOnboardingApplication | undefined {
  return demoApplications.get(id);
}

export function saveDemoOnboardingApplication(app: StoredOnboardingApplication): StoredOnboardingApplication {
  demoApplications.set(app.id, app);
  return app;
}

export function saveDemoDocumentMeta(doc: StoredDocumentMeta): StoredDocumentMeta {
  demoDocuments.push(doc);
  return doc;
}

export function makeV24Uuid(): string {
  return crypto.randomUUID();
}

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export function isValidV24Uuid(value: string): boolean {
  return UUID_REGEX.test(String(value || '').trim());
}

function getSupabaseRestConfig(): { url: string; key: string } | null {
  const url = String(process.env.SUPABASE_URL || '').trim().replace(/\/+$/, '');
  const key = String(process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  if (!url.startsWith('https://') || !key) return null;
  return { url, key };
}

export async function querySupabaseOnboardingList(params: {
  ownerUserId?: string;
  reviewQueue?: boolean;
  limit?: number;
}): Promise<{ ok: true; rows: StoredOnboardingApplication[] } | { ok: false; errorCode: string }> {
  const cfg = getSupabaseRestConfig();
  if (!cfg) return { ok: false, errorCode: 'DATABASE_NOT_CONFIGURED' };

  const qs = new URLSearchParams();
  qs.set('select', 'id,idempotency_key,owner_user_id,form_id,form_slug,applicant_email,legal_name,brand_name,normalized_tax_id,province_code,business_slug,claim_target_org_id,is_claim_request,workflow_status,verification_provenance,auto_granted_admin,auto_granted_commercial,locale,payload,review_note,reviewed_by,reviewed_at,is_demo,created_at,updated_at');
  qs.set('order', 'updated_at.desc');
  qs.set('limit', String(Math.max(1, Math.min(100, params.limit ?? 50))));
  if (params.ownerUserId) {
    qs.set('owner_user_id', `eq.${params.ownerUserId}`);
  } else if (params.reviewQueue) {
    qs.set('is_demo', 'eq.false');
  }

  try {
    const resp = await getFetch()(`${cfg.url}/rest/v1/v24_onboarding_applications?${qs.toString()}`, {
      method: 'GET',
      headers: {
        apikey: cfg.key,
        Authorization: `Bearer ${cfg.key}`,
        Accept: 'application/json',
      },
    });
    if (!resp.ok) return { ok: false, errorCode: `DB_READ_${resp.status}` };
    const raw = (await resp.json()) as Array<Record<string, unknown>>;
    const rows: StoredOnboardingApplication[] = raw.map((r) => ({
      id: String(r.id),
      idempotencyKey: String(r.idempotency_key || ''),
      ownerUserId: r.owner_user_id ? String(r.owner_user_id) : null,
      formId: String(r.form_id),
      formSlug: String(r.form_slug),
      applicantEmail: String(r.applicant_email),
      legalName: String(r.legal_name || ''),
      brandName: String(r.brand_name || ''),
      normalizedTaxId: r.normalized_tax_id ? String(r.normalized_tax_id) : null,
      provinceCode: String(r.province_code || ''),
      businessSlug: r.business_slug ? String(r.business_slug) : null,
      claimTargetOrgId: r.claim_target_org_id ? String(r.claim_target_org_id) : null,
      isClaimRequest: Boolean(r.is_claim_request),
      workflowStatus: String(r.workflow_status) as OnboardingWorkflowStatus,
      verificationProvenance: String(r.verification_provenance || 'self_declared') as VerificationProvenance,
      autoGrantedAdmin: false,
      autoGrantedCommercial: false,
      locale: String(r.locale || 'vi') as Locale,
      payload: (r.payload && typeof r.payload === 'object' ? r.payload : {}) as Record<string, string | number>,
      reviewNote: r.review_note ? String(r.review_note) : null,
      reviewedBy: r.reviewed_by ? String(r.reviewed_by) : null,
      reviewedAt: r.reviewed_at ? String(r.reviewed_at) : null,
      isDemo: Boolean(r.is_demo),
      createdAt: String(r.created_at || ''),
      updatedAt: String(r.updated_at || ''),
    }));
    return { ok: true, rows };
  } catch {
    return { ok: false, errorCode: 'DATABASE_UNREACHABLE' };
  }
}

export async function insertSupabaseOnboardingApplication(
  app: StoredOnboardingApplication
): Promise<{ ok: true; row: StoredOnboardingApplication } | { ok: false; errorCode: string }> {
  const cfg = getSupabaseRestConfig();
  if (!cfg) return { ok: false, errorCode: 'DATABASE_NOT_CONFIGURED' };

  try {
    const resp = await getFetch()(`${cfg.url}/rest/v1/v24_onboarding_applications`, {
      method: 'POST',
      headers: {
        apikey: cfg.key,
        Authorization: `Bearer ${cfg.key}`,
        'Content-Type': 'application/json',
        Prefer: 'return=representation',
      },
      body: JSON.stringify({
        id: app.id,
        idempotency_key: app.idempotencyKey,
        owner_user_id: app.ownerUserId,
        form_id: app.formId,
        form_slug: app.formSlug,
        applicant_email: app.applicantEmail,
        legal_name: app.legalName || null,
        brand_name: app.brandName || null,
        normalized_tax_id: app.normalizedTaxId,
        province_code: app.provinceCode || null,
        business_slug: app.businessSlug,
        claim_target_org_id: app.claimTargetOrgId,
        is_claim_request: app.isClaimRequest,
        workflow_status: app.workflowStatus,
        verification_provenance: 'self_declared',
        auto_granted_admin: false,
        auto_granted_commercial: false,
        locale: app.locale,
        payload: app.payload,
        is_demo: false,
      }),
    });
    if (!resp.ok) return { ok: false, errorCode: `DB_WRITE_${resp.status}` };
    return { ok: true, row: app };
  } catch {
    return { ok: false, errorCode: 'DATABASE_UNREACHABLE' };
  }
}

export async function getSupabaseOnboardingApplicationById(
  id: string
): Promise<{ ok: true; row: StoredOnboardingApplication | null } | { ok: false; errorCode: string }> {
  const cfg = getSupabaseRestConfig();
  if (!cfg) return { ok: false, errorCode: 'DATABASE_NOT_CONFIGURED' };
  if (!isValidV24Uuid(id)) return { ok: false, errorCode: 'INVALID_UUID' };

  const qs = new URLSearchParams();
  qs.set('select', 'id,idempotency_key,owner_user_id,form_id,form_slug,applicant_email,legal_name,brand_name,normalized_tax_id,province_code,business_slug,claim_target_org_id,is_claim_request,workflow_status,verification_provenance,auto_granted_admin,auto_granted_commercial,locale,payload,review_note,reviewed_by,reviewed_at,is_demo,created_at,updated_at');
  qs.set('id', `eq.${id}`);
  qs.set('limit', '1');

  try {
    const resp = await getFetch()(`${cfg.url}/rest/v1/v24_onboarding_applications?${qs.toString()}`, {
      method: 'GET',
      headers: {
        apikey: cfg.key,
        Authorization: `Bearer ${cfg.key}`,
        Accept: 'application/json',
      },
    });
    if (!resp.ok) return { ok: false, errorCode: `DB_READ_${resp.status}` };
    const raw = (await resp.json()) as Array<Record<string, unknown>>;
    if (!raw.length) return { ok: true, row: null };
    const r = raw[0];
    return {
      ok: true,
      row: {
        id: String(r.id),
        idempotencyKey: String(r.idempotency_key || ''),
        ownerUserId: r.owner_user_id ? String(r.owner_user_id) : null,
        formId: String(r.form_id),
        formSlug: String(r.form_slug),
        applicantEmail: String(r.applicant_email),
        legalName: String(r.legal_name || ''),
        brandName: String(r.brand_name || ''),
        normalizedTaxId: r.normalized_tax_id ? String(r.normalized_tax_id) : null,
        provinceCode: String(r.province_code || ''),
        businessSlug: r.business_slug ? String(r.business_slug) : null,
        claimTargetOrgId: r.claim_target_org_id ? String(r.claim_target_org_id) : null,
        isClaimRequest: Boolean(r.is_claim_request),
        workflowStatus: String(r.workflow_status) as OnboardingWorkflowStatus,
        verificationProvenance: String(r.verification_provenance || 'self_declared') as VerificationProvenance,
        autoGrantedAdmin: false,
        autoGrantedCommercial: false,
        locale: String(r.locale || 'vi') as Locale,
        payload: (r.payload && typeof r.payload === 'object' ? r.payload : {}) as Record<string, string | number>,
        reviewNote: r.review_note ? String(r.review_note) : null,
        reviewedBy: r.reviewed_by ? String(r.reviewed_by) : null,
        reviewedAt: r.reviewed_at ? String(r.reviewed_at) : null,
        isDemo: Boolean(r.is_demo),
        createdAt: String(r.created_at || ''),
        updatedAt: String(r.updated_at || ''),
      },
    };
  } catch {
    return { ok: false, errorCode: 'DATABASE_UNREACHABLE' };
  }
}

export async function querySupabaseOnboardingDuplicates(params: {
  normalizedTaxId?: string | null;
  businessSlug?: string | null;
  applicantEmail?: string | null;
}): Promise<{ ok: true; candidates: Array<{ id: string; normalizedTaxId: string | null; businessSlug: string | null; applicantEmail: string | null }> } | { ok: false; errorCode: string }> {
  const cfg = getSupabaseRestConfig();
  if (!cfg) return { ok: false, errorCode: 'DATABASE_NOT_CONFIGURED' };

  const filters: string[] = [];
  if (params.normalizedTaxId) {
    filters.push(`normalized_tax_id.eq.${encodeURIComponent(params.normalizedTaxId)}`);
  }
  if (params.businessSlug) {
    filters.push(`business_slug.eq.${encodeURIComponent(params.businessSlug)}`);
  }
  if (params.applicantEmail) {
    filters.push(`applicant_email.eq.${encodeURIComponent(params.applicantEmail.toLowerCase())}`);
  }
  if (filters.length === 0) return { ok: true, candidates: [] };

  const qs = new URLSearchParams();
  // Select only minimal matching keys so other applicants' PII is never leaked.
  qs.set('select', 'id,normalized_tax_id,business_slug,applicant_email');
  qs.set('is_demo', 'eq.false');
  qs.set('or', `(${filters.join(',')})`);
  qs.set('limit', '10');

  try {
    const resp = await getFetch()(`${cfg.url}/rest/v1/v24_onboarding_applications?${qs.toString()}`, {
      method: 'GET',
      headers: {
        apikey: cfg.key,
        Authorization: `Bearer ${cfg.key}`,
        Accept: 'application/json',
      },
    });
    if (!resp.ok) return { ok: false, errorCode: `DB_READ_${resp.status}` };
    const raw = (await resp.json()) as Array<Record<string, unknown>>;
    return {
      ok: true,
      candidates: raw.map((r) => ({
        id: String(r.id),
        normalizedTaxId: r.normalized_tax_id ? String(r.normalized_tax_id) : null,
        businessSlug: r.business_slug ? String(r.business_slug) : null,
        // Mask email unless it belongs to the exact same query email
        applicantEmail:
          params.applicantEmail &&
          String(r.applicant_email || '').toLowerCase() === params.applicantEmail.toLowerCase()
            ? String(r.applicant_email)
            : null,
      })),
    };
  } catch {
    return { ok: false, errorCode: 'DATABASE_UNREACHABLE' };
  }
}

export async function insertSupabaseDocumentMeta(
  doc: StoredDocumentMeta
): Promise<{ ok: true; row: StoredDocumentMeta } | { ok: false; errorCode: string }> {
  const cfg = getSupabaseRestConfig();
  if (!cfg) return { ok: false, errorCode: 'DATABASE_NOT_CONFIGURED' };

  try {
    const resp = await getFetch()(`${cfg.url}/rest/v1/v24_verification_documents`, {
      method: 'POST',
      headers: {
        apikey: cfg.key,
        Authorization: `Bearer ${cfg.key}`,
        'Content-Type': 'application/json',
        Prefer: 'return=representation',
      },
      body: JSON.stringify({
        id: doc.id,
        application_id: doc.applicationId,
        owner_user_id: doc.ownerUserId,
        storage_bucket: 'private-verification-docs',
        storage_path: doc.storagePath,
        document_type: doc.documentType,
        original_filename: doc.originalFilename,
        mime_type: doc.mimeType,
        size_bytes: doc.sizeBytes,
        sha256_checksum: doc.sha256Checksum,
        review_status: 'self_declared',
        is_demo: false,
      }),
    });
    if (!resp.ok) return { ok: false, errorCode: `DB_DOC_WRITE_${resp.status}` };
    return { ok: true, row: doc };
  } catch {
    return { ok: false, errorCode: 'DATABASE_UNREACHABLE' };
  }
}

export async function patchSupabaseOnboardingStatus(params: {
  id: string;
  workflowStatus: OnboardingWorkflowStatus;
  verificationProvenance: VerificationProvenance;
  reviewNote: string | null;
  reviewedBy: string | null;
}): Promise<{ ok: true } | { ok: false; errorCode: string }> {
  const cfg = getSupabaseRestConfig();
  if (!cfg) return { ok: false, errorCode: 'DATABASE_NOT_CONFIGURED' };
  if (!isValidV24Uuid(params.id)) return { ok: false, errorCode: 'INVALID_UUID' };

  try {
    const resp = await getFetch()(
      `${cfg.url}/rest/v1/v24_onboarding_applications?id=eq.${encodeURIComponent(params.id)}`,
      {
        method: 'PATCH',
        headers: {
          apikey: cfg.key,
          Authorization: `Bearer ${cfg.key}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          workflow_status: params.workflowStatus,
          verification_provenance: params.verificationProvenance,
          review_note: params.reviewNote,
          reviewed_by: params.reviewedBy,
          reviewed_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        }),
      }
    );
    if (!resp.ok) return { ok: false, errorCode: `DB_PATCH_${resp.status}` };
    return { ok: true };
  } catch {
    return { ok: false, errorCode: 'DATABASE_UNREACHABLE' };
  }
}

export async function appendSupabaseAuditLog(entry: {
  applicationId: string | null;
  actorUserId: string | null;
  actorRole: string;
  action: string;
  previousStatus?: string | null;
  nextStatus?: string | null;
  outcome: 'allowed' | 'denied' | 'validation_failed';
  safeMetadata?: Record<string, string | number | boolean>;
}): Promise<void> {
  const cfg = getSupabaseRestConfig();
  if (!cfg) return;
  try {
    await getFetch()(`${cfg.url}/rest/v1/v24_application_audit_logs`, {
      method: 'POST',
      headers: {
        apikey: cfg.key,
        Authorization: `Bearer ${cfg.key}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        application_id: entry.applicationId,
        actor_user_id: entry.actorUserId,
        actor_role: entry.actorRole,
        action: entry.action,
        previous_status: entry.previousStatus ?? null,
        next_status: entry.nextStatus ?? null,
        outcome: entry.outcome,
        safe_metadata: entry.safeMetadata ?? {},
      }),
    });
  } catch {
    // Audit helper never leaks credentials or crashes already-denied responses
  }
}
