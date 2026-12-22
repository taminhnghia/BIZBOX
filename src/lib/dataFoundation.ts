/**
 * BIZBOX 360 V10.0 — Unified Data Foundation (Phase 104)
 * Runtime schema validation, versioned migration helper, integrity checker, and snapshot backup validator.
 */
import type {
  FundCategory,
  FundPolicyVersion,
  InterlinkRecord,
  RevenueAllocationRecord,
} from '../data/bizbox360Types';
import { validateFundPolicy } from './bizbox360Engine';

export const BIZBOX_V10_SCHEMA_VERSION = 10;

export interface DataIntegrityIssue {
  severity: 'error' | 'warning';
  domain: 'fund' | 'interlink' | 'event' | 'storage' | 'identity';
  code: string;
  message: string;
}

export interface DataIntegrityReport {
  checkedAt: string;
  schemaVersion: number;
  ok: boolean;
  issues: DataIntegrityIssue[];
}

export function validateSnapshotEnvelope(raw: string): {
  ok: boolean;
  data?: Record<string, unknown>;
  error?: string;
} {
  if (!raw || raw.length > 2_000_000) {
    return { ok: false, error: 'Tệp sao lưu trống hoặc vượt quá giới hạn 2 MB.' };
  }
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { ok: false, error: 'Cấu trúc JSON sao lưu không hợp lệ.' };
    }
    const obj = parsed as Record<string, unknown>;
    if (obj.schemaVersion !== undefined && (typeof obj.schemaVersion !== 'number' || obj.schemaVersion > BIZBOX_V10_SCHEMA_VERSION)) {
      return { ok: false, error: `Phiên bản schema không được hỗ trợ (${String(obj.schemaVersion)}).` };
    }
    // Strip prototype-pollution keys
    const safe: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(obj)) {
      if (k === '__proto__' || k === 'constructor' || k === 'prototype') continue;
      safe[k] = v;
    }
    return { ok: true, data: safe };
  } catch {
    return { ok: false, error: 'Không thể phân tích cú pháp tệp JSON sao lưu.' };
  }
}

export function runDataIntegrityCheck(input: {
  fundPolicy: FundPolicyVersion;
  fundCategories: FundCategory[];
  revenueAllocations: RevenueAllocationRecord[];
  interlinks: InterlinkRecord[];
  knownEntityKeys: Set<string>;
  storageWarning: string | null;
}): DataIntegrityReport {
  const issues: DataIntegrityIssue[] = [];

  const polCheck = validateFundPolicy(input.fundPolicy);
  if (!polCheck.ok) {
    issues.push({
      severity: 'error',
      domain: 'fund',
      code: 'INVALID_FUND_POLICY',
      message: polCheck.error || 'Chính sách quỹ không hợp lệ.',
    });
  }

  for (const fc of input.fundCategories) {
    if (!Number.isFinite(fc.allocatedVnd) || fc.allocatedVnd < 0 || fc.spentVnd < 0) {
      issues.push({
        severity: 'error',
        domain: 'fund',
        code: 'NEGATIVE_FUND_BALANCE',
        message: `Quỹ ${fc.id} có số dư âm hoặc không hợp lệ.`,
      });
    }
  }

  const periodSeen = new Set<string>();
  for (const alloc of input.revenueAllocations) {
    const key = `${alloc.period.trim().toLowerCase()}::${alloc.policyVersion.trim().toLowerCase()}`;
    if (periodSeen.has(key)) {
      issues.push({
        severity: 'warning',
        domain: 'fund',
        code: 'DUPLICATE_ALLOCATION_PERIOD',
        message: `Phát hiện phân bổ trùng kỳ/phiên bản: ${alloc.period} (${alloc.policyVersion}).`,
      });
    }
    periodSeen.add(key);
  }

  if (input.knownEntityKeys.size > 0) {
    for (const il of input.interlinks) {
      if (il.status === 'archived') continue;
      const srcKey = `${il.sourceType}:${il.sourceId}`;
      const tgtKey = `${il.targetType}:${il.targetId}`;
      if (!input.knownEntityKeys.has(srcKey)) {
        issues.push({
          severity: 'warning',
          domain: 'interlink',
          code: 'ORPHAN_INTERLINK_SOURCE',
          message: `Liên kết ${il.id} tham chiếu nguồn chưa đăng ký (${srcKey}).`,
        });
      }
      if (!input.knownEntityKeys.has(tgtKey)) {
        issues.push({
          severity: 'warning',
          domain: 'interlink',
          code: 'ORPHAN_INTERLINK_TARGET',
          message: `Liên kết ${il.id} tham chiếu đích chưa đăng ký (${tgtKey}).`,
        });
      }
    }
  }

  if (input.storageWarning) {
    issues.push({
      severity: 'warning',
      domain: 'storage',
      code: 'STORAGE_WARNING',
      message: input.storageWarning,
    });
  }

  return {
    checkedAt: new Date().toISOString(),
    schemaVersion: BIZBOX_V10_SCHEMA_VERSION,
    ok: !issues.some((i) => i.severity === 'error'),
    issues,
  };
}
