import type { IncomingMessage, ServerResponse } from 'http';
import {
  applySecurityHeaders,
  authorizeAdminWithMfa,
  checkRateLimit,
  getAppMode,
  getClientIp,
  resolveRequestSessionAsync,
} from '../../_shared/security.js';
import {
  V22DatabaseError,
  getDirectorySummaryStats,
  getPersistenceKind,
  getPublicCompanyDetail,
  listAllOrgsForAdmin,
  listPublicDirectory,
} from '../../_shared/v22Store.js';
import {
  V22_PILOT_CONTACT_SPHERES,
  V22_PILOT_POWER_TEAMS,
  V22_PROVINCES,
} from '../../../src/lib/v22DirectoryTypes.js';
import { resolveV22FreemiumEntitlement } from '../../../src/lib/v22DirectoryEngine.js';

function sendError(res: ServerResponse, err: unknown) {
  if (err instanceof V22DatabaseError) {
    res.statusCode = err.status;
    res.end(JSON.stringify({ ok: false, code: err.code, error: err.message }));
    return;
  }
  res.statusCode = 500;
  res.end(JSON.stringify({ ok: false, error: err instanceof Error ? err.message : 'Internal server error.' }));
}

export default async function handler(req: IncomingMessage & { url?: string }, res: ServerResponse) {
  applySecurityHeaders(res);
  if (req.method !== 'GET') {
    res.statusCode = 405;
    res.end(JSON.stringify({ ok: false, error: 'Method Not Allowed. Use GET.' }));
    return;
  }

  const rl = checkRateLimit(`v22-dir:${getClientIp(req)}`);
  if (!rl.allowed) {
    res.statusCode = 429;
    res.end(JSON.stringify({ ok: false, error: 'Rate limit exceeded.' }));
    return;
  }

  const url = new URL(req.url || '/api/v1/directory', 'http://localhost');
  const view = url.searchParams.get('view') || 'companies';
  const mode = getAppMode();
  const session = await resolveRequestSessionAsync(req);
  const isAdmin = Boolean(session && (session.role === 'platform_admin' || session.role === 'data_steward'));

  try {
    if (view === 'taxonomy' || view === 'spheres' || view === 'power-teams' || view === 'provinces') {
      res.setHeader('Cache-Control', 'public, max-age=300');
      res.statusCode = 200;
      res.end(
        JSON.stringify({
          ok: true,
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
      if (mode !== 'DEMO_MODE') {
        if (!isAdmin && !session?.isPlatformAdmin) {
          res.statusCode = session ? 403 : 401;
          res.end(JSON.stringify({ ok: false, error: 'Admin or Data Steward authorization required.' }));
          return;
        }
        if (session?.role === 'platform_admin' || session?.isPlatformAdmin) {
          const mfa = authorizeAdminWithMfa(session, 'admin:manage', { requireAal2: true });
          if (!mfa.allowed) {
            res.statusCode = mfa.status;
            res.end(JSON.stringify({ ok: false, code: mfa.code, error: mfa.reason }));
            return;
          }
        }
      }
      const [orgs, stats] = await Promise.all([
        listAllOrgsForAdmin(),
        getDirectorySummaryStats(true),
      ]);
      res.statusCode = 200;
      res.end(
        JSON.stringify({
          ok: true,
          mode,
          persistence: getPersistenceKind(),
          stats,
          orgs,
        })
      );
      return;
    }

    if (view === 'entitlement') {
      res.setHeader('Cache-Control', 'no-store');
      const planCode = session?.role === 'platform_admin' ? 'BIZ_PRO' : 'BIZ_FREE';
      res.statusCode = 200;
      res.end(
        JSON.stringify({
          ok: true,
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
        res.end(JSON.stringify({ ok: false, error: 'slug or orgId is required.' }));
        return;
      }
      const detail = await getPublicCompanyDetail(slugOrId);
      if (!detail) {
        // Strictly 404 for DRAFT_PRIVATE / UNCLAIMED so private existence never leaks
        res.statusCode = 404;
        res.end(JSON.stringify({ ok: false, error: 'Public business profile not found.' }));
        return;
      }
      res.statusCode = 200;
      res.end(
        JSON.stringify({
          ok: true,
          mode,
          persistence: getPersistenceKind(),
          company: detail.company,
          products: detail.products,
        })
      );
      return;
    }

    const sortParam = url.searchParams.get('sort');
    const sort: 'updated_desc' | 'name_asc' | 'name_desc' =
      sortParam === 'name_asc' || sortParam === 'name_desc' ? sortParam : 'updated_desc';

    const [result, stats] = await Promise.all([
      listPublicDirectory({
        q: url.searchParams.get('q') || '',
        contactSphere: url.searchParams.get('contactSphere') || 'all',
        powerTeam: url.searchParams.get('powerTeam') || 'all',
        industry: url.searchParams.get('industry') || 'all',
        province: url.searchParams.get('province') || 'all',
        verifiedOnly: url.searchParams.get('verifiedOnly') === 'true',
        sort,
        page: Number(url.searchParams.get('page') || '1'),
        pageSize: Number(url.searchParams.get('pageSize') || '20'),
      }),
      getDirectorySummaryStats(false),
    ]);

    res.statusCode = 200;
    res.end(
      JSON.stringify({
        ok: true,
        mode,
        privateDraftsExcluded: true,
        bniAssignedToPilot: false,
        stats,
        contactSpheres: V22_PILOT_CONTACT_SPHERES,
        powerTeams: V22_PILOT_POWER_TEAMS,
        provinces: V22_PROVINCES,
        ...result,
      })
    );
  } catch (err) {
    sendError(res, err);
  }
}
