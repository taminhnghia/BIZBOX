import type { IncomingMessage, ServerResponse } from 'http';
import { SUPABASE_STORAGE_BUCKETS, validateStorageUploadPolicy } from '../../_shared/supabaseAdapter.js';
import { applySecurityHeaders } from '../../_shared/security.js';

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
  if (req.method === 'GET') {
    res.statusCode = 200;
    res.end(JSON.stringify({ buckets: SUPABASE_STORAGE_BUCKETS }));
    return;
  }
  if (req.method === 'POST') {
    let body: Record<string, unknown> = {};
    try {
      body = req.body && typeof req.body === 'object' ? req.body : JSON.parse(await readBody(req));
    } catch {
      res.statusCode = 400;
      res.end(JSON.stringify({ error: 'Invalid JSON body.' }));
      return;
    }
    const result = validateStorageUploadPolicy({
      bucket: String(body.bucket || ''),
      mimeType: String(body.mimeType || ''),
      sizeBytes: Number(body.sizeBytes || 0),
      filename: String(body.filename || ''),
    });
    res.statusCode = result.status;
    res.end(JSON.stringify(result));
    return;
  }
  res.statusCode = 405;
  res.end(JSON.stringify({ error: 'Method not allowed' }));
}
