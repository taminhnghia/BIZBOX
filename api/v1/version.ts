import type { IncomingMessage, ServerResponse } from 'http';
import { getVersionPayload } from '../_shared/platformInfo.js';
import { applySecurityHeaders } from '../_shared/security.js';

export default function handler(req: IncomingMessage, res: ServerResponse) {
  applySecurityHeaders(res);
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  if (req.method && req.method !== 'GET' && req.method !== 'HEAD') {
    res.statusCode = 405;
    res.end(JSON.stringify({ error: 'Method Not Allowed. Use GET.' }));
    return;
  }
  res.statusCode = 200;
  res.end(JSON.stringify(getVersionPayload()));
}
