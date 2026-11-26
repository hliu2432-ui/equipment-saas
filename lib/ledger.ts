import { dayDiff } from './helpers';

/* ------------------------------ 类型 ------------------------------ */

export type DeviceRow = {
  id?: string | number | null;
  device_type?: string | null;
  device_name?: string | null;
  device_id?: string | null;
  device_no?: string | null;
  device_code?: string | null;
  updated_at?: string | null;
  equip_status?: string | null;
  device_status?: string | null;
  status?: string | null;
  use_dept?: string | null;
  inspector?: string | null;
  [key: string]: unknown;
};

export type DateTone = 'expired' | 'soon' | 'ok' | 'invalid';
export type DeviceTone = 'expired' | 'soon' | 'ok' | 'unknown';

export type DateInfo = {
  tone: DateTone;
  days: number | null;
  date: string;
  label: string;
};

export type DeviceStatus = {
  tone: DeviceTone;
  label: string;
  days: number | null;
};

export type LedgerStats = {
  total: number;
  expired: number;
  soon: number;
  ok: number;
  unknown: number;
};

/* ----------------------------- 列名别名 ----------------------------- */

export const TANK_DATE_KEYS = ['tank_inspect_date', 'tank_inspection_date', 'tank_date'];
export const VALVE_DATE_KEYS = [
  'safety_valve_inspect_date',
  'safety_valve_inspection_date',
  'safety_valve_date',
  'valve_inspect_date',
];
export const GAUGE_DATE_KEYS = [
  'pressure_gauge_inspect_date',
  'pressure_gauge_inspection_date',
  'pressure_gauge_date',
  'gauge_inspect_date',
];
export const DEVICE_NAME_KEYS = ['device_name', 'equipment_name', 'equip_name', 'name'];
export const DEVICE_ID_KEYS = [
  'device_id',
  'device_no',
  'device_code',
  'device_number',
  'equipment_no',
  'equipment_id',
];
export const UPDATED_KEYS = ['updated_at', 'update_time', 'updated_time', 'modify_time'];
export const DEPT_KEYS = ['use_dept', 'department', 'dept', 'use_department'];
export const INSPECTOR_KEYS = ['inspector', 'checker', 'responsible_person'];
export const USAGE_KEYS = ['equip_status', 'device_status', 'status', 'running_status'];
export const PHOTO_KEYS = [
  'photo_nameplate',
  'photo_use_mark',
  'photo_use_reg_cert',
  'photo_overdesign_reg_cert',
  'photo_shenban_code',
  'photo_label',
  'photo_dial',
  'photo_inlet_dn',
  'photo_outlet_dn',
  'photo_outlet_length',
  'photo_frost_protection',
  'photo_pipe',
  'photo_pipe_2',
  'photo_path',
];

const MAX_REASONABLE_DAYS = 3650;

/* ----------------------------- 基础工具 ----------------------------- */

export function pick(row: DeviceRow, keys: string[]): string | null {
  for (const key of keys) {
    const value = row[key];
    if (typeof value === 'string' && value.trim() !== '') return value.trim();
    if (typeof value === 'number' && Number.isFinite(value)) return String(value);
  }
  return null;
}

export function formatDate(value: string): string {
  const match = /^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/.exec(value);
  if (!match) return value;
  return `${match[1]}-${String(match[2]).padStart(2, '0')}-${String(match[3]).padStart(2, '0')}`;
}

export function formatUpdated(value: string | null): { date: string; time: string } {
  if (!value) return { date: '—', time: '' };
  const text = value.replace('T', ' ');
  const match = /(\d{4}-\d{2}-\d{2})[ ]?(\d{2}:\d{2})/.exec(text);
  if (match) return { date: match[1], time: match[2] };
  return { date: text.slice(0, 10) || '—', time: '' };
}

/* ----------------------------- 日期状态 ----------------------------- */

export function infoOf(value: string | null): DateInfo {
  if (!value) return { tone: 'invalid', days: null, date: '—', label: '未填写' };

  const days = dayDiff(value);
  if (days === null || Math.abs(days) > MAX_REASONABLE_DAYS) {
    return { tone: 'invalid', days: null, date: formatDate(value), label: '日期异常' };
  }

  if (days < 0) {
    return {
      tone: 'expired',
      days,
      date: formatDate(value),
      label: `已过期 ${Math.abs(days)} 天`,
    };
  }

  if (days <= 30) {
    return {
      tone: 'soon',
      days,
      date: formatDate(value),
      label: days === 0 ? '今天到期' : `剩 ${days} 天`,
    };
  }

  return { tone: 'ok', days, date: formatDate(value), label: `剩 ${days} 天` };
}

export function statusOf(row: DeviceRow): DeviceStatus {
  const infos = [
    infoOf(pick(row, TANK_DATE_KEYS)),
    infoOf(pick(row, VALVE_DATE_KEYS)),
    infoOf(pick(row, GAUGE_DATE_KEYS)),
  ];
  const valid = infos.filter((info): info is DateInfo & { days: number } => info.days !== null);

  if (valid.length === 0) {
    const hasDate = infos.some((info) => info.date !== '—');
    return { tone: 'unknown', label: hasDate ? '日期异常' : '日期缺失', days: null };
  }

  const worst = valid.reduce((current, next) => (next.days < current.days ? next : current));
  return { tone: worst.tone === 'invalid' ? 'unknown' : worst.tone, label: worst.label, days: worst.days };
}

export function statsOf(rows: DeviceRow[]): LedgerStats {
  const stats: LedgerStats = { total: rows.length, expired: 0, soon: 0, ok: 0, unknown: 0 };
  for (const row of rows) {
    stats[statusOf(row).tone] += 1;
  }
  return stats;
}

/* ----------------------------- 业务字段 ----------------------------- */

export function typeOf(row: DeviceRow): { key: 'special' | 'pressure'; label: string } {
  const value = pick(row, ['device_type', 'device_category', 'type', 'category']) ?? '';
  const normalized = value.toLowerCase();
  const isPressure =
    normalized.includes('pressure') ||
    value.includes('压力容器') ||
    value.includes('简单压力');
  return isPressure
    ? { key: 'pressure', label: '简单压力容器' }
    : { key: 'special', label: '特种设备' };
}

export function usageOf(row: DeviceRow): '在用' | '停用' {
  const value = (pick(row, USAGE_KEYS) ?? '').toLowerCase();
  return value === '停用' || value === 'disabled' || value === 'inactive' || value === '0'
    ? '停用'
    : '在用';
}

export function photoOf(row: DeviceRow): string | null {
  for (const key of PHOTO_KEYS) {
    const value = row[key];
    if (typeof value === 'string' && /^(https?:|data:|blob:)/i.test(value)) return value;
  }
  return null;
}

export function optionsOf(rows: DeviceRow[], keys: string[]): string[] {
  const values = new Set<string>();
  for (const row of rows) {
    const value = pick(row, keys);
    if (value) values.add(value);
  }
  return [...values].sort((a, b) => a.localeCompare(b, 'zh-CN'));
}
