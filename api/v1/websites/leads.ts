import type { IncomingMessage, ServerResponse } from 'node:http';
import {
  authorizeAdminWithMfa,
  checkRateLimit,
  getAppMode,
  getClientIp,
  recordServerAudit,
  resolveRequestSessionAsync,
} from '../../_shared/security.ts';
import {
  getDemoWebsiteBySlug,
  insertSupabaseWebsiteLead,
  listDemoLeads,
  listSupabaseWebsiteLeads,
  makeV26Uuid,
  querySupabaseWebsites,
  saveDemoLead,
  type StoredWebsiteLead,
} from '../../_shared/v26WebsiteStore.ts';
import { sanitizePlainText } from '../../../src/lib/v26WebsiteFactoryEngine.ts';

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

export default async function v26WebsiteLeadsHandler(req: IncomingMessage, res: ServerResponse) {
  const method = (req.method || 'GET').toUpperCase();
  const mode = getAppMode();
  const url = new URL(req.url || '/api/v1/websites/leads', 'http://localhost');
  const ip = getClientIp(req);

  if (method === 'GET') {
    if (mode !== 'DEMO_MODE') {
      const session = await resolveRequestSessionAsync(req);
      if (!session) {
        sendJson(res, 401, { ok: false, error: 'AUTHENTICATION_REQUIRED' });
        return;
      }
      const requestedOrg = url.searchParams.get('orgId') || session.orgId;
      if (requestedOrg !== session.orgId) {
        const authz = authorizeAdminWithMfa(session, 'admin:read', { requireAal2: true });
        if (!authz.allowed) {
          sendJson(res, authz.status, { ok: false, error: 'TENANT_ISOLATION_DENIED' });
          return;
        }
      }
      const dbLeads = await listSupabaseWebsiteLeads({ orgId: requestedOrg, limit: 100 });
      if (!dbLeads.ok) {
        sendJson(res, 503, { ok: false, error: dbLeads.errorCode });
        return;
      }
      sendJson(res, 200, { ok: true, mode, simulated: false, persistence: 'supabase', leads: dbLeads.rows });
      return;
    }

    const orgId = url.searchParams.get('orgId') || undefined;
    sendJson(res, 200, {
      ok: true,
      mode,
      simulated: true,
      leads: listDemoLeads(orgId),
    });
    return;
  }

  if (method === 'POST') {
    const rl = checkRateLimit(`v26-leads:${ip}`, 15);
    if (!rl.allowed) {
      sendJson(res, 429, { ok: false, error: 'RATE_LIMIT_EXCEEDED' });
      return;
    }
    const body = getBody(req);

    // Honeypot anti-spam trap (hidden input should always remain empty)
    if (String(body.websiteHp || '').trim().length > 0) {
      sendJson(res, 200, { ok: true, accepted: true });
      return;
    }

    if (body.consentGranted !== true) {
      sendJson(res, 400, { ok: false, error: 'PRIVACY_CONSENT_REQUIRED' });
      return;
    }

    const slug = sanitizePlainText(body.slug || '', 63).toLowerCase();
    const senderName = sanitizePlainText(body.senderName || '', 120);
    const senderEmail = sanitizePlainText(body.senderEmail || '', 160);
    const senderPhone = sanitizePlainText(body.senderPhone || '', 40);
    const senderCompany = sanitizePlainText(body.senderCompany || '', 140);
    const message = sanitizePlainText(body.message || '', 1500);

    if (!slug || !senderName || !message || (!senderEmail && !senderPhone)) {
      sendJson(res, 400, { ok: false, error: 'MISSING_REQUIRED_LEAD_FIELDS' });
      return;
    }

    if (mode === 'DEMO_MODE') {
      const site = getDemoWebsiteBySlug(slug);
      if (!site) {
        sendJson(res, 404, { ok: false, error: 'WEBSITE_NOT_FOUND' });
        return;
      }
      const lead: StoredWebsiteLead = {
        id: makeV26Uuid(),
        websiteId: site.id,
        orgId: site.orgId,
        senderName,
        senderEmail,
        senderPhone,
        senderCompany,
        message,
        consentGranted: true,
        sourcePath: `/site/${site.slug}`,
        leadStatus: 'new',
        isDemo: true,
        createdAt: new Date().toISOString(),
      };
      saveDemoLead(lead);
      // ZERO raw PII in audit logs
      recordServerAudit({
        orgId: site.orgId,
        actorId: 'public_visitor',
        actorRole: 'anonymous',
        action: 'v26:website:lead_captured',
        resourceType: 'website_lead',
        resourceId: lead.id,
        outcome: 'simulated',
        detail: `websiteId=${site.id};consent=true`,
      });
      sendJson(res, 201, {
        ok: true,
        mode,
        simulated: true,
        leadId: lead.id,
        orgId: site.orgId,
      });
      return;
    }

    const dbSiteRes = await querySupabaseWebsites({ slug, publishedOnly: true, limit: 1 });
    if (!dbSiteRes.ok) {
      sendJson(res, 503, { ok: false, error: dbSiteRes.errorCode });
      return;
    }
    const site = dbSiteRes.rows[0];
    if (!site) {
      sendJson(res, 404, { ok: false, error: 'WEBSITE_NOT_FOUND_OR_DRAFT' });
      return;
    }
    const lead: StoredWebsiteLead = {
      id: makeV26Uuid(),
      websiteId: site.id,
      orgId: site.orgId,
      senderName,
      senderEmail,
      senderPhone,
      senderCompany,
      message,
      consentGranted: true,
      sourcePath: `/site/${site.slug}`,
      leadStatus: 'new',
      isDemo: false,
      createdAt: new Date().toISOString(),
    };
    const saveRes = await insertSupabaseWebsiteLead(lead);
    if (!saveRes.ok) {
      sendJson(res, 503, { ok: false, error: saveRes.errorCode });
      return;
    }
    sendJson(res, 201, { ok: true, mode, simulated: false, leadId: lead.id });
    return;
  }

  sendJson(res, 405, { ok: false, error: 'METHOD_NOT_ALLOWED' });
}
