import type { IncomingMessage, ServerResponse } from 'http';
import { ECOSYSTEM_ADAPTERS_SERVER, resolveReleaseVersionString } from '../../_shared/platformInfo.js';
import { applySecurityHeaders, getAppMode } from '../../_shared/security.js';
import {
  ALL_ECOSYSTEM_CONNECTOR_CONTRACTS,
  OPTIONAL_PRO_CONNECTOR_EXTENSIONS,
} from '../../../src/lib/integrationGateway.js';

export default function handler(req: IncomingMessage, res: ServerResponse) {
  applySecurityHeaders(res);
  if (req.method !== 'GET') {
    res.statusCode = 405;
    res.end(JSON.stringify({ error: 'Method Not Allowed. Use GET.' }));
    return;
  }

  const contracts = ECOSYSTEM_ADAPTERS_SERVER.map((a) => ({
    ...a,
    contractVersion: 'v1.0.0-draft',
    featureFlag: `ENABLE_CONNECTOR_${a.id.replace(/[^a-zA-Z0-9]/g, '_').toUpperCase()}`,
    consentRequired: true,
    idempotencyHeader: 'X-Idempotency-Key',
    retryPolicy: { maxRetries: 3, backoffMs: 1500 },
    credentialsConfigured: Boolean(process.env[a.requiredEnv]),
    liveVerified: false,
  }));

  res.statusCode = 200;
  res.end(
    JSON.stringify({
      mode: getAppMode(),
      version: resolveReleaseVersionString(getAppMode()),
      note: 'All NEXO ecosystem contracts remain guarded behind disabled feature flags until verified tests and server credentials are configured.',
      contracts,
      extendedConnectorsCount: OPTIONAL_PRO_CONNECTOR_EXTENSIONS.length,
      totalConnectorsCount: ALL_ECOSYSTEM_CONNECTOR_CONTRACTS.length,
    })
  );
}
