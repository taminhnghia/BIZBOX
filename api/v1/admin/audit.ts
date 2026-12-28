import type { IncomingMessage, ServerResponse } from 'http';
import {
  applySecurityHeaders,
  authorizeAction,
  getAppMode,
  getServerAuditLogs,
  resolveRequestSessionAsync,
} from '../../_shared/security.js';

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  applySecurityHeaders(res);
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET') {
    res.statusCode = 405;
    res.end(JSON.stringify({ error: 'Method Not Allowed. Use GET.' }));
    return;
  }

  const mode = getAppMode();
  const session = await resolveRequestSessionAsync(req);
  if (mode !== 'DEMO_MODE') {
    const authz = authorizeAction(session, 'audit:read');
    if (!authz.allowed) {
      res.statusCode = authz.status;
      res.end(JSON.stringify({ error: authz.reason }));
      return;
    }
  }

  const isAdmin = session?.role === 'platform_admin' || session?.role === 'data_steward';
  const logs = getServerAuditLogs(session?.orgId, isAdmin);
  res.statusCode = 200;
  res.end(
    JSON.stringify({
      mode,
      orgId: session?.orgId || 'org-demo-default',
      note: 'DEMO audit buffer resets on serverless cold start; production uses public.audit_logs in PostgreSQL.',
      count: logs.length,
      logs,
    })
  );
}
