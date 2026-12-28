import type { IncomingMessage, ServerResponse } from 'http';
import { applySecurityHeaders, checkRateLimit, getAppMode, getClientIp } from '../../_shared/security.js';
import {
  B2B_WORKFLOW_STAGES,
  SUPPLIER_CLASSIFICATIONS,
  buildInitialDemoCommerceState,
  compareQuotationsByLandedCost,
} from '../../../src/lib/b2bCommerceEngine.js';
import { resolveReleaseVersionString } from '../../../src/lib/releaseInfo.js';

export default function handler(req: IncomingMessage, res: ServerResponse) {
  applySecurityHeaders(res);
  if (req.method !== 'GET') {
    res.statusCode = 405;
    res.end(JSON.stringify({ error: 'Method Not Allowed. Use GET.' }));
    return;
  }
  const rl = checkRateLimit(`commerce:${getClientIp(req)}`);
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
        error: 'DATABASE_UNAVAILABLE: B2B commerce records require PostgreSQL in CONNECTED_STAGING / PRODUCTION_MODE.',
        mode,
        allowDemoFallback: false,
      })
    );
    return;
  }

  const orgId = 'org-demo-default';
  const state = buildInitialDemoCommerceState(orgId);
  const comparisons = compareQuotationsByLandedCost(state.quotations);

  res.statusCode = 200;
  res.end(
    JSON.stringify({
      version: resolveReleaseVersionString(mode),
      mode,
      isDemo: true,
      note: 'DEMO_MODE: Sample RFQ & quotation records derive strictly from canonical seed offers. No live commercial transactions.',
      workflowStages: B2B_WORKFLOW_STAGES,
      supplierClassifications: SUPPLIER_CLASSIFICATIONS,
      rfqCount: state.rfqs.length,
      quotationCount: state.quotations.length,
      rfqs: state.rfqs,
      quotations: state.quotations,
      landedCostComparison: comparisons,
    })
  );
}
