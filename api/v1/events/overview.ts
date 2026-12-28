import type { IncomingMessage, ServerResponse } from 'http';
import { applySecurityHeaders, checkRateLimit, getAppMode, getClientIp } from '../../_shared/security.js';
import {
  COMMUNITY_EVENT_TYPES,
  DEMO_COMMUNITY_EVENTS_V2,
  EVENT_LIFECYCLE_V2_STAGES,
} from '../../../src/lib/communityEventsV2Engine.js';
import { resolveReleaseVersionString } from '../../../src/lib/releaseInfo.js';

export default function handler(req: IncomingMessage, res: ServerResponse) {
  applySecurityHeaders(res);
  if (req.method !== 'GET') {
    res.statusCode = 405;
    res.end(JSON.stringify({ error: 'Method Not Allowed. Use GET.' }));
    return;
  }
  const rl = checkRateLimit(`events:${getClientIp(req)}`);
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
        error: 'DATABASE_UNAVAILABLE: Community & Events records require PostgreSQL in CONNECTED_STAGING / PRODUCTION_MODE.',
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
      medicalRecordsAllowed: false,
      autoCashRewardEnabled: false,
      eventTypesCount: COMMUNITY_EVENT_TYPES.length,
      eventTypes: COMMUNITY_EVENT_TYPES,
      lifecycleStagesCount: EVENT_LIFECYCLE_V2_STAGES.length,
      lifecycleStages: EVENT_LIFECYCLE_V2_STAGES,
      eventsCount: DEMO_COMMUNITY_EVENTS_V2.length,
      events: DEMO_COMMUNITY_EVENTS_V2.map(({ qrCheckinSecretTag: _secret, ...safe }) => safe),
    })
  );
}
