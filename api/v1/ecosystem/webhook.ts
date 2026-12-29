import type { Request, Response } from 'express';
import { checkRateLimit, getAppMode, getClientIp, recordServerAudit } from '../../_shared/security.ts';
import {
  processEcosystemSyncEvent,
  verifyEcosystemWebhookSignature,
} from '../../_shared/ecosystemConnect.ts';
import type { EcosystemSyncEvent } from '../../../src/lib/timEcosystemRegistry.ts';

export default function ecosystemWebhookHandler(req: Request, res: Response) {
  res.setHeader('Cache-Control', 'no-store');
  const rl = checkRateLimit(`eco-webhook:${getClientIp(req)}`, 60);
  if (!rl.allowed) {
    res.status(429).json({ ok: false, code: 'RATE_LIMITED', error: 'Rate limit exceeded.' });
    return;
  }
  const rawBodyCandidate = (req as unknown as { rawBody?: string | Buffer }).rawBody;
  const rawBody = rawBodyCandidate
    ? Buffer.isBuffer(rawBodyCandidate)
      ? rawBodyCandidate.toString('utf8')
      : String(rawBodyCandidate)
    : JSON.stringify(req.body || {});
  const timestampHeader = req.header('x-tim-timestamp');
  const signatureHeader = req.header('x-tim-signature');
  const secret = process.env.TIM_ECOSYSTEM_WEBHOOK_SECRET;

  const sigCheck = verifyEcosystemWebhookSignature({
    rawBody,
    timestampHeader,
    signatureHeader,
    secret,
  });

  if (!sigCheck.ok) {
    recordServerAudit({
      orgId: 'ecosystem',
      actorId: 'tim-webhook',
      actorRole: 'viewer',
      action: 'ecosystem:webhook',
      resourceType: 'membership_event',
      outcome: 'denied',
      detail: sigCheck.reasonCode,
    });
    const status = sigCheck.reasonCode === 'WEBHOOK_SECRET_NOT_CONFIGURED' ? 503 : 401;
    res.status(status).json({ ok: false, code: sigCheck.reasonCode, error: 'Webhook verification failed.' });
    return;
  }

  const evt = (req.body || {}) as Partial<EcosystemSyncEvent>;
  if (!evt.eventId || !evt.eventType || !evt.ecosystemOrgId || typeof evt.membershipVersion !== 'number') {
    res.status(400).json({ ok: false, code: 'INVALID_EVENT_PAYLOAD', error: 'Missing required event fields.' });
    return;
  }

  const result = processEcosystemSyncEvent({
    eventId: evt.eventId,
    eventType: evt.eventType,
    ecosystemOrgId: evt.ecosystemOrgId,
    sourceAppId: evt.sourceAppId || 'tth_v1',
    membershipVersion: evt.membershipVersion,
    planCode: evt.planCode,
    newStatus: evt.newStatus,
    occurredAt: evt.occurredAt || new Date().toISOString(),
  });

  recordServerAudit({
    orgId: evt.ecosystemOrgId,
    actorId: 'tim-webhook',
    actorRole: 'platform_admin',
    action: 'ecosystem:webhook',
    resourceType: evt.eventType,
    resourceId: evt.eventId,
    outcome: result.applied ? 'allowed' : 'simulated',
    detail: `reason=${result.reason} mode=${getAppMode()}`,
  });

  res.status(result.applied ? 200 : 202).json({
    ok: true,
    applied: result.applied,
    reason: result.reason,
    dataPreserved: result.dataPreserved,
    membershipVersion: result.record.membershipVersion,
  });
}
