import type { IncomingMessage, ServerResponse } from 'http';
import { getSupabasePublicConfig } from '../../_shared/supabaseAdapter.js';
import { applySecurityHeaders, getAppMode } from '../../_shared/security.js';

export default function handler(_req: IncomingMessage, res: ServerResponse) {
  applySecurityHeaders(res);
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
      demoRoleSwitchAllowed: mode === 'DEMO_MODE' && (process.env.FEATURE_DEMO_ROLE_SWITCH || 'true').toLowerCase() === 'true',
    })
  );
}
