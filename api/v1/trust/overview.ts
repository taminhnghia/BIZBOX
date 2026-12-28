import type { IncomingMessage, ServerResponse } from 'http';
import { applySecurityHeaders, checkRateLimit, getAppMode, getClientIp } from '../../_shared/security.js';
import {
  DEMO_TRUST_V2_PROFILES,
  INITIAL_DEMO_APPEALS,
  INITIAL_DEMO_REVIEWS,
  TRUST_V2_CALC_VERSION,
  TRUST_V2_DIMENSIONS,
} from '../../../src/lib/trustV2Engine.js';
import { resolveReleaseVersionString } from '../../../src/lib/releaseInfo.js';

export default function handler(req: IncomingMessage, res: ServerResponse) {
  applySecurityHeaders(res);
  if (req.method !== 'GET') {
    res.statusCode = 405;
    res.end(JSON.stringify({ error: 'Method Not Allowed. Use GET.' }));
    return;
  }
  const rl = checkRateLimit(`trust:${getClientIp(req)}`);
  if (!rl.allowed) {
    res.statusCode = 429;
    res.end(JSON.stringify({ error: 'Rate limit exceeded.' }));
    return;
  }

  const mode = getAppMode();
  if (mode !== 'DEMO_MODE') {
    res.statusCode = 503;
    res.end(
      JSON.stringify({
        error: 'DATABASE_UNAVAILABLE: Trust 2.0 records require PostgreSQL in CONNECTED_STAGING / PRODUCTION_MODE.',
        mode,
        allowDemoFallback: false,
      })
    );
    return;
  }

  res.statusCode = 200;
  res.end(
    JSON.stringify({
      version: resolveReleaseVersionString(mode),
      mode,
      isDemo: true,
      calculationVersion: TRUST_V2_CALC_VERSION,
      paidBoostAllowed: false,
      dimensionsCount: TRUST_V2_DIMENSIONS.length,
      dimensions: TRUST_V2_DIMENSIONS,
      profilesCount: DEMO_TRUST_V2_PROFILES.length,
      profiles: DEMO_TRUST_V2_PROFILES,
      reviewsCount: INITIAL_DEMO_REVIEWS.length,
      reviews: INITIAL_DEMO_REVIEWS,
      appealsCount: INITIAL_DEMO_APPEALS.length,
      appeals: INITIAL_DEMO_APPEALS,
    })
  );
}
