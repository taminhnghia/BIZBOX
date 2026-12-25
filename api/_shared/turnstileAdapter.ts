/**
 * BIZBOX 360 V14.0 — Cloudflare Turnstile Server-Side Verification
 */
import { resolveRuntimeMode } from './env.js';

export async function verifyTurnstileToken(input: {
  token?: string;
  remoteIp?: string;
  env?: NodeJS.ProcessEnv;
}): Promise<{ ok: boolean; status: 'verified' | 'bypassed_demo' | 'not_configured' | 'failed'; reason?: string }> {
  const env = input.env ?? process.env;
  const { mode } = resolveRuntimeMode(env);
  const secret = (env.TURNSTILE_SECRET_KEY || '').trim();

  if (!secret) {
    if (mode === 'DEMO_MODE') {
      return { ok: true, status: 'bypassed_demo' };
    }
    return { ok: false, status: 'not_configured', reason: 'TURNSTILE_SECRET_KEY_NOT_CONFIGURED' };
  }

  const token = String(input.token || '').trim();
  if (!token) {
    return { ok: false, status: 'failed', reason: 'MISSING_TURNSTILE_TOKEN' };
  }

  try {
    const form = new URLSearchParams();
    form.set('secret', secret);
    form.set('response', token);
    if (input.remoteIp) form.set('remoteip', input.remoteIp);
    const resp = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: form.toString(),
      signal: AbortSignal.timeout(6000),
    });
    const data = (await resp.json().catch(() => ({}))) as { success?: boolean; 'error-codes'?: string[] };
    if (data.success) {
      return { ok: true, status: 'verified' };
    }
    return {
      ok: false,
      status: 'failed',
      reason: Array.isArray(data['error-codes']) ? data['error-codes'].join(',') : 'VERIFICATION_FAILED',
    };
  } catch {
    return { ok: false, status: 'failed', reason: 'TURNSTILE_UPSTREAM_ERROR' };
  }
}
