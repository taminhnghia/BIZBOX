import type { IncomingMessage, ServerResponse } from 'http';
import {
  CATALOG_VERSION,
  computeOrderFingerprint,
  createStrongId,
  validateAndPriceOrder,
} from '../_shared/catalogPricing.js';

// Demonstration-only in-memory idempotency cache (NOT durable across serverless instances).
const processedOrderKeys = new Map<string, { fingerprint: string; payload: Record<string, unknown> }>();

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
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('X-Content-Type-Options', 'nosniff');

  if (req.method !== 'POST') {
    res.statusCode = 405;
    res.end(JSON.stringify({ error: 'Method Not Allowed. Use POST.' }));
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

  const existing = processedOrderKeys.get(idempotencyKey);
  if (existing) {
    if (existing.fingerprint !== fingerprint) {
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

  const responsePayload = {
    orderId: createStrongId('BBX'),
    idempotencyKey,
    requestFingerprint: fingerprint.slice(0, 16),
    catalogVersion: CATALOG_VERSION,
    idempotencyNote: 'in_memory_demo_only_not_durable_across_serverless_instances',
    createdAt: new Date().toISOString(),
    demoOnly: true,
    paymentStatus: 'not_processed_demo_mode',
    currency: priced.currency,
    totalGmvVnd: priced.totalGmvVnd,
    totalVatVnd: priced.totalVatVnd,
    totalDeliveryVnd: priced.totalDeliveryVnd,
    totalCommissionVnd: priced.totalCommissionVnd,
    grandTotalVnd: priced.grandTotalVnd,
    requiresApproval: priced.requiresApproval,
    subOrders: priced.subOrders,
  };

  processedOrderKeys.set(idempotencyKey, { fingerprint, payload: responsePayload });
  res.statusCode = 201;
  res.end(JSON.stringify({ ...responsePayload, duplicate: false }));
}
