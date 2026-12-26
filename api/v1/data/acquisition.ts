import type { IncomingMessage, ServerResponse } from 'http';
import { applySecurityHeaders, checkRateLimit, getAppMode, getClientIp } from '../../_shared/security.js';
import {
  INITIAL_ACQUISITION_QUEUE,
  INITIAL_CHANGE_HISTORY,
  buildDataUniverseV2Snapshot,
  detectQueueDuplicates,
  validateRealWorldRecord,
} from '../../../src/lib/dataUniverseV2Engine.js';

export default function handler(req: IncomingMessage, res: ServerResponse) {
  applySecurityHeaders(res);
  if (req.method !== 'GET') {
    res.statusCode = 405;
    res.end(JSON.stringify({ error: 'Method Not Allowed. Use GET.' }));
    return;
  }
  const rl = checkRateLimit(`data-acq:${getClientIp(req)}`);
  if (!rl.allowed) {
    res.statusCode = 429;
    res.end(JSON.stringify({ error: 'Rate limit exceeded.' }));
    return;
  }

  const mode = getAppMode();
  const snapshot = buildDataUniverseV2Snapshot();
  const queueValidations = INITIAL_ACQUISITION_QUEUE.map((rec) => ({
    id: rec.id,
    name: rec.name,
    domainId: rec.domainId,
    verificationStatus: rec.verificationStatus,
    validation: validateRealWorldRecord(rec),
  }));
  const queueDuplicates = detectQueueDuplicates(INITIAL_ACQUISITION_QUEUE);

  res.statusCode = 200;
  res.end(
    JSON.stringify({
      version: '19.0.0-RC.1-demo',
      mode,
      note: 'Honest target vs actual inventory across MD01–MD40. Real-world coverage is never fabricated; ROAR Coffee Roastery remains PENDING_VERIFICATION.',
      snapshot,
      queueCount: INITIAL_ACQUISITION_QUEUE.length,
      queueValidations,
      queueDuplicates,
      recentHistory: INITIAL_CHANGE_HISTORY,
    })
  );
}
