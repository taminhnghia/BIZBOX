/**
 * BIZBOX 360 V14.0 — Server-Side PayOS Payment Adapter
 *
 * Official PayOS v2 API contract:
 * - Endpoint: POST https://api-merchant.payos.vn/v2/payment-requests
 * - Signature: HMAC-SHA256 over alphabetically sorted `key=value&...` string
 *   using PAYOS_CHECKSUM_KEY.
 * - Webhook route: POST /api/webhooks/payos
 *
 * CRITICAL SAFEGUARDS:
 * 1. Never expose PAYOS_CLIENT_ID / PAYOS_API_KEY / PAYOS_CHECKSUM_KEY to browsers.
 * 2. Never mark an order paid solely from visiting returnUrl.
 * 3. Reject duplicate webhook deliveries via idempotent event ledger.
 * 4. Keep live payments strictly disabled unless APP_MODE !== DEMO_MODE and
 *    FEATURE_LIVE_PAYMENTS=true and all credentials are present.
 * 5. Marketplace escrow, split settlement, automatic refunds, and recurring billing
 *    are NOT assumed from PayOS and stay manual controlled workflows.
 */
import crypto from 'node:crypto';
import { resolveRuntimeMode } from './env.js';

export interface PayosConfig {
  configured: boolean;
  liveEnabled: boolean;
  clientIdSet: boolean;
  apiKeySet: boolean;
  checksumKeySet: boolean;
  returnUrl: string;
  cancelUrl: string;
  webhookPath: string;
}

export interface PayosCreateLinkInput {
  orderCode: number;
  amountVnd: number;
  description: string;
  buyerName?: string;
  buyerEmail?: string;
  returnUrl?: string;
  cancelUrl?: string;
}

export interface PayosWebhookPayload {
  code: string;
  desc: string;
  success?: boolean;
  data: Record<string, unknown>;
  signature: string;
}

// In-memory replay guard for DEMO_MODE / single-instance; production uses public.v14_webhook_events
const processedPayosEvents = new Map<string, { receivedAt: string; status: string }>();

export function getPayosConfig(env: NodeJS.ProcessEnv = process.env): PayosConfig {
  const { mode } = resolveRuntimeMode(env);
  const clientId = (env.PAYOS_CLIENT_ID || '').trim();
  const apiKey = (env.PAYOS_API_KEY || '').trim();
  const checksumKey = (env.PAYOS_CHECKSUM_KEY || '').trim();
  const configured = Boolean(clientId && apiKey && checksumKey);
  const featureFlagOn = (env.FEATURE_LIVE_PAYMENTS || 'false').trim().toLowerCase() === 'true';
  const appUrl = (env.APP_URL || 'http://localhost:3000').trim().replace(/\/+$/, '');
  return {
    configured,
    liveEnabled: mode !== 'DEMO_MODE' && featureFlagOn && configured,
    clientIdSet: Boolean(clientId),
    apiKeySet: Boolean(apiKey),
    checksumKeySet: Boolean(checksumKey),
    returnUrl: (env.PAYOS_RETURN_URL || `${appUrl}/orders?payment=return`).trim(),
    cancelUrl: (env.PAYOS_CANCEL_URL || `${appUrl}/orders?payment=cancel`).trim(),
    webhookPath: '/api/webhooks/payos',
  };
}

/**
 * PayOS official HMAC-SHA256 signing format:
 * Sort top-level keys alphabetically, stringify null/undefined as empty string,
 * join with `&`, and sign with PAYOS_CHECKSUM_KEY.
 */
export function buildPayosCanonicalDataString(data: Record<string, unknown>): string {
  return Object.keys(data)
    .sort()
    .map((key) => {
      const raw = data[key];
      let val = '';
      if (raw === null || raw === undefined) {
        val = '';
      } else if (Array.isArray(raw)) {
        val = JSON.stringify(
          raw.map((item) => {
            if (item && typeof item === 'object' && !Array.isArray(item)) {
              const sorted: Record<string, unknown> = {};
              for (const k of Object.keys(item as Record<string, unknown>).sort()) {
                sorted[k] = (item as Record<string, unknown>)[k];
              }
              return sorted;
            }
            return item;
          })
        );
      } else if (typeof raw === 'object') {
        val = JSON.stringify(raw);
      } else {
        val = String(raw);
      }
      return `${key}=${val}`;
    })
    .join('&');
}

export function signPayosData(data: Record<string, unknown>, checksumKey: string): string {
  const canonical = buildPayosCanonicalDataString(data);
  return crypto.createHmac('sha256', checksumKey).update(canonical, 'utf8').digest('hex');
}

export function verifyPayosWebhookSignature(
  payload: Partial<PayosWebhookPayload>,
  checksumKey?: string
): { ok: boolean; reason?: string } {
  const key = (checksumKey ?? process.env.PAYOS_CHECKSUM_KEY ?? '').trim();
  if (!key) {
    return { ok: false, reason: 'PAYOS_CHECKSUM_KEY_NOT_CONFIGURED' };
  }
  if (!payload || typeof payload.data !== 'object' || payload.data === null) {
    return { ok: false, reason: 'MISSING_DATA_OBJECT' };
  }
  const provided = String(payload.signature || '').trim().toLowerCase();
  if (!/^[0-9a-f]{64}$/.test(provided)) {
    return { ok: false, reason: 'MALFORMED_SIGNATURE' };
  }
  const expected = signPayosData(payload.data, key).toLowerCase();
  const match = crypto.timingSafeEqual(Buffer.from(provided, 'hex'), Buffer.from(expected, 'hex'));
  return match ? { ok: true } : { ok: false, reason: 'SIGNATURE_MISMATCH' };
}

export function recordOrRejectDuplicatePayosEvent(eventId: string): { duplicate: boolean; eventId: string } {
  if (processedPayosEvents.has(eventId)) {
    return { duplicate: true, eventId };
  }
  if (processedPayosEvents.size > 5000) {
    const oldest = processedPayosEvents.keys().next().value;
    if (oldest) processedPayosEvents.delete(oldest);
  }
  processedPayosEvents.set(eventId, { receivedAt: new Date().toISOString(), status: 'processed' });
  return { duplicate: false, eventId };
}

/**
 * Generates a deterministic positive integer orderCode safe for PayOS (<= Number.MAX_SAFE_INTEGER).
 */
export function generateUniquePayosOrderCode(orderId: string): number {
  const digest = crypto.createHash('sha256').update(orderId, 'utf8').digest();
  // Take 48 bits to stay strictly below 2^53 (Number.MAX_SAFE_INTEGER) and >= 1
  const val = digest.readUIntBE(0, 6);
  return val === 0 ? 1 : val;
}

/**
 * Strictly reconciles PayOS webhook amount against the authoritative server-stored order total.
 * Never marks an order paid from a return URL or mismatched amount.
 */
export function reconcilePayosWebhookAmount(
  webhookAmount: unknown,
  expectedAmountVnd: number
): { ok: boolean; reason?: 'INVALID_WEBHOOK_AMOUNT' | 'INVALID_EXPECTED_AMOUNT' | 'AMOUNT_MISMATCH' } {
  const got = typeof webhookAmount === 'number' ? webhookAmount : Number(webhookAmount);
  if (!Number.isFinite(got) || got <= 0 || !Number.isInteger(got)) {
    return { ok: false, reason: 'INVALID_WEBHOOK_AMOUNT' };
  }
  if (!Number.isFinite(expectedAmountVnd) || expectedAmountVnd <= 0) {
    return { ok: false, reason: 'INVALID_EXPECTED_AMOUNT' };
  }
  if (Math.round(got) !== Math.round(expectedAmountVnd)) {
    return { ok: false, reason: 'AMOUNT_MISMATCH' };
  }
  return { ok: true };
}

export function assertOrderOwnershipForPayment(input: {
  orderOrgId: string;
  sessionOrgId: string;
  sessionRole: string;
}): { allowed: boolean; status: number; reason?: string } {
  if (!input.orderOrgId || !input.sessionOrgId) {
    return { allowed: false, status: 400, reason: 'Missing organization context.' };
  }
  if (input.sessionRole === 'platform_admin' || input.orderOrgId === input.sessionOrgId) {
    return { allowed: true, status: 200 };
  }
  return { allowed: false, status: 403, reason: 'Cross-organization payment access denied.' };
}

export const V14_PAYMENT_SQL_BLUEPRINTS = {
  getOrderForPayment: `
    SELECT id, order_code, buyer_org_id, grand_total_vnd, currency, status
    FROM public.v14_orders
    WHERE id = $1
    LIMIT 1
  `,
  insertPendingPayment: `
    INSERT INTO public.v14_payments
      (order_id, org_id, provider, provider_order_code, payment_link_id, amount_vnd, currency, status, verified_server_side)
    VALUES ($1, $2, 'payos', $3, $4, $5, $6, 'pending', FALSE)
    ON CONFLICT (provider, provider_order_code) DO NOTHING
    RETURNING id
  `,
  insertWebhookEventIdempotent: `
    INSERT INTO public.v14_webhook_events
      (provider, event_id, signature_valid, payload_hash, processing_status)
    VALUES ($1, $2, $3, $4, 'received')
    ON CONFLICT (provider, event_id) DO NOTHING
    RETURNING id
  `,
  markWebhookProcessed: `
    UPDATE public.v14_webhook_events
    SET processing_status = $3, processed_at = NOW()
    WHERE provider = $1 AND event_id = $2
  `,
  markPaymentAndOrderPaidAtomic: `
    WITH paid_payment AS (
      UPDATE public.v14_payments
      SET status = 'paid', verified_server_side = TRUE, paid_at = NOW(), updated_at = NOW()
      WHERE provider = 'payos'
        AND provider_order_code = $1
        AND amount_vnd = $2
        AND status = 'pending'
      RETURNING order_id
    )
    UPDATE public.v14_orders
    SET status = 'paid', updated_at = NOW()
    WHERE id IN (SELECT order_id FROM paid_payment)
      AND grand_total_vnd = $2
      AND status = 'pending_payment'
    RETURNING id, status
  `,
};

export interface DurableSqlRunner {
  query<T = Record<string, unknown>>(sql: string, params: unknown[]): Promise<{ rows: T[] }>;
}

/**
 * Persists a webhook event idempotently using PostgreSQL UNIQUE (provider, event_id).
 * Returns duplicate: true when already seen by any serverless instance.
 */
export async function recordWebhookEventDurable(
  db: DurableSqlRunner,
  input: { provider: string; eventId: string; signatureValid: boolean; rawPayload: string }
): Promise<{ duplicate: boolean; eventId: string; payloadHash: string }> {
  const payloadHash = crypto.createHash('sha256').update(input.rawPayload, 'utf8').digest('hex');
  const { rows } = await db.query<{ id: string }>(V14_PAYMENT_SQL_BLUEPRINTS.insertWebhookEventIdempotent, [
    input.provider,
    input.eventId,
    input.signatureValid,
    payloadHash,
  ]);
  return { duplicate: rows.length === 0, eventId: input.eventId, payloadHash };
}

export async function createPayosPaymentLink(
  input: PayosCreateLinkInput,
  env: NodeJS.ProcessEnv = process.env
): Promise<{
  ok: boolean;
  status: number;
  code?: string;
  error?: string;
  checkoutUrl?: string;
  paymentLinkId?: string;
  orderCode?: number;
}> {
  const cfg = getPayosConfig(env);
  if (!cfg.configured) {
    return {
      ok: false,
      status: 503,
      code: 'PAYOS_NOT_CONFIGURED',
      error: 'PayOS credentials are not configured on the server.',
    };
  }
  if (!cfg.liveEnabled) {
    return {
      ok: false,
      status: 403,
      code: 'PAYOS_LIVE_DISABLED',
      error: 'Live PayOS payments are disabled until merchant onboarding and FEATURE_LIVE_PAYMENTS=true are enabled.',
    };
  }
  if (!Number.isInteger(input.orderCode) || input.orderCode <= 0) {
    return { ok: false, status: 400, code: 'INVALID_ORDER_CODE', error: 'orderCode must be a positive integer.' };
  }
  if (!Number.isFinite(input.amountVnd) || input.amountVnd < 1000) {
    return { ok: false, status: 400, code: 'INVALID_AMOUNT', error: 'amountVnd must be at least 1,000 VND.' };
  }

  const returnUrl = input.returnUrl || cfg.returnUrl;
  const cancelUrl = input.cancelUrl || cfg.cancelUrl;
  const description = input.description.trim().slice(0, 25);
  const checksumKey = (env.PAYOS_CHECKSUM_KEY || '').trim();
  const signature = signPayosData(
    {
      amount: Math.round(input.amountVnd),
      cancelUrl,
      description,
      orderCode: input.orderCode,
      returnUrl,
    },
    checksumKey
  );

  const resp = await fetch('https://api-merchant.payos.vn/v2/payment-requests', {
    method: 'POST',
    headers: {
      'x-client-id': (env.PAYOS_CLIENT_ID || '').trim(),
      'x-api-key': (env.PAYOS_API_KEY || '').trim(),
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      orderCode: input.orderCode,
      amount: Math.round(input.amountVnd),
      description,
      buyerName: input.buyerName,
      buyerEmail: input.buyerEmail,
      returnUrl,
      cancelUrl,
      signature,
    }),
    signal: AbortSignal.timeout(10000),
  });

  const data = (await resp.json().catch(() => ({}))) as {
    code?: string;
    desc?: string;
    data?: { checkoutUrl?: string; paymentLinkId?: string; orderCode?: number };
  };
  if (!resp.ok || data.code !== '00' || !data.data?.checkoutUrl) {
    return {
      ok: false,
      status: 502,
      code: data.code || 'PAYOS_UPSTREAM_ERROR',
      error: data.desc || 'Failed to create PayOS payment link.',
    };
  }
  return {
    ok: true,
    status: 201,
    checkoutUrl: data.data.checkoutUrl,
    paymentLinkId: data.data.paymentLinkId,
    orderCode: data.data.orderCode ?? input.orderCode,
  };
}
