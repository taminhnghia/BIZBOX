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
  appendV26AuditLog,
  buildWebsiteAdminSummary,
  getDemoWebsiteById,
  getDemoWebsiteByOrgId,
  getDemoWebsiteBySlug,
  insertSupabaseWebsite,
  isValidV26Uuid,
  listDemoDomains,
  listDemoLeads,
  listDemoNexoConnections,
  listDemoWebsites,
  makeV26Uuid,
  querySupabaseWebsites,
  saveDemoWebsite,
  type StoredBusinessWebsite,
} from '../../_shared/v26WebsiteStore.ts';
import {
  FREE_WEBSITE_PLAN_ENTITLEMENT,
  WEBSITE_TEMPLATES_12,
  buildDefaultCmsContent,
  buildUnifiedPublicSiteData,
  canProvisionWebsite,
  canPublishWebsite,
  createRevisionSnapshot,
  detectUnsafeMarkup,
  getAllV26CommercialFlags,
  rollbackToRevision,
  sanitizeCmsContent,
  sanitizePlainText,
  validateWebsiteSlug,
  type WebsiteCmsContent,
  type WebsiteTemplateId,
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

const VALID_TEMPLATE_IDS = new Set<string>(WEBSITE_TEMPLATES_12.map((t) => t.id));

function toPublicSite(site: StoredBusinessWebsite) {
  return {
    id: site.id,
    updatedAt: site.updatedAt,
    publishedAt: site.publishedAt,
    ...buildUnifiedPublicSiteData({
      core: {
        orgId: site.orgId,
        legalName: site.publicProfile.displayName,
        displayName: site.publicProfile.displayName,
        orgApproved: site.orgApproved,
        verifiedBadge: site.publicProfile.verifiedBadge,
        provinceName: site.publicProfile.provinceName,
        storefrontSlug: site.publicProfile.storefrontSlug,
      },
      slug: site.slug,
      templateId: site.templateId,
      publicationStatus: site.publicationStatus,
      cmsContent: site.cmsContent,
      isTestFixture: site.isTestFixture,
    }),
  };
}

export default async function v26WebsitesHandler(req: IncomingMessage, res: ServerResponse) {
  const method = (req.method || 'GET').toUpperCase();
  const mode = getAppMode();
  const url = new URL(req.url || '/api/v1/websites', 'http://localhost');
  const ip = getClientIp(req);

  if (method === 'GET') {
    const view = url.searchParams.get('view') || '';
    if (view === 'templates') {
      sendJson(res, 200, {
        ok: true,
        mode,
        count: WEBSITE_TEMPLATES_12.length,
        templates: WEBSITE_TEMPLATES_12,
        freePlan: FREE_WEBSITE_PLAN_ENTITLEMENT,
        commercialFlags: getAllV26CommercialFlags(),
      });
      return;
    }

    const slugParam = (url.searchParams.get('slug') || '').trim().toLowerCase();
    if (slugParam) {
      if (mode === 'DEMO_MODE') {
        const site = getDemoWebsiteBySlug(slugParam);
        if (!site) {
          sendJson(res, 404, { ok: false, error: 'WEBSITE_NOT_FOUND' });
          return;
        }
        sendJson(res, 200, {
          ok: true,
          mode,
          simulated: true,
          website: toPublicSite(site),
        });
        return;
      }

      const dbRes = await querySupabaseWebsites({ slug: slugParam, publishedOnly: true, limit: 1 });
      if (!dbRes.ok) {
        sendJson(res, 503, { ok: false, error: dbRes.errorCode });
        return;
      }
      const site = dbRes.rows[0];
      if (!site || site.publicationStatus !== 'published') {
        sendJson(res, 404, { ok: false, error: 'WEBSITE_NOT_FOUND_OR_DRAFT' });
        return;
      }
      sendJson(res, 200, {
        ok: true,
        mode,
        simulated: false,
        website: toPublicSite(site),
      });
      return;
    }

    if (view === 'admin-overview') {
      if (mode === 'DEMO_MODE') {
        const websites = listDemoWebsites();
        const domains = listDemoDomains();
        const leads = listDemoLeads();
        const nexoConnections = listDemoNexoConnections();
        sendJson(res, 200, {
          ok: true,
          mode,
          simulated: true,
          summary: buildWebsiteAdminSummary({ websites, domains, leads, nexoConnections }),
          websites,
        });
        return;
      }

      const session = await resolveRequestSessionAsync(req);
      const authz = authorizeAdminWithMfa(session, 'admin:read', { requireAal2: true });
      if (!authz.allowed) {
        sendJson(res, authz.status, { ok: false, error: authz.code || authz.reason || 'FORBIDDEN' });
        return;
      }
      const dbRes = await querySupabaseWebsites({ limit: 200 });
      if (!dbRes.ok) {
        sendJson(res, 503, { ok: false, error: dbRes.errorCode });
        return;
      }
      sendJson(res, 200, {
        ok: true,
        mode,
        simulated: false,
        summary: buildWebsiteAdminSummary({
          websites: dbRes.rows,
          domains: [],
          leads: [],
          nexoConnections: [],
        }),
        websites: dbRes.rows,
      });
      return;
    }

    // Tenant website list
    if (mode === 'DEMO_MODE') {
      const orgId = url.searchParams.get('orgId') || '';
      const all = listDemoWebsites();
      const filtered = orgId ? all.filter((w) => w.orgId === orgId) : all;
      sendJson(res, 200, {
        ok: true,
        mode,
        simulated: true,
        websites: filtered,
        freePlan: FREE_WEBSITE_PLAN_ENTITLEMENT,
      });
      return;
    }

    const session = await resolveRequestSessionAsync(req);
    if (!session) {
      sendJson(res, 401, { ok: false, error: 'AUTHENTICATION_REQUIRED' });
      return;
    }
    const dbRes = await querySupabaseWebsites({ orgId: session.orgId, limit: 20 });
    if (!dbRes.ok) {
      sendJson(res, 503, { ok: false, error: dbRes.errorCode });
      return;
    }
    sendJson(res, 200, {
      ok: true,
      mode,
      simulated: false,
      websites: dbRes.rows,
      freePlan: FREE_WEBSITE_PLAN_ENTITLEMENT,
    });
    return;
  }

  // Rate limit write actions
  const rl = checkRateLimit(`v26-websites:${ip}`, 30);
  if (!rl.allowed) {
    sendJson(res, 429, { ok: false, error: 'RATE_LIMIT_EXCEEDED' });
    return;
  }

  if (method === 'POST') {
    const body = getBody(req);
    const slugCheck = validateWebsiteSlug(String(body.slug || ''));
    if (!slugCheck.ok) {
      sendJson(res, 400, { ok: false, error: slugCheck.error });
      return;
    }
    const templateId = String(body.templateId || 'corporate');
    if (!VALID_TEMPLATE_IDS.has(templateId)) {
      sendJson(res, 400, { ok: false, error: 'INVALID_TEMPLATE_ID' });
      return;
    }
    const idempotencyKey = sanitizePlainText(body.idempotencyKey || '', 120);
    if (!idempotencyKey || idempotencyKey.length < 6) {
      sendJson(res, 400, { ok: false, error: 'IDEMPOTENCY_KEY_REQUIRED' });
      return;
    }

    if (mode === 'DEMO_MODE') {
      const orgId = sanitizePlainText(body.orgId || '', 80);
      if (!isValidV26Uuid(orgId)) {
        sendJson(res, 400, { ok: false, error: 'INVALID_ORG_ID' });
        return;
      }
      const orgApproved = Boolean(body.orgApproved);
      const existingByOrg = getDemoWebsiteByOrgId(orgId);
      if (existingByOrg && existingByOrg.idempotencyKey === idempotencyKey) {
        sendJson(res, 200, { ok: true, mode, simulated: true, duplicate: true, website: existingByOrg });
        return;
      }
      const gate = canProvisionWebsite({
        orgApproved,
        existingWebsiteCountForOrg: existingByOrg ? 1 : 0,
      });
      if (!gate.allowed) {
        sendJson(res, gate.reason === 'FREE_PLAN_LIMIT_REACHED' ? 409 : 403, {
          ok: false,
          error: gate.reason,
        });
        return;
      }
      if (getDemoWebsiteBySlug(slugCheck.normalized)) {
        sendJson(res, 409, { ok: false, error: 'SLUG_ALREADY_TAKEN' });
        return;
      }

      const displayName = sanitizePlainText(body.displayName || slugCheck.normalized, 120);
      const provinceName = sanitizePlainText(body.provinceName || '', 80);
      const now = new Date().toISOString();
      const cms = buildDefaultCmsContent({
        slug: slugCheck.normalized,
        displayName,
        templateId: templateId as WebsiteTemplateId,
        provinceName,
      });
      const created: StoredBusinessWebsite = {
        id: makeV26Uuid(),
        orgId,
        ownerUserId: orgId,
        idempotencyKey,
        slug: slugCheck.normalized,
        planCode: 'free_basic_v26',
        templateId: templateId as WebsiteTemplateId,
        publicationStatus: 'draft', // NEVER auto-publish
        orgApproved,
        autoPublished: false,
        liveBillingEnabled: false,
        currentRevision: 1,
        monthlyViews: 0,
        publicProfile: {
          displayName,
          verifiedBadge: false,
          provinceName,
          storefrontSlug: slugCheck.normalized,
        },
        cmsContent: cms,
        revisions: [
          {
            revisionNumber: 1,
            savedAt: now,
            savedBy: 'demo-owner',
            note: 'Provisioned free basic draft website',
            templateId: templateId as WebsiteTemplateId,
            content: JSON.parse(JSON.stringify(cms)) as WebsiteCmsContent,
          },
        ],
        isTestFixture: true,
        isDemo: true,
        publishedAt: null,
        createdAt: now,
        updatedAt: now,
      };
      saveDemoWebsite(created);
      recordServerAudit({
        orgId,
        actorId: 'demo-owner',
        actorRole: 'member',
        action: 'v26:website:provision',
        resourceType: 'website',
        resourceId: created.id,
        outcome: 'simulated',
        detail: `slug=${created.slug}`,
      });
      sendJson(res, 201, { ok: true, mode, simulated: true, duplicate: false, website: created });
      return;
    }

    const session = await resolveRequestSessionAsync(req);
    if (!session) {
      sendJson(res, 401, { ok: false, error: 'AUTHENTICATION_REQUIRED' });
      return;
    }
    const existingRes = await querySupabaseWebsites({ orgId: session.orgId, limit: 5 });
    if (!existingRes.ok) {
      sendJson(res, 503, { ok: false, error: existingRes.errorCode });
      return;
    }
    const orgApproved = Boolean(session.role === 'platform_admin' && body.orgApproved);
    const gate = canProvisionWebsite({
      orgApproved,
      existingWebsiteCountForOrg: existingRes.rows.length,
    });
    if (!gate.allowed) {
      sendJson(res, gate.reason === 'FREE_PLAN_LIMIT_REACHED' ? 409 : 403, { ok: false, error: gate.reason });
      return;
    }
    const displayName = sanitizePlainText(body.displayName || slugCheck.normalized, 120);
    const provinceName = sanitizePlainText(body.provinceName || '', 80);
    const now = new Date().toISOString();
    const draftSite: StoredBusinessWebsite = {
      id: makeV26Uuid(),
      orgId: session.orgId,
      ownerUserId: session.actorId,
      idempotencyKey,
      slug: slugCheck.normalized,
      planCode: 'free_basic_v26',
      templateId: templateId as WebsiteTemplateId,
      publicationStatus: 'draft',
      orgApproved,
      autoPublished: false,
      liveBillingEnabled: false,
      currentRevision: 1,
      monthlyViews: 0,
      publicProfile: {
        displayName,
        verifiedBadge: false,
        provinceName,
        storefrontSlug: slugCheck.normalized,
      },
      cmsContent: buildDefaultCmsContent({
        slug: slugCheck.normalized,
        displayName,
        templateId: templateId as WebsiteTemplateId,
        provinceName,
      }),
      revisions: [],
      isTestFixture: false,
      isDemo: false,
      publishedAt: null,
      createdAt: now,
      updatedAt: now,
    };
    const insertRes = await insertSupabaseWebsite(draftSite);
    if (!insertRes.ok) {
      sendJson(res, insertRes.status, { ok: false, error: insertRes.errorCode });
      return;
    }
    await appendV26AuditLog({
      orgId: session.orgId,
      websiteId: insertRes.row.id,
      actorId: session.actorId,
      actorRole: session.role,
      action: 'v26:website:provision',
      outcome: 'allowed',
      detail: `slug=${insertRes.row.slug}`,
    });
    sendJson(res, 201, { ok: true, mode, simulated: false, website: insertRes.row });
    return;
  }

  if (method === 'PATCH') {
    const body = getBody(req);
    const websiteId = sanitizePlainText(body.websiteId || '', 80);
    const action = sanitizePlainText(body.action || 'save_draft', 40);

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
      if (action === 'suspend' || action === 'restore') {
        const authz = authorizeAdminWithMfa(session, 'admin:moderate', { requireAal2: true });
        if (!authz.allowed) {
          sendJson(res, authz.status, { ok: false, error: authz.code || authz.reason || 'FORBIDDEN' });
          return;
        }
      }
      sendJson(res, 503, { ok: false, error: 'LIVE_WEBSITE_MUTATION_REQUIRES_MIGRATION_17' });
      return;
    }

    const site = getDemoWebsiteById(websiteId);
    if (!site) {
      sendJson(res, 404, { ok: false, error: 'WEBSITE_NOT_FOUND' });
      return;
    }

    // Tenant isolation check in DEMO when actorOrgId is supplied
    const actorOrgId = body.actorOrgId ? sanitizePlainText(body.actorOrgId, 80) : '';
    const isAdminModeration = action === 'suspend' || action === 'restore';
    if (!isAdminModeration && actorOrgId && actorOrgId !== site.orgId) {
      sendJson(res, 403, { ok: false, error: 'TENANT_ISOLATION_DENIED' });
      return;
    }

    const now = new Date().toISOString();

    if (action === 'save_draft') {
      const rawContent = body.cmsContent ? JSON.stringify(body.cmsContent) : '';
      if (detectUnsafeMarkup(rawContent)) {
        // Still sanitize strictly AND report rejected unsafe markup flag
        const rejected = Boolean(body.strictRejectUnsafe);
        if (rejected) {
          sendJson(res, 400, { ok: false, error: 'UNSAFE_HTML_OR_JS_BLOCKED' });
          return;
        }
      }
      const nextTemplate =
        body.templateId && VALID_TEMPLATE_IDS.has(String(body.templateId))
          ? (String(body.templateId) as WebsiteTemplateId)
          : site.templateId;
      const sanitized = sanitizeCmsContent(
        (body.cmsContent && typeof body.cmsContent === 'object' ? body.cmsContent : {}) as Partial<WebsiteCmsContent>,
        site.cmsContent
      );
      const nextRevisions = createRevisionSnapshot({
        existingRevisions: site.revisions,
        templateId: nextTemplate,
        content: sanitized,
        savedBy: actorOrgId || 'demo-owner',
        note: sanitizePlainText(body.note || 'Saved draft', 140),
      });
      const updated: StoredBusinessWebsite = {
        ...site,
        templateId: nextTemplate,
        cmsContent: sanitized,
        publicProfile: {
          ...site.publicProfile,
          displayName: sanitized.siteTitle,
        },
        revisions: nextRevisions,
        currentRevision: nextRevisions[0].revisionNumber,
        updatedAt: now,
      };
      saveDemoWebsite(updated);
      sendJson(res, 200, { ok: true, mode, simulated: true, website: updated });
      return;
    }

    if (action === 'publish') {
      const gate = canPublishWebsite({
        orgApproved: site.orgApproved,
        actorIsOwnerOrAdmin: true,
        currentStatus: site.publicationStatus,
        hasSafeContent: !detectUnsafeMarkup(JSON.stringify(site.cmsContent)),
      });
      if (!gate.allowed) {
        sendJson(res, 403, { ok: false, error: gate.reason });
        return;
      }
      const updated: StoredBusinessWebsite = {
        ...site,
        publicationStatus: 'published',
        publishedAt: now,
        updatedAt: now,
      };
      saveDemoWebsite(updated);
      recordServerAudit({
        orgId: site.orgId,
        actorId: actorOrgId || 'demo-owner',
        actorRole: 'member',
        action: 'v26:website:publish',
        resourceType: 'website',
        resourceId: site.id,
        outcome: 'simulated',
        detail: `slug=${site.slug}`,
      });
      sendJson(res, 200, { ok: true, mode, simulated: true, website: updated });
      return;
    }

    if (action === 'unpublish') {
      const updated: StoredBusinessWebsite = {
        ...site,
        publicationStatus: 'unpublished',
        updatedAt: now,
      };
      saveDemoWebsite(updated);
      sendJson(res, 200, { ok: true, mode, simulated: true, website: updated });
      return;
    }

    if (action === 'rollback') {
      const revNum = Number(body.revisionNumber);
      const rb = rollbackToRevision(site.revisions, revNum);
      if (!rb.ok) {
        sendJson(res, 404, { ok: false, error: rb.error });
        return;
      }
      const nextRevisions = createRevisionSnapshot({
        existingRevisions: site.revisions,
        templateId: rb.templateId,
        content: rb.content,
        savedBy: actorOrgId || 'demo-owner',
        note: `Rollback to revision #${revNum}`,
      });
      const updated: StoredBusinessWebsite = {
        ...site,
        templateId: rb.templateId,
        cmsContent: rb.content,
        revisions: nextRevisions,
        currentRevision: nextRevisions[0].revisionNumber,
        updatedAt: now,
      };
      saveDemoWebsite(updated);
      sendJson(res, 200, { ok: true, mode, simulated: true, website: updated });
      return;
    }

    if (action === 'suspend' || action === 'restore') {
      const updated: StoredBusinessWebsite = {
        ...site,
        publicationStatus: action === 'suspend' ? 'suspended' : 'draft',
        updatedAt: now,
      };
      saveDemoWebsite(updated);
      sendJson(res, 200, { ok: true, mode, simulated: true, website: updated });
      return;
    }

    sendJson(res, 400, { ok: false, error: 'UNSUPPORTED_ACTION' });
    return;
  }

  sendJson(res, 405, { ok: false, error: 'METHOD_NOT_ALLOWED' });
}
