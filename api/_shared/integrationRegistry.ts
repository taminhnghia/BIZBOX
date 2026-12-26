/**
 * BIZBOX 360 V14.0 — Integration Control Center Registry
 *
 * Covers all 16 platform services + 9 NEXO ecosystem connectors.
 * NEVER exposes raw secret values — reports ONLY presence/missing variable names.
 */
import { resolveRuntimeMode, type RuntimeEnvironmentMode } from './env.js';
import { getPayosConfig } from './payosAdapter.js';
import { getEmailConfig } from './emailAdapter.js';
import { testSupabaseHealth } from './supabaseAdapter.js';
import { ECOSYSTEM_ADAPTERS_SERVER } from './platformInfo.js';

export type IntegrationStatus =
  | 'not_configured'
  | 'configured'
  | 'verification_pending'
  | 'connected'
  | 'connection_failed'
  | 'disabled'
  | 'restricted';

export type CanonicalIntegrationStatus =
  | 'NOT_CONFIGURED'
  | 'CONFIGURED'
  | 'CONNECTED'
  | 'CONNECTION_FAILED'
  | 'DISABLED';

export type V19IntegrationStatus =
  | 'NOT_CONFIGURED'
  | 'CONFIGURED_UNVERIFIED'
  | 'CONNECTED'
  | 'DEGRADED'
  | 'FAILED'
  | 'DISABLED';

export function toCanonicalIntegrationStatus(status: IntegrationStatus): CanonicalIntegrationStatus {
  switch (status) {
    case 'connected':
      return 'CONNECTED';
    case 'connection_failed':
      return 'CONNECTION_FAILED';
    case 'disabled':
    case 'restricted':
      return 'DISABLED';
    case 'configured':
    case 'verification_pending':
      return 'CONFIGURED';
    default:
      return 'NOT_CONFIGURED';
  }
}

export function toV19IntegrationStatus(status: IntegrationStatus): V19IntegrationStatus {
  switch (status) {
    case 'connected':
      return 'CONNECTED';
    case 'connection_failed':
      return 'FAILED';
    case 'disabled':
    case 'restricted':
      return 'DISABLED';
    case 'configured':
    case 'verification_pending':
      return 'CONFIGURED_UNVERIFIED';
    default:
      return 'NOT_CONFIGURED';
  }
}

export interface IntegrationServiceCard {
  key: string;
  name: string;
  category: 'platform' | 'payment' | 'messaging' | 'ai' | 'security' | 'observability' | 'automation' | 'ecosystem';
  purpose: string;
  status: IntegrationStatus;
  canonicalStatus: CanonicalIntegrationStatus;
  v19Status: V19IntegrationStatus;
  environment: RuntimeEnvironmentMode;
  requiredVariables: string[];
  missingVariables: string[];
  capabilities: string[];
  docFile: string;
  mandatoryForProduction: boolean;
  envScope: 'server_only' | 'mixed' | 'client_public';
  enabled: boolean;
  lastVerifiedAt: string | null;
  lastError: string | null;
  lastFailure: string | null;
}

function getMissing(vars: string[], env: NodeJS.ProcessEnv): string[] {
  return vars.filter((v) => !(env[v] || '').trim());
}

export function buildIntegrationRegistry(env: NodeJS.ProcessEnv = process.env): IntegrationServiceCard[] {
  const { mode } = resolveRuntimeMode(env);
  const payos = getPayosConfig(env);
  const email = getEmailConfig(env);

  const mkCard = (def: {
    key: string;
    name: string;
    category: IntegrationServiceCard['category'];
    purpose: string;
    requiredVariables: string[];
    capabilities: string[];
    docFile: string;
    mandatoryForProduction: boolean;
    disabledReason?: boolean;
    restricted?: boolean;
  }): IntegrationServiceCard => {
    const missing = getMissing(def.requiredVariables, env);
    // Never mark CONNECTED solely because environment variables exist; require live probe.
    let status: IntegrationStatus = missing.length === 0 ? 'configured' : 'not_configured';
    if (def.restricted) status = 'restricted';
    else if (def.disabledReason) status = 'disabled';
    else if (missing.length === 0) status = 'verification_pending';
    const hasClientVar = def.requiredVariables.some((v) => v.startsWith('VITE_'));
    const hasServerVar = def.requiredVariables.some((v) => !v.startsWith('VITE_'));
    const envScope: IntegrationServiceCard['envScope'] =
      hasClientVar && hasServerVar ? 'mixed' : hasClientVar ? 'client_public' : 'server_only';
    const enabled = status !== 'disabled' && status !== 'restricted';
    return {
      key: def.key,
      name: def.name,
      category: def.category,
      purpose: def.purpose,
      status,
      canonicalStatus: toCanonicalIntegrationStatus(status),
      v19Status: toV19IntegrationStatus(status),
      environment: mode,
      requiredVariables: def.requiredVariables,
      missingVariables: missing,
      capabilities: def.capabilities,
      docFile: def.docFile,
      mandatoryForProduction: def.mandatoryForProduction,
      envScope,
      enabled,
      lastVerifiedAt: null,
      lastError: null,
      lastFailure: null,
    };
  };

  const platformCards: IntegrationServiceCard[] = [
    mkCard({
      key: 'supabase-database',
      name: 'Supabase Database (PostgreSQL)',
      category: 'platform',
      purpose: 'Persistent relational database with RLS tenant isolation',
      requiredVariables: ['DATABASE_URL', 'SUPABASE_URL', 'SUPABASE_SERVICE_ROLE_KEY'],
      capabilities: ['uuid_schema', 'row_level_security', 'append_only_audit'],
      docFile: 'SUPABASE_SETUP_GUIDE.md',
      mandatoryForProduction: true,
    }),
    mkCard({
      key: 'supabase-auth',
      name: 'Supabase Auth',
      category: 'platform',
      purpose: 'Email/password, recovery, verification, Google OAuth, MFA',
      requiredVariables: ['SUPABASE_URL', 'SUPABASE_ANON_KEY', 'VITE_SUPABASE_URL', 'VITE_SUPABASE_ANON_KEY'],
      capabilities: ['email_password', 'password_reset', 'google_oauth', 'jwt_sessions'],
      docFile: 'SUPABASE_SETUP_GUIDE.md',
      mandatoryForProduction: true,
    }),
    mkCard({
      key: 'supabase-storage',
      name: 'Supabase Storage',
      category: 'platform',
      purpose: 'Public media & private signed verification/financial buckets',
      requiredVariables: ['SUPABASE_URL', 'SUPABASE_SERVICE_ROLE_KEY'],
      capabilities: ['public_media', 'private_signed_urls', 'mime_size_validation'],
      docFile: 'SUPABASE_SETUP_GUIDE.md',
      mandatoryForProduction: true,
    }),
    mkCard({
      key: 'supabase-realtime',
      name: 'Supabase Realtime',
      category: 'platform',
      purpose: 'Live notifications, messages, and booking updates',
      requiredVariables: ['VITE_SUPABASE_URL', 'VITE_SUPABASE_ANON_KEY'],
      capabilities: ['notifications', 'inbox_updates'],
      docFile: 'SUPABASE_SETUP_GUIDE.md',
      mandatoryForProduction: false,
    }),
    mkCard({
      key: 'payos',
      name: 'PayOS',
      category: 'payment',
      purpose: 'Server-verified Vietnam payment links and HMAC webhooks',
      requiredVariables: ['PAYOS_CLIENT_ID', 'PAYOS_API_KEY', 'PAYOS_CHECKSUM_KEY', 'PAYOS_RETURN_URL', 'PAYOS_CANCEL_URL'],
      capabilities: ['payment_link', 'webhook_hmac', 'idempotent_reconciliation'],
      docFile: 'PAYOS_SETUP_GUIDE.md',
      mandatoryForProduction: false,
      restricted: !payos.liveEnabled && payos.configured,
    }),
    mkCard({
      key: 'resend',
      name: 'Resend',
      category: 'messaging',
      purpose: 'Transactional multilingual email delivery via REST API',
      requiredVariables: ['RESEND_API_KEY', 'EMAIL_FROM'],
      capabilities: ['13_templates', '5_languages', 'delivery_status'],
      docFile: 'EMAIL_SETUP_GUIDE.md',
      mandatoryForProduction: false,
      disabledReason: email.provider === 'smtp',
    }),
    mkCard({
      key: 'smtp',
      name: 'SMTP Relay',
      category: 'messaging',
      purpose: 'Alternative SMTP mail relay configuration',
      requiredVariables: ['SMTP_HOST', 'SMTP_PORT', 'SMTP_USER', 'SMTP_PASSWORD', 'EMAIL_FROM'],
      capabilities: ['smtp_relay', 'fallback_config'],
      docFile: 'EMAIL_SETUP_GUIDE.md',
      mandatoryForProduction: false,
      disabledReason: email.provider === 'resend',
    }),
    mkCard({
      key: 'gemini',
      name: 'Gemini AI',
      category: 'ai',
      purpose: 'Server-side multilingual business assistant & procurement parser',
      requiredVariables: ['GEMINI_API_KEY', 'GEMINI_MODEL'],
      capabilities: ['multilingual_assist', 'structured_json', 'deterministic_fallback'],
      docFile: 'GEMINI_SETUP_GUIDE.md',
      mandatoryForProduction: false,
      disabledReason: (env.AI_ENABLED || 'false').toLowerCase() !== 'true',
    }),
    mkCard({
      key: 'google-oauth',
      name: 'Google OAuth',
      category: 'platform',
      purpose: 'Single sign-on via Supabase Auth callback',
      requiredVariables: ['GOOGLE_OAUTH_CLIENT_ID', 'GOOGLE_OAUTH_CLIENT_SECRET'],
      capabilities: ['sso_login', 'callback_handling'],
      docFile: 'GOOGLE_OAUTH_SETUP_GUIDE.md',
      mandatoryForProduction: false,
    }),
    mkCard({
      key: 'map-provider',
      name: 'Map Provider (Leaflet / OpenStreetMap)',
      category: 'platform',
      purpose: 'Interactive office & supplier discovery maps with fallback',
      requiredVariables: ['VITE_MAP_TILE_URL'],
      capabilities: ['leaflet_map', 'attribution_compliant', 'fallback_list'],
      docFile: 'MAP_PROVIDER_SETUP_GUIDE.md',
      mandatoryForProduction: false,
    }),
    mkCard({
      key: 'turnstile',
      name: 'Cloudflare Turnstile',
      category: 'security',
      purpose: 'Bot protection for public registration, RFQ, and contact forms',
      requiredVariables: ['TURNSTILE_SITE_KEY', 'TURNSTILE_SECRET_KEY'],
      capabilities: ['bot_verification', 'fail_closed_prod'],
      docFile: 'SECURITY_SERVICES_SETUP_GUIDE.md',
      mandatoryForProduction: false,
    }),
    mkCard({
      key: 'sentry',
      name: 'Sentry',
      category: 'observability',
      purpose: 'Error tracking with sensitive data redaction',
      requiredVariables: ['SENTRY_DSN'],
      capabilities: ['error_tracking', 'pii_redaction'],
      docFile: 'SECURITY_SERVICES_SETUP_GUIDE.md',
      mandatoryForProduction: false,
    }),
    mkCard({
      key: 'google-analytics',
      name: 'Google Analytics',
      category: 'observability',
      purpose: 'Consent-gated aggregate traffic analytics',
      requiredVariables: ['VITE_GA_MEASUREMENT_ID'],
      capabilities: ['consent_gated', 'aggregate_metrics'],
      docFile: 'SECURITY_SERVICES_SETUP_GUIDE.md',
      mandatoryForProduction: false,
    }),
    mkCard({
      key: 'upstash',
      name: 'Upstash Redis',
      category: 'security',
      purpose: 'Distributed rate limiting and replay guard for serverless',
      requiredVariables: ['UPSTASH_REDIS_REST_URL', 'UPSTASH_REDIS_REST_TOKEN'],
      capabilities: ['distributed_rate_limit', 'replay_cache'],
      docFile: 'SECURITY_SERVICES_SETUP_GUIDE.md',
      mandatoryForProduction: false,
    }),
    mkCard({
      key: 'n8n',
      name: 'n8n Automation',
      category: 'automation',
      purpose: 'Optional signed webhook automation workflows',
      requiredVariables: ['N8N_WEBHOOK_URL', 'N8N_WEBHOOK_SECRET'],
      capabilities: ['signed_webhooks', 'workflow_triggers'],
      docFile: 'ECOSYSTEM_API_SETUP_GUIDE.md',
      mandatoryForProduction: false,
    }),
    mkCard({
      key: 'nexo-ecosystem',
      name: 'NEXO Ecosystem Hub',
      category: 'ecosystem',
      purpose: 'Coordinated adapters for 9 ecosystem partner services',
      requiredVariables: ['NEXO_ERP_API_URL'],
      capabilities: ['versioned_contracts', 'idempotency', 'webhook_hmac'],
      docFile: 'ECOSYSTEM_API_SETUP_GUIDE.md',
      mandatoryForProduction: false,
      restricted: (env.FEATURE_LIVE_ECOSYSTEM_SYNC || 'false').toLowerCase() !== 'true',
    }),
  ];

  const nexoCards: IntegrationServiceCard[] = ECOSYSTEM_ADAPTERS_SERVER.map((a) =>
    mkCard({
      key: a.id,
      name: a.name,
      category: 'ecosystem',
      purpose: 'Versioned ecosystem connector contract (unverified until live test)',
      requiredVariables: [a.requiredEnv],
      capabilities: ['org_sync_contract', 'webhook_hmac', 'retry_policy'],
      docFile: 'ECOSYSTEM_API_SETUP_GUIDE.md',
      mandatoryForProduction: false,
      restricted: true,
    })
  );

  return [...platformCards, ...nexoCards];
}

export async function testIntegrationConnection(
  serviceKey: string,
  env: NodeJS.ProcessEnv = process.env
): Promise<{
  serviceKey: string;
  ok: boolean;
  status: IntegrationStatus;
  message: string;
  testedAt: string;
  nonDestructive: true;
}> {
  const testedAt = new Date().toISOString();
  const registry = buildIntegrationRegistry(env);
  const card = registry.find((c) => c.key === serviceKey);
  if (!card) {
    return {
      serviceKey,
      ok: false,
      status: 'connection_failed',
      message: 'Unknown integration service key.',
      testedAt,
      nonDestructive: true,
    };
  }
  if (serviceKey.startsWith('supabase-')) {
    const res = await testSupabaseHealth(env);
    return { serviceKey, ok: res.ok, status: res.status, message: res.message, testedAt, nonDestructive: true };
  }
  if (card.missingVariables.length > 0) {
    return {
      serviceKey,
      ok: false,
      status: 'not_configured',
      message: `Missing required configuration: ${card.missingVariables.join(', ')}`,
      testedAt,
      nonDestructive: true,
    };
  }
  if (card.status === 'disabled' || card.status === 'restricted') {
    return {
      serviceKey,
      ok: false,
      status: card.status,
      message: `Service is currently ${card.status}; enable its feature flag after verification.`,
      testedAt,
      nonDestructive: true,
    };
  }
  return {
    serviceKey,
    ok: false,
    status: 'verification_pending',
    message: 'Variables are present; live handshake requires owner authorization in CONNECTED_STAGING.',
    testedAt,
    nonDestructive: true,
  };
}
