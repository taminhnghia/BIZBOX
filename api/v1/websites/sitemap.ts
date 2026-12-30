import type { IncomingMessage, ServerResponse } from 'node:http';
import { getAppMode } from '../../_shared/security.ts';
import { listDemoWebsites, querySupabaseWebsites } from '../../_shared/v26WebsiteStore.ts';
import { buildPublishedSitemapXml } from '../../../src/lib/v26WebsiteFactoryEngine.ts';

export default async function v26WebsiteSitemapHandler(_req: IncomingMessage, res: ServerResponse) {
  const mode = getAppMode();
  const baseUrl = String(process.env.VITE_CANONICAL_BASE_URL || 'https://bizboxvietnam.com').trim().replace(/\/+$/, '');

  if (mode === 'DEMO_MODE') {
    const sites = listDemoWebsites().filter((w) => w.publicationStatus === 'published');
    const xml = buildPublishedSitemapXml(baseUrl, sites);
    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    res.end(xml);
    return;
  }

  const dbRes = await querySupabaseWebsites({ publishedOnly: true, limit: 200 });
  const sites = dbRes.ok ? dbRes.rows.filter((w) => w.publicationStatus === 'published') : [];
  const xml = buildPublishedSitemapXml(baseUrl, sites);
  res.statusCode = 200;
  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=300');
  res.end(xml);
}
