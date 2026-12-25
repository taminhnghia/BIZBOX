/**
 * BIZBOX 360 V14.0 — Server-Side Supabase Adapter (Database, Auth, Storage, Realtime)
 *
 * Uses official Supabase REST APIs directly via fetch (no extra heavyweight SDK
 * required until credentials are configured). Never exposes SUPABASE_SERVICE_ROLE_KEY
 * to the browser. Fails cleanly when unconfigured.
 */

export interface SupabasePublicConfig {
  configured: boolean;
  url: string | null;
  anonKeyConfigured: boolean;
  googleOAuthEnabled: boolean;
  realtimeEnabled: boolean;
}

export interface StorageBucketSpec {
  bucket: string;
  public: boolean;
  maxSizeBytes: number;
  allowedMimeTypes: string[];
  purpose: string;
}

export const SUPABASE_STORAGE_BUCKETS: StorageBucketSpec[] = [
  {
    bucket: 'public-product-media',
    public: true,
    maxSizeBytes: 5 * 1024 * 1024,
    allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp'],
    purpose: 'Product images, company logos, cover banners, office & service photos, event media',
  },
  {
    bucket: 'private-verification-docs',
    public: false,
    maxSizeBytes: 10 * 1024 * 1024,
    allowedMimeTypes: ['application/pdf', 'image/jpeg', 'image/png'],
    purpose: 'Business verification certificates and supporting compliance evidence (signed URLs only)',
  },
  {
    bucket: 'private-financial-docs',
    public: false,
    maxSizeBytes: 15 * 1024 * 1024,
    allowedMimeTypes: ['application/pdf', 'image/jpeg', 'image/png'],
    purpose: 'Contracts, invoices, payment proofs, and refund evidence (signed URLs only)',
  },
];

export function getSupabasePublicConfig(env: NodeJS.ProcessEnv = process.env): SupabasePublicConfig {
  const url = (env.SUPABASE_URL || env.VITE_SUPABASE_URL || '').trim().replace(/\/+$/, '');
  const anonKey = (env.SUPABASE_ANON_KEY || env.VITE_SUPABASE_ANON_KEY || '').trim();
  const googleClientId = (env.GOOGLE_OAUTH_CLIENT_ID || '').trim();
  return {
    configured: Boolean(url && anonKey),
    url: url ? url : null,
    anonKeyConfigured: Boolean(anonKey),
    googleOAuthEnabled: Boolean(url && anonKey && googleClientId),
    realtimeEnabled: Boolean(url && anonKey),
  };
}

export function validateStorageUploadPolicy(input: {
  bucket: string;
  mimeType: string;
  sizeBytes: number;
  filename: string;
}): { ok: boolean; status: number; error?: string; bucketSpec?: StorageBucketSpec; sanitizedName?: string } {
  const spec = SUPABASE_STORAGE_BUCKETS.find((b) => b.bucket === input.bucket);
  if (!spec) {
    return { ok: false, status: 400, error: 'Invalid storage bucket.' };
  }
  const mime = (input.mimeType || '').trim().toLowerCase();
  if (!spec.allowedMimeTypes.includes(mime)) {
    return {
      ok: false,
      status: 415,
      error: `MIME type "${mime}" is not permitted in bucket "${spec.bucket}".`,
    };
  }
  if (!Number.isFinite(input.sizeBytes) || input.sizeBytes <= 0 || input.sizeBytes > spec.maxSizeBytes) {
    return {
      ok: false,
      status: 413,
      error: `File size must be between 1 byte and ${spec.maxSizeBytes} bytes.`,
    };
  }
  const cleanName = String(input.filename || 'upload')
    .replace(/[^a-zA-Z0-9._-]/g, '_')
    .replace(/\.{2,}/g, '.')
    .slice(0, 120);
  if (!cleanName || cleanName.startsWith('.')) {
    return { ok: false, status: 400, error: 'Invalid filename.' };
  }
  return { ok: true, status: 200, bucketSpec: spec, sanitizedName: cleanName };
}

export async function createSupabaseSignedReadUrl(input: {
  bucket: string;
  objectPath: string;
  expiresInSeconds?: number;
  env?: NodeJS.ProcessEnv;
}): Promise<{ ok: boolean; signedUrl?: string; error?: string }> {
  const env = input.env ?? process.env;
  const url = (env.SUPABASE_URL || '').trim().replace(/\/+$/, '');
  const serviceKey = (env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  if (!url || !serviceKey) {
    return { ok: false, error: 'SUPABASE_NOT_CONFIGURED' };
  }
  if (input.objectPath.includes('..') || input.objectPath.startsWith('/')) {
    return { ok: false, error: 'INVALID_OBJECT_PATH' };
  }
  const expiresIn = Math.max(60, Math.min(3600, input.expiresInSeconds ?? 300));
  const endpoint = `${url}/storage/v1/object/sign/${encodeURIComponent(input.bucket)}/${input.objectPath
    .split('/')
    .map(encodeURIComponent)
    .join('/')}`;
  const resp = await fetch(endpoint, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${serviceKey}`,
      apikey: serviceKey,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ expiresIn }),
    signal: AbortSignal.timeout(8000),
  });
  if (!resp.ok) {
    return { ok: false, error: `SUPABASE_STORAGE_HTTP_${resp.status}` };
  }
  const data = (await resp.json()) as { signedURL?: string };
  if (!data.signedURL) {
    return { ok: false, error: 'SIGNED_URL_MISSING' };
  }
  return { ok: true, signedUrl: `${url}/storage/v1${data.signedURL}` };
}

export async function testSupabaseHealth(env: NodeJS.ProcessEnv = process.env): Promise<{
  ok: boolean;
  status: 'not_configured' | 'connected' | 'connection_failed';
  message: string;
}> {
  const url = (env.SUPABASE_URL || '').trim().replace(/\/+$/, '');
  const anonKey = (env.SUPABASE_ANON_KEY || '').trim();
  if (!url || !anonKey) {
    return { ok: false, status: 'not_configured', message: 'Missing SUPABASE_URL or SUPABASE_ANON_KEY.' };
  }
  try {
    const resp = await fetch(`${url}/auth/v1/health`, {
      method: 'GET',
      headers: { apikey: anonKey },
      signal: AbortSignal.timeout(6000),
    });
    if (resp.ok) {
      return { ok: true, status: 'connected', message: 'Supabase Auth health endpoint responded HTTP 200.' };
    }
    return { ok: false, status: 'connection_failed', message: `Supabase Auth health returned HTTP ${resp.status}.` };
  } catch (err) {
    return {
      ok: false,
      status: 'connection_failed',
      message: err instanceof Error ? err.message : 'Connection failed.',
    };
  }
}
