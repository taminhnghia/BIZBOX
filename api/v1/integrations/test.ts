import type { IncomingMessage, ServerResponse } from 'http';
import { testIntegrationConnection } from '../../_shared/integrationRegistry.js';
import { applySecurityHeaders, authorizeAction, getAppMode, resolveRequestSession } from '../../_shared/security.js';

async function readBody(req: IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    req.on('data', (c) => chunks.push(Buffer.isBuffer(c) ? c : Buffer.from(c)));
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

export default async function handler(req: IncomingMessage & { body?: { serviceKey?: string } }, res: ServerResponse) {
  applySecurityHeaders(res);
  if (req.method !== 'POST') {
    res.statusCode = 405;
    res.end(JSON.stringify({ error: 'Method not allowed' }));
    return;
  }
  const mode = getAppMode();
  if (mode !== 'DEMO_MODE') {
    const session = resolveRequestSession(req);
    const authz = authorizeAction(session, 'audit:read');
    if (!authz.allowed) {
      res.statusCode = authz.status;
      res.end(JSON.stringify({ error: authz.reason }));
      return;
    }
  }
  let body: { serviceKey?: string } = {};
  try {
    body = req.body && typeof req.body === 'object' ? req.body : JSON.parse(await readBody(req));
  } catch {
    res.statusCode = 400;
    res.end(JSON.stringify({ error: 'Invalid JSON body.' }));
    return;
  }
  const serviceKey = typeof body.serviceKey === 'string' ? body.serviceKey.trim() : '';
  if (!serviceKey) {
    res.statusCode = 400;
    res.end(JSON.stringify({ error: 'serviceKey is required.' }));
    return;
  }
  const result = await testIntegrationConnection(serviceKey);
  res.statusCode = 200;
  res.end(JSON.stringify(result));
}
