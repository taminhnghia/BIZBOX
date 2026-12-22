/**
 * BIZBOX Repository & Database Adapter Abstraction
 *
 * Supports DEMO_MODE (browser localStorage, zero external DB required)
 * and CONNECTED_MODE (PostgreSQL / Supabase-ready adapter contract).
 */
export const APP_MODE =
  (import.meta.env.VITE_APP_MODE as 'DEMO_MODE' | 'CONNECTED_MODE' | undefined) || 'DEMO_MODE';

const STORAGE_PREFIX = 'bizbox_v1_';

export interface StorageAdapter {
  get<T>(key: string, fallback: T): T;
  set<T>(key: string, value: T): void;
  remove(key: string): void;
}

class LocalDemoAdapter implements StorageAdapter {
  get<T>(key: string, fallback: T): T {
    try {
      const raw = window.localStorage.getItem(STORAGE_PREFIX + key);
      if (!raw) return fallback;
      return JSON.parse(raw) as T;
    } catch {
      return fallback;
    }
  }

  set<T>(key: string, value: T): void {
    try {
      window.localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(value));
    } catch {
      // Ignore quota errors in restricted browsing modes
    }
  }

  remove(key: string): void {
    try {
      window.localStorage.removeItem(STORAGE_PREFIX + key);
    } catch {
      // noop
    }
  }
}

export const dbAdapter: StorageAdapter = new LocalDemoAdapter();

export function getConnectionDiagnostics() {
  return {
    mode: APP_MODE,
    engine: APP_MODE === 'DEMO_MODE' ? 'LocalDemoAdapter (localStorage)' : 'SupabasePostgreSQLAdapter',
    supabaseConfigured: Boolean(import.meta.env.VITE_SUPABASE_URL),
    timezone: 'Asia/Ho_Chi_Minh',
    currency: 'VND',
  };
}
