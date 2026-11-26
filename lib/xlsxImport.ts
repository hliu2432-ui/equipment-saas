function pad(value: number): string {
  return String(value).padStart(2, '0');
}

function cellText(value: unknown): string {
  if (value === null || value === undefined) return '';
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) return '';
    return `${value.getFullYear()}-${pad(value.getMonth() + 1)}-${pad(value.getDate())}`;
  }
  if (typeof value === 'boolean') return value ? '是' : '否';
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) return '';
    return String(value);
  }
  return String(value).replace(/\u00a0/g, ' ').trim();
}

/**
 * 读取 Excel 的第一个工作表，转换成与 CSV 相同的二维字符串表格。
 * 动态加载 xlsx，避免首屏 bundle 变大。
 */
export async function parseWorkbookToTable(data: ArrayBuffer): Promise<string[][]> {
  let XLSX: typeof import('xlsx');
  try {
    XLSX = await import('xlsx');
  } catch {
    throw new Error('Excel 解析组件加载失败，请刷新页面后重试。');
  }

  const workbook = XLSX.read(data, { type: 'array', cellDates: true, dense: false });
  const sheetName = workbook.SheetNames[0];
  if (!sheetName) throw new Error('Excel 文件里没有工作表。');

  const worksheet = workbook.Sheets[sheetName];
  if (!worksheet) throw new Error('Excel 的第一个工作表为空。');

  const rows = XLSX.utils.sheet_to_json<unknown[]>(worksheet, {
    header: 1,
    defval: '',
    raw: true,
    blankrows: false,
  });

  return rows.map((row) => (Array.isArray(row) ? row.map(cellText) : []));
}
