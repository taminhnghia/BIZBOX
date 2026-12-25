import type { IncomingMessage, ServerResponse } from 'http';
import { verifyTurnstileToken } from '../../_shared/turnstileAdapter.js';
import { applySecurityHeaders, getClientIp } from '../../_shared/security.js';

async function readBody(req: IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    req.on('data', (c) => chunks.push(Buffer.isBuffer(c) ? c : Buffer.from(c)));
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

export default async function handler(req: IncomingMessage & { body?: { token?: string } }, res: ServerResponse) {
  applySecurityHeaders(res);
  if (req.method !== 'POST') {
    res.statusCode = 405;
    res.end(JSON.stringify({ error: 'Method not allowed' }));
    return;
  }
  let body: { token?: string } = {};
  try {
    body = req.body && typeof req.body === 'object' ? req.body : JSON.parse(await readBody(req));
  } catch {
    res.statusCode = 400;
    res.end(JSON.stringify({ error: 'Invalid JSON body.' }));
    return;
  }
  const result = await verifyTurnstileToken({ token: body.token, remoteIp: getClientIp(req) });
  res.statusCode = result.ok ? 200 : result.status === 'not_configured' ? 503 : 403;
  res.end(JSON.stringify(result));
}
