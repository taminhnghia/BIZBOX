/**
 * BIZBOX 360 V13.1 — International Formatting Utilities
 *
 * Strictly separates display language (locale), country, display currency, and time zone.
 * Never alters actual transaction currency (VND) when switching languages.
 * Never invents exchange rates — conversion returns null unless verified rates are provided.
 */
import type { DisplayCurrencyCode, Locale } from '../data/types';
import { LOCALE_METADATA } from './i18nEngine';

export interface DisplayPreferences {
  locale: Locale;
  countryCode: string;
  displayCurrency: DisplayCurrencyCode;
  timeZone: string;
}

export const SUPPORTED_DISPLAY_CURRENCIES: readonly DisplayCurrencyCode[] = [
  'VND',
  'USD',
  'CNY',
  'JPY',
  'KRW',
] as const;

export const COUNTRY_OPTIONS: { code: string; timeZone: string; labels: Record<Locale, string> }[] = [
  { code: 'VN', timeZone: 'Asia/Ho_Chi_Minh', labels: { vi: 'Việt Nam', en: 'Vietnam', zh: '越南', ja: 'ベトナム', ko: '베트남' } },
  { code: 'KR', timeZone: 'Asia/Seoul', labels: { vi: 'Hàn Quốc', en: 'South Korea', zh: '韩国', ja: '韓国', ko: '대한민국' } },
  { code: 'JP', timeZone: 'Asia/Tokyo', labels: { vi: 'Nhật Bản', en: 'Japan', zh: '日本', ja: '日本', ko: '일본' } },
  { code: 'CN', timeZone: 'Asia/Shanghai', labels: { vi: 'Trung Quốc', en: 'China', zh: '中国', ja: '中国', ko: '중국' } },
  { code: 'US', timeZone: 'America/New_York', labels: { vi: 'Hoa Kỳ', en: 'United States', zh: '美国', ja: 'アメリカ', ko: '미국' } },
];

export const TIME_ZONE_OPTIONS = [
  'Asia/Ho_Chi_Minh',
  'Asia/Seoul',
  'Asia/Tokyo',
  'Asia/Shanghai',
  'UTC',
] as const;

export interface VerifiedExchangeRateSource {
  sourceName: string;
  updatedAt: string;
  baseCurrency: DisplayCurrencyCode;
  rates: Partial<Record<DisplayCurrencyCode, number>>;
}

export function getBcp47(locale: Locale): string {
  return (LOCALE_METADATA[locale] ?? LOCALE_METADATA.vi).bcp47;
}

export function formatCurrencyAmount(
  amount: number,
  currency: DisplayCurrencyCode,
  locale: Locale
): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  const zeroDecimals = currency === 'VND' || currency === 'JPY' || currency === 'KRW';
  return new Intl.NumberFormat(getBcp47(locale), {
    style: 'currency',
    currency,
    maximumFractionDigits: zeroDecimals ? 0 : 2,
    minimumFractionDigits: zeroDecimals ? 0 : 2,
  }).format(safe);
}

/**
 * Converts currency ONLY when a verified external rate source is explicitly supplied.
 * Returns null otherwise so fabricated exchange rates are never displayed.
 */
export function convertWithVerifiedRate(
  amount: number,
  fromCurrency: DisplayCurrencyCode,
  toCurrency: DisplayCurrencyCode,
  rateSource: VerifiedExchangeRateSource | null | undefined
): { convertedAmount: number; sourceName: string; updatedAt: string; rate: number } | null {
  if (!Number.isFinite(amount)) return null;
  if (fromCurrency === toCurrency) {
    return { convertedAmount: amount, sourceName: 'exact_same_currency', updatedAt: new Date().toISOString(), rate: 1 };
  }
  if (!rateSource || rateSource.baseCurrency !== fromCurrency) return null;
  const rate = rateSource.rates[toCurrency];
  if (typeof rate !== 'number' || !Number.isFinite(rate) || rate <= 0) return null;
  return {
    convertedAmount: amount * rate,
    sourceName: rateSource.sourceName,
    updatedAt: rateSource.updatedAt,
    rate,
  };
}

export function formatIntlNumber(value: number, locale: Locale, maximumFractionDigits = 2): string {
  const safe = Number.isFinite(value) ? value : 0;
  return new Intl.NumberFormat(getBcp47(locale), { maximumFractionDigits }).format(safe);
}

export function formatIntlPercent(ratio: number, locale: Locale, maximumFractionDigits = 1): string {
  const safe = Number.isFinite(ratio) ? ratio : 0;
  return new Intl.NumberFormat(getBcp47(locale), {
    style: 'percent',
    maximumFractionDigits,
  }).format(safe);
}

export function formatIntlDate(
  input: Date | string | number,
  locale: Locale,
  timeZone = 'Asia/Ho_Chi_Minh',
  style: 'short' | 'medium' | 'long' = 'medium'
): string {
  const d = input instanceof Date ? input : new Date(input);
  if (Number.isNaN(d.getTime())) return '';
  const safeTz = timeZone || 'Asia/Ho_Chi_Minh';
  try {
    return new Intl.DateTimeFormat(getBcp47(locale), {
      dateStyle: style,
      timeZone: safeTz,
    }).format(d);
  } catch {
    return new Intl.DateTimeFormat(getBcp47(locale), { dateStyle: style }).format(d);
  }
}

export function formatIntlDateTime(
  input: Date | string | number,
  locale: Locale,
  timeZone = 'Asia/Ho_Chi_Minh'
): string {
  const d = input instanceof Date ? input : new Date(input);
  if (Number.isNaN(d.getTime())) return '';
  try {
    return new Intl.DateTimeFormat(getBcp47(locale), {
      dateStyle: 'medium',
      timeStyle: 'short',
      timeZone: timeZone || 'Asia/Ho_Chi_Minh',
    }).format(d);
  } catch {
    return new Intl.DateTimeFormat(getBcp47(locale), {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(d);
  }
}

export function formatIntlRelativeTime(
  value: number,
  unit: Intl.RelativeTimeFormatUnit,
  locale: Locale
): string {
  return new Intl.RelativeTimeFormat(getBcp47(locale), { numeric: 'auto' }).format(value, unit);
}

export function sortLocalizedStrings(values: string[], locale: Locale): string[] {
  const collator = new Intl.Collator(getBcp47(locale), { sensitivity: 'base', numeric: true });
  return [...values].sort((a, b) => collator.compare(a, b));
}

export function validateInternationalPhone(phone: string): boolean {
  const clean = (phone || '').replace(/[\s\-().]/g, '');
  return /^\+?[1-9]\d{7,14}$/.test(clean);
}

export function validatePostalCode(code: string, countryCode: string): boolean {
  const clean = (code || '').trim();
  switch ((countryCode || '').toUpperCase()) {
    case 'VN':
      return /^\d{5,6}$/.test(clean);
    case 'KR':
      return /^\d{5}$/.test(clean);
    case 'JP':
      return /^\d{3}-?\d{4}$/.test(clean);
    case 'CN':
      return /^\d{6}$/.test(clean);
    case 'US':
      return /^\d{5}(-\d{4})?$/.test(clean);
    default:
      return /^[A-Za-z0-9\s-]{3,12}$/.test(clean);
  }
}

export function validateBusinessRegistrationId(taxOrBrn: string, countryCode: string): boolean {
  const clean = (taxOrBrn || '').trim();
  switch ((countryCode || '').toUpperCase()) {
    case 'VN':
      return /^\d{10}(-\d{3})?$/.test(clean);
    case 'KR':
      // Korean Business Registration Number (사업자등록번호: XXX-XX-XXXXX)
      return /^\d{3}-?\d{2}-?\d{5}$/.test(clean);
    case 'JP':
      // Japanese Corporate Number (法人番号: 13 digits)
      return /^\d{13}$/.test(clean);
    case 'CN':
      // Unified Social Credit Code (18 alphanumeric)
      return /^[0-9A-HJ-NPQRTUWXY]{18}$/i.test(clean);
    default:
      return clean.length >= 5 && clean.length <= 24;
  }
}

export function formatKoreanAddress(input: {
  postalCode?: string;
  province: string;
  city: string;
  street: string;
  detail?: string;
}): string {
  const parts = [input.province, input.city, input.street, input.detail].filter(Boolean).join(' ');
  return input.postalCode ? `[${input.postalCode}] ${parts}` : parts;
}
