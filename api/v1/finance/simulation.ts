import type { IncomingMessage, ServerResponse } from 'http';
import { applySecurityHeaders, checkRateLimit, getAppMode, getClientIp } from '../../_shared/security.js';
import {
  computeSimulatedAllocationAmounts,
  DEFAULT_ILLUSTRATIVE_ALLOCATION,
  DEMO_REVENUE_ENTRIES_V2,
  FUND_LEDGER_IDS,
  INITIAL_DEMO_FUND_LEDGERS,
  REVENUE_STREAM_CODES,
  summarizeSimulatedRevenue,
  validateAllocationScenario,
} from '../../../src/lib/revenueFundV2Engine.js';
import { resolveReleaseVersionString } from '../../../src/lib/releaseInfo.js';

export default function handler(req: IncomingMessage, res: ServerResponse) {
  applySecurityHeaders(res);
  if (req.method !== 'GET') {
    res.statusCode = 405;
    res.end(JSON.stringify({ error: 'Method Not Allowed. Use GET.' }));
    return;
  }
  const rl = checkRateLimit(`finance:${getClientIp(req)}`);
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
        error: 'DATABASE_UNAVAILABLE: Revenue & Fund records require PostgreSQL in CONNECTED_STAGING / PRODUCTION_MODE.',
        mode,
        allowDemoFallback: false,
      })
    );
    return;
  }

  const summary = summarizeSimulatedRevenue(DEMO_REVENUE_ENTRIES_V2);
  const allocationCheck = validateAllocationScenario(DEFAULT_ILLUSTRATIVE_ALLOCATION);
  const allocationAmounts = allocationCheck.valid
    ? computeSimulatedAllocationAmounts(summary.netRevenueVnd, DEFAULT_ILLUSTRATIVE_ALLOCATION)
    : null;

  res.statusCode = 200;
  res.end(
    JSON.stringify({
      version: resolveReleaseVersionString(mode),
      mode,
      isDemo: true,
      simulatedOnly: true,
      mlmForbidden: true,
      realPayoutEnabled: false,
      streamsCount: REVENUE_STREAM_CODES.length,
      streams: REVENUE_STREAM_CODES,
      summary,
      defaultAllocationScenario: DEFAULT_ILLUSTRATIVE_ALLOCATION,
      allocationValidation: allocationCheck,
      allocationAmounts,
      ledgerIds: FUND_LEDGER_IDS,
      ledgers: INITIAL_DEMO_FUND_LEDGERS,
    })
  );
}
