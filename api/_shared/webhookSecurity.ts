/**
 * BIZBOX 360 V12.2 — Server-Side Webhook Signature Verification & Replay Guard
 *
 * Uses HMAC-SHA256 with timingSafeEqual and timestamp skew checking (default ±300s).
 * Secrets are read exclusively from server-side process.env — never hardcoded.
 */
import crypto from 'node:crypto';

export function signWebhookPayload(rawBody: string, timestampSec: number, secret: string): string {
  return crypto
    .createHmac('sha256', secret)
    .update(`${timestampSec}.${rawBody}`, 'utf8')
    .digest('hex');
}

export function verifyWebhookSignature(input: {
  rawBody: string;
  signatureHeader?: string;
  timestampHeader?: string;
  secret?: string;
  maxSkewSeconds?: number;
  nowEpochSeconds?: number;
}): { ok: boolean; reason?: string } {
  const secret = input.secret ?? '';
  if (!secret || secret.length < 16) {
    return { ok: false, reason: 'WEBHOOK_SECRET_NOT_CONFIGURED' };
  }
  const ts = Number(input.timestampHeader);
  if (!Number.isFinite(ts)) {
    return { ok: false, reason: 'INVALID_TIMESTAMP' };
  }
  const nowSec = input.nowEpochSeconds ?? Math.floor(Date.now() / 1000);
  const maxSkew = input.maxSkewSeconds ?? 300;
  if (Math.abs(nowSec - ts) > maxSkew) {
    return { ok: false, reason: 'TIMESTAMP_OUT_OF_WINDOW' };
  }
  const provided = (input.signatureHeader || '').replace(/^sha256=/i, '').trim();
  if (!/^[0-9a-f]{64}$/i.test(provided)) {
    return { ok: false, reason: 'MALFORMED_SIGNATURE' };
  }
  const expected = signWebhookPayload(input.rawBody, ts, secret);
  const match = crypto.timingSafeEqual(
    Buffer.from(provided, 'hex'),
    Buffer.from(expected, 'hex')
  );
  return match ? { ok: true } : { ok: false, reason: 'SIGNATURE_MISMATCH' };
}
