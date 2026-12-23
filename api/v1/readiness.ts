import type { IncomingMessage, ServerResponse } from 'http';
import { validateEnvironment } from '../_shared/env.js';
import { auditCatalogPricingParity } from '../_shared/canonicalPricing.js';
import { getDurablePersistenceBundle } from '../_shared/durableStores.js';
import { applySecurityHeaders, checkRateLimit, getClientIp } from '../_shared/security.js';

export default function handler(req: IncomingMessage, res: ServerResponse) {
  applySecurityHeaders(res);
  if (req.method !== 'GET') {
    res.statusCode = 405;
    res.end(JSON.stringify({ error: 'Method Not Allowed. Use GET.' }));
    return;
  }
  const rl = checkRateLimit(`readiness:${getClientIp(req)}`);
  if (!rl.allowed) {
    res.statusCode = 429;
    res.end(JSON.stringify({ error: 'Rate limit exceeded.' }));
    return;
  }

  const envCheck = validateEnvironment();
  const pricing = auditCatalogPricingParity();
  const persistence = getDurablePersistenceBundle(envCheck.mode);

  res.statusCode = 200;
  res.end(
    JSON.stringify({
      version: '12.2.0',
      mode: envCheck.mode,
      envValid: envCheck.valid,
      allowDemoFallback: envCheck.allowDemoFallback,
      databaseConfigured: envCheck.databaseConfigured,
      authSigningConfigured: envCheck.authSigningConfigured,
      missingRequired: envCheck.missingRequired,
      warnings: envCheck.warnings,
      durability: persistence.durability,
      pricingParity: pricing,
      featureFlags: envCheck.featureFlags,
      timestamp: new Date().toISOString(),
    })
  );
}
