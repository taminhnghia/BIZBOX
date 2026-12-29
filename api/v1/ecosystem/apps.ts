import type { Request, Response } from 'express';
import { getAppMode } from '../../_shared/security.ts';
import { getEcosystemCatalogSummary } from '../../_shared/ecosystemConnect.ts';
import { TIM_ECOSYSTEM_APPS } from '../../../src/lib/timEcosystemRegistry.ts';

export default function ecosystemAppsHandler(req: Request, res: Response) {
  res.setHeader('Cache-Control', 'no-store');
  const appId = typeof req.query.appId === 'string' ? req.query.appId.trim() : '';

  if (appId) {
    const app = TIM_ECOSYSTEM_APPS.find((a) => a.appId === appId);
    if (!app) {
      res.status(404).json({ ok: false, error: 'Ecosystem application not found.', appId });
      return;
    }
    res.json({
      ok: true,
      mode: getAppMode(),
      app,
      capabilities: app.capabilityKeys,
      liveVerified: app.liveVerified,
    });
    return;
  }

  res.json({
    ok: true,
    mode: getAppMode(),
    ...getEcosystemCatalogSummary(),
  });
}
