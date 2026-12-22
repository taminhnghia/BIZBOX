import * as XLSX from 'xlsx';

/**
 * RFC 4180 compliant CSV parser supporting:
 * - UTF-8 BOM stripping
 * - Quoted fields with escaped quotes ("")
 * - Embedded commas and newlines inside quotes
 * - Full Vietnamese Unicode text
 */
export function parseCsv(rawText: string): string[][] {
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
    } else if (ch === ',') {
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

const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
const MAX_IMPORT_ROWS = 500;

export function rowsToObjects(rows: string[][]): { headers: string[]; records: Record<string, string>[] } {
  if (rows.length === 0) return { headers: [], records: [] };
  const headers = rows[0].map((h) => h.trim());
  const records: Record<string, string>[] = [];
  const limit = Math.min(rows.length, MAX_IMPORT_ROWS + 1);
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

export async function parseSpreadsheetFile(file: File): Promise<{ headers: string[]; records: Record<string, string>[] }> {
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error('Dung lượng tệp vượt quá giới hạn an toàn 5 MB.');
  }
  const lower = file.name.toLowerCase();
  if (lower.endsWith('.csv') || lower.endsWith('.txt')) {
    const text = await file.text();
    return rowsToObjects(parseCsv(text));
  }
  if (lower.endsWith('.xlsx') || lower.endsWith('.xls')) {
    const buf = await file.arrayBuffer();
    const workbook = XLSX.read(buf, { type: 'array', cellFormula: false, cellHTML: false });
    const firstSheet = workbook.SheetNames[0];
    if (!firstSheet) return { headers: [], records: [] };
    const sheet = workbook.Sheets[firstSheet];
    const matrix = XLSX.utils.sheet_to_json<unknown[]>(sheet, { header: 1, defval: '' });
    const normalized = matrix.slice(0, MAX_IMPORT_ROWS + 1).map((r) => r.map((cell) => String(cell ?? '').trim()));
    return rowsToObjects(normalized);
  }
  throw new Error('Chỉ hỗ trợ định dạng .csv, .xlsx hoặc .xls.');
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

export function downloadCsvFile(filename: string, headers: string[], rows: (string | number)[][]) {
  const esc = (v: string | number) => {
    const s = String(v ?? '');
    return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const csv = '\uFEFF' + [headers.map(esc).join(','), ...rows.map((r) => r.map(esc).join(','))].join('\r\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function downloadXlsxFile(filename: string, sheetName: string, headers: string[], rows: (string | number)[][]) {
  const ws = XLSX.utils.aoa_to_sheet([headers, ...rows]);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, sheetName.slice(0, 31));
  XLSX.writeFile(wb, filename);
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
      ['EV-DESK-2027', 'Bàn nâng hạ thông minh, khung thép đôi', 'Office Furniture', 'mall', 6500000, 1, 45, 'Bộ', 'Chiều dài 140cm, động cơ kép Dual Motor'],
      ['AP-CHAIR-M2', 'Ghế họp chân quỳ lưới thoáng khí', 'Office Furniture', 'factory', 1450000, 10, 200, 'Cái', 'Khung thép mạ crôm, bảo hành 24 tháng'],
    ]
  );
}

export function exportProcurementTemplateXlsx() {
  downloadXlsxFile(
    'bizbox-procurement-list-template.xlsx',
    'ProcurementList',
    ['productName', 'spec', 'qty', 'unit', 'budgetVnd', 'preferredBrand', 'deliveryLocation', 'requiredDate'],
    [
      ['Ghế công thái học ErgoViet E9', 'Lưới thoáng, tay 3D', 10, 'Cái', 48000000, 'ErgoViet', 'Quận 1, TP.HCM', '2027-01-20'],
      ['Giấy in A4 Double A 70gsm', 'Thùng 5 ram', 20, 'Thùng', 7200000, 'Double A', 'Quận 1, TP.HCM', '2027-01-15'],
      ['Màn hình cong 34 inch chuyên thiết kế', 'USB-C 90W', 3, 'Cái', 30000000, '', 'Quận 3, TP.HCM', '2027-01-25'],
    ]
  );
}
