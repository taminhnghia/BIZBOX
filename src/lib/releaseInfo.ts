/**
 * BIZBOX 360 — Single Source of Truth for Release Version & Build Metadata
 * Shared safely between Frontend (Vite) and Backend (Vercel Serverless / Express).
 */

export const BIZBOX_VERSION_CORE = '22.3.1';
export const BIZBOX_RELEASE_LABEL = 'V22.3.1';
export const BIZBOX_MIGRATIONS_COUNT = 12;

export type BizboxRuntimeMode = 'DEMO_MODE' | 'CONNECTED_STAGING' | 'PRODUCTION_MODE';

export function resolveReleaseVersionString(mode: BizboxRuntimeMode): string {
  if (mode === 'PRODUCTION_MODE') return BIZBOX_VERSION_CORE;
  if (mode === 'CONNECTED_STAGING') return `${BIZBOX_VERSION_CORE}-staging`;
  return `${BIZBOX_VERSION_CORE}-demo`;
}

export function getClientBuildVersion(): string {
  return BIZBOX_VERSION_CORE;
}
