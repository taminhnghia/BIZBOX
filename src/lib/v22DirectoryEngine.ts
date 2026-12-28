/**
 * BIZBOX V22.0 — Pure Normalization, Validation, Deduplication, QC & Entitlement Engine
 *
 * Zero Node-only imports so it runs identically in Browser (React/Vite),
 * Vercel Serverless Functions, Express (`server.ts`), and `tsx` test runners.
 *
 * Guarantees:
 *  - Unicode NFC preservation + accent-insensitive search folding.
 *  - Phone & tax_id kept strictly as TEXT (leading `0` preserved; scientific notation flagged).
 *  - Empty email / tax_id preserved strictly as `null` (never fabricated).
 *  - URL validation blocks javascript:/data:/vbscript: schemes.
 *  - `SOURCE_CHECKED` NEVER escalated to `KYC_VERIFIED`.
 *  - `DRAFT_PRIVATE` + `UNCLAIMED` enforced on all imported records.
 *  - `catalog_seed` parsed as reference headings ONLY (warns if prices/SKUs detected).
 *  - Dedupe order: (1) namespace + bizbox_id, (2) verified tax_id, (3) domain + normalized name.
 *  - Conflicts go to `REVIEW` — NEVER blind-merged or overwriting owner-approved fields.
 *  - Zero BNI assignment to pilot data.
 */

import {
  DEFAULT_DRAFT_FIELD_VISIBILITY,
  PILOT_23_FIELDS,
  V22_PILOT_CONTACT_SPHERES,
  V22_PILOT_POWER_TEAMS,
  V22_PROVINCES,
  type Pilot23FieldKey,
  type V22ImportPreviewRow,
  type V22NormalizedPilotRow,
  type V22OrganizationRecord,
  type V22PublicDirectoryCard,
  type V22QcChecklistItem,
  type V22RowError,
} from './v22DirectoryTypes.js';

export const FREE_EMAIL_DOMAINS = new Set([
  'gmail.com',
  'googlemail.com',
  'yahoo.com',
  'yahoo.com.vn',
  'outlook.com',
  'hotmail.com',
  'live.com',
  'icloud.com',
  'me.com',
  'aol.com',
  'proton.me',
  'protonmail.com',
  'zoho.com',
  'yandex.com',
  'mail.com',
]);

export function normalizeUnicode(value: string | null | undefined): string {
  return String(value ?? '')
    .normalize('NFC')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function foldVietnameseText(value: string | null | undefined): string {
  return normalizeUnicode(value)
    .toLowerCase()
    .replace(/[đĐ]/g, 'd')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

export function slugifyVietnamese(value: string): string {
  return foldVietnameseText(value).replace(/\s+/g, '-').slice(0, 72) || 'doanh-nghiep';
}

export function normalizeTaxId(raw: string | null | undefined): {
  value: string | null;
  normalized: string | null;
  warning?: string;
} {
  const s = normalizeUnicode(raw);
  if (!s || /^(-|n\/a|null|none|chưa có|khong co)$/i.test(s)) {
    return { value: null, normalized: null };
  }
  if (/e\+\d+/i.test(s)) {
    return {
      value: s,
      normalized: null,
      warning: 'Mã số thuế đang ở dạng ký hiệu khoa học (mất số chính xác từ Excel).',
    };
  }
  const clean = s.replace(/\s+/g, '');
  const norm = clean.replace(/[^0-9A-Za-z]/g, '').toUpperCase();
  if (!/^\d{10}(-?\d{3})?$/.test(clean) && norm.length < 8) {
    return {
      value: clean,
      normalized: norm || null,
      warning: `Định dạng MST "${clean}" chưa chuẩn 10/13 chữ số — cần rà soát thủ công.`,
    };
  }
  return { value: clean, normalized: norm };
}

export function normalizePhoneText(raw: string | null | undefined): {
  value: string | null;
  warning?: string;
} {
  const s = normalizeUnicode(raw);
  if (!s || /^(-|n\/a|null|none|chưa có)$/i.test(s)) {
    return { value: null };
  }
  if (/e\+\d+/i.test(s)) {
    return {
      value: s,
      warning: 'Số điện thoại bị chuyển sang ký hiệu khoa học (Excel làm mất số 0 đầu).',
    };
  }
  // Keep leading 0 and separators for display fidelity; never cast to Number()!
  const cleaned = s.replace(/^'+/, '').trim();
  const digits = cleaned.replace(/[^\d]/g, '');
  if (digits.length === 9 && !cleaned.startsWith('0') && !cleaned.startsWith('+')) {
    return {
      value: cleaned,
      warning: 'Số điện thoại có 9 chữ số và thiếu số 0 đầu — không tự đoán, cần kiểm tra gốc.',
    };
  }
  if (digits.length < 7 || digits.length > 15) {
    return {
      value: cleaned,
      warning: `Độ dài số điện thoại bất thường (${digits.length} chữ số).`,
    };
  }
  return { value: cleaned };
}

export function normalizeEmail(raw: string | null | undefined): {
  value: string | null;
  valid: boolean;
  isFreeDomain: boolean;
  domain: string | null;
} {
  const s = normalizeUnicode(raw).toLowerCase();
  if (!s || /^(-|n\/a|null|none|chưa có)$/i.test(s)) {
    return { value: null, valid: true, isFreeDomain: false, domain: null };
  }
  const ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s);
  if (!ok) {
    return { value: s, valid: false, isFreeDomain: false, domain: null };
  }
  const domain = s.split('@')[1] || null;
  return {
    value: s,
    valid: true,
    isFreeDomain: domain ? FREE_EMAIL_DOMAINS.has(domain) : false,
    domain,
  };
}

export function normalizeWebsiteUrl(raw: string | null | undefined): {
  url: string | null;
  domain: string | null;
  valid: boolean;
  reason?: string;
} {
  const s = normalizeUnicode(raw);
  if (!s || /^(-|n\/a|null|none)$/i.test(s)) {
    return { url: null, domain: null, valid: true };
  }
  if (/^(javascript|data|vbscript|file):/i.test(s)) {
    return { url: null, domain: null, valid: false, reason: 'Blocked unsafe URL scheme.' };
  }
  const withScheme = /^https?:\/\//i.test(s) ? s : `https://${s}`;
  try {
    const u = new URL(withScheme);
    if (u.protocol !== 'http:' && u.protocol !== 'https:') {
      return { url: null, domain: null, valid: false, reason: 'Only http/https URLs are permitted.' };
    }
    const hostname = u.hostname.toLowerCase().replace(/^www\./, '');
    if (!hostname.includes('.') || hostname === 'localhost') {
      return { url: s, domain: null, valid: false, reason: 'Invalid public hostname.' };
    }
    return { url: u.toString().replace(/\/$/, ''), domain: hostname, valid: true };
  } catch {
    return { url: s, domain: null, valid: false, reason: 'Malformed URL.' };
  }
}

export function normalizeCheckedDateIct(raw: string | null | undefined): {
  raw: string | null;
  isoDate: string | null;
} {
  const s = normalizeUnicode(raw);
  if (!s) return { raw: null, isoDate: null };
  // YYYY-MM-DD or YYYY/MM/DD
  const ymd = /^(\d{4})[-/](\d{1,2})[-/](\d{1,2})/.exec(s);
  if (ymd) {
    const mm = ymd[2].padStart(2, '0');
    const dd = ymd[3].padStart(2, '0');
    return { raw: s, isoDate: `${ymd[1]}-${mm}-${dd}` };
  }
  // DD/MM/YYYY or DD-MM-YYYY (common Vietnamese format)
  const dmy = /^(\d{1,2})[-/](\d{1,2})[-/](\d{4})/.exec(s);
  if (dmy) {
    const dd = dmy[1].padStart(2, '0');
    const mm = dmy[2].padStart(2, '0');
    return { raw: s, isoDate: `${dmy[3]}-${mm}-${dd}` };
  }
  return { raw: s, isoDate: null };
}

function splitMulti(raw: string | null | undefined): string[] {
  const s = normalizeUnicode(raw);
  if (!s) return [];
  return Array.from(
    new Set(
      s
        .split(/[;|,\n]+/)
        .map((x) => normalizeUnicode(x))
        .filter(Boolean)
    )
  );
}

export function resolveContactSphereCodes(raw: string | null | undefined): string[] {
  const tokens = splitMulti(raw);
  const out = new Set<string>();
  for (const tok of tokens) {
    const folded = foldVietnameseText(tok);
    const match = V22_PILOT_CONTACT_SPHERES.find(
      (cs) =>
        cs.code.toLowerCase() === tok.toLowerCase() ||
        cs.slug === folded.replace(/\s+/g, '-') ||
        foldVietnameseText(cs.nameVi) === folded ||
        foldVietnameseText(cs.nameEn) === folded ||
        cs.aliases.some((a) => foldVietnameseText(a) === folded)
    );
    out.add(match ? match.code : tok);
  }
  return Array.from(out);
}

export function resolvePowerTeamCodes(raw: string | null | undefined): string[] {
  const tokens = splitMulti(raw);
  const out = new Set<string>();
  for (const tok of tokens) {
    const folded = foldVietnameseText(tok);
    const match = V22_PILOT_POWER_TEAMS.find(
      (pt) =>
        pt.code.toLowerCase() === tok.toLowerCase() ||
        pt.slug === folded.replace(/\s+/g, '-') ||
        foldVietnameseText(pt.nameVi) === folded ||
        foldVietnameseText(pt.nameEn) === folded ||
        pt.aliases.some((a) => foldVietnameseText(a) === folded)
    );
    out.add(match ? match.code : tok);
  }
  return Array.from(out);
}

export function parseProvinceAndServiceAreas(raw: string | null | undefined): {
  provinceCity: string | null;
  serviceAreas: string[];
} {
  const tokens = splitMulti(raw);
  if (tokens.length === 0) return { provinceCity: null, serviceAreas: [] };

  let provinceCity: string | null = null;
  const serviceAreas = new Set<string>();

  for (const tok of tokens) {
    const f = foldVietnameseText(tok);
    if (f === 'toan quoc' || f === 'nationwide' || f === 'viet nam' || f === 'all') {
      serviceAreas.add('Toàn quốc');
      continue;
    }
    const matched = V22_PROVINCES.find(
      (p) =>
        p.code.toLowerCase() === tok.toLowerCase() ||
        foldVietnameseText(p.nameVi) === f ||
        foldVietnameseText(p.nameEn) === f ||
        (f === 'tphcm' && p.code === 'VN-HCM') ||
        (f === 'hcm' && p.code === 'VN-HCM') ||
        (f === 'ho chi minh' && p.code === 'VN-HCM') ||
        (f === 'ha noi' && p.code === 'VN-HN') ||
        (f === 'da nang' && p.code === 'VN-DN')
    );
    const canonical = matched ? matched.nameVi : tok;
    if (!provinceCity && tokens.length === 1 && canonical !== 'Toàn quốc') {
      provinceCity = canonical;
    }
    serviceAreas.add(canonical);
  }

  return {
    provinceCity,
    serviceAreas: Array.from(serviceAreas),
  };
}

export function parseCatalogSeedHeadings(raw: string | null | undefined): {
  headings: string[];
  containsPricingWarning: boolean;
} {
  const items = splitMulti(raw);
  const pricingRe = /(\d[\d.,]*\s*(đ|vnd|usd|triệu|nghìn|k\b)|giá\s*:|sku\s*:|tồn\s*kho)/i;
  return {
    headings: items.slice(0, 30),
    containsPricingWarning: items.some((i) => pricingRe.test(i)),
  };
}

export function autoDetectPilotColumnMapping(headers: string[]): Record<Pilot23FieldKey, string> {
  const mapping = {} as Record<Pilot23FieldKey, string>;
  const foldedHeaders = headers.map((h) => ({ raw: h, key: foldVietnameseText(h).replace(/\s+/g, '_') }));

  for (const field of PILOT_23_FIELDS) {
    const exact = headers.find((h) => h.trim().toLowerCase() === field.toLowerCase());
    if (exact) {
      mapping[field] = exact;
      continue;
    }
    const fuzzy = foldedHeaders.find((fh) => fh.key === field || fh.key.includes(field));
    mapping[field] = fuzzy ? fuzzy.raw : '';
  }
  return mapping;
}

/** Deterministic non-cryptographic FNV-1a 64-bit hex fingerprint (browser + Node safe). */
export function computeRowFingerprint(input: Record<string, unknown>): string {
  const stable = JSON.stringify(input, Object.keys(input).sort());
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < stable.length; i++) {
    const ch = stable.charCodeAt(i);
    h1 ^= ch;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= ch + ((h1 >>> 16) & 0xff);
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  return `${(h1 >>> 0).toString(16).padStart(8, '0')}${(h2 >>> 0).toString(16).padStart(8, '0')}`;
}

export function parseQcTabRows(records: Record<string, string>[]): V22QcChecklistItem[] {
  if (!records || records.length === 0) {
    return [
      { step: 'QC-01', requirement: 'Đủ 23 trường dữ liệu chuẩn và không bỏ sót dòng trống', status: 'PENDING' },
      { step: 'QC-02', requirement: 'MST và SĐT lưu dạng chuỗi (TEXT), giữ số 0 đầu', status: 'PENDING' },
      { step: 'QC-03', requirement: 'Tất cả bản ghi giữ trạng thái SOURCE_CHECKED / UNCLAIMED / DRAFT_PRIVATE', status: 'PENDING' },
      { step: 'QC-04', requirement: 'Không chứa logo/ảnh bản quyền, danh bạ BNI hoặc PII trái phép', status: 'PENDING' },
    ];
  }
  return records.slice(0, 50).map((r, idx) => {
    const vals = Object.values(r).filter(Boolean);
    const step = r.step || r.Step || r['Bước'] || r['Mã QC'] || vals[0] || `QC-${String(idx + 1).padStart(2, '0')}`;
    const requirement =
      r.requirement || r['Yêu cầu'] || r['Nội dung kiểm tra'] || r['Tiêu chí'] || vals[1] || vals[0] || 'Bước QC';
    const rawStatus = (r.status || r['Trạng thái'] || 'PENDING').toUpperCase();
    const status: V22QcChecklistItem['status'] =
      rawStatus.includes('PASS') || rawStatus.includes('ĐẠT')
        ? 'PASS'
        : rawStatus.includes('FAIL') || rawStatus.includes('KHÔNG')
          ? 'FAIL'
          : rawStatus.includes('REVIEW') || rawStatus.includes('RÀ')
            ? 'REVIEW'
            : 'PENDING';
    return {
      step: normalizeUnicode(step),
      requirement: normalizeUnicode(requirement),
      status,
      note: normalizeUnicode(r.note || r['Ghi chú'] || '') || undefined,
    };
  });
}

export function validateAndStagePilotImport(params: {
  records: Record<string, string>[];
  columnMapping?: Partial<Record<Pilot23FieldKey, string>>;
  existingOrgs: V22OrganizationRecord[];
  sourceNamespace?: string;
}): {
  rows: V22ImportPreviewRow[];
  counts: {
    totalRows: number;
    newRows: number;
    unchangedRows: number;
    updateMetadataRows: number;
    reviewRows: number;
    rejectedRows: number;
    missingTaxIdCount: number;
    missingEmailCount: number;
  };
  columnMapping: Record<Pilot23FieldKey, string>;
} {
  const { records, existingOrgs } = params;
  const headers = records.length > 0 ? Object.keys(records[0]) : [];
  const autoMap = autoDetectPilotColumnMapping(headers);
  const columnMapping: Record<Pilot23FieldKey, string> = { ...autoMap };
  if (params.columnMapping) {
    for (const f of PILOT_23_FIELDS) {
      if (typeof params.columnMapping[f] === 'string') {
        columnMapping[f] = params.columnMapping[f]!;
      }
    }
  }

  const getCell = (rec: Record<string, string>, field: Pilot23FieldKey): string => {
    const col = columnMapping[field];
    if (col && col in rec) return String(rec[col] ?? '');
    if (field in rec) return String(rec[field] ?? '');
    return '';
  };

  // Index existing orgs for deterministic dedupe
  const byExternalId = new Map<string, V22OrganizationRecord>();
  const byTaxId = new Map<string, V22OrganizationRecord>();
  const byDomainName = new Map<string, V22OrganizationRecord>();
  const byDomainOnly = new Map<string, V22OrganizationRecord[]>();

  for (const org of existingOrgs) {
    if (org.externalId) byExternalId.set(org.externalId.toUpperCase(), org);
    if (org.taxIdNormalized) byTaxId.set(org.taxIdNormalized, org);
    if (org.domainNormalized && org.nameNormalized) {
      byDomainName.set(`${org.domainNormalized}::${org.nameNormalized}`, org);
    }
    if (org.domainNormalized) {
      const list = byDomainOnly.get(org.domainNormalized) || [];
      list.push(org);
      byDomainOnly.set(org.domainNormalized, list);
    }
  }

  // Track intra-batch duplicates
  const seenExtInBatch = new Set<string>();
  const seenTaxInBatch = new Set<string>();
  const seenDomainNameInBatch = new Set<string>();

  const rows: V22ImportPreviewRow[] = [];
  let newRows = 0;
  let unchangedRows = 0;
  let updateMetadataRows = 0;
  let reviewRows = 0;
  let rejectedRows = 0;
  let missingTaxIdCount = 0;
  let missingEmailCount = 0;

  records.slice(0, 500).forEach((rec, idx) => {
    const rowNumber = idx + 2; // Row 1 is header
    const errors: V22RowError[] = [];

    const bizboxId = normalizeUnicode(getCell(rec, 'bizbox_id')).toUpperCase();
    const companyName = normalizeUnicode(getCell(rec, 'company_name'));
    const rawLegal = normalizeUnicode(getCell(rec, 'legal_name_or_display')) || companyName;
    const nameNormalized = foldVietnameseText(companyName || rawLegal);

    const tax = normalizeTaxId(getCell(rec, 'tax_id'));
    const phone = normalizePhoneText(getCell(rec, 'business_phone'));
    const email = normalizeEmail(getCell(rec, 'business_email'));
    const web = normalizeWebsiteUrl(getCell(rec, 'website'));
    const src1 = normalizeWebsiteUrl(getCell(rec, 'source_contact_url'));
    const src2 = normalizeWebsiteUrl(getCell(rec, 'source_supplement_url'));
    const geo = parseProvinceAndServiceAreas(getCell(rec, 'province_city'));
    const spheres = resolveContactSphereCodes(getCell(rec, 'contact_sphere'));
    const powerTeams = resolvePowerTeamCodes(getCell(rec, 'power_team'));
    const industries = splitMulti(getCell(rec, 'industry'));
    const catalogSeed = parseCatalogSeedHeadings(getCell(rec, 'catalog_seed'));
    const checkedDate = normalizeCheckedDateIct(getCell(rec, 'checked_date_ict'));
    const chapterRaw = normalizeUnicode(getCell(rec, 'chapter_reference'));
    const sourceType = normalizeUnicode(getCell(rec, 'source_type')) || 'OFFICIAL_COMPANY_SITE';
    const verificationNote = normalizeUnicode(getCell(rec, 'verification_note')) || null;
    const contactChannelType = normalizeUnicode(getCell(rec, 'contact_channel_type')) || null;
    const rawRecordStatus = normalizeUnicode(getCell(rec, 'record_status')).toUpperCase();

    if (!tax.value) missingTaxIdCount += 1;
    if (!email.value) missingEmailCount += 1;

    if (!companyName) {
      errors.push({
        rowNumber,
        externalId: bizboxId || undefined,
        field: 'company_name',
        errorCode: 'MISSING_COMPANY_NAME',
        severity: 'error',
        message: 'Thiếu tên doanh nghiệp (company_name).',
        suggestedResolution: 'Bổ sung tên doanh nghiệp từ nguồn hợp lệ.',
      });
    }

    if (tax.warning) {
      errors.push({
        rowNumber,
        externalId: bizboxId || undefined,
        field: 'tax_id',
        errorCode: 'TAX_ID_FORMAT_REVIEW',
        severity: 'review',
        message: tax.warning,
        suggestedResolution: 'Định dạng cột MST thành TEXT trong Excel/Sheet trước khi xuất.',
      });
    }

    if (phone.warning) {
      errors.push({
        rowNumber,
        externalId: bizboxId || undefined,
        field: 'business_phone',
        errorCode: 'PHONE_FORMAT_REVIEW',
        severity: 'review',
        message: phone.warning,
        suggestedResolution: 'Kiểm tra số 0 đầu và định dạng cột SĐT dạng TEXT.',
      });
    }

    if (!email.valid) {
      errors.push({
        rowNumber,
        externalId: bizboxId || undefined,
        field: 'business_email',
        errorCode: 'INVALID_EMAIL_FORMAT',
        severity: 'review',
        message: `Email doanh nghiệp sai định dạng (${email.value}).`,
        suggestedResolution: 'Sửa lại hoặc để trống (NULL) nếu nguồn không có email hợp lệ.',
      });
    }

    if (!web.valid) {
      errors.push({
        rowNumber,
        externalId: bizboxId || undefined,
        field: 'website',
        errorCode: 'INVALID_WEBSITE_URL',
        severity: 'review',
        message: web.reason || 'URL website không hợp lệ.',
        suggestedResolution: 'Dùng URL http(s) hợp lệ.',
      });
    }

    if (!src1.valid || !src2.valid) {
      errors.push({
        rowNumber,
        externalId: bizboxId || undefined,
        field: !src1.valid ? 'source_contact_url' : 'source_supplement_url',
        errorCode: 'INVALID_SOURCE_URL',
        severity: 'review',
        message: 'URL nguồn kiểm chứng không hợp lệ hoặc bị chặn scheme.',
        suggestedResolution: 'Chỉ chấp nhận URL http:// hoặc https://.',
      });
    }

    if (catalogSeed.containsPricingWarning) {
      errors.push({
        rowNumber,
        externalId: bizboxId || undefined,
        field: 'catalog_seed',
        errorCode: 'CATALOG_SEED_PRICE_WARNING',
        severity: 'warning',
        message: 'catalog_seed có dấu hiệu chứa giá/SKU/tồn kho. Hệ thống chỉ lưu dạng tiêu đề tham chiếu.',
        suggestedResolution: 'Chỉ giữ nhóm ngành hàng tham khảo; giá/SKU phải do owner nhập sau khi claim.',
      });
    }

    if (/\bbni\b/i.test(chapterRaw)) {
      errors.push({
        rowNumber,
        externalId: bizboxId || undefined,
        field: 'chapter_reference',
        errorCode: 'FORBIDDEN_BNI_LABEL_ON_PILOT',
        severity: 'review',
        message: 'Phát hiện nhãn BNI trong chapter_reference — dữ liệu pilot không được gán nhãn BNI.',
        suggestedResolution: 'Để trống chapter_reference nếu không có nguồn ủy quyền.',
      });
    }

    const normalized: V22NormalizedPilotRow = {
      bizbox_id: bizboxId,
      company_name: companyName,
      legal_name_or_display: rawLegal,
      legal_name_verified: false, // Never auto-verified on import
      name_normalized: nameNormalized,
      tax_id: tax.value,
      tax_id_normalized: tax.normalized,
      contact_spheres: spheres,
      power_teams: powerTeams,
      industries,
      province_city: geo.provinceCity,
      service_areas: geo.serviceAreas,
      website: web.url,
      domain_normalized: web.domain,
      business_phone: phone.value,
      business_email: email.valid ? email.value : null,
      contact_channel_type: contactChannelType,
      catalog_seed_headings: catalogSeed.headings,
      source_contact_url: src1.url,
      source_supplement_url: src2.url,
      verification_note: verificationNote,
      checked_date_raw: checkedDate.raw,
      checked_date_ict: checkedDate.isoDate,
      // SOURCE_CHECKED strictly stays SOURCE_CHECKED (never KYC_VERIFIED)
      record_status: rawRecordStatus === 'UNCHECKED' ? 'UNCHECKED' : 'SOURCE_CHECKED',
      // Force safe draft/private/unclaimed lifecycle on import regardless of file values
      claim_status: 'UNCLAIMED',
      publish_status: 'DRAFT_PRIVATE',
      source_type: sourceType,
      chapter_reference: /\bbni\b/i.test(chapterRaw) ? null : chapterRaw || null,
      logo_image_status: 'OWNER_PERMISSION_REQUIRED',
    };

    const rowFingerprint = computeRowFingerprint({
      bizbox_id: normalized.bizbox_id,
      company_name: normalized.company_name,
      tax_id_normalized: normalized.tax_id_normalized,
      domain_normalized: normalized.domain_normalized,
      business_phone: normalized.business_phone,
      business_email: normalized.business_email,
      website: normalized.website,
      contact_spheres: normalized.contact_spheres,
      power_teams: normalized.power_teams,
      industries: normalized.industries,
      service_areas: normalized.service_areas,
      source_contact_url: normalized.source_contact_url,
    });

    const dedupeKey = bizboxId
      ? `ext:${bizboxId}`
      : tax.normalized
        ? `tax:${tax.normalized}`
        : web.domain && nameNormalized
          ? `domname:${web.domain}::${nameNormalized}`
          : nameNormalized
            ? `name:${nameNormalized}`
            : null;

    let rowStatus: V22ImportPreviewRow['rowStatus'] = 'NEW';
    let matchedOrgId: string | null = null;

    const hasHardError = errors.some((e) => e.severity === 'error');
    const hasReview = errors.some((e) => e.severity === 'review');

    if (hasHardError) {
      rowStatus = 'REJECTED';
    } else {
      // Intra-batch duplicate check
      if (bizboxId && seenExtInBatch.has(bizboxId)) {
        rowStatus = 'REVIEW';
        errors.push({
          rowNumber,
          externalId: bizboxId,
          field: 'bizbox_id',
          errorCode: 'DUPLICATE_IN_FILE_EXT_ID',
          severity: 'review',
          message: `Trùng bizbox_id "${bizboxId}" ngay trong cùng tệp import.`,
          suggestedResolution: 'Giữ một dòng duy nhất hoặc rà soát thủ công.',
        });
      } else if (tax.normalized && seenTaxInBatch.has(tax.normalized)) {
        rowStatus = 'REVIEW';
        errors.push({
          rowNumber,
          externalId: bizboxId || undefined,
          field: 'tax_id',
          errorCode: 'DUPLICATE_IN_FILE_TAX_ID',
          severity: 'review',
          message: `Trùng MST "${tax.value}" ngay trong cùng tệp import.`,
          suggestedResolution: 'Không tự gộp; kiểm tra xem có phải chi nhánh hay trùng lặp.',
        });
      } else if (web.domain && nameNormalized && seenDomainNameInBatch.has(`${web.domain}::${nameNormalized}`)) {
        rowStatus = 'REVIEW';
        errors.push({
          rowNumber,
          externalId: bizboxId || undefined,
          field: 'website',
          errorCode: 'DUPLICATE_IN_FILE_DOMAIN_NAME',
          severity: 'review',
          message: `Trùng domain + tên doanh nghiệp trong cùng tệp.`,
          suggestedResolution: 'Loại bỏ dòng trùng trước khi commit.',
        });
      } else {
        // Existing DB dedupe hierarchy:
        const extMatch = bizboxId ? byExternalId.get(bizboxId) : undefined;
        const taxMatch = tax.normalized ? byTaxId.get(tax.normalized) : undefined;
        const domNameMatch =
          web.domain && nameNormalized ? byDomainName.get(`${web.domain}::${nameNormalized}`) : undefined;
        const domOnlyMatches = web.domain ? byDomainOnly.get(web.domain) || [] : [];

        if (extMatch && taxMatch && extMatch.id !== taxMatch.id) {
          rowStatus = 'REVIEW';
          matchedOrgId = extMatch.id;
          errors.push({
            rowNumber,
            externalId: bizboxId || undefined,
            field: 'tax_id',
            errorCode: 'CONFLICT_EXT_ID_VS_TAX_ID',
            severity: 'review',
            message: 'bizbox_id và MST trỏ tới hai doanh nghiệp khác nhau trong DB.',
            suggestedResolution: 'Admin phải duyệt quyết định thủ công; không tự merge.',
          });
        } else if (taxMatch && (taxMatch.nameNormalized !== nameNormalized || (web.domain && taxMatch.domainNormalized && taxMatch.domainNormalized !== web.domain))) {
          rowStatus = 'REVIEW';
          matchedOrgId = taxMatch.id;
          errors.push({
            rowNumber,
            externalId: bizboxId || undefined,
            field: 'tax_id',
            errorCode: 'TAX_ID_CONFLICT_NAME_OR_DOMAIN',
            severity: 'review',
            message: `MST trùng với "${taxMatch.tradingName}" nhưng tên hoặc domain khác nhau.`,
            suggestedResolution: 'Admin xác minh pháp nhân trước khi merge.',
          });
        } else {
          const exactMatch = extMatch || taxMatch || domNameMatch;
          if (exactMatch) {
            matchedOrgId = exactMatch.id;
            if (exactMatch.dataClassification === 'OWNER_APPROVED_REAL' || exactMatch.claimStatus === 'CLAIMED') {
              rowStatus = 'REVIEW';
              errors.push({
                rowNumber,
                externalId: bizboxId || undefined,
                field: 'company_name',
                errorCode: 'OWNER_DATA_PROTECTED',
                severity: 'review',
                message: 'Hồ sơ đã có chủ sở hữu xác nhận — cấm tự động ghi đè từ file import.',
                suggestedResolution: 'Giữ nguyên dữ liệu owner hoặc tạo đề xuất chỉnh sửa.',
              });
            } else {
              const existingFp = computeRowFingerprint({
                bizbox_id: exactMatch.externalId || '',
                company_name: exactMatch.tradingName,
                tax_id_normalized: exactMatch.taxIdNormalized,
                domain_normalized: exactMatch.domainNormalized,
                business_phone: exactMatch.privateContacts.businessPhoneText,
                business_email: exactMatch.privateContacts.businessEmail,
                website: exactMatch.website,
                contact_spheres: exactMatch.contactSphereCodes,
                power_teams: exactMatch.powerTeamCodes,
                industries: exactMatch.industryLabels,
                service_areas: exactMatch.serviceAreas,
                source_contact_url: exactMatch.privateProvenance.sourceContactUrl,
              });
              rowStatus = existingFp === rowFingerprint ? 'UNCHANGED' : 'UPDATE_METADATA';
            }
          } else if (domOnlyMatches.length > 0) {
            rowStatus = 'REVIEW';
            matchedOrgId = domOnlyMatches[0].id;
            errors.push({
              rowNumber,
              externalId: bizboxId || undefined,
              field: 'website',
              errorCode: 'DOMAIN_CONFLICT_DIFFERENT_ENTITY',
              severity: 'review',
              message: `Domain "${web.domain}" đã tồn tại ở "${domOnlyMatches[0].tradingName}" nhưng tên khác nhau.`,
              suggestedResolution: 'Không tự gộp; admin kiểm tra pháp nhân.',
            });
          } else if (hasReview) {
            rowStatus = 'REVIEW';
          }
        }
      }
    }

    if (bizboxId) seenExtInBatch.add(bizboxId);
    if (tax.normalized) seenTaxInBatch.add(tax.normalized);
    if (web.domain && nameNormalized) seenDomainNameInBatch.add(`${web.domain}::${nameNormalized}`);

    if (rowStatus === 'NEW') newRows += 1;
    else if (rowStatus === 'UNCHANGED') unchangedRows += 1;
    else if (rowStatus === 'UPDATE_METADATA') updateMetadataRows += 1;
    else if (rowStatus === 'REVIEW') reviewRows += 1;
    else if (rowStatus === 'REJECTED') rejectedRows += 1;

    rows.push({
      rowNumber,
      externalId: bizboxId || null,
      rowFingerprint,
      dedupeKey,
      matchedOrgId,
      rowStatus,
      raw: rec,
      normalized,
      errors,
    });
  });

  return {
    rows,
    counts: {
      totalRows: rows.length,
      newRows,
      unchangedRows,
      updateMetadataRows,
      reviewRows,
      rejectedRows,
      missingTaxIdCount,
      missingEmailCount,
    },
    columnMapping,
  };
}

/**
 * Projects a V22 organization record strictly for public viewers (Guest/Search/Map/SEO).
 * Returns null for DRAFT_PRIVATE, UNCLAIMED, HIDDEN, SUSPENDED, WITHDRAWN real records.
 */
export function projectPublicDirectoryCard(org: V22OrganizationRecord): V22PublicDirectoryCard | null {
  const isPublishedReal =
    org.dataClassification === 'OWNER_APPROVED_REAL' &&
    org.directoryStatus === 'PUBLISHED' &&
    org.claimStatus === 'CLAIMED' &&
    org.publicVisible;

  const isPublicDemo = org.dataClassification === 'SYNTHETIC_DEMO' && org.isDemo && org.publicVisible;

  if (!isPublishedReal && !isPublicDemo) return null;

  const fv = org.fieldVisibility || DEFAULT_DRAFT_FIELD_VISIBILITY;
  return {
    orgId: org.id,
    slug: org.slug,
    tradingName: org.tradingName,
    legalName: fv.legal_name ? org.legalName : null,
    province: org.province,
    city: org.city,
    serviceAreas: fv.service_areas ? org.serviceAreas : [],
    contactSphereCodes: org.contactSphereCodes,
    powerTeamCodes: org.powerTeamCodes,
    industryLabels: org.industryLabels,
    website: fv.website ? org.website : null,
    publicHotline: fv.hotline ? org.privateContacts.businessPhoneText : null,
    publicEmail: fv.email ? org.privateContacts.businessEmail : null,
    publicTaxId: fv.tax_id ? org.taxId : null,
    logoPath: fv.logo && org.logoImageStatus !== 'OWNER_PERMISSION_REQUIRED' ? org.logoPath : null,
    coverPath: fv.cover && org.logoImageStatus !== 'OWNER_PERMISSION_REQUIRED' ? org.coverPath : null,
    descriptionVi: fv.intro ? org.descriptionVi : '',
    dataClassification: org.dataClassification,
    dataCheckStatus: org.dataCheckStatus,
    claimStatus: org.claimStatus,
    directoryStatus: org.directoryStatus,
    catalogOwnerApproved: org.catalogOwnerApproved,
    isDemo: org.isDemo,
    updatedAt: org.updatedAt,
  };
}

/**
 * Accent-insensitive Vietnamese search & N:N filter engine.
 */
export function filterPublicDirectory(
  cards: V22PublicDirectoryCard[],
  filter: {
    q?: string;
    contactSphere?: string;
    powerTeam?: string;
    industry?: string;
    province?: string;
    verifiedOnly?: boolean;
    page?: number;
    pageSize?: number;
  }
): {
  items: V22PublicDirectoryCard[];
  total: number;
  page: number;
  pageSize: number;
} {
  const qFold = foldVietnameseText(filter.q);
  const provFold = foldVietnameseText(filter.province);
  const indFold = foldVietnameseText(filter.industry);

  const matched = cards.filter((c) => {
    if (filter.contactSphere && filter.contactSphere !== 'all' && !c.contactSphereCodes.includes(filter.contactSphere)) {
      return false;
    }
    if (filter.powerTeam && filter.powerTeam !== 'all' && !c.powerTeamCodes.includes(filter.powerTeam)) {
      return false;
    }
    if (provFold && provFold !== 'all') {
      const hasNationwide = c.serviceAreas.some((a) => foldVietnameseText(a) === 'toan quoc');
      const matchesProv =
        foldVietnameseText(c.province) === provFold ||
        foldVietnameseText(c.city) === provFold ||
        c.serviceAreas.some((a) => foldVietnameseText(a) === provFold) ||
        (provFold === 'toan quoc' && hasNationwide);
      if (!matchesProv && !hasNationwide) return false;
    }
    if (indFold && indFold !== 'all') {
      const indHit = c.industryLabels.some((i) => foldVietnameseText(i).includes(indFold));
      if (!indHit) return false;
    }
    if (filter.verifiedOnly && c.dataCheckStatus !== 'KYC_VERIFIED') {
      return false;
    }
    if (qFold) {
      const hay = foldVietnameseText(
        [c.tradingName, c.legalName || '', c.descriptionVi, ...c.industryLabels, ...c.serviceAreas].join(' ')
      );
      if (!hay.includes(qFold)) return false;
    }
    return true;
  });

  const pageSize = Math.max(1, Math.min(100, Number(filter.pageSize) || 20));
  const page = Math.max(1, Number(filter.page) || 1);
  const start = (page - 1) * pageSize;

  return {
    items: matched.slice(start, start + pageSize),
    total: matched.length,
    page,
    pageSize,
  };
}

export function formatV22PriceLabel(product: { priceMode: 'fixed' | 'rfq_contact'; basePriceVnd: number | null }): string {
  if (product.priceMode === 'rfq_contact' || product.basePriceVnd === null) {
    return 'Liên hệ';
  }
  return `${new Intl.NumberFormat('vi-VN').format(product.basePriceVnd)} đ`;
}

export function resolveV22FreemiumEntitlement(planCode: string | null | undefined): {
  planCode: 'BIZ_FREE' | 'BIZ_PRO';
  liveBillingEnabled: false;
  features: string[];
  isPro: boolean;
} {
  const isPro = planCode === 'BIZ_PRO';
  const freeFeatures = [
    'basic_profile',
    'basic_storefront',
    'basic_catalog',
    'public_contacts',
    'receive_rfq',
    'contact_sphere_membership',
    'power_team_membership',
  ];
  const proExtras = [
    'advanced_crm',
    'multi_catalog',
    'advanced_quotations',
    'storefront_analytics',
    'team_management',
    'ops_tools',
    'reports',
    'advanced_matching',
  ];
  return {
    planCode: isPro ? 'BIZ_PRO' : 'BIZ_FREE',
    liveBillingEnabled: false,
    isPro,
    features: isPro ? [...freeFeatures, ...proExtras] : freeFeatures,
  };
}

/**
 * Generates synthetic-only 20-row pilot test fixture matching the exact structural
 * characteristics described in the spec (20 rows, 23 fields, 4 spheres, 7 power teams,
 * 8 MST / 12 NULL MST, 2 NULL email, SOURCE_CHECKED / UNCLAIMED / DRAFT_PRIVATE,
 * empty chapter_reference, OWNER_PERMISSION_REQUIRED).
 * STRICTLY FOR AUTOMATED TESTING — NEVER real business data or BNI!
 */
export function buildSyntheticPilot20TestFixture(): Record<string, string>[] {
  const spheres = [
    'Văn phòng & Công nghệ',
    'Sản xuất & F&B',
    'Logistics & Thương mại',
    'Xây dựng & Bất động sản',
  ];
  const powerTeams = [
    'Văn phòng phẩm & thiết bị',
    'Giải pháp số cho doanh nghiệp',
    'Nguyên liệu, bao bì & thiết bị F&B',
    'Thực phẩm & đồ uống',
    'Chuyển phát & giao nhận',
    'Kho vận & cảng',
    'Vật liệu & hoàn thiện công trình',
  ];
  const provinces = ['TP. Hồ Chí Minh', 'Hà Nội', 'Đà Nẵng', 'Bình Dương', 'Toàn quốc'];

  return Array.from({ length: 20 }, (_, i) => {
    const idx = i + 1;
    const id = `BOX${String(idx).padStart(4, '0')}`;
    const hasTax = idx <= 8;
    const hasEmail = idx <= 18;
    const sphere = spheres[i % spheres.length];
    const pt = powerTeams[i % powerTeams.length];
    return {
      bizbox_id: id,
      company_name: `Synthetic Test Co ${String(idx).padStart(2, '0')}`,
      legal_name_or_display: `Công ty Kiểm thử Tổng hợp Số ${idx} (synthetic_test_only)`,
      tax_id: hasTax ? `03990000${String(idx).padStart(2, '0')}` : '',
      contact_sphere: sphere,
      power_team: pt,
      industry: `Ngành kiểm thử ${(i % 5) + 1}`,
      province_city: provinces[i % provinces.length],
      website: `https://synthetic-test-${idx}.example.invalid`,
      business_phone: `0900000${String(idx).padStart(3, '0')}`,
      business_email: hasEmail ? `contact@synthetic-test-${idx}.example.invalid` : '',
      contact_channel_type: idx % 2 === 0 ? 'CSKH' : 'Phòng kinh doanh',
      catalog_seed: `Nhóm giải pháp tham chiếu ${idx}`,
      source_contact_url: `https://synthetic-test-${idx}.example.invalid/contact`,
      source_supplement_url: idx % 3 === 0 ? `https://synthetic-test-${idx}.example.invalid/about` : '',
      verification_note: 'synthetic_test_only fixture — NOT real Mr. Dot company data.',
      checked_date_ict: '2026-12-28',
      record_status: 'SOURCE_CHECKED',
      claim_status: 'UNCLAIMED',
      publish_status: 'DRAFT_PRIVATE',
      source_type: 'OFFICIAL_COMPANY_SITE',
      chapter_reference: '',
      logo_image_status: 'OWNER_PERMISSION_REQUIRED',
    };
  });
}
