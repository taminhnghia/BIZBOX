import type { IncomingMessage, ServerResponse } from 'http';
import { getDurablePersistenceBundle } from '../../_shared/durableStores.js';
import {
  applySecurityHeaders,
  checkRateLimit,
  getClientIp,
  getServerAuditLogs,
  resolveRequestSessionAsync,
} from '../../_shared/security.js';

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  applySecurityHeaders(res);
  if (req.method !== 'GET') {
    res.statusCode = 405;
    res.end(JSON.stringify({ error: 'Method Not Allowed. Use GET.' }));
    return;
  }
  const rl = checkRateLimit(`export:${getClientIp(req)}`);
  if (!rl.allowed) {
    res.statusCode = 429;
    res.end(JSON.stringify({ error: 'Rate limit exceeded.' }));
    return;
  }
  const session = await resolveRequestSessionAsync(req);
  if (!session || (session.mode !== 'DEMO_MODE' && session.authenticated === false)) {
    res.statusCode = 401;
    res.end(JSON.stringify({ error: 'Authentication required.' }));
    return;
  }

  try {
    const bundle = getDurablePersistenceBundle(session.mode);
    const [transactions, deletionRequests] = await Promise.all([
      bundle.transactionStore.listByOrg(session.orgId),
      bundle.deletionStore.listByActor(session.actorId, session.orgId),
    ]);
    const auditLogs = getServerAuditLogs(session.orgId, false);
    res.statusCode = 200;
    res.end(
      JSON.stringify({
        exportedAt: new Date().toISOString(),
        schemaVersion: '12.0',
        mode: session.mode,
        simulatedOnly: session.mode === 'DEMO_MODE',
        actorId: session.actorId,
        orgId: session.orgId,
        role: session.role,
        transactions,
        deletionRequests,
        auditLogs,
      })
    );
  } catch (err) {
    res.statusCode = 503;
    res.end(JSON.stringify({ error: err instanceof Error ? err.message : 'Database unavailable.' }));
  }
}
