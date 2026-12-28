/**
 * BIZBOX V22.0 — Real, Hardened ECMA-376 OOXML (.xlsx) Reader & Writer
 *
 * Uses `fflate` (zero-dependency, MIT, no known CVEs) instead of legacy `xlsx@0.18.5`.
 * Security safeguards:
 *  - Rejects archives exceeding max compressed/uncompressed bytes or entry count (zip-bomb guard).
 *  - Completely ignores VBA macros (`vbaProject.bin`) and external links (never executes formulas/macros).
 *  - Blocks XML entity expansion (rejects DOCTYPE declarations).
 *  - Preserves phone numbers & tax IDs strictly as text strings (leading zeros retained).
 *  - Supports multi-sheet workbooks (`01_Doanh nghiệp`, `02_Quy trình QC`, etc.).
 *  - Sanitizes spreadsheet formula prefixes on export cells when requested.
 */

import { strFromU8, strToU8, unzipSync, zipSync, type Zippable } from 'fflate';

export const XLSX_SECURITY_LIMITS = {
  maxCompressedBytes: 5 * 1024 * 1024,
  maxUncompressedBytes: 25 * 1024 * 1024,
  maxEntries: 200,
  maxRowsPerSheet: 2000,
  maxColsPerRow: 100,
  maxCellsTotal: 50_000,
} as const;

export interface ParsedXlsxSheet {
  name: string;
  rows: string[][];
  headers: string[];
  records: Record<string, string>[];
}

export interface ParsedXlsxWorkbook {
  sheets: ParsedXlsxSheet[];
  sheetNames: string[];
  macroIgnored: boolean;
  engine: 'bizbox-ooxml-fflate-v22';
}

const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

function assertNoDoctype(xml: string, partName: string): void {
  if (/<!DOCTYPE|<!ENTITY/i.test(xml)) {
    throw new Error(`Unsafe XML declaration rejected in ${partName}.`);
  }
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function decodeXmlEntities(text: string): string {
  return text
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex: string) => {
      const cp = parseInt(hex, 16);
      return Number.isFinite(cp) ? String.fromCodePoint(cp) : '';
    })
    .replace(/&#(\d+);/g, (_, dec: string) => {
      const cp = parseInt(dec, 10);
      return Number.isFinite(cp) ? String.fromCodePoint(cp) : '';
    })
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
}

function columnRefToIndex(ref: string): number {
  const letters = ref.replace(/[^A-Z]/gi, '').toUpperCase();
  if (!letters) return -1;
  let col = 0;
  for (let i = 0; i < letters.length; i++) {
    col = col * 26 + (letters.charCodeAt(i) - 64);
  }
  return col - 1;
}

function indexToColumnRef(index: number): string {
  let n = index + 1;
  let out = '';
  while (n > 0) {
    const rem = (n - 1) % 26;
    out = String.fromCharCode(65 + rem) + out;
    n = Math.floor((n - 1) / 26);
  }
  return out;
}

function parseAttributes(attrText: string): Record<string, string> {
  const attrs: Record<string, string> = Object.create(null);
  const re = /([a-zA-Z_:][\w:.-]*)\s*=\s*"([^"]*)"/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(attrText)) !== null) {
    if (!FORBIDDEN_KEYS.has(m[1])) {
      attrs[m[1]] = decodeXmlEntities(m[2]);
    }
  }
  return attrs;
}

function extractTextFromXmlRuns(xmlFragment: string): string {
  const parts: string[] = [];
  const tRe = /<(?:\w+:)?t(?:\s[^>]*)?>([\s\S]*?)<\/(?:\w+:)?t>/g;
  let m: RegExpExecArray | null;
  while ((m = tRe.exec(xmlFragment)) !== null) {
    parts.push(decodeXmlEntities(m[1]));
  }
  return parts.join('');
}

function parseSharedStrings(xml: string): string[] {
  assertNoDoctype(xml, 'xl/sharedStrings.xml');
  const strings: string[] = [];
  const siRe = /<(?:\w+:)?si(?:\s[^>]*)?>([\s\S]*?)<\/(?:\w+:)?si>/g;
  let m: RegExpExecArray | null;
  while ((m = siRe.exec(xml)) !== null) {
    strings.push(extractTextFromXmlRuns(m[1]));
  }
  return strings;
}

function parseWorkbookSheets(
  workbookXml: string,
  relsXml: string
): Array<{ name: string; targetPath: string }> {
  assertNoDoctype(workbookXml, 'xl/workbook.xml');
  assertNoDoctype(relsXml, 'xl/_rels/workbook.xml.rels');

  const relMap = new Map<string, string>();
  const relRe = /<(?:\w+:)?Relationship\s+([^>]*?)\/?>/g;
  let rm: RegExpExecArray | null;
  while ((rm = relRe.exec(relsXml)) !== null) {
    const attrs = parseAttributes(rm[1]);
    if (attrs.Id && attrs.Target) {
      let target = attrs.Target.replace(/^\/+/, '');
      if (!target.startsWith('xl/')) target = `xl/${target}`;
      relMap.set(attrs.Id, target);
    }
  }

  const sheets: Array<{ name: string; targetPath: string }> = [];
  const shRe = /<(?:\w+:)?sheet\s+([^>]*?)\/?>/g;
  let sm: RegExpExecArray | null;
  while ((sm = shRe.exec(workbookXml)) !== null) {
    const attrs = parseAttributes(sm[1]);
    const name = attrs.name || `Sheet${sheets.length + 1}`;
    const rid = attrs['r:id'] || attrs.id || '';
    const targetPath = relMap.get(rid) || `xl/worksheets/sheet${sheets.length + 1}.xml`;
    sheets.push({ name, targetPath });
  }
  return sheets;
}

function parseWorksheetRows(
  xml: string,
  sharedStrings: string[],
  partName: string
): string[][] {
  assertNoDoctype(xml, partName);
  const rows: string[][] = [];
  let totalCells = 0;

  const rowRe = /<(?:\w+:)?row(?:\s[^>]*)?>([\s\S]*?)<\/(?:\w+:)?row>/g;
  let rm: RegExpExecArray | null;
  while ((rm = rowRe.exec(xml)) !== null) {
    if (rows.length >= XLSX_SECURITY_LIMITS.maxRowsPerSheet) break;
    const rowBody = rm[1];
    const rowCells: string[] = [];
    let implicitCol = 0;

    const cellRe = /<(?:\w+:)?c(\s[^>]*)?(?:\/>|>([\s\S]*?)<\/(?:\w+:)?c>)/g;
    let cm: RegExpExecArray | null;
    while ((cm = cellRe.exec(rowBody)) !== null) {
      const attrs = cm[1] ? parseAttributes(cm[1]) : Object.create(null);
      const cellBody = cm[2] || '';
      const colIdx = attrs.r ? columnRefToIndex(attrs.r) : implicitCol;
      if (colIdx < 0 || colIdx >= XLSX_SECURITY_LIMITS.maxColsPerRow) continue;
      implicitCol = colIdx + 1;

      totalCells += 1;
      if (totalCells > XLSX_SECURITY_LIMITS.maxCellsTotal) {
        throw new Error(`Workbook exceeds maximum allowed cell count (${XLSX_SECURITY_LIMITS.maxCellsTotal}).`);
      }

      const cellType = attrs.t || '';
      let value = '';
      if (cellType === 'inlineStr') {
        value = extractTextFromXmlRuns(cellBody);
      } else {
        const vMatch = /<(?:\w+:)?v(?:\s[^>]*)?>([\s\S]*?)<\/(?:\w+:)?v>/.exec(cellBody);
        const rawVal = vMatch ? decodeXmlEntities(vMatch[1]) : '';
        if (cellType === 's') {
          const idx = parseInt(rawVal, 10);
          value = Number.isInteger(idx) && idx >= 0 && idx < sharedStrings.length ? sharedStrings[idx] : '';
        } else if (cellType === 'b') {
          value = rawVal === '1' ? 'true' : 'false';
        } else {
          value = rawVal;
        }
      }

      while (rowCells.length <= colIdx) rowCells.push('');
      rowCells[colIdx] = value.trim();
    }

    if (rowCells.some((c) => c !== '')) {
      rows.push(rowCells);
    }
  }

  return rows;
}

function sheetRowsToRecords(rows: string[][]): { headers: string[]; records: Record<string, string>[] } {
  if (rows.length === 0) return { headers: [], records: [] };
  const headers = rows[0].map((h) => h.trim());
  const records: Record<string, string>[] = [];
  for (let i = 1; i < rows.length; i++) {
    const r = rows[i];
    const obj: Record<string, string> = Object.create(null);
    headers.forEach((h, idx) => {
      if (h && !FORBIDDEN_KEYS.has(h)) {
        obj[h] = String(r[idx] ?? '').trim();
      }
    });
    if (Object.values(obj).some((v) => v !== '')) {
      records.push(obj);
    }
  }
  return { headers: headers.filter((h) => h && !FORBIDDEN_KEYS.has(h)), records };
}

/**
 * Parse real binary ECMA-376 `.xlsx` data into multi-sheet structured records.
 */
export function parseXlsxBytes(bytes: Uint8Array): ParsedXlsxWorkbook {
  if (bytes.byteLength === 0) {
    throw new Error('Empty XLSX file.');
  }
  if (bytes.byteLength > XLSX_SECURITY_LIMITS.maxCompressedBytes) {
    throw new Error(`XLSX file exceeds max size (${XLSX_SECURITY_LIMITS.maxCompressedBytes} bytes).`);
  }
  // Verify ZIP local file header magic bytes (PK\x03\x04 or empty archive)
  if (bytes[0] !== 0x50 || bytes[1] !== 0x4b) {
    throw new Error('Invalid XLSX archive signature. File is not a valid ECMA-376 .xlsx workbook.');
  }

  let entryCount = 0;
  let totalUncompressed = 0;
  let macroIgnored = false;

  const files = unzipSync(bytes, {
    filter(file) {
      entryCount += 1;
      if (entryCount > XLSX_SECURITY_LIMITS.maxEntries) {
        throw new Error('XLSX archive contains too many entries (zip-bomb protection).');
      }
      if (/vbaProject\.bin|macrosheets|externalLinks/i.test(file.name)) {
        macroIgnored = true;
        return false;
      }
      if (file.originalSize > XLSX_SECURITY_LIMITS.maxUncompressedBytes) {
        throw new Error('XLSX archive entry exceeds uncompressed size limit.');
      }
      totalUncompressed += file.originalSize;
      if (totalUncompressed > XLSX_SECURITY_LIMITS.maxUncompressedBytes) {
        throw new Error('XLSX archive exceeds total uncompressed size limit.');
      }
      return (
        file.name === 'xl/workbook.xml' ||
        file.name === 'xl/_rels/workbook.xml.rels' ||
        file.name === 'xl/sharedStrings.xml' ||
        /^xl\/worksheets\/sheet\d+\.xml$/i.test(file.name)
      );
    },
  });

  if (!files['xl/workbook.xml'] || !files['xl/_rels/workbook.xml.rels']) {
    throw new Error('XLSX workbook is missing required xl/workbook.xml metadata.');
  }

  const sharedStrings = files['xl/sharedStrings.xml']
    ? parseSharedStrings(strFromU8(files['xl/sharedStrings.xml']))
    : [];

  const sheetDefs = parseWorkbookSheets(
    strFromU8(files['xl/workbook.xml']),
    strFromU8(files['xl/_rels/workbook.xml.rels'])
  );

  const sheets: ParsedXlsxSheet[] = sheetDefs
    .filter((def) => Boolean(files[def.targetPath]))
    .map((def) => {
      const rows = parseWorksheetRows(strFromU8(files[def.targetPath]), sharedStrings, def.targetPath);
      const { headers, records } = sheetRowsToRecords(rows);
      return {
        name: def.name,
        rows,
        headers,
        records,
      };
    });

  if (sheets.length === 0) {
    throw new Error('No readable worksheet found inside XLSX workbook.');
  }

  return {
    sheets,
    sheetNames: sheets.map((s) => s.name),
    macroIgnored,
    engine: 'bizbox-ooxml-fflate-v22',
  };
}

export interface XlsxSheetInput {
  name: string;
  headers: string[];
  rows: (string | number | null | undefined)[][];
}

function sanitizeSheetName(name: string, fallback: string): string {
  const cleaned = name.replace(/[\\/?*[\]:]/g, ' ').trim().slice(0, 31);
  return cleaned || fallback;
}

function buildWorksheetXml(sheet: XlsxSheetInput, neutralizeFormulas: boolean): string {
  const allRows: (string | number | null | undefined)[][] = [sheet.headers, ...sheet.rows];
  const xmlRows = allRows.map((row, rIdx) => {
    const rowNum = rIdx + 1;
    const cells = row.map((raw, cIdx) => {
      const ref = `${indexToColumnRef(cIdx)}${rowNum}`;
      if (raw === null || raw === undefined) {
        return `<c r="${ref}" t="inlineStr"><is><t></t></is></c>`;
      }
      if (typeof raw === 'number' && Number.isFinite(raw)) {
        return `<c r="${ref}"><v>${raw}</v></c>`;
      }
      let str = String(raw);
      if (neutralizeFormulas && /^[=+\-@\t\r]/.test(str)) {
        str = `'${str}`;
      }
      // Explicitly write as inlineStr so Excel NEVER strips leading 0 from phone/tax_id!
      return `<c r="${ref}" t="inlineStr"><is><t xml:space="preserve">${escapeXml(str)}</t></is></c>`;
    });
    return `<row r="${rowNum}">${cells.join('')}</row>`;
  });

  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <sheetData>${xmlRows.join('')}</sheetData>
</worksheet>`;
}

/**
 * Generates a real binary ECMA-376 `.xlsx` workbook (multi-sheet supported).
 * All string cells are stored as `inlineStr` so leading zeros in phone numbers & tax IDs are preserved.
 */
export function buildXlsxBytes(
  sheetsInput: XlsxSheetInput[],
  options: { neutralizeFormulas?: boolean } = {}
): Uint8Array {
  if (sheetsInput.length === 0) {
    throw new Error('At least one worksheet is required to generate an XLSX workbook.');
  }
  const neutralize = options.neutralizeFormulas ?? true;
  const usedNames = new Set<string>();
  const sheets = sheetsInput.map((s, i) => {
    let base = sanitizeSheetName(s.name, `Sheet${i + 1}`);
    if (usedNames.has(base)) base = `${base.slice(0, 28)}_${i + 1}`;
    usedNames.add(base);
    return { ...s, safeName: base, sheetIndex: i + 1 };
  });

  const contentTypesOverrides = sheets
    .map(
      (s) =>
        `<Override PartName="/xl/worksheets/sheet${s.sheetIndex}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`
    )
    .join('');

  const workbookSheets = sheets
    .map(
      (s) =>
        `<sheet name="${escapeXml(s.safeName)}" sheetId="${s.sheetIndex}" r:id="rId${s.sheetIndex}"/>`
    )
    .join('');

  const workbookRels = sheets
    .map(
      (s) =>
        `<Relationship Id="rId${s.sheetIndex}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${s.sheetIndex}.xml"/>`
    )
    .join('');

  const zipFiles: Zippable = {
    '[Content_Types].xml': strToU8(
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  ${contentTypesOverrides}
</Types>`
    ),
    '_rels/.rels': strToU8(
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`
    ),
    'xl/workbook.xml': strToU8(
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets>${workbookSheets}</sheets>
</workbook>`
    ),
    'xl/_rels/workbook.xml.rels': strToU8(
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  ${workbookRels}
</Relationships>`
    ),
  };

  for (const s of sheets) {
    zipFiles[`xl/worksheets/sheet${s.sheetIndex}.xml`] = strToU8(
      buildWorksheetXml(s, neutralize)
    );
  }

  return zipSync(zipFiles, { level: 6 });
}
