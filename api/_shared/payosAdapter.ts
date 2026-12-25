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
