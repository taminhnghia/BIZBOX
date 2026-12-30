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
  getSupabaseWebsiteById,
  insertSupabaseWebsite,
  insertSupabaseWebsiteRevision,
  isValidV26Uuid,
  listDemoDomains,
  listDemoLeads,
  listDemoNexoConnections,
  listDemoWebsites,
  listSupabaseNexoConnections,
  listSupabaseWebsiteDomains,
  listSupabaseWebsiteLeads,
  listSupabaseWebsiteRevisions,
  makeV26Uuid,
  querySupabaseWebsites,
  resolveServerOrgApproval,
  saveDemoWebsite,
  updateSupabaseWebsite,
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

function isPlatformAdmin(session: { role: string; isPlatformAdmin?: boolean }): boolean {
  return session.role === 'platform_admin' || session.isPlatformAdmin === true;
}

function isOwnerOfWebsite(
  session: { actorId: string; orgId: string },
  site: StoredBusinessWebsite
): boolean {
  return session.orgId === site.orgId || (Boolean(site.ownerUserId) && site.ownerUserId === session.actorId);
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
    const previewMode = url.searchParams.get('preview') === '1' || url.searchParams.get('preview') === 'true';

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
          preview: previewMode || site.publicationStatus !== 'published',
          website: toPublicSite(site),
        });
        return;
      }

      // Outside DEMO_MODE: allow draft preview strictly for owner or MFA AAL2 platform_admin
      if (previewMode) {
        const session = await resolveRequestSessionAsync(req);
        if (!session) {
          sendJson(res, 401, { ok: false, error: 'AUTHENTICATION_REQUIRED' });
          return;
        }
        const dbRes = await querySupabaseWebsites({ slug: slugParam, limit: 1 });
        if (!dbRes.ok) {
          sendJson(res, 503, { ok: false, error: dbRes.errorCode });
          return;
        }
        const site = dbRes.rows[0];
        if (!site) {
          sendJson(res, 404, { ok: false, error: 'WEBSITE_NOT_FOUND' });
          return;
        }
        const owner = isOwnerOfWebsite(session, site);
        const admin = isPlatformAdmin(session) && session.aal === 'aal2';
        if (!owner && !admin) {
          sendJson(res, 403, { ok: false, error: 'TENANT_ISOLATION_DENIED' });
          return;
        }
        sendJson(res, 200, {
          ok: true,
          mode,
          simulated: false,
          preview: true,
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
      if (!site || site.publicationStatus !== 'published' || !site.orgApproved) {
        sendJson(res, 404, { ok: false, error: 'WEBSITE_NOT_FOUND_OR_DRAFT' });
        return;
      }
      sendJson(res, 200, {
        ok: true,
        mode,
        simulated: false,
        preview: false,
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
      const [dbRes, domRes, leadRes, nexoRes] = await Promise.all([
        querySupabaseWebsites({ limit: 200 }),
        listSupabaseWebsiteDomains({ limit: 200 }),
        listSupabaseWebsiteLeads({ limit: 200 }),
        listSupabaseNexoConnections({ limit: 200 }),
      ]);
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
          domains: domRes.ok ? domRes.rows : [],
          leads: leadRes.ok ? leadRes.rows : [],
          nexoConnections: nexoRes.ok ? nexoRes.rows : [],
        }),
        websites: dbRes.rows,
      });
      return;
    }

    // Tenant website list (with full revision history loaded from DB)
    if (mode === 'DEMO_MODE') {
      const orgId = url.searchParams.get('orgId') || '';
      const all = listDemoWebsites();
      const filtered = orgId ? all.filter((w) => w.orgId === orgId) : all;
      sendJson(res, 200, {
        ok: true,
        mode,
        simulated: true,
        persistence: 'demo_memory',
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
    const requestedOrgId = url.searchParams.get('orgId') || session.orgId;
    if (requestedOrgId !== session.orgId) {
      const authz = authorizeAdminWithMfa(session, 'admin:read', { requireAal2: true });
      if (!authz.allowed) {
        sendJson(res, 403, { ok: false, error: 'TENANT_ISOLATION_DENIED' });
        return;
      }
    }
    const dbRes = await querySupabaseWebsites({ orgId: requestedOrgId, limit: 20 });
    if (!dbRes.ok) {
      sendJson(res, 503, { ok: false, error: dbRes.errorCode });
      return;
    }
    const withRevisions = await Promise.all(
      dbRes.rows.map(async (site) => {
        const revRes = await listSupabaseWebsiteRevisions(site.id, 20);
        return {
          ...site,
          revisions: revRes.ok ? revRes.rows : [],
        };
      })
    );
    const approval = await resolveServerOrgApproval({
      orgId: requestedOrgId,
      ownerUserId: session.actorId,
    });
    sendJson(res, 200, {
      ok: true,
      mode,
      simulated: false,
      persistence: 'supabase',
      serverOrgApproved: approval.approved,
      approvalSource: approval.source,
      websites: withRevisions,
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

    // NON-DEMO: Strictly verify session AND authoritative server-side org approval!
    // NEVER trust client-supplied body.orgApproved!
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
    const existing = existingRes.rows[0];
    if (existing && existing.idempotencyKey === idempotencyKey) {
      const revs = await listSupabaseWebsiteRevisions(existing.id, 20);
      sendJson(res, 200, {
        ok: true,
        mode,
        simulated: false,
        duplicate: true,
        website: { ...existing, revisions: revs.ok ? revs.rows : [] },
      });
      return;
    }

    const approval = await resolveServerOrgApproval({
      orgId: session.orgId,
      ownerUserId: session.actorId,
    });
    if (approval.source === 'error') {
      sendJson(res, 503, { ok: false, error: approval.errorCode || 'ORG_APPROVAL_LOOKUP_FAILED' });
      return;
    }
    const gate = canProvisionWebsite({
      orgApproved: approval.approved,
      existingWebsiteCountForOrg: existingRes.rows.length,
    });
    if (!gate.allowed) {
      sendJson(res, gate.reason === 'FREE_PLAN_LIMIT_REACHED' ? 409 : 403, {
        ok: false,
        error: gate.reason,
        serverOrgApproved: approval.approved,
      });
      return;
    }

    const displayName = sanitizePlainText(approval.displayName || body.displayName || slugCheck.normalized, 120);
    const provinceName = sanitizePlainText(approval.provinceName || body.provinceName || '', 80);
    const storefrontSlug = sanitizePlainText(approval.storefrontSlug || slugCheck.normalized, 63);
    const now = new Date().toISOString();
    const cms = buildDefaultCmsContent({
      slug: slugCheck.normalized,
      displayName,
      templateId: templateId as WebsiteTemplateId,
      provinceName,
    });
    const draftSite: StoredBusinessWebsite = {
      id: makeV26Uuid(),
      orgId: session.orgId,
      ownerUserId: session.actorId,
      idempotencyKey,
      slug: slugCheck.normalized,
      planCode: 'free_basic_v26',
      templateId: templateId as WebsiteTemplateId,
      publicationStatus: 'draft',
      orgApproved: true,
      autoPublished: false,
      liveBillingEnabled: false,
      currentRevision: 1,
      monthlyViews: 0,
      publicProfile: {
        displayName,
        verifiedBadge: Boolean(approval.verifiedBadge),
        provinceName,
        storefrontSlug,
      },
      cmsContent: cms,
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
    await insertSupabaseWebsiteRevision({
      websiteId: insertRes.row.id,
      orgId: session.orgId,
      revisionNumber: 1,
      templateId: insertRes.row.templateId,
      content: insertRes.row.cmsContent,
      savedBy: session.actorId,
      note: 'Initial draft provisioned via server-verified approval',
    });
    await appendV26AuditLog({
      orgId: session.orgId,
      websiteId: insertRes.row.id,
      actorId: session.actorId,
      actorRole: session.role,
      action: 'v26:website:provision',
      outcome: 'allowed',
      detail: `slug=${insertRes.row.slug};approvalSource=${approval.source}`,
    });
    sendJson(res, 201, {
      ok: true,
      mode,
      simulated: false,
      duplicate: false,
      persistence: 'supabase',
      website: {
        ...insertRes.row,
        revisions: [
          {
            revisionNumber: 1,
            savedAt: now,
            savedBy: session.actorId,
            note: 'Initial draft provisioned via server-verified approval',
            templateId: insertRes.row.templateId,
            content: insertRes.row.cmsContent,
          },
        ],
      },
    });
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

    const now = new Date().toISOString();

    // ====================== PRODUCTION / STAGING (SUPABASE) ======================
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

      const isModeration = action === 'suspend' || action === 'restore';
      if (isModeration) {
        const authz = authorizeAdminWithMfa(session, 'admin:moderate', { requireAal2: true });
        if (!authz.allowed) {
          sendJson(res, authz.status, { ok: false, error: authz.code || authz.reason || 'FORBIDDEN' });
          return;
        }
      } else {
        const owner = isOwnerOfWebsite(session, site);
        const adminMfa = isPlatformAdmin(session) && session.aal === 'aal2';
        if (!owner && !adminMfa) {
          await appendV26AuditLog({
            orgId: site.orgId,
            websiteId: site.id,
            actorId: session.actorId,
            actorRole: session.role,
            action: `v26:website:${action}`,
            outcome: 'denied',
            detail: 'TENANT_ISOLATION_DENIED',
          });
          sendJson(res, 403, { ok: false, error: 'TENANT_ISOLATION_DENIED' });
          return;
        }
      }

      if (action === 'save_draft') {
        const rawContent = body.cmsContent ? JSON.stringify(body.cmsContent) : '';
        if (detectUnsafeMarkup(rawContent) && Boolean(body.strictRejectUnsafe)) {
          sendJson(res, 400, { ok: false, error: 'UNSAFE_HTML_OR_JS_BLOCKED' });
          return;
        }
        const nextTemplate =
          body.templateId && VALID_TEMPLATE_IDS.has(String(body.templateId))
            ? (String(body.templateId) as WebsiteTemplateId)
            : site.templateId;
        const sanitized = sanitizeCmsContent(
          (body.cmsContent && typeof body.cmsContent === 'object' ? body.cmsContent : {}) as Partial<WebsiteCmsContent>,
          site.cmsContent
        );
        const nextRevNumber = site.currentRevision + 1;
        const note = sanitizePlainText(body.note || 'Saved draft', 140);
        const updatedRes = await updateSupabaseWebsite(site.id, {
          templateId: nextTemplate,
          cmsContent: sanitized,
          publicProfile: {
            ...site.publicProfile,
            displayName: sanitized.siteTitle,
          },
          currentRevision: nextRevNumber,
          updatedAt: now,
        });
        if (!updatedRes.ok) {
          sendJson(res, updatedRes.status, { ok: false, error: updatedRes.errorCode });
          return;
        }
        await insertSupabaseWebsiteRevision({
          websiteId: site.id,
          orgId: site.orgId,
          revisionNumber: nextRevNumber,
          templateId: nextTemplate,
          content: sanitized,
          savedBy: session.actorId,
          note,
        });
        const revsRes = await listSupabaseWebsiteRevisions(site.id, 20);
        await appendV26AuditLog({
          orgId: site.orgId,
          websiteId: site.id,
          actorId: session.actorId,
          actorRole: session.role,
          action: 'v26:website:save_draft',
          outcome: 'allowed',
          detail: `rev=${nextRevNumber}`,
        });
        sendJson(res, 200, {
          ok: true,
          mode,
          simulated: false,
          persistence: 'supabase',
          website: { ...updatedRes.row, revisions: revsRes.ok ? revsRes.rows : [] },
        });
        return;
      }

      if (action === 'publish') {
        // Re-verify org approval strictly from server-side DB before publishing
        const approval = await resolveServerOrgApproval({
          orgId: site.orgId,
          ownerUserId: site.ownerUserId,
        });
        const effectiveApproved = approval.source === 'error' ? false : approval.approved;
        const gate = canPublishWebsite({
          orgApproved: effectiveApproved,
          actorIsOwnerOrAdmin: true,
          currentStatus: site.publicationStatus,
          hasSafeContent: !detectUnsafeMarkup(JSON.stringify(site.cmsContent)),
        });
        if (!gate.allowed) {
          await appendV26AuditLog({
            orgId: site.orgId,
            websiteId: site.id,
            actorId: session.actorId,
            actorRole: session.role,
            action: 'v26:website:publish',
            outcome: 'denied',
            detail: gate.reason || 'DENIED',
          });
          sendJson(res, 403, { ok: false, error: gate.reason });
          return;
        }
        const updatedRes = await updateSupabaseWebsite(site.id, {
          publicationStatus: 'published',
          orgApproved: true,
          publicProfile: {
            ...site.publicProfile,
            verifiedBadge: Boolean(approval.verifiedBadge),
          },
          publishedAt: now,
          updatedAt: now,
        });
        if (!updatedRes.ok) {
          sendJson(res, updatedRes.status, { ok: false, error: updatedRes.errorCode });
          return;
        }
        const revsRes = await listSupabaseWebsiteRevisions(site.id, 20);
        await appendV26AuditLog({
          orgId: site.orgId,
          websiteId: site.id,
          actorId: session.actorId,
          actorRole: session.role,
          action: 'v26:website:publish',
          outcome: 'allowed',
          detail: `slug=${site.slug};approvalSource=${approval.source}`,
        });
        sendJson(res, 200, {
          ok: true,
          mode,
          simulated: false,
          persistence: 'supabase',
          website: { ...updatedRes.row, revisions: revsRes.ok ? revsRes.rows : [] },
        });
        return;
      }

      if (action === 'unpublish') {
        const updatedRes = await updateSupabaseWebsite(site.id, {
          publicationStatus: 'unpublished',
          updatedAt: now,
        });
        if (!updatedRes.ok) {
          sendJson(res, updatedRes.status, { ok: false, error: updatedRes.errorCode });
          return;
        }
        const revsRes = await listSupabaseWebsiteRevisions(site.id, 20);
        await appendV26AuditLog({
          orgId: site.orgId,
          websiteId: site.id,
          actorId: session.actorId,
          actorRole: session.role,
          action: 'v26:website:unpublish',
          outcome: 'allowed',
          detail: `slug=${site.slug}`,
        });
        sendJson(res, 200, {
          ok: true,
          mode,
          simulated: false,
          persistence: 'supabase',
          website: { ...updatedRes.row, revisions: revsRes.ok ? revsRes.rows : [] },
        });
        return;
      }

      if (action === 'rollback') {
        const revNum = Number(body.revisionNumber);
        const revsRes = await listSupabaseWebsiteRevisions(site.id, 50);
        if (!revsRes.ok) {
          sendJson(res, 503, { ok: false, error: revsRes.errorCode });
          return;
        }
        const rb = rollbackToRevision(revsRes.rows, revNum);
        if (!rb.ok) {
          sendJson(res, 404, { ok: false, error: rb.error });
          return;
        }
        const safeContent = sanitizeCmsContent(rb.content, site.cmsContent);
        const nextRevNumber = site.currentRevision + 1;
        const note = `Rollback to revision #${revNum}`;
        const updatedRes = await updateSupabaseWebsite(site.id, {
          templateId: rb.templateId,
          cmsContent: safeContent,
          publicProfile: {
            ...site.publicProfile,
            displayName: safeContent.siteTitle,
          },
          currentRevision: nextRevNumber,
          updatedAt: now,
        });
        if (!updatedRes.ok) {
          sendJson(res, updatedRes.status, { ok: false, error: updatedRes.errorCode });
          return;
        }
        await insertSupabaseWebsiteRevision({
          websiteId: site.id,
          orgId: site.orgId,
          revisionNumber: nextRevNumber,
          templateId: rb.templateId,
          content: safeContent,
          savedBy: session.actorId,
          note,
        });
        const refreshedRevs = await listSupabaseWebsiteRevisions(site.id, 20);
        await appendV26AuditLog({
          orgId: site.orgId,
          websiteId: site.id,
          actorId: session.actorId,
          actorRole: session.role,
          action: 'v26:website:rollback',
          outcome: 'allowed',
          detail: `from=${revNum};to=${nextRevNumber}`,
        });
        sendJson(res, 200, {
          ok: true,
          mode,
          simulated: false,
          persistence: 'supabase',
          website: { ...updatedRes.row, revisions: refreshedRevs.ok ? refreshedRevs.rows : [] },
        });
        return;
      }

      if (action === 'suspend' || action === 'restore') {
        const updatedRes = await updateSupabaseWebsite(site.id, {
          publicationStatus: action === 'suspend' ? 'suspended' : 'draft',
          updatedAt: now,
        });
        if (!updatedRes.ok) {
          sendJson(res, updatedRes.status, { ok: false, error: updatedRes.errorCode });
          return;
        }
        await appendV26AuditLog({
          orgId: site.orgId,
          websiteId: site.id,
          actorId: session.actorId,
          actorRole: session.role,
          action: `v26:website:${action}`,
          outcome: 'allowed',
          detail: `slug=${site.slug}`,
        });
        sendJson(res, 200, {
          ok: true,
          mode,
          simulated: false,
          persistence: 'supabase',
          website: updatedRes.row,
        });
        return;
      }

      sendJson(res, 400, { ok: false, error: 'UNSUPPORTED_ACTION' });
      return;
    }

    // ====================== DEMO SANDBOX ======================
    const site = getDemoWebsiteById(websiteId);
    if (!site) {
      sendJson(res, 404, { ok: false, error: 'WEBSITE_NOT_FOUND' });
      return;
    }

    const actorOrgId = body.actorOrgId ? sanitizePlainText(body.actorOrgId, 80) : '';
    const isAdminModeration = action === 'suspend' || action === 'restore';
    if (!isAdminModeration && actorOrgId && actorOrgId !== site.orgId) {
      sendJson(res, 403, { ok: false, error: 'TENANT_ISOLATION_DENIED' });
      return;
    }

    if (action === 'save_draft') {
      const rawContent = body.cmsContent ? JSON.stringify(body.cmsContent) : '';
      if (detectUnsafeMarkup(rawContent) && Boolean(body.strictRejectUnsafe)) {
        sendJson(res, 400, { ok: false, error: 'UNSAFE_HTML_OR_JS_BLOCKED' });
        return;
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
