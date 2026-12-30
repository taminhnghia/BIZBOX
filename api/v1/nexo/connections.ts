import type { IncomingMessage, ServerResponse } from 'node:http';
import {
  checkRateLimit,
  getAppMode,
  getClientIp,
  recordServerAudit,
  resolveRequestSessionAsync,
} from '../../_shared/security.ts';
import {
  isValidV26Uuid,
  listDemoNexoConnections,
  makeV26Uuid,
  saveDemoNexoConnection,
  type StoredNexoConnection,
} from '../../_shared/v26WebsiteStore.ts';
import {
  V26_NEXO_TARGET_IDS,
  getNexoEcosystemV26Contracts,
  sanitizePlainText,
  type NexoConnectorId,
} from '../../../src/lib/v26WebsiteFactoryEngine.ts';

function sendJson(res: ServerResponse, status: number, payload: Record<string, unknown>) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(payload));
}

function getBody(req: IncomingMessage): Record<string, unknown> {
  const b = (req as unknown as { body?: unknown }).body;
  return b && typeof b === 'object' ? (b as Record<string, unknown>) : {};
}

const VALID_NEXO_IDS = new Set<string>(V26_NEXO_TARGET_IDS);

export default async function v26NexoConnectionsHandler(req: IncomingMessage, res: ServerResponse) {
  const method = (req.method || 'GET').toUpperCase();
  const mode = getAppMode();
  const url = new URL(req.url || '/api/v1/nexo/connections', 'http://localhost');
  const ip = getClientIp(req);
  const contracts = getNexoEcosystemV26Contracts();

  if (method === 'GET') {
    if (mode !== 'DEMO_MODE') {
      const session = await resolveRequestSessionAsync(req);
      if (!session) {
        sendJson(res, 401, { ok: false, error: 'AUTHENTICATION_REQUIRED' });
        return;
      }
      sendJson(res, 200, {
        ok: true,
        mode,
        liveSyncEnabled: false,
        crossDomainTokenSharing: false,
        contracts,
        connections: [],
      });
      return;
    }

    const orgId = url.searchParams.get('orgId') || undefined;
    sendJson(res, 200, {
      ok: true,
      mode,
      simulated: true,
      liveSyncEnabled: false,
      crossDomainTokenSharing: false,
      contracts,
      connections: listDemoNexoConnections(orgId),
    });
    return;
  }

  if (method === 'POST') {
    const rl = checkRateLimit(`v26-nexo:${ip}`, 20);
    if (!rl.allowed) {
      sendJson(res, 429, { ok: false, error: 'RATE_LIMIT_EXCEEDED' });
      return;
    }
    const body = getBody(req);
    const connectorId = sanitizePlainText(body.connectorId || '', 40);
    if (!VALID_NEXO_IDS.has(connectorId)) {
      sendJson(res, 400, { ok: false, error: 'INVALID_NEXO_CONNECTOR_ID' });
      return;
    }
    const orgId = sanitizePlainText(body.orgId || '', 80);
    if (!isValidV26Uuid(orgId)) {
      sendJson(res, 400, { ok: false, error: 'INVALID_ORG_ID' });
      return;
    }
    const externalId = sanitizePlainText(body.externalId || '', 120);
    const consentGranted = Boolean(body.consentGranted);
    const consentScopes = Array.isArray(body.consentScopes)
      ? body.consentScopes.slice(0, 8).map((s) => sanitizePlainText(s, 60)).filter(Boolean)
      : [];

    if (mode !== 'DEMO_MODE') {
      const session = await resolveRequestSessionAsync(req);
      if (!session) {
        sendJson(res, 401, { ok: false, error: 'AUTHENTICATION_REQUIRED' });
        return;
      }
      sendJson(res, 503, {
        ok: false,
        error: 'LIVE_NEXO_SYNC_DISABLED',
        liveSyncEnabled: false,
      });
      return;
    }

    const contract = contracts.find((c) => c.connectorId === connectorId);
    const updated: StoredNexoConnection = {
      id: makeV26Uuid(),
      orgId,
      connectorId: connectorId as NexoConnectorId,
      externalId,
      contractVersion: 'v26.0-draft',
      // Honest state: NEVER mark 'connected' without live verified handshake
      connectionState: contract?.defaultState === 'disabled' ? 'disabled' : 'not_configured',
      consentGranted,
      consentScopes: consentGranted ? consentScopes : [],
      hmacSecretConfigured: false,
      liveSyncEnabled: false,
      crossDomainTokenSharing: false,
      lastIdempotencyKey: sanitizePlainText(body.idempotencyKey || '', 120) || null,
      retryCount: 0,
      updatedBy: orgId,
      updatedAt: new Date().toISOString(),
    };
    saveDemoNexoConnection(updated);
    recordServerAudit({
      orgId,
      actorId: orgId,
      actorRole: 'member',
      action: 'v26:nexo:consent_updated',
      resourceType: 'nexo_connection',
      resourceId: connectorId,
      outcome: 'simulated',
      detail: `consent=${consentGranted};liveSync=false`,
    });
    sendJson(res, 200, {
      ok: true,
      mode,
      simulated: true,
      liveSyncEnabled: false,
      connection: updated,
    });
    return;
  }

  sendJson(res, 405, { ok: false, error: 'METHOD_NOT_ALLOWED' });
}
