import type { IncomingMessage, ServerResponse } from 'http';
import { getHealthPayloadAsync } from '../_shared/platformInfo.js';
import { applySecurityHeaders } from '../_shared/security.js';

export default async function handler(
  req: IncomingMessage,
  res: ServerResponse & { status?: (c: number) => unknown; json?: (b: unknown) => unknown }
) {
  applySecurityHeaders(res);
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');

  if (req.method && req.method !== 'GET' && req.method !== 'HEAD') {
    res.statusCode = 405;
    res.end(JSON.stringify({ error: 'Method Not Allowed. Use GET.' }));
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

  const { httpStatus, payload } = await getHealthPayloadAsync({ bypassCache });
  res.statusCode = httpStatus;
  res.end(JSON.stringify(payload));
}

