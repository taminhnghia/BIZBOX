import type { Request, Response } from 'express';
import { checkRateLimit, getAppMode, getClientIp, recordServerAudit } from '../../_shared/security.ts';
import {
  recordDemoInterestLead,
  validateInterestLeadPayload,
} from '../../_shared/ecosystemConnect.ts';

export default async function ecosystemInterestHandler(req: Request, res: Response) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') {
    res.status(405).json({ ok: false, error: 'Method not allowed.' });
    return;
  }
  const rl = checkRateLimit(`eco-interest:${getClientIp(req)}`, 20);
  if (!rl.allowed) {
    res.status(429).json({ ok: false, code: 'RATE_LIMITED', error: 'Too many requests. Please try again later.' });
    return;
  }

  const validation = validateInterestLeadPayload(req.body || {});
  if (validation.isSpamBot) {
    // Reject silently without leaking anti-spam rules
    res.status(200).json({ ok: true, simulated: true, referenceId: 'INT-IGNORED' });
    return;
  }
  if (!validation.ok || !validation.sanitized) {
    res.status(400).json({
      ok: false,
      code: 'VALIDATION_FAILED',
      errors: validation.errors,
      error: 'Please verify required fields and email format.',
    });
    return;
  }

  const idempotencyKey =
    (req.header('x-idempotency-key') || '').trim().slice(0, 120) ||
    `auto-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  const mode = getAppMode();
  const lead = validation.sanitized;

  if (mode === 'DEMO_MODE') {
    const saved = recordDemoInterestLead(idempotencyKey, lead.interestedPlanCode);
    recordServerAudit({
      orgId: 'public-commercial',
      actorId: 'anonymous-visitor',
      actorRole: 'viewer',
      action: 'commercial:interest_lead',
      resourceType: 'interest_lead',
      resourceId: saved.refId,
      outcome: 'simulated',
      // ZERO raw PII logged!
      detail: `plan=${lead.interestedPlanCode} role=${lead.primaryRole} marketing=${String(lead.marketingOptIn)}`,
    });
    res.status(saved.duplicate ? 200 : 201).json({
      ok: true,
      simulated: true,
      duplicate: saved.duplicate,
      referenceId: saved.refId,
      mode,
    });
    return;
  }

  // Non-DEMO mode: persist cleanly to Supabase public.v23_business_interest_leads via service_role REST
  const supabaseUrl = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '').replace(/\/+$/, '');
  const serviceKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  if (!supabaseUrl || !serviceKey) {
    res.status(503).json({
      ok: false,
      code: 'STORAGE_NOT_CONFIGURED',
      error: 'Lead storage is not configured on the server yet.',
    });
    return;
  }

  try {
    const resp = await fetch(`${supabaseUrl}/rest/v1/v23_business_interest_leads`, {
      method: 'POST',
      headers: {
        apikey: serviceKey,
        Authorization: `Bearer ${serviceKey}`,
        'Content-Type': 'application/json',
        Prefer: 'return=representation,resolution=ignore-duplicates',
      },
      body: JSON.stringify({
        idempotency_key: idempotencyKey,
        contact_name: lead.contactName,
        company_name: lead.companyName,
        work_email: lead.workEmail,
        phone: lead.phone,
        primary_role: lead.primaryRole,
        interested_plan_code: lead.interestedPlanCode,
        city_region: lead.cityRegion,
        note: lead.note,
        marketing_opt_in: lead.marketingOptIn,
        source_route: lead.sourceRoute,
        locale: lead.locale,
        is_demo: false,
      }),
    });

    if (!resp.ok) {
      res.status(503).json({
        ok: false,
        code: 'STORAGE_UNAVAILABLE',
        error: 'Database table v23_business_interest_leads is pending migration or unavailable.',
      });
      return;
    }

    const rows = (await resp.json().catch(() => [])) as { id?: string }[];
    const refId = rows[0]?.id ? `INT-${rows[0].id.slice(0, 8).toUpperCase()}` : `INT-${idempotencyKey.slice(-8).toUpperCase()}`;

    recordServerAudit({
      orgId: 'public-commercial',
      actorId: 'anonymous-visitor',
      actorRole: 'viewer',
      action: 'commercial:interest_lead',
      resourceType: 'interest_lead',
      resourceId: refId,
      outcome: 'allowed',
      detail: `plan=${lead.interestedPlanCode} role=${lead.primaryRole} marketing=${String(lead.marketingOptIn)}`,
    });

    res.status(201).json({
      ok: true,
      simulated: false,
      referenceId: refId,
      mode,
    });
  } catch {
    res.status(503).json({
      ok: false,
      code: 'STORAGE_ERROR',
      error: 'Unable to save inquiry right now. Please retry later.',
    });
  }
}
