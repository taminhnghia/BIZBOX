/**
 * BIZBOX V20 — Single Source of Truth for Browser Runtime Mode
 *
 * Strictly distinguishes:
 * - DEMO_MODE: Zero-credential public sandbox (LocalDemoAdapter allowed).
 * - CONNECTED_STAGING: Connected Supabase staging environment (no demo fallback).
 * - PRODUCTION_MODE: Live commercial production environment (no demo fallback,
 *                    no localStorage business records, fail-closed auth & RBAC).
 *
 * Fail-closed rule: if either VITE_APP_MODE or the server /api/v1/auth/config
 * reports a stricter mode (CONNECTED_STAGING or PRODUCTION_MODE), the client
 * locks into that stricter mode and NEVER relaxes back to DEMO_MODE.
 */

export type ClientRuntimeMode = 'DEMO_MODE' | 'CONNECTED_STAGING' | 'PRODUCTION_MODE';

const MODE_STRICTNESS: Record<ClientRuntimeMode, number> = {
  DEMO_MODE: 0,
  CONNECTED_STAGING: 1,
  PRODUCTION_MODE: 2,
};

function parseRawMode(raw: unknown): ClientRuntimeMode | null {
  const val = String(raw || '').trim().toUpperCase();
  if (val === 'PRODUCTION_MODE') return 'PRODUCTION_MODE';
  if (val === 'CONNECTED_STAGING' || val === 'CONNECTED_MODE') return 'CONNECTED_STAGING';
  if (val === 'DEMO_MODE') return 'DEMO_MODE';
  return null;
}

export function resolveEnvClientMode(): ClientRuntimeMode {
  const parsed = parseRawMode(import.meta.env?.VITE_APP_MODE);
  if (parsed) return parsed;
  // Safe default for local Vite dev without env vars; production deployments set VITE_APP_MODE=PRODUCTION_MODE.
  return 'DEMO_MODE';
}

let serverLockedMode: ClientRuntimeMode | null = null;

export function lockRuntimeModeFromServer(mode: ClientRuntimeMode): ClientRuntimeMode {
  const envMode = resolveEnvClientMode();
  const candidate = parseRawMode(mode) ?? 'PRODUCTION_MODE';
  // Fail-closed: pick the stricter mode between client env and server config.
  const next = MODE_STRICTNESS[candidate] >= MODE_STRICTNESS[envMode] ? candidate : envMode;
  if (!serverLockedMode || MODE_STRICTNESS[next] > MODE_STRICTNESS[serverLockedMode]) {
    serverLockedMode = next;
  }
  return serverLockedMode;
}

export function getEffectiveRuntimeMode(): ClientRuntimeMode {
  const envMode = resolveEnvClientMode();
  if (!serverLockedMode) return envMode;
  return MODE_STRICTNESS[serverLockedMode] >= MODE_STRICTNESS[envMode] ? serverLockedMode : envMode;
}

export const CLIENT_APP_MODE: ClientRuntimeMode = resolveEnvClientMode();

export function isDemoMode(): boolean {
  return getEffectiveRuntimeMode() === 'DEMO_MODE';
}

export function isConnectedMode(): boolean {
  return getEffectiveRuntimeMode() !== 'DEMO_MODE';
}

export function isProductionMode(): boolean {
  return getEffectiveRuntimeMode() === 'PRODUCTION_MODE';
}

export function allowDemoData(): boolean {
  return isDemoMode();
}

export function allowDemoRoleSwitch(): boolean {
  return isDemoMode();
}

/**
 * BIZBOX V21.1 Live Pilot Production:
 * Allows showing the clearly-tagged sample catalog (is_demo) alongside real
 * Supabase data during Live Pilot so every module is fully explorable.
 * Auth, RBAC, tenant memberships, orders, and PayOS payments NEVER use demo data
 * outside DEMO_MODE. Set VITE_SHOW_DEMO_PILOT_DATA=false after TIM Reset Demo.
 */
export function isPilotSampleCatalogEnabled(): boolean {
  if (isDemoMode()) return true;
  const flag = String(import.meta.env?.VITE_SHOW_DEMO_PILOT_DATA ?? 'true').trim().toLowerCase();
  return flag !== 'false' && flag !== '0';
}
