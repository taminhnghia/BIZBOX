import type { IncomingMessage, ServerResponse } from 'http';
import {
  applySecurityHeaders,
  authorizeAdminWithMfa,
  getAppMode,
  getServerAuditLogs,
  resolveRequestSessionResultAsync,
} from '../../_shared/security.js';
import { AdminOpsError, listAdminAuditLogsFromDb } from '../../_shared/adminOps.js';

/**
 * BIZBOX V22.4 — GET /api/v1/admin/audit
 *
 * Production / Staging: reads append-only public.v14_audit_logs directly from Supabase.
 * Fails closed (HTTP 503) if database cannot be queried — never falls back to empty memory buffer.
 * Enforces MFA AAL2 for platform_admin in non-DEMO mode.
 */
export default async function handler(req: IncomingMessage & { url?: string }, res: ServerResponse) {
  applySecurityHeaders(res);
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  if (req.method !== 'GET') {
    res.statusCode = 405;
    res.end(JSON.stringify({ ok: false, error: 'Method Not Allowed. Use GET.' }));
    return;
  }

  const mode = getAppMode();
  if (mode === 'DEMO_MODE') {
    const logs = getServerAuditLogs('org-demo-default', true);
    res.statusCode = 200;
    res.end(
      JSON.stringify({
        ok: true,
        mode,
        source: 'demo_memory_buffer',
        count: logs.length,
        total: logs.length,
        logs,
      })
    );
    return;
  }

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

  const authz = authorizeAdminWithMfa(resolved.session, 'audit:read', {
    requireAal2: resolved.session.role === 'platform_admin' || resolved.session.isPlatformAdmin === true,
  });
  if (!authz.allowed) {
    res.statusCode = authz.status;
    res.end(JSON.stringify({ ok: false, code: authz.code, error: authz.reason }));
    return;
  }

  const url = new URL(req.url || '/api/v1/admin/audit', 'http://localhost');
  const limit = Number(url.searchParams.get('limit') || 50);
  const outcome = url.searchParams.get('outcome') || undefined;

  try {
    const dbRes = await listAdminAuditLogsFromDb({ limit, outcome });
    res.statusCode = 200;
    res.end(
      JSON.stringify({
        ok: true,
        mode,
        source: 'supabase_v14_audit_logs',
        count: dbRes.rows.length,
        total: dbRes.total,
        logs: dbRes.rows,
        secretsExposed: false,
      })
    );
  } catch (err) {
    if (err instanceof AdminOpsError) {
      res.statusCode = err.status;
      res.end(JSON.stringify({ ok: false, code: err.code, failingStep: err.failingStep ?? null, error: err.message }));
      return;
    }
    res.statusCode = 503;
    res.end(JSON.stringify({ ok: false, code: 'AUDIT_DB_UNAVAILABLE', error: 'Unable to load persistent audit logs.' }));
  }
}
