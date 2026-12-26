import type { IncomingMessage, ServerResponse } from 'http';
import { buildIntegrationRegistry } from '../../_shared/integrationRegistry.js';
import { applySecurityHeaders } from '../../_shared/security.js';
import { resolveRuntimeMode } from '../../_shared/env.js';

export default function handler(_req: IncomingMessage, res: ServerResponse) {
  applySecurityHeaders(res);
  const { mode } = resolveRuntimeMode();
  const services = buildIntegrationRegistry();
  res.statusCode = 200;
  res.end(
    JSON.stringify({
      version: '19.0.0-RC.1',
      mode,
      secretsExposed: false,
      count: services.length,
      services,
      timestamp: new Date().toISOString(),
    })
  );
}
