import type { IncomingMessage, ServerResponse } from 'node:http';
import {
  checkRateLimit,
  getAppMode,
  getClientIp,
  resolveRequestSessionAsync,
} from '../../_shared/security.ts';
import {
  getDemoDomainByName,
  getDemoWebsiteById,
  isValidV26Uuid,
  listDemoDomains,
  makeDomainVerificationToken,
  makeV26Uuid,
  saveDemoDomain,
  type StoredWebsiteDomain,
} from '../../_shared/v26WebsiteStore.ts';
import { sanitizePlainText, validateWebsiteDomain } from '../../../src/lib/v26WebsiteFactoryEngine.ts';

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

export default async function v26WebsiteDomainsHandler(req: IncomingMessage, res: ServerResponse) {
  const method = (req.method || 'GET').toUpperCase();
  const mode = getAppMode();
  const url = new URL(req.url || '/api/v1/websites/domains', 'http://localhost');
  const ip = getClientIp(req);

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
        liveCustomDomainsEnabled: false,
        domains: [],
      });
      return;
    }

    const orgId = url.searchParams.get('orgId') || undefined;
    sendJson(res, 200, {
      ok: true,
      mode,
      simulated: true,
      liveCustomDomainsEnabled: false,
      domains: listDemoDomains(orgId),
    });
    return;
  }

  const rl = checkRateLimit(`v26-domains:${ip}`, 20);
  if (!rl.allowed) {
    sendJson(res, 429, { ok: false, error: 'RATE_LIMIT_EXCEEDED' });
    return;
  }

  if (method === 'POST') {
    const body = getBody(req);
    const domainCheck = validateWebsiteDomain(String(body.domainName || ''));
    if (!domainCheck.ok) {
      sendJson(res, 400, { ok: false, error: domainCheck.error });
      return;
    }

    if (mode !== 'DEMO_MODE') {
      const session = await resolveRequestSessionAsync(req);
      if (!session) {
        sendJson(res, 401, { ok: false, error: 'AUTHENTICATION_REQUIRED' });
        return;
      }
      sendJson(res, 503, {
        ok: false,
        error: 'LIVE_CUSTOM_DOMAINS_DISABLED',
        liveCustomDomainsEnabled: false,
      });
      return;
    }

    const websiteId = sanitizePlainText(body.websiteId || '', 80);
    if (!isValidV26Uuid(websiteId)) {
      sendJson(res, 400, { ok: false, error: 'INVALID_WEBSITE_ID' });
      return;
    }
    const site = getDemoWebsiteById(websiteId);
    if (!site) {
      sendJson(res, 404, { ok: false, error: 'WEBSITE_NOT_FOUND' });
      return;
    }
    const existing = getDemoDomainByName(domainCheck.normalized);
    if (existing) {
      sendJson(res, 409, { ok: false, error: 'DOMAIN_ALREADY_CLAIMED' });
      return;
    }

    const now = new Date().toISOString();
    const record: StoredWebsiteDomain = {
      id: makeV26Uuid(),
      websiteId: site.id,
      orgId: site.orgId,
      domainName: domainCheck.normalized,
      verificationMethod: 'dns_txt',
      verificationToken: makeDomainVerificationToken(),
      verificationStatus: 'pending_verification',
      liveActivationEnabled: false,
      verifiedAt: null,
      createdAt: now,
      updatedAt: now,
    };
    saveDemoDomain(record);
    sendJson(res, 201, {
      ok: true,
      mode,
      simulated: true,
      liveCustomDomainsEnabled: false,
      domain: record,
    });
    return;
  }

  sendJson(res, 405, { ok: false, error: 'METHOD_NOT_ALLOWED' });
}
