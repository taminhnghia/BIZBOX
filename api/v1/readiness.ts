import type { IncomingMessage, ServerResponse } from 'http';
import { getReadinessPayloadAsync } from '../_shared/platformInfo.js';
import { applySecurityHeaders, checkRateLimit, getClientIp } from '../_shared/security.js';

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  applySecurityHeaders(res);
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'GET') {
    res.statusCode = 405;
    res.end(JSON.stringify({ error: 'Method Not Allowed. Use GET.' }));
    return;
  }
  const rl = checkRateLimit(`readiness:${getClientIp(req)}`);
  if (!rl.allowed) {
    res.statusCode = 429;
    res.end(JSON.stringify({ error: 'Rate limit exceeded.' }));
    return;
  }

  let bypassCache = false;
  if (req.url) {
    try {
      const parsed = new URL(req.url, 'http://localhost');
      bypassCache = parsed.searchParams.get('fresh') === '1';
    } catch {
      bypassCache = false;
    }
  }

  const { httpStatus, payload } = await getReadinessPayloadAsync({ bypassCache });
  res.statusCode = httpStatus;
  res.end(JSON.stringify(payload));
}

