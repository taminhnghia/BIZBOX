/**
 * BIZBOX 360 V22.0 — Hardened Import / Export Engine (CSV, TSV, JSON & Real OOXML .xlsx)
 *
 * Security upgrade:
 * - Keeps vulnerable SheetJS `xlsx@0.18.5` completely removed.
 * - Adds real ECMA-376 `.xlsx` reading & writing via `xlsxCodec.ts` (`fflate`):
 *   - Multi-sheet support (`01_Doanh nghiệp`, `02_Quy trình QC`)
 *   - Zip-bomb guards, macro ignoring, DOCTYPE blocking
 *   - Preserves phone numbers & tax IDs strictly as text (leading `0` retained)
 * - Keeps strict RFC 4180 CSV/TSV + JSON parsing with:
 *   - 5 MB byte cap, 500-row UI batch cap
 *   - Prototype-pollution key stripping (__proto__, constructor, prototype)
 *   - Formula-injection neutralization on all exported CSV/XLSX cells (=, +, -, @, \t, \r)
 */

import { buildXlsxBytes, parseXlsxBytes, type ParsedXlsxWorkbook, type XlsxSheetInput } from './xlsxCodec.js';

export const SPREADSHEET_ENGINE_INFO = {
  engine: 'bizbox-hardened-ooxml-csv-v22',
  xlsxDependencyRemoved: true,
  replacedPackage: 'xlsx@0.18.5',
  realXlsxSupported: true,
  xlsxLibrary: 'fflate-ooxml-codec',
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

export async function parseSpreadsheetWorkbook(file: File): Promise<ParsedXlsxWorkbook> {
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error('Dung lượng tệp vượt quá giới hạn an toàn 5 MB.');
  }
  const lower = file.name.toLowerCase();
  if (lower.endsWith('.xlsx')) {
    const buffer = await file.arrayBuffer();
    return parseXlsxBytes(new Uint8Array(buffer));
  }
  const single = await parseSpreadsheetFile(file);
  return {
    sheets: [{ name: file.name, rows: [single.headers, ...single.records.map((r) => single.headers.map((h) => r[h] || ''))], headers: single.headers, records: single.records }],
    sheetNames: [file.name],
    macroIgnored: false,
    engine: 'bizbox-ooxml-fflate-v22',
  };
}

export async function parseSpreadsheetFile(file: File): Promise<{ headers: string[]; records: Record<string, string>[] }> {
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error('Dung lượng tệp vượt quá giới hạn an toàn 5 MB.');
  }
  const lower = file.name.toLowerCase();
  if (lower.endsWith('.xlsx')) {
    const buffer = await file.arrayBuffer();
    const wb = parseXlsxBytes(new Uint8Array(buffer));
    const preferred =
      wb.sheets.find((s) => /01_doanh|doanh nghiệp|companies/i.test(s.name)) || wb.sheets[0];
    return { headers: preferred.headers, records: preferred.records.slice(0, MAX_IMPORT_ROWS) };
  }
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
  if (lower.endsWith('.xls')) {
    throw new Error(
      'Định dạng nhị phân cũ (.xls BIFF8) không được hỗ trợ vì lý do bảo mật. Vui lòng lưu lại dưới dạng .xlsx (ECMA-376) hoặc .csv (UTF-8).'
    );
  }
  throw new Error('Chỉ hỗ trợ định dạng an toàn: .xlsx, .csv (UTF-8), .tsv hoặc .json.');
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
 * Real ECMA-376 `.xlsx` binary workbook download (multi-sheet supported).
 * Preserves phone numbers & tax IDs strictly as inline strings (leading `0` retained)
 * and neutralizes formula prefixes (`=`, `+`, `-`, `@`).
 */
export function downloadXlsxWorkbook(filename: string, sheets: XlsxSheetInput[]) {
  const safeName = (filename.replace(/[^a-zA-Z0-9._-]/g, '_').replace(/\.csv$/i, '').replace(/\.xlsx?$/i, '')) + '.xlsx';
  const bytes = buildXlsxBytes(sheets, { neutralizeFormulas: true });
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  const blob = new Blob([copy], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = safeName;
  a.click();
  URL.revokeObjectURL(url);
}

export function downloadXlsxFile(filename: string, sheetName: string, headers: string[], rows: (string | number)[][]) {
  downloadXlsxWorkbook(filename, [{ name: sheetName || 'Sheet1', headers, rows }]);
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
  downloadXlsxFile(
    'bizbox-catalog-template.xlsx',
    'Catalog',
    ['sku', 'name', 'category', 'channel', 'unitPriceVnd', 'moq', 'stockQty', 'unit', 'spec'],
    [
      ['EV-DESK-2027', 'Bàn nâng hạ thông minh, khung thép đôi', 'Office Furniture', 'mall', 6500000, 1, 45, 'Bộ', 'Chiều dài 140cm, động cơ kép "Dual Motor"'],
      ['AP-CHAIR-M2', 'Ghế họp chân quỳ lưới thoáng khí', 'Office Furniture', 'factory', 1450000, 10, 200, 'Cái', 'Khung thép mạ crôm, bảo hành 24 tháng'],
    ]
  );
}

export function exportProcurementTemplateXlsx() {
  downloadXlsxFile(
    'bizbox-procurement-list-template.xlsx',
    'Procurement',
    ['productName', 'spec', 'qty', 'unit', 'budgetVnd', 'preferredBrand', 'deliveryLocation', 'requiredDate'],
    [
      ['Ghế công thái học ErgoViet E9', 'Lưới thoáng, tay 3D', 10, 'Cái', 48000000, 'ErgoViet', 'Quận 1, TP.HCM', '2027-01-20'],
      ['Giấy in A4 Double A 70gsm', 'Thùng 5 ram', 20, 'Thùng', 7200000, 'Double A', 'Quận 1, TP.HCM', '2027-01-15'],
      ['Màn hình cong 34 inch chuyên thiết kế', 'USB-C 90W', 3, 'Cái', 30000000, '', 'Quận 3, TP.HCM', '2027-01-25'],
    ]
  );
}
