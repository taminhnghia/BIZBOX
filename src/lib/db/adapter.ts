/**
 * BIZBOX V3.0 Repository & Database Adapter Abstraction
 *
 * - Schema v3 (`bizbox_v3_*`) with safe migration from v1 and v2.
 * - Runtime schema validation on snapshot imports (rejects unsupported schema versions & invalid records).
 * - Reports partial import failures honestly and never reports success when writes fail.
 * - Optional IndexedDB wrapper for larger synthetic datasets.
 * - Explicitly separates DEMO_MODE (LocalDemoAdapter) from CONNECTED_MODE.
 */
export const APP_MODE: 'DEMO_MODE' | 'CONNECTED_MODE' =
  import.meta.env.VITE_APP_MODE === 'CONNECTED_MODE' ? 'CONNECTED_MODE' : 'DEMO_MODE';

export const DEMO_SCHEMA_VERSION = 3;
export const CATALOG_VERSION = '2026.12.v3';

const STORAGE_PREFIX = 'bizbox_v3_';
const V2_PREFIX = 'bizbox_v2_';
const V1_PREFIX = 'bizbox_v1_';
const VERSION_KEY = `${STORAGE_PREFIX}schema_version`;

const ALLOWED_SNAPSHOT_KEYS = new Set([
  'locale',
  'orgId',
  'role',
  'cart',
  'cartsByOrg',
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
  'sellerOnboarding',
  'storefrontConfigs',
  'dynamicCatalog',
  'procurementRequests',
  'projectRooms',
  'buildingState',
  'affiliateRecords',
  'adCampaigns',
  'distributionOpps',
  'recentlyViewed',
  'searchHistory',
  'savedPurchaseLists',
]);

const ARRAY_KEYS = new Set([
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
  'procurementRequests',
  'projectRooms',
  'affiliateRecords',
  'adCampaigns',
  'distributionOpps',
  'recentlyViewed',
  'searchHistory',
  'savedPurchaseLists',
]);

export interface AdapterDiagnostics {
  requestedMode: 'DEMO_MODE' | 'CONNECTED_MODE';
  effectiveMode: 'DEMO_MODE';
  engine: 'LocalDemoAdapter';
  databaseConnected: false;
  connectedModeReady: boolean;
  warning?: string;
  schemaVersion: number;
  catalogVersion: string;
  timezone: 'Asia/Ho_Chi_Minh';
  currency: 'VND';
  storageAvailable: boolean;
  indexedDbAvailable: boolean;
  lastQuotaError: boolean;
  estimatedBytesUsed: number;
}

export interface SnapshotImportResult {
  ok: boolean;
  importedKeys: number;
  rejectedKeys: { key: string; reason: string }[];
  failedWrites: string[];
  error?: string;
}

function validateRecordValue(key: string, value: unknown): { ok: boolean; reason?: string } {
  if (!ALLOWED_SNAPSHOT_KEYS.has(key)) {
    return { ok: false, reason: 'Key is not in allowlist' };
  }
  if (key === 'locale') {
    return ['vi', 'en', 'zh', 'ja'].includes(String(value))
      ? { ok: true }
      : { ok: false, reason: 'Unsupported locale value' };
  }
  if (key === 'orgId' || key === 'role') {
    return typeof value === 'string' && value.trim().length > 0 && value.length <= 100
      ? { ok: true }
      : { ok: false, reason: 'Expected non-empty string identifier' };
  }
  if (ARRAY_KEYS.has(key)) {
    if (!Array.isArray(value)) return { ok: false, reason: 'Expected an array' };
    if (value.length > 2000) return { ok: false, reason: 'Array exceeds safety cap (2000 records)' };
    return { ok: true };
  }
  if (typeof value !== 'object' || value === null) {
    return { ok: false, reason: 'Expected an object' };
  }
  return { ok: true };
}

class LocalDemoAdapter {
  private lastQuotaError = false;
  private storageAvailable = true;
  private indexedDbAvailable = false;

  constructor() {
    this.storageAvailable = this.checkStorage();
    this.indexedDbAvailable = typeof window !== 'undefined' && typeof window.indexedDB !== 'undefined';
    if (this.storageAvailable) {
      this.migrateIfNeeded();
    }
  }

  private checkStorage(): boolean {
    if (typeof window === 'undefined') return false;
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
        const legacyPrefixes = [V2_PREFIX, V1_PREFIX];
        for (const key of ALLOWED_SNAPSHOT_KEYS) {
          if (window.localStorage.getItem(STORAGE_PREFIX + key) !== null) continue;
          for (const prefix of legacyPrefixes) {
            const oldVal = window.localStorage.getItem(prefix + key);
            if (oldVal !== null) {
              try {
                const parsed = JSON.parse(oldVal);
                const check = validateRecordValue(key, parsed);
                if (check.ok) {
                  window.localStorage.setItem(STORAGE_PREFIX + key, oldVal);
                }
              } catch {
                // Drop corrupted legacy entry safely
              }
              break;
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

  estimateBytesUsed(): number {
    if (!this.storageAvailable) return 0;
    let total = 0;
    for (let i = 0; i < window.localStorage.length; i++) {
      const k = window.localStorage.key(i);
      if (k && k.startsWith(STORAGE_PREFIX)) {
        const val = window.localStorage.getItem(k) || '';
        total += (k.length + val.length) * 2;
      }
    }
    return total;
  }

  exportSnapshot(): string {
    const snapshot: Record<string, unknown> = {
      app: 'BIZBOX',
      schemaVersion: DEMO_SCHEMA_VERSION,
      catalogVersion: CATALOG_VERSION,
      exportedAt: new Date().toISOString(),
      mode: 'DEMO_MODE',
      warning: 'Synthetic demo data only. Do not store or share sensitive commercial records.',
      data: {} as Record<string, unknown>,
    };
    const dataMap = snapshot.data as Record<string, unknown>;
    if (this.storageAvailable) {
      for (let i = 0; i < window.localStorage.length; i++) {
        const k = window.localStorage.key(i);
        if (k && k.startsWith(STORAGE_PREFIX) && k !== VERSION_KEY) {
          const shortKey = k.slice(STORAGE_PREFIX.length);
          if (!ALLOWED_SNAPSHOT_KEYS.has(shortKey)) continue;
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

  validateSnapshot(jsonText: string): {
    valid: boolean;
    schemaVersion?: number;
    acceptedEntries: [string, unknown][];
    rejectedKeys: { key: string; reason: string }[];
    error?: string;
  } {
    let parsed: unknown;
    try {
      parsed = JSON.parse(jsonText);
    } catch {
      return { valid: false, acceptedEntries: [], rejectedKeys: [], error: 'Unable to parse JSON snapshot.' };
    }
    if (!parsed || typeof parsed !== 'object') {
      return { valid: false, acceptedEntries: [], rejectedKeys: [], error: 'Snapshot root must be a JSON object.' };
    }
    const obj = parsed as Record<string, unknown>;
    const version = Number(obj.schemaVersion);
    if (!Number.isInteger(version) || version < 1 || version > DEMO_SCHEMA_VERSION) {
      return {
        valid: false,
        acceptedEntries: [],
        rejectedKeys: [],
        error: `Unsupported schemaVersion (${String(obj.schemaVersion)}). Supported versions: 1–${DEMO_SCHEMA_VERSION}.`,
      };
    }
    if (!obj.data || typeof obj.data !== 'object' || Array.isArray(obj.data)) {
      return { valid: false, acceptedEntries: [], rejectedKeys: [], error: 'Snapshot "data" field must be an object.' };
    }

    const acceptedEntries: [string, unknown][] = [];
    const rejectedKeys: { key: string; reason: string }[] = [];

    for (const [k, v] of Object.entries(obj.data as Record<string, unknown>)) {
      const check = validateRecordValue(k, v);
      if (check.ok) {
        acceptedEntries.push([k, v]);
      } else {
        rejectedKeys.push({ key: k, reason: check.reason || 'Validation failed' });
      }
    }

    return { valid: true, schemaVersion: version, acceptedEntries, rejectedKeys };
  }

  importSnapshot(jsonText: string): SnapshotImportResult {
    if (!this.storageAvailable) {
      return {
        ok: false,
        importedKeys: 0,
        rejectedKeys: [],
        failedWrites: [],
        error: 'Browser storage is unavailable.',
      };
    }

    const validation = this.validateSnapshot(jsonText);
    if (!validation.valid) {
      return {
        ok: false,
        importedKeys: 0,
        rejectedKeys: validation.rejectedKeys,
        failedWrites: [],
        error: validation.error,
      };
    }

    let imported = 0;
    const failedWrites: string[] = [];

    for (const [k, v] of validation.acceptedEntries) {
      const wrote = this.set(k, v);
      if (wrote) {
        imported++;
      } else {
        failedWrites.push(k);
      }
    }

    if (imported > 0) {
      try {
        window.localStorage.setItem(VERSION_KEY, String(DEMO_SCHEMA_VERSION));
      } catch {
        this.lastQuotaError = true;
        failedWrites.push('schema_version');
      }
    }

    // Never report success if all writes failed or none were imported
    if (failedWrites.length > 0 || imported === 0) {
      return {
        ok: false,
        importedKeys: imported,
        rejectedKeys: validation.rejectedKeys,
        failedWrites,
        error:
          failedWrites.length > 0
            ? `Storage write failed for ${failedWrites.length} key(s) (quota exceeded or blocked).`
            : 'No valid keys found to import.',
      };
    }

    return {
      ok: true,
      importedKeys: imported,
      rejectedKeys: validation.rejectedKeys,
      failedWrites: [],
    };
  }

  resetAllDemoData(): void {
    if (!this.storageAvailable) return;
    const toDelete: string[] = [];
    for (let i = 0; i < window.localStorage.length; i++) {
      const k = window.localStorage.key(i);
      if (
        k &&
        (k.startsWith(STORAGE_PREFIX) || k.startsWith(V2_PREFIX) || k.startsWith(V1_PREFIX))
      ) {
        toDelete.push(k);
      }
    }
    for (const k of toDelete) {
      window.localStorage.removeItem(k);
    }
    window.localStorage.setItem(VERSION_KEY, String(DEMO_SCHEMA_VERSION));
  }

  getDiagnostics(): AdapterDiagnostics {
    const supabaseConfigured = Boolean(
      import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_ANON_KEY
    );
    const misconfiguredConnected = APP_MODE === 'CONNECTED_MODE';
    return {
      requestedMode: APP_MODE,
      effectiveMode: 'DEMO_MODE',
      engine: 'LocalDemoAdapter',
      databaseConnected: false,
      connectedModeReady: supabaseConfigured,
      warning: misconfiguredConnected
        ? 'CONNECTED_MODE was requested, but no live database client is active in this build. Running safely in DEMO_MODE (LocalDemoAdapter) with connected writes disabled.'
        : undefined,
      schemaVersion: DEMO_SCHEMA_VERSION,
      catalogVersion: CATALOG_VERSION,
      timezone: 'Asia/Ho_Chi_Minh',
      currency: 'VND',
      storageAvailable: this.storageAvailable,
      indexedDbAvailable: this.indexedDbAvailable,
      lastQuotaError: this.lastQuotaError,
      estimatedBytesUsed: this.estimateBytesUsed(),
    };
  }
}

export const dbAdapter = new LocalDemoAdapter();

export function getConnectionDiagnostics(): AdapterDiagnostics {
  return dbAdapter.getDiagnostics();
}

/**
 * Lightweight IndexedDB helper for larger synthetic datasets (e.g., imported catalogs/snapshots).
 */
export async function idbSaveLargeDataset(key: string, payload: unknown): Promise<boolean> {
  if (typeof window === 'undefined' || !window.indexedDB) return false;
  return new Promise((resolve) => {
    try {
      const req = window.indexedDB.open('bizbox_v3_demo_idb', 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains('datasets')) {
          db.createObjectStore('datasets');
        }
      };
      req.onsuccess = () => {
        const db = req.result;
        const tx = db.transaction('datasets', 'readwrite');
        tx.objectStore('datasets').put({ payload, savedAt: new Date().toISOString() }, key);
        tx.oncomplete = () => {
          db.close();
          resolve(true);
        };
        tx.onerror = () => {
          db.close();
          resolve(false);
        };
      };
      req.onerror = () => resolve(false);
    } catch {
      resolve(false);
    }
  });
}

export async function idbLoadLargeDataset<T>(key: string): Promise<T | null> {
  if (typeof window === 'undefined' || !window.indexedDB) return null;
  return new Promise((resolve) => {
    try {
      const req = window.indexedDB.open('bizbox_v3_demo_idb', 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains('datasets')) {
          db.createObjectStore('datasets');
        }
      };
      req.onsuccess = () => {
        const db = req.result;
        const tx = db.transaction('datasets', 'readonly');
        const getReq = tx.objectStore('datasets').get(key);
        getReq.onsuccess = () => {
          db.close();
          resolve(getReq.result ? (getReq.result.payload as T) : null);
        };
        getReq.onerror = () => {
          db.close();
          resolve(null);
        };
      };
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}
