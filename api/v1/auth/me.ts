import type { IncomingMessage, ServerResponse } from 'http';
import {
  applySecurityHeaders,
  checkRateLimit,
  getAppMode,
  getClientIp,
  resolveRequestSessionAsync,
} from '../../_shared/security.js';
import { BIZBOX_VERSION_CORE, BIZBOX_RELEASE_LABEL } from '../../../src/lib/releaseInfo.js';

/**
 * BIZBOX V22.3 — GET /api/v1/auth/me
 *
 * Returns the caller's real server-verified identity, active organization memberships,
 * role permissions from v14_roles, and verified MFA assurance level (aal1 / aal2).
 *
 * Strictly returns HTTP 401 when unauthenticated in CONNECTED_STAGING / PRODUCTION_MODE.
 * Never returns secrets or falls back to DEMO identities.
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
  const session = await resolveRequestSessionAsync(req);

  if (!session || !session.authenticated) {
    res.statusCode = 401;
    res.end(
      JSON.stringify({
        ok: false,
        code: 'AUTH_REQUIRED',
        authenticated: false,
        mode,
        error: 'Valid authenticated session is required.',
      })
    );
    return;
  }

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
      serverRole: session.role,
      isPlatformAdmin: Boolean(session.isPlatformAdmin),
      platformOrgSlug: id?.platformOrgSlug ?? null,
      aal: session.aal ?? 'aal1',
      amr: id?.amr ?? [],
      mfaEnrolled: Boolean(session.mfaEnrolled),
      mfaFactors: id?.mfaFactors ?? [],
      requiresMfaForAdmin: Boolean(session.mfaRequired),
      mfaSatisfied: Boolean(session.mfaSatisfied),
      permissions: session.permissions ?? [],
      source: id?.source ?? 'hmac_session',
      demoRolePreviewIgnored: true,
      secretsExposed: false,
      checkedAt: new Date().toISOString(),
    })
  );
}
