import type { IncomingMessage, ServerResponse } from 'http';
import { applySecurityHeaders, getAppMode } from '../../_shared/security.js';
import {
  CORRIDOR_META,
  DEMO_BILATERAL_EVENTS,
  DEMO_GLOBAL_COMPANIES,
  filterGlobalCompanies,
} from '../../../src/lib/vnKoreaConnectEngine.js';
import { resolveReleaseVersionString } from '../../../src/lib/releaseInfo.js';

export default function handler(req: IncomingMessage & { url?: string }, res: ServerResponse) {
  applySecurityHeaders(res);
  if (req.method !== 'GET') {
    res.statusCode = 405;
    res.end(JSON.stringify({ error: 'Method Not Allowed. Use GET.' }));
    return;
  }

  const mode = getAppMode();
  if (mode !== 'DEMO_MODE') {
    res.statusCode = 503;
    res.end(
      JSON.stringify({
        error: 'DATABASE_UNAVAILABLE: International directory records require PostgreSQL in CONNECTED_STAGING / PRODUCTION_MODE.',
        mode,
        allowDemoFallback: false,
      })
    );
    return;
  }

  const url = new URL(req.url || '/api/v1/international/vn-korea', 'http://localhost');
  const q = url.searchParams.get('q') || '';
  const countryCode = url.searchParams.get('countryCode') || undefined;
  const businessType = url.searchParams.get('businessType') || undefined;
  const verificationStatus = url.searchParams.get('verificationStatus') || undefined;

  const companies = filterGlobalCompanies(DEMO_GLOBAL_COMPANIES, {
    query: q,
    countryCode,
    businessType,
    verificationStatus,
  });

  res.statusCode = 200;
  res.end(
    JSON.stringify({
      version: resolveReleaseVersionString(mode),
      mode,
      isDemo: true,
      exchangeRatesFabricated: false,
      paymentEnabled: false,
      corridors: CORRIDOR_META,
      totalCompanies: DEMO_GLOBAL_COMPANIES.length,
      filteredCount: companies.length,
      companies,
      events: DEMO_BILATERAL_EVENTS,
    })
  );
}
