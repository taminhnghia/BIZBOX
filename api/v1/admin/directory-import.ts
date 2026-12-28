import type { IncomingMessage, ServerResponse } from 'http';
import {
  applySecurityHeaders,
  authorizeAction,
  checkRateLimit,
  getAppMode,
  getClientIp,
  recordServerAudit,
  resolveRequestSessionAsync,
} from '../../_shared/security.js';
import {
  commitDirectoryImportBatch,
  getImportBatchById,
  getPersistenceKind,
  listImportBatches,
  previewDirectoryImportBatch,
  resolveImportConflict,
} from '../../_shared/v22Store.js';
import { buildCsvString } from '../../../src/lib/importExport.js';
import type { V22ImportSourceType } from '../../../src/lib/v22DirectoryTypes.js';

async function readBody(req: IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let total = 0;
    req.on('data', (c) => {
      const buf = Buffer.isBuffer(c) ? c : Buffer.from(c);
      total += buf.length;
      if (total > 6 * 1024 * 1024) {
        reject(new Error('PAYLOAD_TOO_LARGE'));
        return;
      }
      chunks.push(buf);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

export default async function handler(
  req: IncomingMessage & { url?: string; body?: Record<string, unknown> },
  res: ServerResponse
) {
  applySecurityHeaders(res);
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');

  const rl = checkRateLimit(`v22-imp:${getClientIp(req)}`, 40);
  if (!rl.allowed) {
    res.statusCode = 429;
    res.end(JSON.stringify({ error: 'Rate limit exceeded for directory import.' }));
    return;
  }

  const mode = getAppMode();
  const session = await resolveRequestSessionAsync(req);

  if (mode !== 'DEMO_MODE') {
    const isStewardOrAdmin =
      session && (session.role === 'platform_admin' || session.role === 'data_steward');
    if (!isStewardOrAdmin) {
      const authz = authorizeAction(session, 'admin:manage');
      res.statusCode = authz.status;
      res.end(JSON.stringify({ error: authz.reason || 'Admin or Data Steward access required.' }));
      return;
    }
  }

  const actorId = session?.actorId || 'demo-admin';
  const actorRole = session?.role || 'platform_admin';
  const url = new URL(req.url || '/api/v1/admin/directory-import', 'http://localhost');

  if (req.method === 'GET') {
    const batchId = url.searchParams.get('batchId') || '';
    const format = url.searchParams.get('format') || 'json';

    if (batchId) {
      const batch = getImportBatchById(batchId);
      if (!batch) {
        res.statusCode = 404;
        res.end(JSON.stringify({ error: 'Import batch not found.' }));
        return;
      }
      if (format === 'errors.csv') {
        const errorRows = batch.rows.flatMap((r) =>
          r.errors.map((e) => [
            batch.batchCode,
            r.rowNumber,
            e.externalId || '',
            e.field,
            e.errorCode,
            e.severity,
            e.message,
            e.suggestedResolution,
          ])
        );
        res.setHeader('Content-Type', 'text/csv; charset=utf-8');
        res.setHeader('Content-Disposition', `attachment; filename="${batch.batchCode}-errors.csv"`);
        res.statusCode = 200;
        res.end(
          buildCsvString(
            ['batch_code', 'row_number', 'bizbox_id', 'field', 'error_code', 'severity', 'message', 'suggested_resolution'],
            errorRows
          )
        );
        return;
      }
      res.statusCode = 200;
      res.end(JSON.stringify({ mode, persistence: getPersistenceKind(), batch }));
      return;
    }

    res.statusCode = 200;
    res.end(
      JSON.stringify({
        mode,
        persistence: getPersistenceKind(),
        batches: listImportBatches().map(({ rows, ...summary }) => ({
          ...summary,
          rowCount: rows.length,
        })),
      })
    );
    return;
  }

  if (req.method === 'POST') {
    let body: Record<string, unknown> = {};
    try {
      body = req.body && typeof req.body === 'object' ? req.body : JSON.parse(await readBody(req));
    } catch (err) {
      res.statusCode = err instanceof Error && err.message === 'PAYLOAD_TOO_LARGE' ? 413 : 400;
      res.end(JSON.stringify({ error: 'Invalid or oversized JSON payload.' }));
      return;
    }

    const action = String(body.action || '').trim().toLowerCase();

    if (action === 'preview') {
      const records = Array.isArray(body.records) ? (body.records as Record<string, string>[]) : [];
      if (records.length === 0) {
        res.statusCode = 400;
        res.end(JSON.stringify({ error: 'records array must contain at least 1 row.' }));
        return;
      }
      const batch = await previewDirectoryImportBatch({
        fileName: String(body.fileName || 'pilot-import.xlsx'),
        sourceType: (String(body.sourceType || 'xlsx') as V22ImportSourceType),
        sheetName: typeof body.sheetName === 'string' ? body.sheetName : null,
        records,
        qcRecords: Array.isArray(body.qcRecords) ? (body.qcRecords as Record<string, string>[]) : undefined,
        columnMapping: body.columnMapping && typeof body.columnMapping === 'object'
          ? (body.columnMapping as Record<string, string>)
          : undefined,
        actorId,
        sourceNamespace: typeof body.sourceNamespace === 'string' ? body.sourceNamespace : 'mrdot_pilot_01',
      });
      recordServerAudit({
        orgId: 'platform',
        actorId,
        actorRole,
        action: 'IMPORT_PREVIEW',
        resourceType: 'v22_import_batch',
        resourceId: batch.id,
        outcome: 'allowed',
        detail: `rows=${batch.totalRows} new=${batch.newRows} review=${batch.reviewRows} rejected=${batch.rejectedRows}`,
      });
      res.statusCode = 200;
      res.end(JSON.stringify({ ok: true, mode, persistence: getPersistenceKind(), batch }));
      return;
    }

    if (action === 'resolve') {
      const batchId = String(body.batchId || '');
      const rowNumber = Number(body.rowNumber || 0);
      const decision = String(body.decision || '') as 'skip' | 'create_separate' | 'merge_approved' | 'reject';
      if (!batchId || !Number.isInteger(rowNumber) || !['skip', 'create_separate', 'merge_approved', 'reject'].includes(decision)) {
        res.statusCode = 400;
        res.end(JSON.stringify({ error: 'batchId, rowNumber, and valid decision are required.' }));
        return;
      }
      const result = await resolveImportConflict({
        batchId,
        rowNumber,
        decision,
        note: typeof body.note === 'string' ? body.note : undefined,
      });
      recordServerAudit({
        orgId: 'platform',
        actorId,
        actorRole,
        action: 'DEDUPE_DECISION',
        resourceType: 'v22_import_row',
        resourceId: `${batchId}:${rowNumber}`,
        outcome: result.ok ? 'allowed' : 'error',
        detail: `decision=${decision}`,
      });
      res.statusCode = result.status;
      res.end(JSON.stringify(result));
      return;
    }

    if (action === 'commit') {
      const batchId = String(body.batchId || '');
      const result = await commitDirectoryImportBatch({
        batchId,
        rightsAttested: body.rightsAttested === true,
        actorId,
      });
      recordServerAudit({
        orgId: 'platform',
        actorId,
        actorRole,
        action: 'IMPORT_COMMIT',
        resourceType: 'v22_import_batch',
        resourceId: batchId,
        outcome: result.ok ? 'allowed' : 'denied',
        detail: result.ok
          ? `inserted=${result.insertedCount} updated=${result.updatedCount} skipped=${result.skippedDuplicateCount} reviewHeld=${result.reviewHeldCount}`
          : result.error,
      });
      res.statusCode = result.status;
      res.end(JSON.stringify(result));
      return;
    }

    res.statusCode = 400;
    res.end(JSON.stringify({ error: 'Invalid action. Use preview, resolve, or commit.' }));
    return;
  }

  res.statusCode = 405;
  res.end(JSON.stringify({ error: 'Method Not Allowed. Use GET or POST.' }));
}
