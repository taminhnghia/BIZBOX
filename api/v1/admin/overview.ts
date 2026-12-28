import type { IncomingMessage, ServerResponse } from 'http';
import {
  applySecurityHeaders,
  authorizeAdminWithMfa,
  checkRateLimit,
  getAppMode,
  getClientIp,
  resolveRequestSessionResultAsync,
} from '../../_shared/security.js';
import { AdminOpsError, fetchAdminOverviewStats } from '../../_shared/adminOps.js';
import { BIZBOX_VERSION_CORE, BIZBOX_RELEASE_LABEL, BIZBOX_MIGRATIONS_COUNT } from '../../../src/lib/releaseInfo.js';

/**
 * BIZBOX V22.4 — GET /api/v1/admin/overview
 *
 * Returns real live Supabase aggregate counts for Unified Admin Command Center
 * and Master Data Studio.
 * Enforces platform_admin + MFA AAL2 in CONNECTED_STAGING / PRODUCTION_MODE.
 * Fails closed (HTTP 503) if database cannot be queried — never returns fake/DEMO KPIs.
 */
export default async function handler(req: IncomingMessage, res: ServerResponse) {
  applySecurityHeaders(res);
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');

  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return;
  }
  if (req.method !== 'GET') {
    res.statusCode = 405;
    res.end(JSON.stringify({ ok: false, error: 'Method Not Allowed. Use GET.' }));
    return;
  }

  const rl = checkRateLimit(`admin-overview:${getClientIp(req)}`, 60);
  if (!rl.allowed) {
    res.statusCode = 429;
    res.end(JSON.stringify({ ok: false, error: 'Rate limit exceeded.' }));
    return;
  }

  const mode = getAppMode();
  if (mode !== 'DEMO_MODE') {
    const resolved = await resolveRequestSessionResultAsync(req);
    if (!resolved.ok || !resolved.session) {
      res.statusCode = resolved.status || 401;
      res.end(
        JSON.stringify({
          ok: false,
          code: resolved.code || 'AUTH_REQUIRED',
          failingStep: resolved.failingStep ?? null,
          error: resolved.error || 'Valid authenticated session is required.',
        })
      );
      return;
    }
    const authz = authorizeAdminWithMfa(resolved.session, 'admin:manage', { requireAal2: true });
    if (!authz.allowed) {
      res.statusCode = authz.status;
      res.end(JSON.stringify({ ok: false, code: authz.code, error: authz.reason }));
      return;
    }
  } else {
    res.statusCode = 200;
    res.end(
      JSON.stringify({
        ok: true,
        mode,
        version: BIZBOX_VERSION_CORE,
        releaseLabel: BIZBOX_RELEASE_LABEL,
        migrationsCount: BIZBOX_MIGRATIONS_COUNT,
        source: 'demo_mode_notice',
        stats: null,
        note: 'DEMO_MODE active — live Supabase KPIs are queried only in CONNECTED_STAGING / PRODUCTION_MODE.',
      })
    );
    return;
  }

  try {
    const data = await fetchAdminOverviewStats();
    res.statusCode = 200;
    res.end(
      JSON.stringify({
        ok: true,
        mode,
        version: data.version,
        releaseLabel: data.releaseLabel,
        migrationsCount: BIZBOX_MIGRATIONS_COUNT,
        source: data.source,
        stats: data.stats,
        secretsExposed: false,
      })
    );
  } catch (err) {
    if (err instanceof AdminOpsError) {
      res.statusCode = err.status;
      res.end(
        JSON.stringify({
          ok: false,
          code: err.code,
          failingStep: err.failingStep ?? null,
          error: err.message,
          secretsExposed: false,
        })
      );
      return;
    }
    res.statusCode = 503;
    res.end(
      JSON.stringify({
        ok: false,
        code: 'ADMIN_OVERVIEW_FAILED',
        error: 'Unable to load live admin statistics from database.',
        secretsExposed: false,
      })
    );
  }
}
