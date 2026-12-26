import type { Locale } from '../data/types';

export type Localized5 = Record<Locale, string>;

export type ToolCategoryId =
  | 'finance'
  | 'procurement'
  | 'office'
  | 'hr'
  | 'marketing'
  | 'trade';

export type ToolInputType = 'number' | 'text' | 'textarea' | 'select';

export interface ToolSelectOption {
  value: string;
  label: Localized5;
}

export interface ToolInputField {
  key: string;
  label: Localized5;
  type: ToolInputType;
  defaultValue: number | string;
  min?: number;
  max?: number;
  step?: number;
  required?: boolean;
  unit?: Localized5;
  placeholder?: Localized5;
  options?: ToolSelectOption[];
}

export interface ToolResultRow {
  key: string;
  label: Localized5;
  value: string;
  numericValue?: number;
  highlight?: boolean;
  note?: Localized5;
}

export interface ToolCommerceLink {
  label: Localized5;
  path: string;
  kind: 'shopping' | 'rfq' | 'office' | 'services' | 'directory' | 'supply' | 'commerce' | 'network';
}

export interface ToolCalculationResult {
  valid: boolean;
  errors: Localized5[];
  summary: Localized5;
  rows: ToolResultRow[];
  generatedText?: string;
  qrPayload?: string;
  table?: {
    headers: Localized5[];
    rows: string[][];
  };
  disclaimer?: Localized5;
}

export interface ToolDefinition {
  id: string; // T001..T060
  slug: string;
  category: ToolCategoryId;
  title: Localized5;
  shortDesc: Localized5;
  guide: Localized5;
  formula: string;
  inputs: ToolInputField[];
  sampleValues: Record<string, number | string>;
  relatedIds: string[];
  commerceLinks: ToolCommerceLink[];
  disclaimer?: Localized5;
  compute: (values: Record<string, number | string>, locale: Locale) => ToolCalculationResult;
}

export interface ToolHistoryEntry {
  id: string;
  toolId: string;
  toolSlug: string;
  title: string;
  locale: Locale;
  inputs: Record<string, number | string>;
  summary: string;
  createdAt: string;
  savedScope: 'local_demo' | 'account';
}

export const L5 = (vi: string, en: string, zh: string, ja: string, ko: string): Localized5 => ({
  vi,
  en,
  zh,
  ja,
  ko,
});

export function num(values: Record<string, number | string>, key: string, fallback = 0): number {
  const raw = values[key];
  if (typeof raw === 'number') return Number.isFinite(raw) ? raw : NaN;
  if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (!trimmed) return fallback;
    const parsed = Number(trimmed);
    return Number.isFinite(parsed) ? parsed : NaN;
  }
  return fallback;
}

export function str(values: Record<string, number | string>, key: string, fallback = ''): string {
  const raw = values[key];
  if (raw === undefined || raw === null) return fallback;
  return String(raw).trim();
}

export function fmtMoneyVnd(amount: number, locale: Locale): string {
  const locMap: Record<Locale, string> = {
    vi: 'vi-VN',
    en: 'en-US',
    zh: 'zh-CN',
    ja: 'ja-JP',
    ko: 'ko-KR',
  };
  return `${new Intl.NumberFormat(locMap[locale], { maximumFractionDigits: 0 }).format(Math.round(amount))} VND`;
}

export function fmtNum(value: number, locale: Locale, maxDigits = 2): string {
  const locMap: Record<Locale, string> = {
    vi: 'vi-VN',
    en: 'en-US',
    zh: 'zh-CN',
    ja: 'ja-JP',
    ko: 'ko-KR',
  };
  return new Intl.NumberFormat(locMap[locale], { maximumFractionDigits: maxDigits }).format(value);
}

export function fmtPct(value: number, locale: Locale, maxDigits = 2): string {
  return `${fmtNum(value, locale, maxDigits)}%`;
}

export function errResult(msg: Localized5): ToolCalculationResult {
  return {
    valid: false,
    errors: [msg],
    summary: msg,
    rows: [],
  };
}

export function checkFiniteNonNegative(
  values: Record<string, number | string>,
  keys: string[],
  labelMap: Record<string, Localized5>
): Localized5[] {
  const errs: Localized5[] = [];
  for (const k of keys) {
    const v = num(values, k);
    if (!Number.isFinite(v) || v < 0) {
      const lbl = labelMap[k] ?? L5(k, k, k, k, k);
      errs.push(
        L5(
          `Giá trị "${lbl.vi}" phải là số không âm hợp lệ.`,
          `Field "${lbl.en}" must be a valid non-negative number.`,
          `字段“${lbl.zh}”必须为有效的非负数值。`,
          `項目「${lbl.ja}」には0以上の有効な数値を入力してください。`,
          `"${lbl.ko}" 항목은 0 이상의 유효한 숫자여야 합니다.`
        )
      );
    }
  }
  return errs;
}

export function makeLabelsMap(inputs: ToolInputField[]): Record<string, Localized5> {
  const map: Record<string, Localized5> = {};
  for (const inp of inputs) map[inp.key] = inp.label;
  return map;
}
