import type { IncomingMessage, ServerResponse } from 'http';
import { applySecurityHeaders, checkRateLimit, getAppMode, getClientIp } from '../../_shared/security.js';
import {
  DEMO_OFFICE_SPACES,
  INITIAL_DEMO_BOOKINGS,
  OFFICE_SPACE_CATEGORIES,
  RENTAL_WORKFLOW_STAGES,
} from '../../../src/lib/officeSpaceEngine.js';
import { resolveReleaseVersionString } from '../../../src/lib/releaseInfo.js';

export default function handler(req: IncomingMessage, res: ServerResponse) {
  applySecurityHeaders(res);
  if (req.method !== 'GET') {
    res.statusCode = 405;
    res.end(JSON.stringify({ error: 'Method Not Allowed. Use GET.' }));
    return;
  }
  const rl = checkRateLimit(`office:${getClientIp(req)}`);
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
        error: 'DATABASE_UNAVAILABLE: Office & Space records require PostgreSQL in CONNECTED_STAGING / PRODUCTION_MODE.',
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
      paymentEnabled: false,
      payoutEnabled: false,
      externalConnectors: {
        nestra: { verifiedConnected: false },
        nestraPro: { verifiedConnected: false },
        ntrip: { verifiedConnected: false },
        ntripPro: { verifiedConnected: false },
      },
      categoriesCount: OFFICE_SPACE_CATEGORIES.length,
      categories: OFFICE_SPACE_CATEGORIES,
      workflowStagesCount: RENTAL_WORKFLOW_STAGES.length,
      workflowStages: RENTAL_WORKFLOW_STAGES,
      spacesCount: DEMO_OFFICE_SPACES.length,
      spaces: DEMO_OFFICE_SPACES,
      bookingsCount: INITIAL_DEMO_BOOKINGS.length,
      bookings: INITIAL_DEMO_BOOKINGS,
    })
  );
}
