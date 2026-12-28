import type { IncomingMessage, ServerResponse } from 'http';
import { applySecurityHeaders, checkRateLimit, getAppMode, getClientIp } from '../../_shared/security.js';
import {
  NETWORK_GROUP_DIMENSIONS,
  REFERRAL_LIFECYCLE_STAGES,
  buildNetworkDashboardsSnapshot,
  recommendNetworkPartners,
} from '../../../src/lib/networkGrowthEngine.js';

export default function handler(req: IncomingMessage & { url?: string }, res: ServerResponse) {
  applySecurityHeaders(res);
  if (req.method !== 'GET') {
    res.statusCode = 405;
    res.end(JSON.stringify({ error: 'Method Not Allowed. Use GET.' }));
    return;
  }
  const rl = checkRateLimit(`network:${getClientIp(req)}`);
  if (!rl.allowed) {
    res.statusCode = 429;
    res.end(JSON.stringify({ error: 'Rate limit exceeded.' }));
    return;
  }

  const mode = getAppMode();
  const url = new URL(req.url || '/api/v1/network/recommendations', 'http://localhost');
  const q = url.searchParams.get('q') || '';
  const city = url.searchParams.get('city') || undefined;
  const industry = url.searchParams.get('industry') || undefined;
  const limit = Number(url.searchParams.get('limit') || '10');
  const verifiedOnly = url.searchParams.get('verifiedOnly') === 'true';

  const recommendations = recommendNetworkPartners({
    query: q,
    preferredCity: city,
    preferredIndustry: industry,
    requireVerifiedEvidence: verifiedOnly,
    limit: Number.isFinite(limit) ? limit : 10,
  });

  const dashboard = buildNetworkDashboardsSnapshot('org-demo-default');

  res.statusCode = 200;
  res.end(
    JSON.stringify({
      version: '22.0.0-pilot',
      mode,
      isDemoSample: true,
      privateDraftsExcluded: true,
      fabricatedPartnerships: false,
      nonMlmEnforced: true,
      trustScoresFabricated: false,
      groupDimensions: NETWORK_GROUP_DIMENSIONS,
      referralLifecycleStages: REFERRAL_LIFECYCLE_STAGES,
      recommendationsCount: recommendations.length,
      recommendations,
      summary: {
        myNetworkCount: dashboard.myNetworkCount,
        contactSpheresCount: dashboard.contactSpheres.length,
        powerTeamsCount: dashboard.powerTeams.length,
        clubsCount: dashboard.clubs.length,
        supplyChainCount: dashboard.supplyChainCount,
      },
    })
  );
}
