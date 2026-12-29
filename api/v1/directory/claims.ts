import type { IncomingMessage, ServerResponse } from 'http';
import {
  applySecurityHeaders,
  authorizeAdminWithMfa,
  checkRateLimit,
  getAppMode,
  getClientIp,
  recordServerAudit,
  resolveRequestSessionAsync,
} from '../../_shared/security.js';
import {
  V22DatabaseError,
  getPersistenceKind,
  listClaimRequests,
  reviewClaimRequest,
  submitClaimRequest,
  updateOwnerOrgControls,
  upsertStorefrontProduct,
} from '../../_shared/v22Store.js';
import type { V22FieldVisibility } from '../../../src/lib/v22DirectoryTypes.js';

async function readBody(req: IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let total = 0;
    req.on('data', (c) => {
      const buf = Buffer.isBuffer(c) ? c : Buffer.from(c);
      total += buf.length;
      if (total > 512 * 1024) {
        reject(new Error('PAYLOAD_TOO_LARGE'));
        return;
      }
      chunks.push(buf);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

function sendError(res: ServerResponse, err: unknown) {
  if (err instanceof V22DatabaseError) {
    res.statusCode = err.status;
    res.end(JSON.stringify({ ok: false, code: err.code, error: err.message }));
    return;
  }
  res.statusCode = 500;
  res.end(JSON.stringify({ ok: false, error: err instanceof Error ? err.message : 'Internal server error.' }));
}

export default async function handler(
  req: IncomingMessage & { body?: Record<string, unknown> },
  res: ServerResponse
) {
  applySecurityHeaders(res);
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');

  const rl = checkRateLimit(`v22-claim:${getClientIp(req)}`, 40);
  if (!rl.allowed) {
    res.statusCode = 429;
    res.end(JSON.stringify({ ok: false, error: 'Rate limit exceeded.' }));
    return;
  }

  const mode = getAppMode();
  const session = await resolveRequestSessionAsync(req);

  if (!session && mode !== 'DEMO_MODE') {
    res.statusCode = 401;
    res.end(JSON.stringify({ ok: false, error: 'Authentication required for ownership claims.' }));
    return;
  }

  const actorId = session?.actorId || 'demo-user';
  const actorRole = session?.role || 'viewer';
  const isAdminCandidate = actorRole === 'platform_admin' || session?.isPlatformAdmin === true;
  const adminAal2Verified =
    mode === 'DEMO_MODE'
      ? !session?.authenticated
      : Boolean(session && isAdminCandidate && session.aal === 'aal2');
  const isAdmin = adminAal2Verified;

  try {
    if (req.method === 'GET') {
      const claims = await listClaimRequests(actorId, isAdmin);
      res.statusCode = 200;
      res.end(JSON.stringify({ ok: true, mode, persistence: getPersistenceKind(), isAdmin, mfaVerifiedForAdmin: adminAal2Verified, claims }));
      return;
    }

    let body: Record<string, unknown> = {};
    try {
      body = req.body && typeof req.body === 'object' ? req.body : JSON.parse(await readBody(req));
    } catch {
      res.statusCode = 400;
      res.end(JSON.stringify({ ok: false, error: 'Invalid JSON payload.' }));
      return;
    }

    if (req.method === 'POST') {
      const action = String(body.action || 'submit').toLowerCase();

      if (action === 'decision') {
        if (mode !== 'DEMO_MODE') {
          const authz = authorizeAdminWithMfa(session, 'admin:manage', { requireAal2: true });
          if (!authz.allowed) {
            res.statusCode = authz.status;
            res.end(JSON.stringify({ ok: false, code: authz.code, error: authz.reason || 'platform_admin with MFA AAL2 required.' }));
            return;
          }
        }
        const decision = String(body.decision || '') as
          | 'APPROVED'
          | 'REJECTED'
          | 'DISPUTED'
          | 'NEEDS_INFORMATION'
          | 'REVOKED';
        if (!['APPROVED', 'REJECTED', 'DISPUTED', 'NEEDS_INFORMATION', 'REVOKED'].includes(decision)) {
          res.statusCode = 400;
          res.end(JSON.stringify({ ok: false, error: 'Invalid claim decision.' }));
          return;
        }
        // Prevent self-approval of ownership claims in non-DEMO environments
        if (mode !== 'DEMO_MODE' && decision === 'APPROVED') {
          const allClaims = await listClaimRequests(actorId, true);
          const targetClaim = allClaims.find((c) => c.id === String(body.claimId || ''));
          if (targetClaim && targetClaim.requesterUserId && targetClaim.requesterUserId === actorId) {
            res.statusCode = 403;
            res.end(JSON.stringify({ ok: false, code: 'SELF_APPROVAL_BLOCKED', error: 'Administrators cannot approve their own ownership claim.' }));
            return;
          }
        }
        const result = await reviewClaimRequest({
          claimId: String(body.claimId || ''),
          reviewerId: actorId,
          decision,
          note: typeof body.note === 'string' ? body.note : undefined,
        });
        recordServerAudit({
          orgId: result.claim?.orgId || 'platform',
          actorId,
          actorRole,
          action: 'CLAIM_REVIEWED',
          resourceType: 'v22_business_claim',
          resourceId: String(body.claimId || ''),
          outcome: result.ok ? 'allowed' : 'error',
          detail: `decision=${decision}`,
        });
        res.statusCode = result.status;
        res.end(JSON.stringify({ ...result, persistence: getPersistenceKind() }));
        return;
      }

      const result = await submitClaimRequest({
        requesterUserId: actorId,
        orgId: typeof body.orgId === 'string' ? body.orgId : null,
        requestedCompanyName: String(body.requestedCompanyName || ''),
        requestedDomain: typeof body.requestedDomain === 'string' ? body.requestedDomain : null,
        requestedTaxId: typeof body.requestedTaxId === 'string' ? body.requestedTaxId : null,
        workEmail: String(body.workEmail || ''),
        claimMethod:
          body.claimMethod === 'verification_doc' || body.claimMethod === 'hybrid'
            ? body.claimMethod
            : 'domain_email',
        evidencePaths: Array.isArray(body.evidencePaths) ? (body.evidencePaths as string[]) : [],
        idempotencyKey: typeof body.idempotencyKey === 'string' ? body.idempotencyKey : undefined,
      });
      recordServerAudit({
        orgId: result.claim?.orgId || 'platform',
        actorId,
        actorRole,
        action: 'CLAIM_SUBMITTED',
        resourceType: 'v22_business_claim',
        resourceId: result.claim?.id,
        outcome: result.ok ? 'allowed' : 'denied',
        detail: `method=${body.claimMethod || 'domain_email'}`,
      });
      res.statusCode = result.status;
      res.end(JSON.stringify({ ...result, persistence: getPersistenceKind() }));
      return;
    }

    if (req.method === 'PATCH') {
      const targetAction = String(body.action || 'profile');
      const orgId = String(body.orgId || '');
      if (!orgId) {
        res.statusCode = 400;
        res.end(JSON.stringify({ ok: false, error: 'orgId is required.' }));
        return;
      }

      if (targetAction === 'product') {
        const prod = body.product as Record<string, unknown> | undefined;
        if (!prod || !prod.name || !prod.sku) {
          res.statusCode = 400;
          res.end(JSON.stringify({ ok: false, error: 'product.sku and product.name are required.' }));
          return;
        }
        const resProd = await upsertStorefrontProduct({
          orgId,
          actorId,
          isAdmin: actorRole === 'platform_admin',
          product: {
            id: typeof prod.id === 'string' ? prod.id : undefined,
            sku: String(prod.sku),
            name: String(prod.name),
            category: String(prod.category || 'Chung'),
            priceMode: prod.priceMode === 'rfq_contact' ? 'rfq_contact' : 'fixed',
            basePriceVnd: prod.priceMode === 'rfq_contact' ? null : Number(prod.basePriceVnd || 0),
            unit: String(prod.unit || 'Đơn vị'),
            spec: String(prod.spec || ''),
            ownerApproved: prod.ownerApproved === true,
            mediaRightsNote: String(prod.mediaRightsNote || 'OWNER_UPLOADED'),
          },
        });
        recordServerAudit({
          orgId,
          actorId,
          actorRole,
          action: 'CATALOG_APPROVED',
          resourceType: 'v14_product',
          resourceId: resProd.product?.id,
          outcome: resProd.ok ? 'allowed' : 'denied',
        });
        res.statusCode = resProd.status;
        res.end(JSON.stringify({ ...resProd, persistence: getPersistenceKind() }));
        return;
      }

      const resOrg = await updateOwnerOrgControls({
        orgId,
        actorId,
        isAdmin: actorRole === 'platform_admin',
        fieldVisibility:
          body.fieldVisibility && typeof body.fieldVisibility === 'object'
            ? (body.fieldVisibility as Partial<V22FieldVisibility>)
            : undefined,
        directoryStatus:
          typeof body.directoryStatus === 'string'
            ? (body.directoryStatus as 'DRAFT_PRIVATE' | 'PENDING_PUBLISH_REVIEW' | 'PUBLISHED' | 'HIDDEN' | 'WITHDRAWN')
            : undefined,
        catalogOwnerApproved:
          typeof body.catalogOwnerApproved === 'boolean' ? body.catalogOwnerApproved : undefined,
        descriptionVi: typeof body.descriptionVi === 'string' ? body.descriptionVi : undefined,
      });
      recordServerAudit({
        orgId,
        actorId,
        actorRole,
        action:
          body.directoryStatus === 'PUBLISHED'
            ? 'STOREFRONT_PUBLISHED'
            : body.directoryStatus === 'HIDDEN'
              ? 'STOREFRONT_HIDDEN'
              : body.fieldVisibility
                ? 'FIELD_VISIBILITY_CHANGED'
                : 'PROFILE_UPDATED',
        resourceType: 'v14_organization',
        resourceId: orgId,
        outcome: resOrg.ok ? 'allowed' : 'denied',
      });
      res.statusCode = resOrg.status;
      res.end(JSON.stringify({ ...resOrg, persistence: getPersistenceKind() }));
      return;
    }

    res.statusCode = 405;
    res.end(JSON.stringify({ ok: false, error: 'Method Not Allowed. Use GET, POST, or PATCH.' }));
  } catch (err) {
    sendError(res, err);
  }
}
