import type { IncomingMessage, ServerResponse } from 'http';
import {
  applySecurityHeaders,
  authorizeAdminWithMfa,
  checkRateLimit,
  getAppMode,
  getClientIp,
  recordServerAudit,
  resolveRequestSessionResultAsync,
} from '../../_shared/security.js';
import {
  ADMIN_DOMAIN_SPECS,
  AdminOpsError,
  createAdminMasterDataRecord,
  listAdminMasterData,
  recordDbAuditEvent,
  updateAdminMasterDataRecord,
  type AdminEntityDomain,
} from '../../_shared/adminOps.js';
import { buildCsvString } from '../../../src/lib/importExport.js';

async function readJsonBody(req: IncomingMessage & { body?: Record<string, unknown> }): Promise<Record<string, unknown>> {
  if (req.body && typeof req.body === 'object') return req.body;
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let size = 0;
    req.on('data', (chunk) => {
      const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
      size += buf.length;
      if (size > 512 * 1024) {
        reject(new Error('PAYLOAD_TOO_LARGE'));
        return;
      }
      chunks.push(buf);
    });
    req.on('end', () => {
      try {
        const text = Buffer.concat(chunks).toString('utf8');
        resolve(text ? (JSON.parse(text) as Record<string, unknown>) : {});
      } catch {
        reject(new Error('INVALID_JSON'));
      }
    });
    req.on('error', reject);
  });
}

function sendError(res: ServerResponse, err: unknown) {
  if (err instanceof AdminOpsError) {
    res.statusCode = err.status;
    res.end(
      JSON.stringify({
        ok: false,
        code: err.code,
        failingStep: err.failingStep ?? null,
        error: err.message,
        secretsExposed: false,
      })
    );
    return;
  }
  res.statusCode = 500;
  res.end(JSON.stringify({ ok: false, code: 'ADMIN_MASTER_DATA_ERROR', error: 'Unexpected server error.' }));
}

/**
 * BIZBOX V22.4 — /api/v1/admin/master-data
 *
 * Unified CRUD, search, filter, pagination, and safe CSV export across real Supabase
 * master & operational tables. Strictly requires platform_admin + MFA AAL2 in
 * CONNECTED_STAGING / PRODUCTION_MODE.
 */
export default async function handler(
  req: IncomingMessage & { url?: string; body?: Record<string, unknown> },
  res: ServerResponse
) {
  applySecurityHeaders(res);
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');

  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return;
  }

  const rl = checkRateLimit(`admin-md:${getClientIp(req)}`, 80);
  if (!rl.allowed) {
    res.statusCode = 429;
    res.end(JSON.stringify({ ok: false, error: 'Rate limit exceeded.' }));
    return;
  }

  const mode = getAppMode();
  let actorId = 'demo-admin';
  let actorRole = 'platform_admin';

  if (mode !== 'DEMO_MODE') {
    const resolved = await resolveRequestSessionResultAsync(req);
    if (!resolved.ok || !resolved.session) {
      res.statusCode = resolved.status || 401;
      res.end(
        JSON.stringify({
          ok: false,
          code: resolved.code || 'AUTH_REQUIRED',
          failingStep: resolved.failingStep ?? null,
          error: resolved.error || 'Valid authenticated session is required.',
        })
      );
      return;
    }
    const authz = authorizeAdminWithMfa(resolved.session, 'admin:manage', { requireAal2: true });
    if (!authz.allowed) {
      res.statusCode = authz.status;
      res.end(JSON.stringify({ ok: false, code: authz.code, error: authz.reason }));
      return;
    }
    actorId = resolved.session.actorId;
    actorRole = resolved.session.roleCode || resolved.session.role;
  }

  const url = new URL(req.url || '/api/v1/admin/master-data', 'http://localhost');
  const domainRaw = (url.searchParams.get('domain') || 'organizations').trim() as AdminEntityDomain;

  if (mode === 'DEMO_MODE') {
    res.statusCode = 200;
    res.end(
      JSON.stringify({
        ok: true,
        mode,
        source: 'demo_mode_notice',
        domain: domainRaw,
        domains: Object.values(ADMIN_DOMAIN_SPECS).map((d) => ({
          key: d.key,
          writable: d.writable,
          canCreate: d.allowedInsertFields.length > 0,
          labelVi: d.labelVi,
          labelEn: d.labelEn,
        })),
        rows: [],
        total: 0,
        note: 'DEMO_MODE active — live Supabase master data operations run only in CONNECTED_STAGING / PRODUCTION_MODE.',
      })
    );
    return;
  }

  if (!Object.prototype.hasOwnProperty.call(ADMIN_DOMAIN_SPECS, domainRaw)) {
    res.statusCode = 400;
    res.end(JSON.stringify({ ok: false, code: 'INVALID_DOMAIN', error: `Unsupported domain "${domainRaw}".` }));
    return;
  }

  try {
    if (req.method === 'GET') {
      const q = url.searchParams.get('q') || '';
      const statusFilter = url.searchParams.get('status') || 'all';
      const demoFilter = (url.searchParams.get('demo') || 'all') as 'all' | 'real' | 'demo';
      const page = Number(url.searchParams.get('page') || 1);
      const pageSize = Number(url.searchParams.get('pageSize') || 25);
      const format = (url.searchParams.get('format') || 'json').toLowerCase();

      const result = await listAdminMasterData({
        domain: domainRaw,
        q,
        statusFilter,
        demoFilter,
        page,
        pageSize: format === 'csv' ? 100 : pageSize,
      });

      if (format === 'csv') {
        const spec = ADMIN_DOMAIN_SPECS[domainRaw];
        const cols = spec.select.split(',').map((s) => s.trim());
        const csvRows = result.rows.map((r) =>
          cols.map((c) => {
            const v = r[c];
            if (v === null || v === undefined) return '';
            if (typeof v === 'object') return JSON.stringify(v);
            return String(v);
          })
        );
        await recordDbAuditEvent({
          actorUserId: actorId,
          actorRole,
          action: 'MASTER_DATA_EXPORT_CSV',
          resourceType: spec.table,
          outcome: 'allowed',
          metadata: { domain: domainRaw, rowCount: result.rows.length },
        });
        res.setHeader('Content-Type', 'text/csv; charset=utf-8');
        res.setHeader('Content-Disposition', `attachment; filename="bizbox-${domainRaw}-export.csv"`);
        res.statusCode = 200;
        res.end(buildCsvString(cols, csvRows));
        return;
      }

      res.statusCode = 200;
      res.end(
        JSON.stringify({
          ok: true,
          mode,
          source: 'supabase_live',
          ...result,
          spec: {
            writable: ADMIN_DOMAIN_SPECS[domainRaw].writable,
            canCreate: ADMIN_DOMAIN_SPECS[domainRaw].allowedInsertFields.length > 0,
            allowedPatchFields: ADMIN_DOMAIN_SPECS[domainRaw].allowedPatchFields,
            allowedInsertFields: ADMIN_DOMAIN_SPECS[domainRaw].allowedInsertFields,
            labelVi: ADMIN_DOMAIN_SPECS[domainRaw].labelVi,
            labelEn: ADMIN_DOMAIN_SPECS[domainRaw].labelEn,
          },
          secretsExposed: false,
        })
      );
      return;
    }

    if (req.method === 'POST') {
      let body: Record<string, unknown>;
      try {
        body = await readJsonBody(req);
      } catch (err) {
        res.statusCode = err instanceof Error && err.message === 'PAYLOAD_TOO_LARGE' ? 413 : 400;
        res.end(JSON.stringify({ ok: false, error: 'Invalid or oversized JSON payload.' }));
        return;
      }
      const created = await createAdminMasterDataRecord({
        domain: domainRaw,
        payload: body,
      });
      const recId = String(created.id || created.code || '');
      recordServerAudit({
        orgId: 'platform',
        actorId,
        actorRole,
        action: 'MASTER_DATA_CREATE',
        resourceType: ADMIN_DOMAIN_SPECS[domainRaw].table,
        resourceId: recId,
        outcome: 'allowed',
      });
      const audited = await recordDbAuditEvent({
        actorUserId: actorId,
        actorRole,
        action: 'MASTER_DATA_CREATE',
        resourceType: ADMIN_DOMAIN_SPECS[domainRaw].table,
        resourceId: recId,
        outcome: 'allowed',
        metadata: { domain: domainRaw },
      });
      res.statusCode = 201;
      res.end(JSON.stringify({ ok: true, mode, source: 'supabase_live', record: created, auditPersisted: audited }));
      return;
    }

    if (req.method === 'PATCH') {
      let body: Record<string, unknown>;
      try {
        body = await readJsonBody(req);
      } catch (err) {
        res.statusCode = err instanceof Error && err.message === 'PAYLOAD_TOO_LARGE' ? 413 : 400;
        res.end(JSON.stringify({ ok: false, error: 'Invalid or oversized JSON payload.' }));
        return;
      }
      const id = String(body.id || url.searchParams.get('id') || '');
      const patch = body.patch && typeof body.patch === 'object' ? (body.patch as Record<string, unknown>) : body;
      const updated = await updateAdminMasterDataRecord({
        domain: domainRaw,
        id,
        patch,
      });
      recordServerAudit({
        orgId: 'platform',
        actorId,
        actorRole,
        action: 'MASTER_DATA_UPDATE',
        resourceType: ADMIN_DOMAIN_SPECS[domainRaw].table,
        resourceId: id,
        outcome: 'allowed',
      });
      const audited = await recordDbAuditEvent({
        actorUserId: actorId,
        actorRole,
        action: 'MASTER_DATA_UPDATE',
        resourceType: ADMIN_DOMAIN_SPECS[domainRaw].table,
        resourceId: id,
        outcome: 'allowed',
        metadata: { domain: domainRaw, fields: Object.keys(patch).filter((k) => k !== 'id') },
      });
      res.statusCode = 200;
      res.end(JSON.stringify({ ok: true, mode, source: 'supabase_live', record: updated, auditPersisted: audited }));
      return;
    }

    res.statusCode = 405;
    res.end(JSON.stringify({ ok: false, error: 'Method Not Allowed. Use GET, POST, or PATCH.' }));
  } catch (err) {
    sendError(res, err);
  }
}
