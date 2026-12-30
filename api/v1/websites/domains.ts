import type { IncomingMessage, ServerResponse } from 'node:http';
import {
  authorizeAdminWithMfa,
  checkRateLimit,
  getAppMode,
  getClientIp,
  resolveRequestSessionAsync,
} from '../../_shared/security.ts';
import {
  getDemoDomainByName,
  getDemoWebsiteById,
  getSupabaseWebsiteById,
  insertSupabaseWebsiteDomain,
  isValidV26Uuid,
  listDemoDomains,
  listSupabaseWebsiteDomains,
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
      const requestedOrgId = url.searchParams.get('orgId') || session.orgId;
      if (requestedOrgId !== session.orgId) {
        const authz = authorizeAdminWithMfa(session, 'admin:read', { requireAal2: true });
        if (!authz.allowed) {
          sendJson(res, 403, { ok: false, error: 'TENANT_ISOLATION_DENIED' });
          return;
        }
      }
      const dbRes = await listSupabaseWebsiteDomains({ orgId: requestedOrgId });
      if (!dbRes.ok) {
        sendJson(res, 503, { ok: false, error: dbRes.errorCode });
        return;
      }
      sendJson(res, 200, {
        ok: true,
        mode,
        simulated: false,
        persistence: 'supabase',
        liveCustomDomainsEnabled: false,
        domains: dbRes.rows,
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

    const websiteId = sanitizePlainText(body.websiteId || '', 80);
    if (!isValidV26Uuid(websiteId)) {
      sendJson(res, 400, { ok: false, error: 'INVALID_WEBSITE_ID' });
      return;
    }

    if (mode !== 'DEMO_MODE') {
      const session = await resolveRequestSessionAsync(req);
      if (!session) {
        sendJson(res, 401, { ok: false, error: 'AUTHENTICATION_REQUIRED' });
        return;
      }
      const siteRes = await getSupabaseWebsiteById(websiteId);
      if (!siteRes.ok) {
        sendJson(res, 503, { ok: false, error: siteRes.errorCode });
        return;
      }
      const site = siteRes.row;
      if (!site) {
        sendJson(res, 404, { ok: false, error: 'WEBSITE_NOT_FOUND' });
        return;
      }
      if (site.orgId !== session.orgId && site.ownerUserId !== session.actorId) {
        sendJson(res, 403, { ok: false, error: 'TENANT_ISOLATION_DENIED' });
        return;
      }
      const existingDom = await listSupabaseWebsiteDomains({ domainName: domainCheck.normalized, limit: 1 });
      if (existingDom.ok && existingDom.rows.length > 0) {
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
      const ins = await insertSupabaseWebsiteDomain(record);
      if (!ins.ok) {
        sendJson(res, ins.status, { ok: false, error: ins.errorCode });
        return;
      }
      sendJson(res, 201, {
        ok: true,
        mode,
        simulated: false,
        persistence: 'supabase',
        liveCustomDomainsEnabled: false,
        domain: ins.row,
      });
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
