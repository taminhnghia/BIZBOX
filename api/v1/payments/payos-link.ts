import type { IncomingMessage, ServerResponse } from 'http';
import { createPayosPaymentLink, getPayosConfig } from '../../_shared/payosAdapter.js';
import { applySecurityHeaders, authorizeAction, resolveRequestSessionAsync } from '../../_shared/security.js';

async function readBody(req: IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    req.on('data', (c) => chunks.push(Buffer.isBuffer(c) ? c : Buffer.from(c)));
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

export default async function handler(req: IncomingMessage & { body?: Record<string, unknown> }, res: ServerResponse) {
  applySecurityHeaders(res);
  res.setHeader('Cache-Control', 'no-store');
  if (req.method === 'GET') {
    const cfg = getPayosConfig();
    res.statusCode = 200;
    res.end(
      JSON.stringify({
        configured: cfg.configured,
        liveEnabled: cfg.liveEnabled,
        webhookPath: cfg.webhookPath,
        demoPaymentBlocked: true,
      })
    );
    return;
  }
  if (req.method !== 'POST') {
    res.statusCode = 405;
    res.end(JSON.stringify({ error: 'Method not allowed' }));
    return;
  }
  const session = await resolveRequestSessionAsync(req);
  const authz = authorizeAction(session, 'order:create');
  if (!authz.allowed && session?.mode !== 'DEMO_MODE') {
    res.statusCode = authz.status;
    res.end(JSON.stringify({ error: authz.reason }));
    return;
  }
  let body: Record<string, unknown> = {};
  try {
    body = req.body && typeof req.body === 'object' ? req.body : JSON.parse(await readBody(req));
  } catch {
    res.statusCode = 400;
    res.end(JSON.stringify({ error: 'Invalid JSON body.' }));
    return;
  }
  // BIZBOX V21.1: Never allow demo/sample items to create real PayOS payment links
  if (body.isDemo === true || body.demoOnly === true || (typeof body.seedSource === 'string' && body.seedSource.trim().length > 0)) {
    res.statusCode = 400;
    res.end(
      JSON.stringify({
        ok: false,
        code: 'DEMO_ITEM_PAYMENT_BLOCKED',
        error: 'Demo/sample items cannot be used to create real PayOS payment transactions.',
      })
    );
    return;
  }
  // Outside DEMO_MODE, never trust raw client amountVnd — require a persisted order lookup.
  if (session?.mode !== 'DEMO_MODE') {
    const orderId = typeof body.orderId === 'string' ? body.orderId.trim() : '';
    if (!orderId) {
      res.statusCode = 400;
      res.end(JSON.stringify({ error: 'orderId is required; client-supplied amountVnd is not trusted.' }));
      return;
    }
    res.statusCode = 503;
    res.end(
      JSON.stringify({
        ok: false,
        code: 'PAYMENT_DB_REQUIRED',
        error: 'Server-side order lookup and ownership check require attached PostgreSQL in CONNECTED_STAGING / PRODUCTION_MODE.',
      })
    );
    return;
  }
  const result = await createPayosPaymentLink({
    orderCode: Number(body.orderCode),
    amountVnd: Number(body.amountVnd),
    description: String(body.description || 'BIZBOX'),
    buyerName: typeof body.buyerName === 'string' ? body.buyerName : undefined,
    buyerEmail: typeof body.buyerEmail === 'string' ? body.buyerEmail : undefined,
  });
  res.statusCode = result.status;
  res.end(JSON.stringify(result));
}
