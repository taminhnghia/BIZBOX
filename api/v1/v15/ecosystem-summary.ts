import type { IncomingMessage, ServerResponse } from 'http';
import { getAppMode } from '../../_shared/security.js';
import { ALL_TOOLS } from '../../../src/lib/toolsEngine.js';
import { ADMIN_MODULE_GROUPS_30, BUSINESS_PILLARS_18 } from '../../../src/data/v15EcosystemMeta.js';
import { V15_MASTER_DATA_TARGETS } from '../../../src/data/v15MasterData.js';

export default function handler(_req: IncomingMessage, res: ServerResponse) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.statusCode = 200;
  res.end(
    JSON.stringify({
      version: '19.0.0-RC.2',
      mode: getAppMode(),
      pillarsCount: BUSINESS_PILLARS_18.length,
      adminModulesCount: ADMIN_MODULE_GROUPS_30.length,
      toolsCount: ALL_TOOLS.length,
      masterDataTargets: V15_MASTER_DATA_TARGETS,
      pillars: BUSINESS_PILLARS_18.map((p) => ({
        id: p.id,
        code: p.code,
        primaryRoute: p.primaryRoute,
        status: p.status,
      })),
      timestamp: new Date().toISOString(),
    })
  );
}
