import type { IncomingMessage, ServerResponse } from 'node:http';
import {
  authorizeAdminWithMfa,
  checkRateLimit,
  getAppMode,
  getClientIp,
  recordServerAudit,
  resolveRequestSessionAsync,
} from '../../_shared/security.ts';
import {
  appendSupabaseAuditLog,
  getDemoOnboardingApplication,
  getSupabaseOnboardingApplicationById,
  insertSupabaseOnboardingApplication,
  isValidV24Uuid,
  listDemoOnboardingApplications,
  makeV24Uuid,
  patchSupabaseOnboardingStatus,
  querySupabaseOnboardingDuplicates,
  querySupabaseOnboardingList,
  saveDemoOnboardingApplication,
  type StoredOnboardingApplication,
} from '../../_shared/v24OnboardingStore.ts';
import { autoProvisionDraftWebsiteForApprovedOrg } from '../../_shared/v26WebsiteStore.ts';
import {
  UNIVERSAL_ONBOARDING_FORMS_20,
  canTransitionOnboardingStatus,
  detectOnboardingDuplicates,
  validateOnboardingSubmission,
  type OnboardingWorkflowStatus,
  type VerificationProvenance,
} from '../../../src/lib/v24OnboardingEngine.ts';

function sendJson(res: ServerResponse, status: number, payload: Record<string, unknown>) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(payload));
}

function getBody(req: IncomingMessage): Record<string, unknown> {
  const b = (req as unknown as { body?: unknown }).body;
  return b && typeof b === 'object' ? (b as Record<string, unknown>) : {};
}

function getHeader(req: IncomingMessage, name: string): string {
  const val = req.headers[name.toLowerCase()];
  return Array.isArray(val) ? String(val[0] || '') : String(val || '');
}

export default async function v24OnboardingHandler(req: IncomingMessage, res: ServerResponse) {
  const method = (req.method || 'GET').toUpperCase();
  const mode = getAppMode();
  const url = new URL(req.url || '/api/v1/onboarding', 'http://localhost');
  const ip = getClientIp(req);

  if (method === 'GET') {
    const view = url.searchParams.get('view') || '';
    if (view === 'forms') {
      sendJson(res, 200, {
        ok: true,
        mode,
        count: UNIVERSAL_ONBOARDING_FORMS_20.length,
        forms: UNIVERSAL_ONBOARDING_FORMS_20,
      });
      return;
    }

    if (mode === 'DEMO_MODE') {
      sendJson(res, 200, {
        ok: true,
        mode,
        simulated: true,
        formsCount: UNIVERSAL_ONBOARDING_FORMS_20.length,
        applications: listDemoOnboardingApplications(),
      });
      return;
    }

    const session = await resolveRequestSessionAsync(req);
    if (!session) {
      sendJson(res, 401, { ok: false, code: 'AUTH_REQUIRED', error: 'Authentication required.' });
      return;
    }

    if (view === 'review-queue') {
      const authz = authorizeAdminWithMfa(session, 'admin:manage', { requireAal2: true });
      if (!authz.allowed) {
        sendJson(res, authz.status, { ok: false, code: authz.code, error: authz.reason || 'Access denied.' });
        return;
      }
      const list = await querySupabaseOnboardingList({ reviewQueue: true, limit: 100 });
      if (!list.ok) {
        sendJson(res, 503, { ok: false, code: list.errorCode, error: 'Database unavailable.' });
        return;
      }
      sendJson(res, 200, { ok: true, mode, applications: list.rows });
      return;
    }

    const list = await querySupabaseOnboardingList({ ownerUserId: session.actorId, limit: 50 });
    if (!list.ok) {
      sendJson(res, 503, { ok: false, code: list.errorCode, error: 'Database unavailable.' });
      return;
    }
    sendJson(res, 200, { ok: true, mode, applications: list.rows });
    return;
  }

  if (method === 'POST') {
    const rl = checkRateLimit(`v24-onboarding-post:${ip}`, 30);
    if (!rl.allowed) {
      sendJson(res, 429, { ok: false, code: 'RATE_LIMITED', error: 'Too many requests.' });
      return;
    }

    const body = getBody(req);
    const submitMode = body.submitMode === 'submit' ? 'submit' : 'draft';
    const validation = validateOnboardingSubmission(
      {
        formId: String(body.formId || ''),
        applicantEmail: String(body.applicantEmail || ''),
        legalName: typeof body.legalName === 'string' ? body.legalName : undefined,
        brandName: typeof body.brandName === 'string' ? body.brandName : undefined,
        taxId: typeof body.taxId === 'string' ? body.taxId : undefined,
        provinceCode: typeof body.provinceCode === 'string' ? body.provinceCode : undefined,
        businessSlug: typeof body.businessSlug === 'string' ? body.businessSlug : undefined,
        isClaimRequest: Boolean(body.isClaimRequest),
        claimTargetOrgId: typeof body.claimTargetOrgId === 'string' ? body.claimTargetOrgId : undefined,
        locale: (typeof body.locale === 'string' ? body.locale : 'vi') as 'vi' | 'en' | 'zh' | 'ja' | 'ko',
        payload: body.payload && typeof body.payload === 'object' ? (body.payload as Record<string, unknown>) : {},
      },
      submitMode
    );
    if (!validation.ok || !validation.sanitized) {
      sendJson(res, 400, {
        ok: false,
        code: 'VALIDATION_FAILED',
        errors: validation.errors,
        error: 'Onboarding form validation failed.',
      });
      return;
    }

    const idempotencyKey =
      getHeader(req, 'x-idempotency-key').trim().slice(0, 120) ||
      `ob-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
    const nowIso = new Date().toISOString();
    const s = validation.sanitized;

    if (mode === 'DEMO_MODE') {
      const existing = listDemoOnboardingApplications();
      const dup = detectOnboardingDuplicates(existing, s);
      const record: StoredOnboardingApplication = {
        id: makeV24Uuid(),
        idempotencyKey,
        ownerUserId: null,
        formId: s.formId,
        formSlug: s.formSlug,
        applicantEmail: s.applicantEmail,
        legalName: s.legalName,
        brandName: s.brandName,
        normalizedTaxId: s.normalizedTaxId,
        provinceCode: s.provinceCode,
        businessSlug: s.businessSlug,
        claimTargetOrgId: s.claimTargetOrgId,
        isClaimRequest: s.isClaimRequest,
        workflowStatus: submitMode === 'submit' ? 'submitted' : 'draft',
        verificationProvenance: 'self_declared',
        autoGrantedAdmin: false,
        autoGrantedCommercial: false,
        locale: s.locale,
        payload: s.payload,
        reviewNote: null,
        reviewedBy: null,
        reviewedAt: null,
        isDemo: true,
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      saveDemoOnboardingApplication(record);
      recordServerAudit({
        orgId: 'demo-onboarding',
        actorId: 'demo-applicant',
        actorRole: 'viewer',
        action: `v24:onboarding_${submitMode}`,
        resourceType: 'onboarding_application',
        resourceId: record.id,
        outcome: 'simulated',
        detail: `form=${s.formId} dup=${String(dup.hasDuplicate)}`,
      });
      sendJson(res, 201, {
        ok: true,
        simulated: true,
        mode,
        application: record,
        duplicateCheck: dup,
      });
      return;
    }

    const session = await resolveRequestSessionAsync(req);
    if (!session) {
      sendJson(res, 401, { ok: false, code: 'AUTH_REQUIRED', error: 'Authentication required.' });
      return;
    }

    const dupLookup = await querySupabaseOnboardingDuplicates({
      normalizedTaxId: s.normalizedTaxId,
      businessSlug: s.businessSlug,
      applicantEmail: s.applicantEmail,
    });
    const dup = dupLookup.ok
      ? detectOnboardingDuplicates(dupLookup.candidates, s)
      : { hasDuplicate: false, reasons: [], matchedIds: [] };

    const record: StoredOnboardingApplication = {
      id: makeV24Uuid(),
      idempotencyKey,
      ownerUserId: session.actorId,
      formId: s.formId,
      formSlug: s.formSlug,
      applicantEmail: s.applicantEmail,
      legalName: s.legalName,
      brandName: s.brandName,
      normalizedTaxId: s.normalizedTaxId,
      provinceCode: s.provinceCode,
      businessSlug: s.businessSlug,
      claimTargetOrgId: s.claimTargetOrgId,
      isClaimRequest: s.isClaimRequest,
      workflowStatus: submitMode === 'submit' ? 'submitted' : 'draft',
      verificationProvenance: 'self_declared',
      autoGrantedAdmin: false,
      autoGrantedCommercial: false,
      locale: s.locale,
      payload: s.payload,
      reviewNote: null,
      reviewedBy: null,
      reviewedAt: null,
      isDemo: false,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    const inserted = await insertSupabaseOnboardingApplication(record);
    if (!inserted.ok) {
      sendJson(res, 503, { ok: false, code: inserted.errorCode, error: 'Database unavailable.' });
      return;
    }
    await appendSupabaseAuditLog({
      applicationId: record.id,
      actorUserId: session.actorId,
      actorRole: session.role,
      action: `onboarding_${submitMode}`,
      nextStatus: record.workflowStatus,
      outcome: 'allowed',
      safeMetadata: { formId: s.formId, hasDuplicate: dup.hasDuplicate },
    });
    sendJson(res, 201, { ok: true, mode, application: record, duplicateCheck: dup });
    return;
  }

  if (method === 'PATCH') {
    const body = getBody(req);
    const id = String(body.id || '').trim();
    const targetStatus = String(body.workflowStatus || '').trim() as OnboardingWorkflowStatus;
    const evidenceNote = String(body.reviewNote || '').trim().slice(0, 2000);

    if (!id || !targetStatus) {
      sendJson(res, 400, { ok: false, code: 'INVALID_REQUEST', error: 'id and workflowStatus are required.' });
      return;
    }

    if (mode === 'DEMO_MODE') {
      const current = getDemoOnboardingApplication(id);
      if (!current) {
        sendJson(res, 404, { ok: false, code: 'NOT_FOUND', error: 'Application not found.' });
        return;
      }
      const decision = canTransitionOnboardingStatus({
        from: current.workflowStatus,
        to: targetStatus,
        actorIsPlatformAdmin: Boolean(body.demoReviewAsAdmin),
        actorMfaAal2: Boolean(body.demoReviewAsAdmin),
        actorUserId: 'demo-reviewer',
        ownerUserId: 'demo-owner',
        evidenceNote,
      });
      if (!decision.allowed) {
        sendJson(res, 403, { ok: false, code: decision.reasonCode, error: 'Transition denied.' });
        return;
      }
      const provenance: VerificationProvenance =
        targetStatus === 'approved' ? 'checked' : current.verificationProvenance;
      current.workflowStatus = targetStatus;
      current.verificationProvenance = provenance;
      current.reviewNote = evidenceNote || current.reviewNote;
      current.updatedAt = new Date().toISOString();
      saveDemoOnboardingApplication(current);
      let autoWebsite: Record<string, unknown> | null = null;
      if (targetStatus === 'approved') {
        const prov = await autoProvisionDraftWebsiteForApprovedOrg({
          orgId: current.claimTargetOrgId || current.id,
          ownerUserId: current.ownerUserId,
          displayName: current.brandName || current.legalName,
          preferredSlug: current.businessSlug || current.brandName || current.legalName,
          provinceName: current.provinceCode,
          isDemo: true,
        });
        autoWebsite = { ...prov, publicationStatus: 'draft', autoPublished: false };
      }
      sendJson(res, 200, { ok: true, simulated: true, mode, application: current, autoWebsite });
      return;
    }

    const session = await resolveRequestSessionAsync(req);
    if (!session) {
      sendJson(res, 401, { ok: false, code: 'AUTH_REQUIRED', error: 'Authentication required.' });
      return;
    }

    if (!isValidV24Uuid(id)) {
      sendJson(res, 400, { ok: false, code: 'INVALID_APPLICATION_ID', error: 'Valid application UUID is required.' });
      return;
    }

    // Load authoritative state from Supabase — NEVER trust client-supplied currentStatus or ownerUserId!
    const existingRes = await getSupabaseOnboardingApplicationById(id);
    if (!existingRes.ok) {
      sendJson(res, 503, { ok: false, code: existingRes.errorCode, error: 'Database unavailable.' });
      return;
    }
    if (!existingRes.row) {
      sendJson(res, 404, { ok: false, code: 'NOT_FOUND', error: 'Application not found.' });
      return;
    }

    const authoritativeRow = existingRes.row;
    const isAdmin = session.role === 'platform_admin' || session.isPlatformAdmin === true;
    const mfaAal2 = session.aal === 'aal2';
    const currentStatus = authoritativeRow.workflowStatus;
    const ownerUserId = authoritativeRow.ownerUserId;

    const decision = canTransitionOnboardingStatus({
      from: currentStatus,
      to: targetStatus,
      actorIsPlatformAdmin: isAdmin,
      actorMfaAal2: mfaAal2,
      actorUserId: session.actorId,
      ownerUserId,
      evidenceNote,
    });
    if (!decision.allowed) {
      await appendSupabaseAuditLog({
        applicationId: id,
        actorUserId: session.actorId,
        actorRole: session.role,
        action: 'onboarding_status_transition',
        previousStatus: currentStatus,
        nextStatus: targetStatus,
        outcome: 'denied',
        safeMetadata: { reasonCode: decision.reasonCode },
      });
      sendJson(res, 403, { ok: false, code: decision.reasonCode, error: 'Transition denied.' });
      return;
    }

    if (targetStatus === 'approved' && !isValidV24Uuid(session.actorId)) {
      await appendSupabaseAuditLog({
        applicationId: id,
        actorUserId: session.actorId,
        actorRole: session.role,
        action: 'onboarding_status_transition',
        previousStatus: currentStatus,
        nextStatus: targetStatus,
        outcome: 'denied',
        safeMetadata: { reasonCode: 'INVALID_REVIEWER_ID' },
      });
      sendJson(res, 403, { ok: false, code: 'INVALID_REVIEWER_ID', error: 'Independent reviewer UUID is required.' });
      return;
    }

    const nextProvenance: VerificationProvenance = targetStatus === 'approved' ? 'verified' : 'checked';
    const patched = await patchSupabaseOnboardingStatus({
      id,
      workflowStatus: targetStatus,
      verificationProvenance: nextProvenance,
      reviewNote: evidenceNote || null,
      reviewedBy: session.actorId,
    });
    if (!patched.ok) {
      sendJson(res, 503, { ok: false, code: patched.errorCode, error: 'Database unavailable.' });
      return;
    }
    await appendSupabaseAuditLog({
      applicationId: id,
      actorUserId: session.actorId,
      actorRole: session.role,
      action: 'onboarding_status_transition',
      previousStatus: currentStatus,
      nextStatus: targetStatus,
      outcome: 'allowed',
      safeMetadata: { provenance: nextProvenance },
    });
    let autoWebsite: Record<string, unknown> | null = null;
    if (targetStatus === 'approved') {
      const prov = await autoProvisionDraftWebsiteForApprovedOrg({
        orgId: authoritativeRow.claimTargetOrgId || authoritativeRow.id,
        ownerUserId: authoritativeRow.ownerUserId,
        displayName: authoritativeRow.brandName || authoritativeRow.legalName,
        preferredSlug: authoritativeRow.businessSlug || authoritativeRow.brandName || authoritativeRow.legalName,
        provinceName: authoritativeRow.provinceCode,
        isDemo: false,
      });
      autoWebsite = { ...prov, publicationStatus: 'draft', autoPublished: false };
    }
    sendJson(res, 200, {
      ok: true,
      mode,
      id,
      workflowStatus: targetStatus,
      verificationProvenance: nextProvenance,
      autoWebsite,
    });
    return;
  }

  sendJson(res, 405, { ok: false, error: 'Method not allowed.' });
}
