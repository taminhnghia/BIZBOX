/**
 * BIZBOX V2.0 Repository & Database Adapter Abstraction
 *
 * Explicitly separates DEMO_MODE (LocalDemoAdapter) from CONNECTED_MODE.
 * Never falsely claims a live PostgreSQL/Supabase connection when unconfigured.
 */
export const APP_MODE: 'DEMO_MODE' | 'CONNECTED_MODE' =
  import.meta.env.VITE_APP_MODE === 'CONNECTED_MODE' ? 'CONNECTED_MODE' : 'DEMO_MODE';

export const DEMO_SCHEMA_VERSION = 2;
const STORAGE_PREFIX = 'bizbox_v2_';
const LEGACY_PREFIX = 'bizbox_v1_';
const VERSION_KEY = `${STORAGE_PREFIX}schema_version`;

export interface AdapterDiagnostics {
  requestedMode: 'DEMO_MODE' | 'CONNECTED_MODE';
  effectiveMode: 'DEMO_MODE';
  engine: 'LocalDemoAdapter';
  databaseConnected: false;
  connectedModeReady: boolean;
  warning?: string;
  schemaVersion: number;
  timezone: 'Asia/Ho_Chi_Minh';
  currency: 'VND';
  storageAvailable: boolean;
  lastQuotaError: boolean;
}

class LocalDemoAdapter {
  private lastQuotaError = false;
  private storageAvailable = true;

  constructor() {
    this.storageAvailable = this.checkStorage();
    if (this.storageAvailable) {
      this.migrateIfNeeded();
    }
  }

  private checkStorage(): boolean {
    try {
      const k = `${STORAGE_PREFIX}__probe__`;
      window.localStorage.setItem(k, '1');
      window.localStorage.removeItem(k);
      return true;
    } catch {
      return false;
    }
  }

  private migrateIfNeeded() {
    try {
      const current = Number(window.localStorage.getItem(VERSION_KEY) || '0');
      if (current < DEMO_SCHEMA_VERSION) {
        // Safely migrate recognized legacy v1 keys into v2 namespace
        const keysToMigrate = [
          'locale',
          'orgId',
          'role',
          'cart',
          'favs',
          'orders',
          'rfqs',
          'bookings',
          'rentals',
          'viewings',
          'groupBuys',
          'recurring',
          'assets',
          'policies',
          'flags',
          'audit',
          'partnerDraft',
        ];
        for (const key of keysToMigrate) {
          const oldVal = window.localStorage.getItem(LEGACY_PREFIX + key);
          if (oldVal !== null && window.localStorage.getItem(STORAGE_PREFIX + key) === null) {
            try {
              JSON.parse(oldVal);
              window.localStorage.setItem(STORAGE_PREFIX + key, oldVal);
            } catch {
              // Drop corrupted legacy entry safely
            }
          }
        }
        window.localStorage.setItem(VERSION_KEY, String(DEMO_SCHEMA_VERSION));
      }
    } catch {
      this.lastQuotaError = true;
    }
  }

  get<T>(key: string, fallback: T): T {
    if (!this.storageAvailable) return fallback;
    try {
      const raw = window.localStorage.getItem(STORAGE_PREFIX + key);
      if (!raw) return fallback;
      return JSON.parse(raw) as T;
    } catch {
      // Recover safely from corrupted JSON record
      try {
        window.localStorage.removeItem(STORAGE_PREFIX + key);
      } catch {
        // noop
      }
      return fallback;
    }
  }

  set<T>(key: string, value: T): boolean {
    if (!this.storageAvailable) return false;
    try {
      window.localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(value));
      this.lastQuotaError = false;
      return true;
    } catch {
      this.lastQuotaError = true;
      return false;
    }
  }

  remove(key: string): void {
    if (!this.storageAvailable) return;
    try {
      window.localStorage.removeItem(STORAGE_PREFIX + key);
    } catch {
      // noop
    }
  }

  exportSnapshot(): string {
    const snapshot: Record<string, unknown> = {
      schemaVersion: DEMO_SCHEMA_VERSION,
      exportedAt: new Date().toISOString(),
      mode: 'DEMO_MODE',
      warning: 'Synthetic demo data only. Do not import sensitive customer records.',
      data: {} as Record<string, unknown>,
    };
    const dataMap = snapshot.data as Record<string, unknown>;
    if (this.storageAvailable) {
      for (let i = 0; i < window.localStorage.length; i++) {
        const k = window.localStorage.key(i);
        if (k && k.startsWith(STORAGE_PREFIX) && k !== VERSION_KEY) {
          const shortKey = k.slice(STORAGE_PREFIX.length);
          try {
            dataMap[shortKey] = JSON.parse(window.localStorage.getItem(k) || 'null');
          } catch {
            // Skip corrupted key
          }
        }
      }
    }
    return JSON.stringify(snapshot, null, 2);
  }

  importSnapshot(jsonText: string): { ok: boolean; importedKeys: number; error?: string } {
    if (!this.storageAvailable) {
      return { ok: false, importedKeys: 0, error: 'Browser storage is unavailable.' };
    }
    try {
      const parsed = JSON.parse(jsonText);
      if (!parsed || typeof parsed !== 'object' || !parsed.data || typeof parsed.data !== 'object') {
        return { ok: false, importedKeys: 0, error: 'Invalid BIZBOX snapshot format.' };
      }
      const allowedKeys = new Set([
        'locale', 'orgId', 'role', 'cart', 'favs', 'orders', 'rfqs', 'bookings',
        'rentals', 'viewings', 'groupBuys', 'recurring', 'assets', 'policies',
        'flags', 'audit', 'partnerDraft', 'recentlyViewed', 'searchHistory',
      ]);
      let imported = 0;
      for (const [k, v] of Object.entries(parsed.data as Record<string, unknown>)) {
        if (!allowedKeys.has(k)) continue;
        this.set(k, v);
        imported++;
      }
      window.localStorage.setItem(VERSION_KEY, String(DEMO_SCHEMA_VERSION));
      return { ok: true, importedKeys: imported };
    } catch {
      return { ok: false, importedKeys: 0, error: 'Unable to parse JSON snapshot.' };
    }
  }

  resetAllDemoData(): void {
    if (!this.storageAvailable) return;
    const toDelete: string[] = [];
    for (let i = 0; i < window.localStorage.length; i++) {
      const k = window.localStorage.key(i);
      if (k && (k.startsWith(STORAGE_PREFIX) || k.startsWith(LEGACY_PREFIX))) {
        toDelete.push(k);
      }
    }
    for (const k of toDelete) {
      window.localStorage.removeItem(k);
    }
    window.localStorage.setItem(VERSION_KEY, String(DEMO_SCHEMA_VERSION));
  }

  getDiagnostics(): AdapterDiagnostics {
    const supabaseConfigured = Boolean(import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_ANON_KEY);
    const misconfiguredConnected = APP_MODE === 'CONNECTED_MODE';
    return {
      requestedMode: APP_MODE,
      effectiveMode: 'DEMO_MODE',
      engine: 'LocalDemoAdapter',
      databaseConnected: false,
      connectedModeReady: supabaseConfigured,
      warning: misconfiguredConnected
        ? 'CONNECTED_MODE was requested, but no live database adapter client is active in this build. Running safely in DEMO_MODE (LocalDemoAdapter) with connected writes disabled.'
        : undefined,
      schemaVersion: DEMO_SCHEMA_VERSION,
      timezone: 'Asia/Ho_Chi_Minh',
      currency: 'VND',
      storageAvailable: this.storageAvailable,
      lastQuotaError: this.lastQuotaError,
    };
  }
}

export const dbAdapter = new LocalDemoAdapter();

export function getConnectionDiagnostics(): AdapterDiagnostics {
  return dbAdapter.getDiagnostics();
}
