/**
 * BIZBOX 360 V13.1 — Unified Localization Facade & Pure-Language Allowlist
 *
 * Single entry point uniting I18N_MESSAGES (23 typed namespaces), TRANSLATIONS (shell/home),
 * V122_TEXT (ecosystem pillars), interpolation, pluralization, and controlled exceptions.
 * Enforces pure-language discipline: never silently falls back to English for Vietnamese.
 */
import type { Locale } from '../data/types';
import {
  DEFAULT_LOCALE,
  I18N_MESSAGES,
  SUPPORTED_LOCALES,
  tKey,
  tNs,
  mapApiError,
  isSupportedLocale,
  LOCALE_METADATA,
  validateTranslationParity,
  type I18nNamespaceKey,
  type I18nNamespaces,
} from './i18nEngine';
import { TRANSLATIONS, LOCALE_OPTIONS, type TranslationDict } from './i18n';
import { V122_TEXT, type PureV122Text } from './v122I18n';

export {
  DEFAULT_LOCALE,
  SUPPORTED_LOCALES,
  I18N_MESSAGES,
  TRANSLATIONS,
  V122_TEXT,
  LOCALE_METADATA,
  LOCALE_OPTIONS,
  tNs,
  tKey,
  mapApiError,
  isSupportedLocale,
  validateTranslationParity,
};
export type { I18nNamespaceKey, I18nNamespaces, TranslationDict, PureV122Text };
export type V122Copy = PureV122Text;

export interface AllowlistEntry {
  token: string;
  category:
    | 'brand_name'
    | 'proper_name'
    | 'official_product'
    | 'identifier_code'
    | 'technical_standard'
    | 'url_domain';
  reason: string;
}

/**
 * Controlled exceptions allowed to retain their original spelling across all 5 languages.
 * Every exception must have a documented business or technical reason.
 */
export const I18N_ALLOWLIST: readonly AllowlistEntry[] = [
  { token: 'BIZBOX', category: 'brand_name', reason: 'Platform primary brand trademark' },
  { token: 'BIZBOX 360', category: 'brand_name', reason: 'Platform full brand trademark' },
  { token: 'ROAR Coffee Roastery', category: 'proper_name', reason: 'External brand partner pending verification' },
  { token: 'NEXO ERP', category: 'brand_name', reason: 'Ecosystem partner software trademark' },
  { token: 'NEXO One', category: 'brand_name', reason: 'Ecosystem partner software trademark' },
  { token: 'VinaOffice', category: 'brand_name', reason: 'Ecosystem partner trademark' },
  { token: 'NESTRA', category: 'brand_name', reason: 'Ecosystem partner trademark' },
  { token: 'NTrip', category: 'brand_name', reason: 'Ecosystem partner trademark' },
  { token: 'SOCIVI', category: 'brand_name', reason: 'Ecosystem partner trademark' },
  { token: 'VietSource', category: 'brand_name', reason: 'Ecosystem partner trademark' },
  { token: 'ViecAI', category: 'brand_name', reason: 'Ecosystem partner trademark' },
  { token: 'OpenStreetMap', category: 'brand_name', reason: 'Required map attribution trademark' },
  { token: 'Supabase', category: 'brand_name', reason: 'Infrastructure provider proper name' },
  { token: 'PostgreSQL', category: 'technical_standard', reason: 'Database engine proper name' },
  { token: 'Vercel', category: 'brand_name', reason: 'Hosting provider proper name' },
  { token: 'CSV', category: 'technical_standard', reason: 'Standard file format acronym' },
  { token: 'PDF', category: 'technical_standard', reason: 'Standard document format acronym' },
  { token: 'JSON', category: 'technical_standard', reason: 'Standard data format acronym' },
  { token: 'VND', category: 'technical_standard', reason: 'ISO 4217 currency code' },
  { token: 'USD', category: 'technical_standard', reason: 'ISO 4217 currency code' },
  { token: 'KRW', category: 'technical_standard', reason: 'ISO 4217 currency code' },
  { token: 'JPY', category: 'technical_standard', reason: 'ISO 4217 currency code' },
  { token: 'CNY', category: 'technical_standard', reason: 'ISO 4217 currency code' },
  { token: 'ISO', category: 'technical_standard', reason: 'International standard identifier' },
  { token: 'HACCP', category: 'technical_standard', reason: 'Food safety standard identifier' },
  { token: 'BIFMA', category: 'technical_standard', reason: 'Furniture certification standard' },
  { token: 'OEM', category: 'technical_standard', reason: 'Global manufacturing contract classification' },
  { token: 'ODM', category: 'technical_standard', reason: 'Global design/manufacturing classification' },
  { token: 'SaaS', category: 'technical_standard', reason: 'Industry software licensing standard' },
  { token: 'QR', category: 'technical_standard', reason: 'Standard matrix barcode acronym' },
  { token: 'HVAC', category: 'technical_standard', reason: 'Engineering discipline acronym' },
  { token: 'IT', category: 'technical_standard', reason: 'Standard industry abbreviation' },
  { token: 'MD01–MD40', category: 'identifier_code', reason: 'Master data catalog registry codes' },
  { token: 'F01–F08', category: 'identifier_code', reason: 'Fund policy bucket codes' },
  { token: 'IMP01–IMP30', category: 'identifier_code', reason: 'Community campaign template codes' },
  { token: 'bizbox-nine.vercel.app', category: 'url_domain', reason: 'Deployment URL' },
] as const;

export const I18N_ALLOWLIST_TOKENS: ReadonlySet<string> = new Set(
  I18N_ALLOWLIST.map((e) => e.token)
);

/**
 * Interpolate `{key}` placeholders in a localized string template.
 */
export function formatTemplate(
  template: string,
  params?: Record<string, string | number | boolean | null | undefined>
): string {
  if (!params) return template;
  return template.replace(/\{([a-zA-Z0-9_]+)\}/g, (_match, key: string) => {
    const value = params[key];
    return value === null || value === undefined ? '' : String(value);
  });
}

/**
 * Simple locale-aware plural selection helper.
 * CJK languages (zh/ja/ko) and Vietnamese use singular forms by convention;
 * English distinguishes one vs other.
 */
export function pluralize(
  locale: Locale,
  count: number,
  forms: { one: string; other: string }
): string {
  const chosen = locale === 'en' && Math.abs(count) === 1 ? forms.one : forms.other;
  return formatTemplate(chosen, { count });
}

/**
 * Strict unified lookup across I18N_MESSAGES.
 * Never silently falls back to English for Vietnamese (falls back only to Vietnamese default).
 */
export function tUnified<
  N extends I18nNamespaceKey,
  K extends keyof I18nNamespaces[N]
>(
  locale: Locale,
  ns: N,
  key: K,
  params?: Record<string, string | number | boolean | null | undefined>
): string {
  const safeLocale: Locale = isSupportedLocale(locale) ? locale : DEFAULT_LOCALE;
  const raw = I18N_MESSAGES[safeLocale]?.[ns]?.[key];
  if (typeof raw === 'string' && raw.trim().length > 0) {
    return formatTemplate(raw, params);
  }
  const viFallback = I18N_MESSAGES[DEFAULT_LOCALE]?.[ns]?.[key];
  if (typeof viFallback === 'string' && viFallback.trim().length > 0) {
    return formatTemplate(viFallback, params);
  }
  return '';
}

/**
 * Pick an inline pure 5-language label map without allowing silent English leaks.
 */
export function pickLocaleText<T = string>(
  locale: Locale,
  map: Record<Locale, T>
): T {
  if (locale in map && map[locale] !== undefined && map[locale] !== null) {
    return map[locale];
  }
  return map[DEFAULT_LOCALE];
}

/**
 * Unified getter for legacy shell & V12.2 ecosystem dictionaries.
 */
export function getUnifiedDictionaries(locale: Locale) {
  const safeLocale: Locale = isSupportedLocale(locale) ? locale : DEFAULT_LOCALE;
  return {
    locale: safeLocale,
    meta: LOCALE_METADATA[safeLocale],
    ns: I18N_MESSAGES[safeLocale],
    shell: TRANSLATIONS[safeLocale],
    ecosystem: V122_TEXT[safeLocale],
  };
}
