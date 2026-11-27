import {
  IMPORT_FIELDS,
  INSERT_COLUMNS,
  fieldForHeader,
  normalizeArchiveValue,
  normalizeDateValue,
  normalizeStatusValue,
  normalizeTypeValue,
  type ImportField,
} from './deviceSchema';

export type ImportColumn = {
  header: string;
  field: string | null;
};

export type ImportPreview = {
  rows: Array<Record<string, unknown>>;
  columns: ImportColumn[];
  skipped: Array<{ line: number; reason: string }>;
  dataLines: number;
};

const FIELD_BY_KEY = new Map<string, ImportField>(IMPORT_FIELDS.map((field) => [field.key, field]));

function detectDelimiter(text: string): string {
  const firstLine = text.split(/\r?\n/, 1)[0] ?? '';
  const candidates = [',', '\t', ';'];
  let best = ',';
  let bestCount = -1;
  for (const candidate of candidates) {
    const count = firstLine.split(candidate).length - 1;
    if (count > bestCount) {
      best = candidate;
      bestCount = count;
    }
  }
  return best;
}

export function parseDelimited(text: string): string[][] {
  const src = text.replace(/^\uFEFF/, '');
  const delimiter = detectDelimiter(src);
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let quoted = false;

  for (let index = 0; index < src.length; index += 1) {
    const char = src[index];

    if (quoted) {
      if (char === '"') {
        if (src[index + 1] === '"') {
          cell += '"';
          index += 1;
        } else {
          quoted = false;
        }
      } else {
        cell += char;
      }
      continue;
    }

    if (char === '"') {
      quoted = true;
      continue;
    }

    if (char === delimiter) {
      row.push(cell);
      cell = '';
      continue;
    }

    if (char === '\n' || char === '\r') {
      if (char === '\r' && src[index + 1] === '\n') index += 1;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
      continue;
    }

    cell += char;
  }

  if (cell !== '' || row.length > 0) {
    row.push(cell);
    rows.push(row);
  }

  return rows;
}

function normalizeCell(field: ImportField, value: string): unknown {
  const text = value.trim();
  if (!text) return null;

  switch (field.kind) {
    case 'date':
      return normalizeDateValue(text);
    case 'type':
      return normalizeTypeValue(text);
    case 'status':
      return normalizeStatusValue(text);
    case 'archive':
      return normalizeArchiveValue(text);
    default:
      return text;
  }
}

export function buildImportPreviewFromTable(table: string[][]): ImportPreview {
  const headerRow = table[0] ?? [];
  const columns: ImportColumn[] = headerRow.map((header) => ({
    header: header.trim(),
    field: fieldForHeader(header),
  }));

  const usedFields = new Set<string>();
  for (const column of columns) {
    if (!column.field) continue;
    if (usedFields.has(column.field)) {
      column.field = null;
    } else {
      usedFields.add(column.field);
    }
  }

  const rows: Array<Record<string, unknown>> = [];
  const skipped: Array<{ line: number; reason: string }> = [];

  for (let lineIndex = 1; lineIndex < table.length; lineIndex += 1) {
    const cells = table[lineIndex];
    if (!cells || cells.every((cell) => cell.trim() === '')) continue;

    const payload: Record<string, unknown> = {};

    columns.forEach((column, columnIndex) => {
      if (!column.field) return;
      const field = FIELD_BY_KEY.get(column.field);
      if (!field) return;
      const value = normalizeCell(field, cells[columnIndex] ?? '');
      if (value === null) return;
      const targetColumn = INSERT_COLUMNS[field.key] ?? field.key;
      payload[targetColumn] = value;
    });

    const name = payload.device_name;
    const deviceNo = payload.device_no;

    if (typeof name !== 'string' || !name) {
      skipped.push({ line: lineIndex + 1, reason: '设备名称为空' });
      continue;
    }
    if (typeof deviceNo !== 'string' || !deviceNo) {
      skipped.push({ line: lineIndex + 1, reason: '设备编号为空' });
      continue;
    }

    if (!payload.device_type) payload.device_type = 'special';
    if (!payload.equip_status) payload.equip_status = '在用';
    payload.updated_at = new Date().toISOString();

    rows.push(payload);
  }

  return { rows, columns, skipped, dataLines: Math.max(0, table.length - 1) };
}

export function buildImportPreview(text: string): ImportPreview {
  return buildImportPreviewFromTable(parseDelimited(text));
}
