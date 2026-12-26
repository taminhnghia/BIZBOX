import type { IncomingMessage, ServerResponse } from 'http';
import { verifyPayosWebhookSignature, recordOrRejectDuplicatePayosEvent, type PayosWebhookPayload } from '../_shared/payosAdapter.js';
import { applySecurityHeaders, recordServerAudit } from '../_shared/security.js';

async function readJsonBody(req: IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    req.on('data', (c) => chunks.push(Buffer.isBuffer(c) ? c : Buffer.from(c)));
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

export default async function handler(req: IncomingMessage & { body?: PayosWebhookPayload }, res: ServerResponse) {
  applySecurityHeaders(res);
  if (req.method !== 'POST') {
    res.statusCode = 405;
    res.end(JSON.stringify({ error: 'Method not allowed' }));
    return;
  }

  let payload: Partial<PayosWebhookPayload>;
  try {
    payload = req.body && typeof req.body === 'object' ? req.body : JSON.parse(await readJsonBody(req));
  } catch {
    res.statusCode = 400;
    res.end(JSON.stringify({ error: 'Invalid JSON payload.' }));
    return;
  }

  const check = verifyPayosWebhookSignature(payload);
  if (!check.ok) {
    recordServerAudit({
      orgId: 'system',
      actorId: 'payos-webhook',
      actorRole: 'viewer',
      action: 'payment:webhook',
      resourceType: 'payos',
      outcome: 'denied',
      detail: check.reason,
    });
    res.statusCode = check.reason === 'PAYOS_CHECKSUM_KEY_NOT_CONFIGURED' ? 503 : 401;
    res.end(JSON.stringify({ error: 'Webhook verification failed.', code: check.reason }));
    return;
  }

  const mode = (process.env.APP_MODE || 'DEMO_MODE').trim().toUpperCase();
  if (mode !== 'DEMO_MODE') {
    res.statusCode = 503;
    res.end(
      JSON.stringify({
        ok: false,
        code: 'DURABLE_WEBHOOK_LEDGER_REQUIRED',
        error: 'Persistent PostgreSQL webhook ledger (public.v14_webhook_events) is required in CONNECTED_STAGING / PRODUCTION_MODE.',
      })
    );
    return;
  }

  const dataObj = (payload.data || {}) as Record<string, unknown>;
  const eventId = `${String(dataObj.orderCode ?? 'unknown')}:${String(dataObj.reference ?? payload.signature?.slice(0, 12))}`;
  const dedup = recordOrRejectDuplicatePayosEvent(eventId);
  if (dedup.duplicate) {
    res.statusCode = 200;
    res.end(JSON.stringify({ ok: true, duplicate: true, eventId }));
    return;
  }

  recordServerAudit({
    orgId: 'system',
    actorId: 'payos-webhook',
    actorRole: 'viewer',
    action: 'payment:webhook',
    resourceType: 'payos',
    resourceId: eventId,
    outcome: 'allowed',
    detail: `code=${String(payload.code ?? '')}`,
  });

  res.statusCode = 200;
  res.end(
    JSON.stringify({
      ok: true,
      duplicate: false,
      eventId,
      verifiedServerSide: true,
      note: 'Order reconciliation requires durable PostgreSQL writer in CONNECTED_STAGING / PRODUCTION_MODE.',
    })
  );
}
