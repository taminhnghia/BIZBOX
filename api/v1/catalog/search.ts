import type { IncomingMessage, ServerResponse } from 'http';
import { applySecurityHeaders, checkRateLimit, getClientIp } from '../../_shared/security.js';
import { SEED_PRODUCTS, SEED_SELLERS, SEED_SERVICES } from '../../../src/data/seed.js';
import { buildCatalogIndex, queryCatalogIndex } from '../../../src/lib/catalogScaleEngine.js';

const cachedIndex = buildCatalogIndex(SEED_PRODUCTS, SEED_SERVICES, SEED_SELLERS);

export default function handler(req: IncomingMessage & { url?: string }, res: ServerResponse) {
  applySecurityHeaders(res);
  if (req.method !== 'GET') {
    res.statusCode = 405;
    res.end(JSON.stringify({ error: 'Method Not Allowed. Use GET.' }));
    return;
  }
  const rl = checkRateLimit(`catalog:${getClientIp(req)}`);
  if (!rl.allowed) {
    res.statusCode = 429;
    res.end(JSON.stringify({ error: 'Rate limit exceeded.' }));
    return;
  }
  const url = new URL(req.url || '/api/v1/catalog/search', 'http://localhost');
  const q = url.searchParams.get('q') || '';
  const kind = (url.searchParams.get('kind') as 'all' | 'product' | 'service') || 'all';
  const category = url.searchParams.get('category') || 'All';
  const page = Number(url.searchParams.get('page') || '1');
  const pageSize = Number(url.searchParams.get('pageSize') || '24');

  const result = queryCatalogIndex(cachedIndex, {
    query: q,
    kind,
    category,
    page: Number.isFinite(page) ? page : 1,
    pageSize: Number.isFinite(pageSize) ? pageSize : 24,
  });

  const mode = (process.env.APP_MODE || process.env.VITE_APP_MODE || 'DEMO_MODE').trim();
  res.statusCode = 200;
  res.end(
    JSON.stringify({
      mode,
      dataSource: 'seed_demo_catalog',
      isDemoSample: true,
      privateDraftsExcluded: true,
      indexedProducts: cachedIndex.totalProducts,
      indexedServices: cachedIndex.totalServices,
      capacityNote: 'Indexed architecture validated for 3,000+ SKUs and 500+ services. Private SOURCE_CHECKED_PRIVATE records are excluded from this endpoint.',
      ...result,
    })
  );
}
