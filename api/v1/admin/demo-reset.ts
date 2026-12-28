import type { IncomingMessage, ServerResponse } from 'http';
import {
  applySecurityHeaders,
  authorizeAdminWithMfa,
  getAppMode,
  recordServerAudit,
  resolveRequestSessionAsync,
} from '../../_shared/security.js';

export const RESET_DEMO_CONFIRMATION_CODE = 'RESET_DEMO_ONCE_TIM_LAUNCH';

async function readBody(req: IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    req.on('data', (c) => chunks.push(Buffer.isBuffer(c) ? c : Buffer.from(c)));
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

function buildPreviewPayload(mode: string) {
  return {
    mode,
    seedSource: 'bizbox_v21_1_pilot_seed',
    confirmationCodeRequired: RESET_DEMO_CONFIRMATION_CODE,
    alreadyReset: false,
    masterDataPreserved: true,
    realDataPreserved: true,
    livePaymentsProtected: true,
    scope: {
      willDeleteIfFlaggedIsDemo: [
        'v14_products (is_demo = true AND seed_source LIKE bizbox_v21%)',
        'v14_service_listings (is_demo = true AND seed_source LIKE bizbox_v21%)',
        'v14_office_listings (is_demo = true AND seed_source LIKE bizbox_v21%)',
        'v14_suppliers (is_demo = true AND seed_source LIKE bizbox_v21%)',
        'v14_business_profiles (is_demo = true AND seed_source LIKE bizbox_v21%)',
        'v14_organizations (is_demo = true AND seed_source LIKE bizbox_v21%)',
      ],
      strictlyPreserved: [
        'v14_user_profiles',
        'v14_organization_memberships',
        'v14_roles (master data)',
        'v14_categories (master data)',
        'v14_orders & v14_payments (all real rows)',
        'All records with data_classification = SOURCE_CHECKED_PRIVATE (Mr. Dot pilot import)',
        'All records with data_classification = OWNER_APPROVED_REAL',
        'v22_import_batches, v22_import_rows, v22_org_source_provenance, v22_proposed_business_contacts, v22_business_claim_requests',
        'All records with is_demo = false',
      ],
    },
    sourceCheckedPrivateProtected: true,
    sqlRpcPreview: 'public.bizbox_preview_demo_reset()',
    sqlRpcExecute: 'public.bizbox_execute_demo_reset(p_confirmation_code, p_backup_manifest)',
    requiresDatabaseRpc: mode !== 'DEMO_MODE',
  };
}

export default async function handler(req: IncomingMessage & { body?: Record<string, unknown> }, res: ServerResponse) {
  applySecurityHeaders(res);
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');

  const mode = getAppMode();
  if (mode === 'PRODUCTION_MODE') {
    res.statusCode = 403;
    res.end(
      JSON.stringify({
        ok: false,
        code: 'DEMO_DISABLED_IN_PRODUCTION',
        error: 'DEMO reset endpoints are disabled in PRODUCTION_MODE.',
      })
    );
    return;
  }

  const session = await resolveRequestSessionAsync(req);

  if (mode !== 'DEMO_MODE') {
    const authz = authorizeAdminWithMfa(session, 'admin:manage', { requireAal2: true });
    if (!authz.allowed) {
      res.statusCode = authz.status;
      res.end(JSON.stringify({ ok: false, code: authz.code, error: authz.reason }));
      return;
    }
  }

  if (req.method === 'GET') {
    res.statusCode = 200;
    res.end(JSON.stringify(buildPreviewPayload(mode)));
    return;
  }

  if (req.method === 'POST') {
    let body: Record<string, unknown> = {};
    try {
      body = req.body && typeof req.body === 'object' ? req.body : JSON.parse(await readBody(req));
    } catch {
      res.statusCode = 400;
      res.end(JSON.stringify({ error: 'Invalid JSON body.' }));
      return;
    }

    if (body.confirmation !== RESET_DEMO_CONFIRMATION_CODE) {
      res.statusCode = 400;
      res.end(
        JSON.stringify({
          ok: false,
          code: 'INVALID_CONFIRMATION_CODE',
          error: `confirmation must equal ${RESET_DEMO_CONFIRMATION_CODE}.`,
        })
      );
      return;
    }

    if (body.backupAcknowledged !== true) {
      res.statusCode = 400;
      res.end(
        JSON.stringify({
          ok: false,
          code: 'BACKUP_ACKNOWLEDGEMENT_REQUIRED',
          error: 'Export and acknowledge the backup manifest before executing Reset Demo.',
        })
      );
      return;
    }

    recordServerAudit({
      orgId: session?.orgId || 'platform',
      actorId: session?.actorId || 'demo-admin',
      actorRole: session?.role || 'platform_admin',
      action: 'admin:demo_reset_request',
      resourceType: 'pilot_seed',
      resourceId: 'bizbox_v21_1_pilot_seed',
      outcome: 'allowed',
      detail: `mode=${mode} backupAcknowledged=true`,
    });

    if (mode !== 'DEMO_MODE') {
      res.statusCode = 202;
      res.end(
        JSON.stringify({
          ok: true,
          status: 'SQL_RPC_REQUIRED',
          rpc: 'public.bizbox_execute_demo_reset',
          message:
            'Authorization, confirmation code, and backup acknowledgement verified. Run public.bizbox_execute_demo_reset in Supabase SQL Editor or authenticated admin RPC to execute the one-time reset atomically.',
          masterDataPreserved: true,
          realDataPreserved: true,
        })
      );
      return;
    }

    res.statusCode = 200;
    res.end(
      JSON.stringify({
        ok: true,
        mode,
        simulated: true,
        message: 'DEMO Reset preview confirmed in sandbox mode. Real database records are untouched.',
        masterDataPreserved: true,
        realDataPreserved: true,
      })
    );
    return;
  }

  res.statusCode = 405;
  res.end(JSON.stringify({ error: 'Method not allowed. Use GET or POST.' }));
}
