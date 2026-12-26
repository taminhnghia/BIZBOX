/**
 * BIZBOX V20 — Repository & Database Adapter Abstraction
 *
 * Strictly separates:
 * - DEMO_MODE: LocalDemoAdapter (browser localStorage schema v3, synthetic data allowed).
 * - CONNECTED_STAGING / PRODUCTION_MODE: SupabaseProductionAdapter (real RLS-enforced
 *   Supabase PostgREST repositories; ZERO localStorage business writes, ZERO demo fallback).
 */
import {
  getEffectiveRuntimeMode,
  isDemoMode,
  type ClientRuntimeMode,
} from '../runtimeMode';
import {
  getLocalClientSupabaseConfig,
  supabaseRestInsert,
  supabaseRestSelect,
  type PostgrestResult,
} from '../supabaseClient';

export const APP_MODE: ClientRuntimeMode = getEffectiveRuntimeMode();

export const DEMO_SCHEMA_VERSION = 3;
export const CATALOG_VERSION = '2026.12.v3';

const STORAGE_PREFIX = 'bizbox_v3_';
const V2_PREFIX = 'bizbox_v2_';
const V1_PREFIX = 'bizbox_v1_';
const VERSION_KEY = `${STORAGE_PREFIX}schema_version`;

/**
 * In CONNECTED_STAGING / PRODUCTION_MODE, ONLY pure UI display preferences may
 * be cached in browser localStorage. Business records (orders, orgs, role,
 * products, rfqs, bookings, audit logs, etc.) are strictly forbidden in localStorage.
 */
const UI_PREFERENCE_KEYS = new Set([
  'locale',
  'displayCurrency',
  'countryCode',
  'timeZone',
]);

const ALLOWED_SNAPSHOT_KEYS = new Set([
  'locale',
  'displayCurrency',
  'countryCode',
  'timeZone',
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
  requestedMode: ClientRuntimeMode;
  effectiveMode: ClientRuntimeMode;
  engine: 'LocalDemoAdapter' | 'SupabaseProductionAdapter';
  databaseConnected: boolean;
  connectedModeReady: boolean;
  localStorageBusinessWritesBlocked: boolean;
  demoFallbackAllowed: boolean;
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
    return ['vi', 'en', 'zh', 'ja', 'ko'].includes(String(value))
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

export interface SupabaseCatalogProductRow {
  id: string;
  org_id: string;
  supplier_id: string | null;
  category_id: string | null;
  sku: string;
  slug: string;
  channel: string;
  title_i18n: Record<string, string>;
  description_i18n: Record<string, string>;
  base_price_vnd: number;
  vat_rate_pct: number;
  moq: number;
  image_paths: string[];
  moderation_status: string;
}

export interface SupabaseServiceListingRow {
  id: string;
  org_id: string;
  category_id: string | null;
  slug: string;
  title_i18n: Record<string, string>;
  pricing_model: string;
  base_price_vnd: number | null;
  service_areas: string[];
  moderation_status: string;
}

export interface SupabaseOfficeListingRow {
  id: string;
  org_id: string;
  slug: string;
  title: string;
  status: string;
  monthly_rent_vnd: number | null;
  city: string | null;
}

export interface SupabaseNotificationRow {
  id: string;
  title: string;
  body: string | null;
  read_at: string | null;
  created_at: string;
}

export interface SupabaseOrderRow {
  id: string;
  buyer_org_id: string;
  seller_org_id: string | null;
  status: string;
  total_vnd: number | null;
  currency: string;
  created_at: string;
}

export class SupabaseProductionAdapter {
  isConfigured(): boolean {
    return getLocalClientSupabaseConfig().configured;
  }

  async listApprovedProducts(accessToken?: string | null): Promise<PostgrestResult<SupabaseCatalogProductRow[]>> {
    return supabaseRestSelect<SupabaseCatalogProductRow>(
      'v14_products',
      'select=id,org_id,supplier_id,category_id,sku,slug,channel,title_i18n,description_i18n,base_price_vnd,vat_rate_pct,moq,image_paths,moderation_status&moderation_status=eq.approved&order=updated_at.desc&limit=100',
      accessToken
    );
  }

  async listApprovedServices(accessToken?: string | null): Promise<PostgrestResult<SupabaseServiceListingRow[]>> {
    return supabaseRestSelect<SupabaseServiceListingRow>(
      'v14_service_listings',
      'select=id,org_id,category_id,slug,title_i18n,pricing_model,base_price_vnd,service_areas,moderation_status&moderation_status=eq.approved&order=updated_at.desc&limit=100',
      accessToken
    );
  }

  async listAvailableOffices(accessToken?: string | null): Promise<PostgrestResult<SupabaseOfficeListingRow[]>> {
    return supabaseRestSelect<SupabaseOfficeListingRow>(
      'v14_office_listings',
      'select=id,org_id,slug,title,status,monthly_rent_vnd,city&status=eq.available&order=updated_at.desc&limit=100',
      accessToken
    );
  }

  async listMyNotifications(accessToken: string): Promise<PostgrestResult<SupabaseNotificationRow[]>> {
    if (!accessToken) return { ok: true, data: [], status: 200 };
    return supabaseRestSelect<SupabaseNotificationRow>(
      'v14_notifications',
      'select=id,title,body,read_at,created_at&order=created_at.desc&limit=50',
      accessToken
    );
  }

  async listOrgOrders(orgId: string, accessToken: string): Promise<PostgrestResult<SupabaseOrderRow[]>> {
    if (!accessToken || !orgId) return { ok: true, data: [], status: 200 };
    return supabaseRestSelect<SupabaseOrderRow>(
      'v14_orders',
      `select=id,buyer_org_id,seller_org_id,status,total_vnd,currency,created_at&or=(buyer_org_id.eq.${encodeURIComponent(orgId)},seller_org_id.eq.${encodeURIComponent(orgId)})&order=created_at.desc&limit=100`,
      accessToken
    );
  }

  async listOrgProcurementRequests(orgId: string, accessToken: string): Promise<PostgrestResult<Record<string, unknown>[]>> {
    if (!accessToken || !orgId) return { ok: true, data: [], status: 200 };
    return supabaseRestSelect<Record<string, unknown>>(
      'v14_procurement_requests',
      `select=*&org_id=eq.${encodeURIComponent(orgId)}&order=created_at.desc&limit=100`,
      accessToken
    );
  }

  async listPublicEvents(accessToken?: string | null): Promise<PostgrestResult<Record<string, unknown>[]>> {
    return supabaseRestSelect<Record<string, unknown>>(
      'v14_community_events',
      'select=*&status=in.(published,ongoing,completed)&order=created_at.desc&limit=50',
      accessToken
    );
  }

  async createOrganization(
    payload: { slug: string; legal_name: string; tax_id?: string; org_type?: string; created_by: string },
    accessToken: string
  ): Promise<PostgrestResult<{ id: string; slug: string; legal_name: string }>> {
    return supabaseRestInsert(
      'v14_organizations',
      {
        slug: payload.slug,
        legal_name: payload.legal_name,
        tax_id: payload.tax_id || null,
        org_type: payload.org_type || 'business',
        verification_status: 'unverified',
        created_by: payload.created_by,
      },
      accessToken
    );
  }

  async createDraftProcurementRequest(
    payload: Record<string, unknown>,
    accessToken: string
  ): Promise<PostgrestResult<Record<string, unknown>>> {
    return supabaseRestInsert('v14_procurement_requests', payload, accessToken);
  }
}

export const supabaseRepo = new SupabaseProductionAdapter();

class BizboxDataAdapter {
  private lastQuotaError = false;
  private storageAvailable = true;
  private indexedDbAvailable = false;

  constructor() {
    this.storageAvailable = this.checkStorage();
    this.indexedDbAvailable = typeof window !== 'undefined' && typeof window.indexedDB !== 'undefined';
    if (this.storageAvailable && isDemoMode()) {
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

  private isKeyAllowedInCurrentMode(key: string): boolean {
    if (isDemoMode()) return true;
    return UI_PREFERENCE_KEYS.has(key);
  }

  get<T>(key: string, fallback: T): T {
    if (!this.storageAvailable) return fallback;
    if (!this.isKeyAllowedInCurrentMode(key)) return fallback;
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
    if (!this.isKeyAllowedInCurrentMode(key)) return false;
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

  /**
   * Clears cached business/org state in browser storage (used on logout in production).
   * Preserves pure UI preferences (locale, displayCurrency, countryCode, timeZone).
   */
  clearBusinessLocalCache(): void {
    if (!this.storageAvailable) return;
    const toDelete: string[] = [];
    for (let i = 0; i < window.localStorage.length; i++) {
      const k = window.localStorage.key(i);
      if (!k) continue;
      if (k.startsWith(STORAGE_PREFIX)) {
        const shortKey = k.slice(STORAGE_PREFIX.length);
        if (!UI_PREFERENCE_KEYS.has(shortKey)) toDelete.push(k);
      } else if (k.startsWith('bizbox_v7_') || k.startsWith('bizbox_v9_')) {
        toDelete.push(k);
      }
    }
    for (const k of toDelete) {
      window.localStorage.removeItem(k);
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
    const mode = getEffectiveRuntimeMode();
    if (mode !== 'DEMO_MODE') {
      return JSON.stringify(
        {
          app: 'BIZBOX',
          mode,
          error: 'Local demo snapshots are disabled outside DEMO_MODE. Use /api/v1/account/export for authenticated exports.',
        },
        null,
        2
      );
    }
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
    if (!isDemoMode()) {
      return {
        ok: false,
        importedKeys: 0,
        rejectedKeys: [],
        failedWrites: [],
        error: 'Local snapshot import is disabled in CONNECTED_STAGING / PRODUCTION_MODE.',
      };
    }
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
    if (isDemoMode()) {
      window.localStorage.setItem(VERSION_KEY, String(DEMO_SCHEMA_VERSION));
    }
  }

  getDiagnostics(): AdapterDiagnostics {
    const mode = getEffectiveRuntimeMode();
    const supabaseConfigured = getLocalClientSupabaseConfig().configured;
    const connectedMode = mode !== 'DEMO_MODE';
    return {
      requestedMode: mode,
      effectiveMode: mode,
      engine: connectedMode ? 'SupabaseProductionAdapter' : 'LocalDemoAdapter',
      databaseConnected: connectedMode && supabaseConfigured,
      connectedModeReady: supabaseConfigured,
      localStorageBusinessWritesBlocked: connectedMode,
      demoFallbackAllowed: !connectedMode,
      warning:
        connectedMode && !supabaseConfigured
          ? `${mode} is active, but VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY are missing. Demo fallback is strictly disabled.`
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

export const dbAdapter = new BizboxDataAdapter();

export function getConnectionDiagnostics(): AdapterDiagnostics {
  return dbAdapter.getDiagnostics();
}

export async function idbSaveLargeDataset(key: string, payload: unknown): Promise<boolean> {
  if (!isDemoMode()) return false;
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
  if (!isDemoMode()) return null;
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
