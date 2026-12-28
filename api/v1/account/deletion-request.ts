import type { IncomingMessage, ServerResponse } from 'http';
import { getDurablePersistenceBundle } from '../../_shared/durableStores.js';
import {
  applySecurityHeaders,
  checkRateLimit,
  getClientIp,
  recordServerAudit,
  resolveRequestSessionAsync,
} from '../../_shared/security.js';

async function readJsonBody(req: IncomingMessage & { body?: unknown }): Promise<Record<string, unknown>> {
  if (req.body && typeof req.body === 'object') return req.body as Record<string, unknown>;
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  const raw = Buffer.concat(chunks).toString('utf8');
  return raw ? JSON.parse(raw) : {};
}

export default async function handler(req: IncomingMessage & { body?: unknown }, res: ServerResponse) {
  applySecurityHeaders(res);
  if (req.method !== 'POST') {
    res.statusCode = 405;
    res.end(JSON.stringify({ error: 'Method Not Allowed. Use POST.' }));
    return;
  }
  const rl = checkRateLimit(`deletion:${getClientIp(req)}`);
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

  let body: Record<string, unknown>;
  try {
    body = await readJsonBody(req);
  } catch {
    res.statusCode = 400;
    res.end(JSON.stringify({ error: 'Invalid JSON request body.' }));
    return;
  }

  const confirmText = typeof body.confirmation === 'string' ? body.confirmation.trim().toUpperCase() : '';
  if (confirmText !== 'DELETE MY ACCOUNT') {
    res.statusCode = 400;
    res.end(JSON.stringify({ error: 'Explicit confirmation "DELETE MY ACCOUNT" is required.' }));
    return;
  }
  const reason = typeof body.reason === 'string' && body.reason.trim().length >= 5
    ? body.reason.trim()
    : 'User requested account deletion';

  try {
    const bundle = getDurablePersistenceBundle(session.mode);
    const slaDays = Number(process.env.GDPR_DELETION_SLA_DAYS) || 30;
    const record = await bundle.deletionStore.create({
      actorId: session.actorId,
      orgId: session.orgId,
      reason,
      slaDays,
    });
    recordServerAudit({
      orgId: session.orgId,
      actorId: session.actorId,
      actorRole: session.role,
      action: 'account:deletion_request',
      resourceType: 'account',
      resourceId: record.requestId,
      outcome: session.mode === 'DEMO_MODE' ? 'simulated' : 'allowed',
    });
    res.statusCode = 201;
    res.end(JSON.stringify(record));
  } catch (err) {
    res.statusCode = 503;
    res.end(JSON.stringify({ error: err instanceof Error ? err.message : 'Database unavailable.' }));
  }
}
