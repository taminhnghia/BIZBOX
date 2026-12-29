import type { IncomingMessage, ServerResponse } from 'node:http';
import {
  checkRateLimit,
  getAppMode,
  getClientIp,
  recordServerAudit,
  resolveRequestSessionAsync,
} from '../../_shared/security.ts';
import {
  appendSupabaseAuditLog,
  getSupabaseOnboardingApplicationById,
  insertSupabaseDocumentMeta,
  isValidV24Uuid,
  makeV24Uuid,
  saveDemoDocumentMeta,
} from '../../_shared/v24OnboardingStore.ts';
import {
  validateVerificationDocumentMeta,
  type OnboardingDocType,
} from '../../../src/lib/v24OnboardingEngine.ts';

function sendJson(res: ServerResponse, status: number, payload: Record<string, unknown>) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(payload));
}

export default async function v24OnboardingDocumentsHandler(req: IncomingMessage, res: ServerResponse) {
  const method = (req.method || 'POST').toUpperCase();
  if (method !== 'POST') {
    sendJson(res, 405, { ok: false, error: 'Method not allowed.' });
    return;
  }

  const mode = getAppMode();
  const rl = checkRateLimit(`v24-doc-meta:${getClientIp(req)}`, 30);
  if (!rl.allowed) {
    sendJson(res, 429, { ok: false, code: 'RATE_LIMITED', error: 'Too many requests.' });
    return;
  }

  const body = ((req as unknown as { body?: unknown }).body || {}) as Record<string, unknown>;
  const validation = validateVerificationDocumentMeta({
    applicationId: String(body.applicationId || ''),
    storageBucket: typeof body.storageBucket === 'string' ? body.storageBucket : 'private-verification-docs',
    storagePath: String(body.storagePath || ''),
    documentType: String(body.documentType || 'other_supporting') as OnboardingDocType,
    originalFilename: String(body.originalFilename || ''),
    mimeType: String(body.mimeType || ''),
    sizeBytes: Number(body.sizeBytes || 0),
    sha256Checksum: typeof body.sha256Checksum === 'string' ? body.sha256Checksum : null,
  });

  if (!validation.ok) {
    sendJson(res, 400, {
      ok: false,
      code: 'DOCUMENT_VALIDATION_FAILED',
      errors: validation.errors,
      error: 'Invalid verification document metadata.',
    });
    return;
  }

  if (mode === 'DEMO_MODE') {
    const saved = saveDemoDocumentMeta({
      id: makeV24Uuid(),
      applicationId: String(body.applicationId),
      ownerUserId: null,
      storageBucket: 'private-verification-docs',
      storagePath: String(body.storagePath),
      documentType: String(body.documentType || 'other_supporting'),
      originalFilename: String(body.originalFilename),
      mimeType: String(body.mimeType).toLowerCase(),
      sizeBytes: Number(body.sizeBytes),
      sha256Checksum: typeof body.sha256Checksum === 'string' ? body.sha256Checksum : null,
      reviewStatus: 'self_declared',
      isDemo: true,
      createdAt: new Date().toISOString(),
    });
    recordServerAudit({
      orgId: 'demo-onboarding',
      actorId: 'demo-applicant',
      actorRole: 'viewer',
      action: 'v24:document_meta_registered',
      resourceType: 'verification_document',
      resourceId: saved.id,
      outcome: 'simulated',
      detail: `bucket=private-verification-docs type=${saved.documentType}`,
    });
    sendJson(res, 201, { ok: true, simulated: true, mode, document: saved });
    return;
  }

  const session = await resolveRequestSessionAsync(req);
  if (!session) {
    sendJson(res, 401, { ok: false, code: 'AUTH_REQUIRED', error: 'Authentication required.' });
    return;
  }

  const applicationId = String(body.applicationId || '').trim();
  if (!isValidV24Uuid(applicationId)) {
    sendJson(res, 400, { ok: false, code: 'INVALID_APPLICATION_ID', error: 'Valid application UUID is required.' });
    return;
  }

  const appRes = await getSupabaseOnboardingApplicationById(applicationId);
  if (!appRes.ok) {
    sendJson(res, 503, { ok: false, code: appRes.errorCode, error: 'Database unavailable.' });
    return;
  }
  if (!appRes.row) {
    sendJson(res, 404, { ok: false, code: 'NOT_FOUND', error: 'Application not found.' });
    return;
  }

  const isOwner = appRes.row.ownerUserId === session.actorId;
  const isVerifiedAdmin =
    (session.role === 'platform_admin' || session.isPlatformAdmin === true) && session.aal === 'aal2';
  if (!isOwner && !isVerifiedAdmin) {
    sendJson(res, 403, { ok: false, code: 'TENANT_ACCESS_DENIED', error: 'Not authorized to attach documents to this application.' });
    return;
  }

  const docRecord = {
    id: makeV24Uuid(),
    applicationId,
    ownerUserId: session.actorId,
    storageBucket: 'private-verification-docs' as const,
    storagePath: String(body.storagePath).trim(),
    documentType: String(body.documentType || 'other_supporting'),
    originalFilename: String(body.originalFilename).trim(),
    mimeType: String(body.mimeType).trim().toLowerCase(),
    sizeBytes: Number(body.sizeBytes),
    sha256Checksum: typeof body.sha256Checksum === 'string' ? body.sha256Checksum.trim() : null,
    reviewStatus: 'self_declared' as const,
    isDemo: false,
    createdAt: new Date().toISOString(),
  };

  const inserted = await insertSupabaseDocumentMeta(docRecord);
  if (!inserted.ok) {
    sendJson(res, 503, { ok: false, code: inserted.errorCode, error: 'Failed to persist verification document metadata.' });
    return;
  }

  await appendSupabaseAuditLog({
    applicationId,
    actorUserId: session.actorId,
    actorRole: session.role,
    action: 'document_meta_registered',
    outcome: 'allowed',
    safeMetadata: { bucket: 'private-verification-docs', mimeType: docRecord.mimeType },
  });
  sendJson(res, 201, {
    ok: true,
    mode,
    documentId: docRecord.id,
    storageBucket: 'private-verification-docs',
    reviewStatus: 'self_declared',
  });
}
