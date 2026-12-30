/**
 * BIZBOX 360 — Single Source of Truth for Release Version & Build Metadata
 * Shared safely between Frontend (Vite) and Backend (Vercel Serverless / Express).
 */

export const BIZBOX_VERSION_CORE = '26.2.0';
export const BIZBOX_RELEASE_LABEL = 'V26.2';
export const BIZBOX_MIGRATIONS_COUNT = 18;
/**
 * Additive UI/workspace release identifier (V26.3 Compact Workspace & Hardening).
 * Does NOT alter BIZBOX_VERSION_CORE / BIZBOX_RELEASE_LABEL / API readiness RPC contracts.
 */
export const BIZBOX_UI_RELEASE_LABEL = 'V26.3';
export const BIZBOX_DB_COMPAT_VERSION = 'V26.2';

export type BizboxRuntimeMode = 'DEMO_MODE' | 'CONNECTED_STAGING' | 'PRODUCTION_MODE';

export function resolveReleaseVersionString(mode: BizboxRuntimeMode): string {
  if (mode === 'PRODUCTION_MODE') return BIZBOX_VERSION_CORE;
  if (mode === 'CONNECTED_STAGING') return `${BIZBOX_VERSION_CORE}-staging`;
  return `${BIZBOX_VERSION_CORE}-demo`;
}

export function getClientBuildVersion(): string {
  return BIZBOX_VERSION_CORE;
}

export function resolveUiDisplayVersion(): string {
  return `${BIZBOX_UI_RELEASE_LABEL} (tương thích DB ${BIZBOX_DB_COMPAT_VERSION} · ${BIZBOX_MIGRATIONS_COUNT} bản di trú)`;
}
