/**
 * BIZBOX 360 V11.0 — Hardened Zero-Dependency Import / Export Engine (Phases 141–155)
 *
 * Security upgrade:
 * - Removes vulnerable SheetJS `xlsx@0.18.5` completely.
 * - Uses strict RFC 4180 CSV/TSV + JSON parsing with:
 *   - 5 MB byte cap, 500-row UI batch cap (supports chunked multi-batch staging for 3,000+ SKUs)
 *   - Prototype-pollution key stripping (__proto__, constructor, prototype)
 *   - Formula-injection neutralization on all exported CSV cells (=, +, -, @, \t, \r)
 *   - Safe UTF-8 BOM output so Microsoft Excel opens Vietnamese Unicode CSV natively.
 */

export const SPREADSHEET_ENGINE_INFO = {
  engine: 'bizbox-hardened-csv-v11',
  xlsxDependencyRemoved: true,
  replacedPackage: 'xlsx@0.18.5',
  maxUploadBytes: 5 * 1024 * 1024,
  maxBatchRows: 500,
  formulaNeutralization: true,
} as const;

const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const MAX_UPLOAD_BYTES = SPREADSHEET_ENGINE_INFO.maxUploadBytes;
const MAX_IMPORT_ROWS = SPREADSHEET_ENGINE_INFO.maxBatchRows;

/**
 * Neutralize spreadsheet formula injection payloads on CSV export.
 */
export function sanitizeCsvFormula(value: string | number): string {
  const s = String(value ?? '');
  const neutralized = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
  return /[",\n\r]/.test(neutralized) ? `"${neutralized.replace(/"/g, '""')}"` : neutralized;
}

/**
 * RFC 4180 compliant CSV / TSV parser supporting:
 * - UTF-8 BOM stripping
 * - Quoted fields with escaped quotes ("")
 * - Embedded commas and newlines inside quotes
 * - Full Vietnamese Unicode text
 */
export function parseCsv(rawText: string, delimiter: ',' | '\t' = ','): string[][] {
  const text = rawText.replace(/^\uFEFF/, '');
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const next = text[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        field += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === delimiter) {
      row.push(field.trim());
      field = '';
    } else if (ch === '\r' && next === '\n') {
      row.push(field.trim());
      if (row.some((c) => c !== '')) rows.push(row);
      row = [];
      field = '';
      i++;
    } else if (ch === '\n' || ch === '\r') {
      row.push(field.trim());
      if (row.some((c) => c !== '')) rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }

  if (field !== '' || row.length > 0) {
    row.push(field.trim());
    if (row.some((c) => c !== '')) rows.push(row);
  }

  return rows;
}

export function rowsToObjects(
  rows: string[][],
  maxRows: number = MAX_IMPORT_ROWS
): { headers: string[]; records: Record<string, string>[] } {
  if (rows.length === 0) return { headers: [], records: [] };
  const headers = rows[0].map((h) => h.trim());
  const records: Record<string, string>[] = [];
  const cap = Math.max(1, Math.min(maxRows, 5000));
  const limit = Math.min(rows.length, cap + 1);
  for (let i = 1; i < limit; i++) {
    const r = rows[i];
    const obj: Record<string, string> = Object.create(null);
    headers.forEach((h, idx) => {
      if (h && !FORBIDDEN_KEYS.has(h)) obj[h] = (r[idx] ?? '').trim();
    });
    records.push(obj);
  }
  return { headers: headers.filter((h) => h && !FORBIDDEN_KEYS.has(h)), records };
}

export function parseJsonRecords(rawText: string, maxRows: number = MAX_IMPORT_ROWS): { headers: string[]; records: Record<string, string>[] } {
  const parsed = JSON.parse(rawText) as unknown;
  if (!Array.isArray(parsed)) {
    throw new Error('Tệp JSON phải là một mảng các bản ghi.');
  }
  const cap = Math.max(1, Math.min(maxRows, 5000));
  const headerSet = new Set<string>();
  const records: Record<string, string>[] = [];
  for (const item of parsed.slice(0, cap)) {
    if (!item || typeof item !== 'object' || Array.isArray(item)) continue;
    const obj: Record<string, string> = Object.create(null);
    for (const [k, v] of Object.entries(item as Record<string, unknown>)) {
      const cleanKey = k.trim();
      if (!cleanKey || FORBIDDEN_KEYS.has(cleanKey)) continue;
      headerSet.add(cleanKey);
      obj[cleanKey] = String(v ?? '').trim();
    }
    records.push(obj);
  }
  return { headers: Array.from(headerSet), records };
}

export async function parseSpreadsheetFile(file: File): Promise<{ headers: string[]; records: Record<string, string>[] }> {
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error('Dung lượng tệp vượt quá giới hạn an toàn 5 MB.');
  }
  const lower = file.name.toLowerCase();
  if (lower.endsWith('.csv') || lower.endsWith('.txt')) {
    const text = await file.text();
    return rowsToObjects(parseCsv(text, ','));
  }
  if (lower.endsWith('.tsv')) {
    const text = await file.text();
    return rowsToObjects(parseCsv(text, '\t'));
  }
  if (lower.endsWith('.json')) {
    const text = await file.text();
    return parseJsonRecords(text);
  }
  if (lower.endsWith('.xlsx') || lower.endsWith('.xls')) {
    throw new Error(
      'Vì lý do bảo mật (V11.0 đã gỡ bỏ thư viện xlsx@0.18.5 cũ), vui lòng xuất bảng tính Excel sang định dạng CSV UTF-8 (.csv), TSV (.tsv) hoặc JSON (.json) trước khi tải lên.'
    );
  }
  throw new Error('Chỉ hỗ trợ định dạng an toàn: .csv (UTF-8), .tsv hoặc .json.');
}

export interface CatalogImportRow {
  rowIndex: number;
  sku: string;
  name: string;
  category: string;
  channel: 'mall' | 'factory' | 'trading' | 'clearance';
  unitPriceVnd: number;
  moq: number;
  stockQty: number;
  unit: string;
  spec: string;
  errors: string[];
}

export function validateCatalogImportRows(
  records: Record<string, string>[],
  mapping: {
    sku: string;
    name: string;
    category: string;
    channel: string;
    unitPriceVnd: string;
    moq: string;
    stockQty: string;
    unit: string;
    spec: string;
  },
  existingSkus: Set<string>
): CatalogImportRow[] {
  const seenInFile = new Set<string>();
  return records.map((rec, idx) => {
    const sku = (rec[mapping.sku] || '').trim();
    const name = (rec[mapping.name] || '').trim();
    const category = (rec[mapping.category] || 'Office Furniture').trim();
    const rawChannel = (rec[mapping.channel] || 'trading').trim().toLowerCase();
    const channel: CatalogImportRow['channel'] =
      rawChannel === 'mall' || rawChannel === 'factory' || rawChannel === 'clearance' ? rawChannel : 'trading';
    const price = Number((rec[mapping.unitPriceVnd] || '').replace(/[.,\s₫VND]/gi, ''));
    const moq = Number(rec[mapping.moq] || '1');
    const stockQty = Number(rec[mapping.stockQty] || '0');
    const unit = (rec[mapping.unit] || 'Cái').trim();
    const spec = (rec[mapping.spec] || '').trim();

    const errors: string[] = [];
    if (!sku) errors.push('Thiếu SKU');
    else if (seenInFile.has(sku.toUpperCase())) errors.push(`SKU trùng lặp trong tệp (${sku})`);
    else if (existingSkus.has(sku.toUpperCase())) errors.push(`SKU đã tồn tại trong danh mục (${sku})`);
    if (sku) seenInFile.add(sku.toUpperCase());

    if (!name) errors.push('Thiếu tên sản phẩm');
    if (!Number.isFinite(price) || price <= 0) errors.push('Giá không hợp lệ (> 0)');
    if (!Number.isInteger(moq) || moq <= 0) errors.push('MOQ phải là số nguyên > 0');
    if (!Number.isInteger(stockQty) || stockQty < 0) errors.push('Tồn kho phải là số nguyên >= 0');

    return {
      rowIndex: idx + 2,
      sku,
      name,
      category,
      channel,
      unitPriceVnd: Number.isFinite(price) ? price : 0,
      moq: Number.isInteger(moq) ? moq : 1,
      stockQty: Number.isInteger(stockQty) ? stockQty : 0,
      unit,
      spec,
      errors,
    };
  });
}

export interface ProcurementImportRow {
  rowIndex: number;
  productName: string;
  spec: string;
  qty: number;
  unit: string;
  budgetVnd: number;
  preferredBrand: string;
  deliveryLocation: string;
  requiredDate: string;
  errors: string[];
}

export function validateProcurementImportRows(records: Record<string, string>[]): ProcurementImportRow[] {
  return records.map((rec, idx) => {
    const productName = (rec['Tên sản phẩm'] || rec.productName || rec.name || rec.Item || '').trim();
    const spec = (rec['Quy cách'] || rec.spec || rec.specification || '').trim();
    const qty = Number(rec['Số lượng'] || rec.qty || rec.quantity || '0');
    const unit = (rec['Đơn vị'] || rec.unit || 'Cái').trim();
    const budgetVnd = Number((rec['Ngân sách'] || rec.budgetVnd || rec.budget || '0').replace(/[^\d]/g, ''));
    const preferredBrand = (rec['Thương hiệu ưu tiên'] || rec.preferredBrand || rec.brand || '').trim();
    const deliveryLocation = (rec['Địa điểm giao'] || rec.deliveryLocation || rec.location || 'TP.HCM').trim();
    const requiredDate = (rec['Ngày cần hàng'] || rec.requiredDate || rec.date || '2027-01-20').trim();

    const errors: string[] = [];
    if (!productName) errors.push('Thiếu tên sản phẩm');
    if (!Number.isInteger(qty) || qty <= 0) errors.push('Số lượng phải là số nguyên > 0');

    return {
      rowIndex: idx + 2,
      productName,
      spec,
      qty: Number.isInteger(qty) ? qty : 0,
      unit,
      budgetVnd: Number.isFinite(budgetVnd) ? budgetVnd : 0,
      preferredBrand,
      deliveryLocation,
      requiredDate,
      errors,
    };
  });
}

export function buildCsvString(headers: string[], rows: (string | number)[][]): string {
  return '\uFEFF' + [headers.map(sanitizeCsvFormula).join(','), ...rows.map((r) => r.map(sanitizeCsvFormula).join(','))].join('\r\n');
}

export function downloadCsvFile(filename: string, headers: string[], rows: (string | number)[][]) {
  const safeName = filename.replace(/[^a-zA-Z0-9._-]/g, '_');
  const csv = buildCsvString(headers, rows);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = safeName;
  a.click();
  URL.revokeObjectURL(url);
}

/**
 * Legacy helper name preserved for caller compatibility.
 * Emits a formula-safe UTF-8 BOM CSV file (opens natively in Microsoft Excel with Vietnamese Unicode)
 * instead of using the removed `xlsx@0.18.5` package.
 */
export function downloadXlsxFile(filename: string, _sheetName: string, headers: string[], rows: (string | number)[][]) {
  const csvName = filename.replace(/\.xlsx?$/i, '') + '.csv';
  downloadCsvFile(csvName, headers, rows);
}

export function exportCatalogTemplateCsv() {
  downloadCsvFile(
    'bizbox-catalog-template.csv',
    ['sku', 'name', 'category', 'channel', 'unitPriceVnd', 'moq', 'stockQty', 'unit', 'spec'],
    [
      ['EV-DESK-2027', 'Bàn nâng hạ thông minh, khung thép đôi', 'Office Furniture', 'mall', 6500000, 1, 45, 'Bộ', 'Chiều dài 140cm, động cơ kép "Dual Motor"'],
      ['AP-CHAIR-M2', 'Ghế họp chân quỳ lưới thoáng khí', 'Office Furniture', 'factory', 1450000, 10, 200, 'Cái', 'Khung thép mạ crôm, bảo hành 24 tháng'],
    ]
  );
}

export function exportCatalogTemplateXlsx() {
  exportCatalogTemplateCsv();
}

export function exportProcurementTemplateXlsx() {
  downloadCsvFile(
    'bizbox-procurement-list-template.csv',
    ['productName', 'spec', 'qty', 'unit', 'budgetVnd', 'preferredBrand', 'deliveryLocation', 'requiredDate'],
    [
      ['Ghế công thái học ErgoViet E9', 'Lưới thoáng, tay 3D', 10, 'Cái', 48000000, 'ErgoViet', 'Quận 1, TP.HCM', '2027-01-20'],
      ['Giấy in A4 Double A 70gsm', 'Thùng 5 ram', 20, 'Thùng', 7200000, 'Double A', 'Quận 1, TP.HCM', '2027-01-15'],
      ['Màn hình cong 34 inch chuyên thiết kế', 'USB-C 90W', 3, 'Cái', 30000000, '', 'Quận 3, TP.HCM', '2027-01-25'],
    ]
  );
}
