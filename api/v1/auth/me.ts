import type { IncomingMessage, ServerResponse } from 'http';
import {
  applySecurityHeaders,
  checkRateLimit,
  getAppMode,
  getClientIp,
  resolveRequestSessionResultAsync,
} from '../../_shared/security.js';
import { BIZBOX_VERSION_CORE, BIZBOX_RELEASE_LABEL } from '../../../src/lib/releaseInfo.js';

/**
 * BIZBOX V22.3.1 — GET /api/v1/auth/me
 *
 * Returns the caller's real server-verified identity, active organization memberships,
 * role metadata (name_vi, name_en, requires_mfa, permissions) from v14_roles, and verified
 * MFA assurance level (aal1 / aal2).
 *
 * FAIL-CLOSED:
 *  - HTTP 401 when unauthenticated, invalid, or expired.
 *  - HTTP 503 when authorization data (profile, memberships, organizations, roles, or service key)
 *    cannot be verified — NEVER silently downgrades to individual_user!
 *  - Never exposes secrets or falls back to DEMO identities.
 */
export default async function handler(req: IncomingMessage, res: ServerResponse) {
  applySecurityHeaders(res);
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');

  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return;
  }

  if (req.method && req.method !== 'GET' && req.method !== 'HEAD') {
    res.statusCode = 405;
    res.end(JSON.stringify({ error: 'Method Not Allowed. Use GET.' }));
    return;
  }

  const rl = checkRateLimit(`auth-me:${getClientIp(req)}`, 120);
  if (!rl.allowed) {
    res.statusCode = 429;
    res.end(JSON.stringify({ error: 'Rate limit exceeded.' }));
    return;
  }

  const mode = getAppMode();
  const result = await resolveRequestSessionResultAsync(req);

  if (!result.ok || !result.session || !result.session.authenticated) {
    const status = result.status && result.status >= 400 ? result.status : 401;
    res.statusCode = status;
    res.end(
      JSON.stringify({
        ok: false,
        version: BIZBOX_VERSION_CORE,
        releaseLabel: BIZBOX_RELEASE_LABEL,
        code: result.code || (status === 503 ? 'IDENTITY_AUTHORIZATION_VERIFICATION_FAILED' : 'AUTH_REQUIRED'),
        authenticated: status === 503 ? null : false,
        mode,
        failingStep: result.failingStep ?? null,
        error: result.error || 'Valid authenticated session is required.',
        diagnostics: result.diagnostics ?? null,
        secretsExposed: false,
      })
    );
    return;
  }

  const session = result.session;
  const id = session.identity;
  res.statusCode = 200;
  res.end(
    JSON.stringify({
      ok: true,
      version: BIZBOX_VERSION_CORE,
      releaseLabel: BIZBOX_RELEASE_LABEL,
      mode,
      authenticated: true,
      userId: session.actorId,
      email: id?.email ?? null,
      emailConfirmedAt: id?.emailConfirmedAt ?? null,
      authProvider: id?.authProvider ?? 'internal',
      profile: id?.profile ?? null,
      activeOrgId: session.orgId,
      activeOrgSlug: session.orgSlug ?? null,
      memberships: id?.memberships ?? [],
      effectiveRoleCode: session.roleCode ?? session.role,
      effectiveRoleInfo: id?.effectiveRoleInfo ?? null,
      serverRole: session.role,
      isPlatformAdmin: Boolean(session.isPlatformAdmin),
      platformOrgSlug: id?.platformOrgSlug ?? null,
      platformOrgName: id?.platformOrgName ?? null,
      aal: session.aal ?? 'aal1',
      amr: id?.amr ?? [],
      mfaEnrolled: Boolean(session.mfaEnrolled),
      mfaFactors: id?.mfaFactors ?? [],
      requiresMfaForAdmin: Boolean(session.mfaRequired),
      mfaSatisfied: Boolean(session.mfaSatisfied),
      mfaState: id?.mfaState ?? (session.mfaRequired ? (session.aal === 'aal2' ? 'verified_aal2' : 'admin_mfa_required_aal1') : 'not_required'),
      permissions: session.permissions ?? [],
      source: id?.source ?? 'hmac_session',
      diagnostics: id?.diagnostics ?? null,
      demoRolePreviewIgnored: true,
      secretsExposed: false,
      checkedAt: new Date().toISOString(),
    })
  );
}
