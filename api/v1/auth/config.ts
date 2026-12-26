import type { IncomingMessage, ServerResponse } from 'http';
import { getSupabasePublicConfig } from '../../_shared/supabaseAdapter.js';
import { applySecurityHeaders, getAppMode } from '../../_shared/security.js';

export default function handler(req: IncomingMessage, res: ServerResponse) {
  applySecurityHeaders(res);
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.setHeader('Pragma', 'no-cache');

  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return;
  }

  if (req.method && req.method !== 'GET' && req.method !== 'HEAD') {
    res.statusCode = 405;
    res.end(JSON.stringify({ error: 'Method not allowed. Use GET.' }));
    return;
  }

  const mode = getAppMode();
  const supabase = getSupabasePublicConfig();
  const turnstileSiteKey = (process.env.TURNSTILE_SITE_KEY || '').trim() || null;
  res.statusCode = 200;
  res.end(
    JSON.stringify({
      mode,
      supabaseConfigured: supabase.configured,
      supabaseUrl: supabase.url,
      googleOAuthEnabled: supabase.googleOAuthEnabled,
      turnstileEnabled: Boolean(turnstileSiteKey && (process.env.TURNSTILE_SECRET_KEY || '').trim()),
      turnstileSiteKey,
      demoRoleSwitchAllowed:
        mode === 'DEMO_MODE' && (process.env.FEATURE_DEMO_ROLE_SWITCH || 'true').toLowerCase() === 'true',
      allowDemoFallback: mode === 'DEMO_MODE',
      livePaymentsEnabled: false,
    })
  );
}
