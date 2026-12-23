/**
 * BIZBOX 360 V12.0 — Centralized Environment Validation (Phases 181–185)
 *
 * Supported runtime modes:
 * - DEMO_MODE: Zero-credential public demonstration (default). Local/in-memory adapters allowed.
 * - CONNECTED_STAGING: Connected staging environment with Supabase PostgreSQL & strict auth.
 * - PRODUCTION_MODE: Commercial production mode. Fails startup if mandatory config is missing.
 *                    NEVER silently falls back to demo data.
 */

export type RuntimeEnvironmentMode = 'DEMO_MODE' | 'CONNECTED_STAGING' | 'PRODUCTION_MODE';

export const COMMERCIAL_FEATURE_FLAG_KEYS = [
  'LIVE_PAYMENTS',
  'REAL_SETTLEMENT',
  'REAL_SUBSCRIPTIONS',
  'LIVE_INVOICING',
  'LIVE_ECOSYSTEM_SYNC',
  'REAL_CUSTOMER_DATA',
  'PUBLIC_COMMERCIAL_LISTINGS',
  'LIVE_BROKER_PAYOUTS',
  'LIVE_DONATIONS',
  'LIVE_FUND_DISBURSEMENTS',
  'LIVE_REWARD_REDEMPTION',
  'LIVE_EVENT_PAYMENTS',
  'PUBLIC_IMPACT_RANKINGS',
] as const;

export type CommercialFeatureFlagKey = (typeof COMMERCIAL_FEATURE_FLAG_KEYS)[number];

export interface EnvValidationResult {
  mode: RuntimeEnvironmentMode;
  valid: boolean;
  allowDemoFallback: boolean;
  databaseConfigured: boolean;
  authSigningConfigured: boolean;
  missingRequired: string[];
  warnings: string[];
  featureFlags: Record<CommercialFeatureFlagKey, boolean>;
}

export function resolveRuntimeMode(env: NodeJS.ProcessEnv = process.env): {
  mode: RuntimeEnvironmentMode;
  deprecatedAliasUsed: boolean;
} {
  const raw = (env.APP_MODE || 'DEMO_MODE').trim().toUpperCase();
  if (raw === 'PRODUCTION_MODE') return { mode: 'PRODUCTION_MODE', deprecatedAliasUsed: false };
  if (raw === 'CONNECTED_STAGING') return { mode: 'CONNECTED_STAGING', deprecatedAliasUsed: false };
  if (raw === 'CONNECTED_MODE') return { mode: 'CONNECTED_STAGING', deprecatedAliasUsed: true };
  return { mode: 'DEMO_MODE', deprecatedAliasUsed: false };
}

export function readFeatureFlags(
  mode: RuntimeEnvironmentMode,
  env: NodeJS.ProcessEnv = process.env
): Record<CommercialFeatureFlagKey, boolean> {
  const flags = {} as Record<CommercialFeatureFlagKey, boolean>;
  for (const key of COMMERCIAL_FEATURE_FLAG_KEYS) {
    const raw = (env[`FEATURE_${key}`] || 'false').trim().toLowerCase();
    // In DEMO_MODE, all commercial feature flags are strictly locked to false
    flags[key] = mode !== 'DEMO_MODE' && raw === 'true';
  }
  return flags;
}

export function validateEnvironment(env: NodeJS.ProcessEnv = process.env): EnvValidationResult {
  const { mode, deprecatedAliasUsed } = resolveRuntimeMode(env);
  const missingRequired: string[] = [];
  const warnings: string[] = [];

  if (deprecatedAliasUsed) {
    warnings.push('APP_MODE=CONNECTED_MODE is deprecated in V12.0; use CONNECTED_STAGING or PRODUCTION_MODE.');
  }

  const dbUrl = (env.DATABASE_URL || '').trim();
  const stagingDbUrl = (env.STAGING_DATABASE_URL || '').trim();
  const supabaseUrl = (env.SUPABASE_URL || '').trim();
  const supabaseServiceKey = (env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  const signingKey = (env.SESSION_SIGNING_KEY || '').trim();
  const appUrl = (env.APP_URL || '').trim();

  const databaseConfigured = Boolean(
    (mode === 'CONNECTED_STAGING' ? stagingDbUrl || dbUrl : dbUrl) ||
      (supabaseUrl && supabaseServiceKey)
  );
  const authSigningConfigured = signingKey.length >= 32;
  const featureFlags = readFeatureFlags(mode, env);

  if (mode === 'DEMO_MODE') {
    if (!authSigningConfigured) {
      warnings.push('DEMO_MODE uses an ephemeral in-memory session signing secret (safe for demo only).');
    }
    for (const key of COMMERCIAL_FEATURE_FLAG_KEYS) {
      if ((env[`FEATURE_${key}`] || 'false').trim().toLowerCase() === 'true') {
        warnings.push(`FEATURE_${key} requested true in DEMO_MODE but remains locked to false.`);
      }
    }
  } else if (mode === 'CONNECTED_STAGING') {
    if (!databaseConfigured) {
      missingRequired.push('STAGING_DATABASE_URL or DATABASE_URL or (SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY)');
    }
    if (!authSigningConfigured) {
      missingRequired.push('SESSION_SIGNING_KEY (min 32 characters)');
    }
    if (!appUrl) {
      warnings.push('APP_URL is unset; defaulting callback/origin checks to strict host match.');
    }
  } else if (mode === 'PRODUCTION_MODE') {
    if (!databaseConfigured) {
      missingRequired.push('DATABASE_URL or (SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY)');
    }
    if (!authSigningConfigured) {
      missingRequired.push('SESSION_SIGNING_KEY (min 32 characters)');
    }
    if (!appUrl || !appUrl.startsWith('https://')) {
      missingRequired.push('APP_URL (must use https:// in PRODUCTION_MODE)');
    }
    if ((env.FEATURE_DEMO_ROLE_SWITCH || 'false').trim().toLowerCase() === 'true') {
      missingRequired.push('FEATURE_DEMO_ROLE_SWITCH must be false in PRODUCTION_MODE');
    }
    if ((env.FEATURE_ALLOW_DEMO_FALLBACK || 'false').trim().toLowerCase() === 'true') {
      missingRequired.push('FEATURE_ALLOW_DEMO_FALLBACK must be false in PRODUCTION_MODE');
    }
  }

  return {
    mode,
    valid: missingRequired.length === 0,
    allowDemoFallback: mode === 'DEMO_MODE',
    databaseConfigured,
    authSigningConfigured,
    missingRequired,
    warnings,
    featureFlags,
  };
}

/**
 * Fail-fast startup guard.
 * In PRODUCTION_MODE, refuses to boot when mandatory configuration is missing.
 */
export function assertStartupEnvironment(env: NodeJS.ProcessEnv = process.env): EnvValidationResult {
  const result = validateEnvironment(env);
  if (result.mode === 'PRODUCTION_MODE' && !result.valid) {
    throw new Error(
      `[BIZBOX V12 FATAL] PRODUCTION_MODE startup blocked due to missing/invalid configuration: ${result.missingRequired.join('; ')}`
    );
  }
  return result;
}
