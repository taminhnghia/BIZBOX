import type { IncomingMessage, ServerResponse } from 'http';
import { auditCatalogPricingParity } from '../../_shared/canonicalPricing.js';
import { applySecurityHeaders, checkRateLimit, getClientIp } from '../../_shared/security.js';

export default function handler(req: IncomingMessage, res: ServerResponse) {
  applySecurityHeaders(res);
  if (req.method !== 'GET') {
    res.statusCode = 405;
    res.end(JSON.stringify({ error: 'Method Not Allowed. Use GET.' }));
    return;
  }
  const rl = checkRateLimit(`pricing:${getClientIp(req)}`);
  if (!rl.allowed) {
    res.statusCode = 429;
    res.end(JSON.stringify({ error: 'Rate limit exceeded.' }));
    return;
  }
  res.statusCode = 200;
  res.end(JSON.stringify(auditCatalogPricingParity()));
}
