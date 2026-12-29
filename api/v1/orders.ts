import type { IncomingMessage, ServerResponse } from 'http';
import {
  CATALOG_VERSION,
  computeOrderFingerprint,
  createStrongId,
  validateAndPriceOrder,
} from '../_shared/catalogPricing.js';
import {
  applySecurityHeaders,
  checkRateLimit,
  getClientIp,
  recordServerAudit,
  resolveRequestSessionAsync,
  sharedIdempotencyStore,
} from '../_shared/security.js';
import { getDurablePersistenceBundle } from '../_shared/durableStores.js';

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

  const rl = checkRateLimit(`orders:${getClientIp(req)}`);
  if (!rl.allowed) {
    res.statusCode = 429;
    res.end(JSON.stringify({ error: 'Rate limit exceeded. Please try again shortly.' }));
    return;
  }

  const session = await resolveRequestSessionAsync(req);
  if (!session) {
    res.statusCode = 401;
    res.end(JSON.stringify({ error: 'Authentication required in CONNECTED_STAGING / PRODUCTION_MODE.' }));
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

  const idempotencyKey = typeof body.idempotencyKey === 'string' ? body.idempotencyKey.trim() : '';
  if (!idempotencyKey || idempotencyKey.length < 6 || idempotencyKey.length > 120) {
    res.statusCode = 400;
    res.end(JSON.stringify({ error: 'Valid idempotencyKey (6–120 chars) is required.' }));
    return;
  }

  const priced = validateAndPriceOrder({
    items: body.items,
    currency: body.currency,
  });

  if (!priced.ok) {
    recordServerAudit({
      orgId: session.orgId,
      actorId: session.actorId,
      actorRole: session.role,
      action: 'order:create',
      resourceType: 'order',
      outcome: 'error',
      detail: priced.code,
    });
    res.statusCode = priced.status;
    res.end(JSON.stringify({ error: priced.error, code: priced.code }));
    return;
  }

  const fingerprint = computeOrderFingerprint(
    priced.currency || 'VND',
    (body.items as { offerId: string; qty: number }[]).map((x) => ({
      offerId: String(x.offerId),
      qty: Number(x.qty),
    }))
  );

  const existing = await sharedIdempotencyStore.get(idempotencyKey, session.orgId);
  if (existing) {
    if (existing.fingerprint !== fingerprint) {
      recordServerAudit({
        orgId: session.orgId,
        actorId: session.actorId,
        actorRole: session.role,
        action: 'order:create',
        resourceType: 'order',
        resourceId: idempotencyKey,
        outcome: 'denied',
        detail: 'IDEMPOTENCY_CONFLICT',
      });
      res.statusCode = 409;
      res.end(
        JSON.stringify({
          error: 'Conflicting payload for an existing idempotencyKey.',
          code: 'IDEMPOTENCY_CONFLICT',
        })
      );
      return;
    }
    res.statusCode = 200;
    res.end(JSON.stringify({ ...existing.payload, duplicate: true }));
    return;
  }

  const orderId = createStrongId('BBX');
  const responsePayload = {
    orderId,
    orgId: session.orgId,
    idempotencyKey,
    requestFingerprint: fingerprint.slice(0, 16),
    catalogVersion: CATALOG_VERSION,
    idempotencyStorage: sharedIdempotencyStore.durability,
    idempotencyNote: 'in_memory_demo_only_not_durable_across_serverless_instances',
    createdAt: new Date().toISOString(),
    demoOnly: session.mode === 'DEMO_MODE',
    paymentStatus:
      session.mode === 'DEMO_MODE'
        ? 'not_processed_demo_mode'
        : 'pending_manual_confirmation_payments_locked',
    currency: priced.currency,
    totalGmvVnd: priced.totalGmvVnd,
    totalVatVnd: priced.totalVatVnd,
    totalDeliveryVnd: priced.totalDeliveryVnd,
    totalCommissionVnd: priced.totalCommissionVnd,
    grandTotalVnd: priced.grandTotalVnd,
    requiresApproval: priced.requiresApproval,
    subOrders: priced.subOrders,
  };

  try {
    const bundle = getDurablePersistenceBundle(session.mode);
    await bundle.transactionStore.save({
      orderId,
      orgId: session.orgId,
      actorId: session.actorId,
      catalogVersion: CATALOG_VERSION,
      currency: priced.currency || 'VND',
      totalGmvVnd: priced.totalGmvVnd || 0,
      grandTotalVnd: priced.grandTotalVnd || 0,
      requiresApproval: Boolean(priced.requiresApproval),
      demoOnly: session.mode === 'DEMO_MODE',
      payload: responsePayload,
    });
  } catch (err) {
    res.statusCode = 503;
    res.end(JSON.stringify({ error: err instanceof Error ? err.message : 'Database unavailable.' }));
    return;
  }

  await sharedIdempotencyStore.set(idempotencyKey, {
    orgId: session.orgId,
    fingerprint,
    status: 201,
    payload: responsePayload,
    createdAt: responsePayload.createdAt,
  });

  recordServerAudit({
    orgId: session.orgId,
    actorId: session.actorId,
    actorRole: session.role,
    action: 'order:create',
    resourceType: 'order',
    resourceId: orderId,
    outcome: session.mode === 'DEMO_MODE' ? 'simulated' : 'allowed',
    detail: `gmv=${priced.totalGmvVnd}`,
  });

  res.statusCode = 201;
  res.end(JSON.stringify({ ...responsePayload, duplicate: false }));
}
