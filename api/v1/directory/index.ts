import type { IncomingMessage, ServerResponse } from 'http';
import {
  applySecurityHeaders,
  checkRateLimit,
  getAppMode,
  getClientIp,
  resolveRequestSessionAsync,
} from '../../_shared/security.js';
import {
  getAdminOrgSnapshot,
  getDirectorySummaryStats,
  getPersistenceKind,
  listAllOrgsForAdmin,
  listPublicDirectory,
  listPublicProductsForOrg,
} from '../../_shared/v22Store.js';
import {
  V22_PILOT_CONTACT_SPHERES,
  V22_PILOT_POWER_TEAMS,
  V22_PROVINCES,
} from '../../../src/lib/v22DirectoryTypes.js';
import { projectPublicDirectoryCard, resolveV22FreemiumEntitlement } from '../../../src/lib/v22DirectoryEngine.js';

export default async function handler(req: IncomingMessage & { url?: string }, res: ServerResponse) {
  applySecurityHeaders(res);
  if (req.method !== 'GET') {
    res.statusCode = 405;
    res.end(JSON.stringify({ error: 'Method Not Allowed. Use GET.' }));
    return;
  }

  const rl = checkRateLimit(`v22-dir:${getClientIp(req)}`);
  if (!rl.allowed) {
    res.statusCode = 429;
    res.end(JSON.stringify({ error: 'Rate limit exceeded.' }));
    return;
  }

  const url = new URL(req.url || '/api/v1/directory', 'http://localhost');
  const view = url.searchParams.get('view') || 'companies';
  const mode = getAppMode();
  const session = await resolveRequestSessionAsync(req);
  const isAdmin = Boolean(session && (session.role === 'platform_admin' || session.role === 'data_steward'));

  if (view === 'taxonomy' || view === 'spheres' || view === 'power-teams' || view === 'provinces') {
    res.setHeader('Cache-Control', 'public, max-age=300');
    res.statusCode = 200;
    res.end(
      JSON.stringify({
        mode,
        nationwideGoal: true,
        chapterCoreModel: false,
        bniAssignedToPilot: false,
        contactSpheres: V22_PILOT_CONTACT_SPHERES,
        powerTeams: V22_PILOT_POWER_TEAMS,
        provinces: V22_PROVINCES,
      })
    );
    return;
  }

  if (view === 'admin-private') {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
    if (!isAdmin && mode !== 'DEMO_MODE') {
      res.statusCode = session ? 403 : 401;
      res.end(JSON.stringify({ error: 'Admin or Data Steward authorization required.' }));
      return;
    }
    const orgs = await listAllOrgsForAdmin();
    res.statusCode = 200;
    res.end(
      JSON.stringify({
        mode,
        persistence: getPersistenceKind(),
        stats: getDirectorySummaryStats(true),
        orgs,
      })
    );
    return;
  }

  if (view === 'entitlement') {
    res.setHeader('Cache-Control', 'no-store');
    // Server-side entitlement check only (never trusts client-side Pro flag)
    const planCode = session?.role === 'platform_admin' ? 'BIZ_PRO' : 'BIZ_FREE';
    res.statusCode = 200;
    res.end(
      JSON.stringify({
        mode,
        entitlement: resolveV22FreemiumEntitlement(planCode),
        liveBillingLocked: true,
      })
    );
    return;
  }

  if (view === 'detail') {
    const slugOrId = (url.searchParams.get('slug') || url.searchParams.get('orgId') || '').trim();
    if (!slugOrId) {
      res.statusCode = 400;
      res.end(JSON.stringify({ error: 'slug or orgId is required.' }));
      return;
    }
    const rawOrg = getAdminOrgSnapshot(slugOrId);
    const list = await listPublicDirectory({ q: '', page: 1, pageSize: 200 });
    const pubCard = rawOrg
      ? projectPublicDirectoryCard(rawOrg)
      : list.items.find((c) => c.slug === slugOrId || c.orgId === slugOrId) || null;

    if (!pubCard) {
      // Strictly 404 for DRAFT_PRIVATE / UNCLAIMED so private existence never leaks!
      res.statusCode = 404;
      res.end(JSON.stringify({ error: 'Public business profile not found.' }));
      return;
    }

    const products = listPublicProductsForOrg(pubCard.orgId);
    res.statusCode = 200;
    res.end(
      JSON.stringify({
        mode,
        company: pubCard,
        products,
      })
    );
    return;
  }

  // Default: public companies directory search (NO private drafts, NO raw provenance)
  const result = await listPublicDirectory({
    q: url.searchParams.get('q') || '',
    contactSphere: url.searchParams.get('contactSphere') || 'all',
    powerTeam: url.searchParams.get('powerTeam') || 'all',
    industry: url.searchParams.get('industry') || 'all',
    province: url.searchParams.get('province') || 'all',
    verifiedOnly: url.searchParams.get('verifiedOnly') === 'true',
    page: Number(url.searchParams.get('page') || '1'),
    pageSize: Number(url.searchParams.get('pageSize') || '20'),
  });

  res.statusCode = 200;
  res.end(
    JSON.stringify({
      mode,
      privateDraftsExcluded: true,
      bniAssignedToPilot: false,
      stats: getDirectorySummaryStats(false),
      contactSpheres: V22_PILOT_CONTACT_SPHERES,
      powerTeams: V22_PILOT_POWER_TEAMS,
      provinces: V22_PROVINCES,
      ...result,
    })
  );
}
