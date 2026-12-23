import type { IncomingMessage, ServerResponse } from 'http';
import { applySecurityHeaders, checkRateLimit, getClientIp } from '../_shared/security.js';
import { runExplainableMatching } from '../../src/lib/matchingEngine.js';

export default function handler(req: IncomingMessage & { url?: string }, res: ServerResponse) {
  applySecurityHeaders(res);
  if (req.method !== 'GET') {
    res.statusCode = 405;
    res.end(JSON.stringify({ error: 'Method Not Allowed. Use GET.' }));
    return;
  }
  const rl = checkRateLimit(`matching:${getClientIp(req)}`);
  if (!rl.allowed) {
    res.statusCode = 429;
    res.end(JSON.stringify({ error: 'Rate limit exceeded.' }));
    return;
  }
  const url = new URL(req.url || '/api/v1/matching', 'http://localhost');
  const q = url.searchParams.get('q') || '';
  const industry = url.searchParams.get('industry') || undefined;
  const city = url.searchParams.get('city') || undefined;
  const limit = Number(url.searchParams.get('limit') || '15');

  const result = runExplainableMatching({
    query: q,
    industrySlug: industry,
    city,
    limit: Number.isFinite(limit) ? limit : 15,
  });

  res.statusCode = 200;
  res.end(JSON.stringify(result));
}
