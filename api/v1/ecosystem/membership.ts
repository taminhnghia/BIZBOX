import type { Request, Response } from 'express';
import { getAppMode, resolveRequestSessionAsync } from '../../_shared/security.ts';
import {
  checkMembershipDeduplication,
  getDemoOrCreateMembership,
  verifyEntitlementDecision,
} from '../../_shared/ecosystemConnect.ts';
import { COMMERCIAL_FEATURE_FLAGS_V23, type CommercialPlanCode } from '../../../src/lib/commercialMembership.ts';

export default async function ecosystemMembershipHandler(req: Request, res: Response) {
  res.setHeader('Cache-Control', 'no-store');
  const mode = getAppMode();
  const inProd = mode !== 'DEMO_MODE';

  if (inProd) {
    const session = await resolveRequestSessionAsync(req);
    if (!session) {
      res.status(401).json({ ok: false, error: 'Authentication required.' });
      return;
    }
  }

  const orgId = typeof (req.query.ecosystemOrgId ?? req.body?.ecosystemOrgId) === 'string'
    ? String(req.query.ecosystemOrgId ?? req.body?.ecosystemOrgId).trim()
    : 'eco-org-demo';

  const record = getDemoOrCreateMembership(orgId);

  if (req.method === 'POST') {
    const action = typeof req.body?.action === 'string' ? req.body.action : 'verify';
    if (action === 'dedup') {
      const candidatePlan = (typeof req.body?.planCode === 'string' ? req.body.planCode : 'starter') as CommercialPlanCode;
      const sourceAppId = typeof req.body?.sourceAppId === 'string' ? req.body.sourceAppId : 'vinaoffice';
      res.json({
        ok: true,
        mode,
        simulatedOnly: true,
        source: 'memory_simulation_pending_sync_table',
        ...checkMembershipDeduplication([record], { ecosystemOrgId: orgId, sourceAppId, planCode: candidatePlan }),
      });
      return;
    }

    const decision = verifyEntitlementDecision({
      record,
      targetAppId: typeof req.body?.targetAppId === 'string' ? req.body.targetAppId : 'bizbox',
      requiredCapability: typeof req.body?.capability === 'string' ? req.body.capability : 'directory_profile',
      integrationConnected: req.body?.integrationConnected !== false,
      inProductionMode: inProd,
      currentUsage: typeof req.body?.currentUsage === 'number' ? req.body.currentUsage : undefined,
      quotaLimit: typeof req.body?.quotaLimit === 'number' ? req.body.quotaLimit : undefined,
    });
    res.json({
      ok: true,
      mode,
      liveBillingEnabled: false,
      decision,
    });
    return;
  }

  res.json({
    ok: true,
    mode,
    simulatedOnly: true,
    source: 'memory_simulation_pending_sync_table',
    featureFlags: COMMERCIAL_FEATURE_FLAGS_V23,
    membership: record,
  });
}
