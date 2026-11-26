/* 台账字段与数据库列的共享定义：详情表单、新增、批量导入共用 */

export type ImportFieldKind = 'text' | 'date' | 'type' | 'status' | 'archive';

export type ImportField = {
  key: string;
  label: string;
  aliases: string[];
  kind?: ImportFieldKind;
};

/** 表单字段 → 数据库列（新增/导入时使用） */
export const INSERT_COLUMNS: Record<string, string> = {
  device_name: 'device_name',
  device_no: 'device_id',
  device_type: 'device_type',
  equip_status: 'equip_status',
  reg_code: 'reg_code',
  use_cert_no: 'use_cert_no',
  manufacture_date: 'manufacture_date',
  design_life: 'design_life',
  commission_date: 'commission_date',
  device_variety: 'device_variety',
  install_addr: 'install_addr',
  use_dept: 'use_dept',
  inspector: 'inspector',
  volume: 'volume',
  design_pressure: 'design_pressure',
  design_temp: 'design_temp',
  medium: 'medium',
  recommend_life: 'recommend_life',
  archive_complete: 'archive_complete',
  tank_service_std: 'tank_service_std',
  tank_date: 'tank_inspect_date',
  valve_service_std: 'valve_service_std',
  safety_valve_date: 'safety_valve_inspect_date',
  gauge_service_std: 'gauge_service_std',
  pressure_gauge_date: 'pressure_gauge_inspect_date',
  inlet_dn: 'inlet_dn',
  outlet_dn: 'outlet_dn',
  outlet_length: 'outlet_length',
  frost_protection: 'frost_protection',
  updated_at: 'updated_at',
};

export const IMPORT_FIELDS: ImportField[] = [
  { key: 'device_name', label: '设备名称', aliases: ['设备名称', '设备名', '名称', 'name'] },
  {
    key: 'device_no',
    label: '设备编号',
    aliases: ['设备编号', '设备号', '编号', 'device_id', 'device_no', 'device_code', 'device_number'],
  },
  { key: 'device_type', label: '设备种类', aliases: ['设备种类', '设备类型', '类型', 'device_type'], kind: 'type' },
  {
    key: 'equip_status',
    label: '设备状态',
    aliases: ['设备状态', '状态', 'equip_status', 'device_status', 'status'],
    kind: 'status',
  },
  { key: 'reg_code', label: '设备注册代码', aliases: ['设备注册代码', '注册代码', 'reg_code', 'register_code'] },
  { key: 'use_cert_no', label: '使用证编号', aliases: ['使用证编号', '使用证号', 'use_cert_no', 'cert_no'] },
  { key: 'manufacture_date', label: '制造日期', aliases: ['制造日期', 'manufacture_date', 'produce_date'], kind: 'date' },
  { key: 'design_life', label: '设计使用年限', aliases: ['设计使用年限', '使用年限', 'design_life'] },
  { key: 'commission_date', label: '投入使用日期', aliases: ['投入使用日期', '投用日期', 'commission_date'], kind: 'date' },
  { key: 'device_variety', label: '设备品种', aliases: ['设备品种', 'device_variety', 'variety'] },
  { key: 'install_addr', label: '设备安装地址', aliases: ['设备安装地址', '安装地址', 'install_addr', 'address'] },
  { key: 'use_dept', label: '设备使用部门', aliases: ['设备使用部门', '使用部门', '部门', 'use_dept', 'department', 'dept'] },
  { key: 'inspector', label: '责任点检', aliases: ['责任点检', '点检人', 'inspector', 'checker'] },
  { key: 'volume', label: '容积m³', aliases: ['容积m³', '容积m3', '容积', 'volume'] },
  { key: 'design_pressure', label: '设计压力Mp', aliases: ['设计压力Mp', '设计压力', 'design_pressure'] },
  { key: 'design_temp', label: '设计温度℃', aliases: ['设计温度℃', '设计温度', 'design_temp'] },
  { key: 'medium', label: '介质', aliases: ['介质', 'medium'] },
  { key: 'recommend_life', label: '推荐使用寿命', aliases: ['推荐使用寿命', 'recommend_life'] },
  {
    key: 'archive_complete',
    label: '档案是否齐全',
    aliases: ['档案是否齐全', '档案齐全', 'archive_complete', 'archive'],
    kind: 'archive',
  },
  {
    key: 'tank_service_std',
    label: '储气罐检修标准',
    aliases: ['储气罐检修标准', 'tank_service_std', 'tank_standard'],
  },
  {
    key: 'tank_date',
    label: '储气罐下次检验日期',
    aliases: [
      '储气罐下次检验日期',
      '储气罐检验日期',
      'tank_inspect_date',
      'tank_inspection_date',
      'tank_date',
    ],
    kind: 'date',
  },
  {
    key: 'valve_service_std',
    label: '安全阀检修标准',
    aliases: ['安全阀检修标准', 'valve_service_std', 'valve_standard'],
  },
  {
    key: 'safety_valve_date',
    label: '安全阀下次检验日期',
    aliases: [
      '安全阀下次检验日期',
      '安全阀检验日期',
      'safety_valve_inspect_date',
      'safety_valve_inspection_date',
      'safety_valve_date',
    ],
    kind: 'date',
  },
  {
    key: 'gauge_service_std',
    label: '压力表检修标准',
    aliases: ['压力表检修标准', 'gauge_service_std', 'gauge_standard'],
  },
  {
    key: 'pressure_gauge_date',
    label: '压力表下次检验日期',
    aliases: [
      '压力表下次检验日期',
      '压力表检验日期',
      'pressure_gauge_inspect_date',
      'pressure_gauge_inspection_date',
      'pressure_gauge_date',
    ],
    kind: 'date',
  },
  { key: 'inlet_dn', label: '入口管径', aliases: ['入口管径', 'inlet_dn'] },
  { key: 'outlet_dn', label: '出口管径', aliases: ['出口管径', '出口管经', 'outlet_dn'] },
  { key: 'outlet_length', label: '出口长度', aliases: ['出口长度', 'outlet_length'] },
  { key: 'frost_protection', label: '防冻保温', aliases: ['防冻保温', 'frost_protection'] },
  { key: 'updated_at', label: '台账更新日期', aliases: ['台账更新日期', '更新时间', 'updated_at', 'update_time'], kind: 'date' },
];

export const FIELD_LABELS: Record<string, string> = Object.fromEntries(
  IMPORT_FIELDS.map((field) => [field.key, field.label]),
);

export function normalizeHeader(value: string): string {
  return String(value ?? '')
    .replace(/^\uFEFF/, '')
    .trim()
    .toLowerCase()
    .replace(/[\s\u3000]+/g, '')
    .replace(/[_\-（）()【】[\]:：]/g, '');
}

const HEADER_INDEX = new Map<string, string>();
for (const field of IMPORT_FIELDS) {
  for (const alias of [field.key, field.label, ...field.aliases]) {
    const key = normalizeHeader(alias);
    if (key && !HEADER_INDEX.has(key)) HEADER_INDEX.set(key, field.key);
  }
}

export function fieldForHeader(header: string): string | null {
  return HEADER_INDEX.get(normalizeHeader(header)) ?? null;
}

export function normalizeTypeValue(value: string): 'special' | 'pressure' {
  const text = value.toLowerCase();
  return text.includes('pressure') || value.includes('压力容器') || value.includes('简单压力')
    ? 'pressure'
    : 'special';
}

export function normalizeStatusValue(value: string): '在用' | '停用' {
  const text = value.toLowerCase();
  return text === '停用' || text === 'disabled' || text === 'inactive' || text === '0' || text === '否'
    ? '停用'
    : '在用';
}

export function normalizeArchiveValue(value: string): '齐全' | '不齐全' | null {
  const text = value.trim();
  if (!text) return null;
  if (text === '齐全' || text === '是' || text === 'true' || text === 'yes') return '齐全';
  if (text === '不齐全' || text === '否' || text === 'false' || text === 'no') return '不齐全';
  return null;
}

export function normalizeDateValue(value: string): string | null {
  const text = value.trim();
  if (!text) return null;

  const match = /^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/.exec(text);
  if (match) {
    return `${match[1]}-${String(match[2]).padStart(2, '0')}-${String(match[3]).padStart(2, '0')}`;
  }

  // Excel 里常见的 8 位日期（20270818）和 6 位年月（202708）
  if (/^\d{8}$/.test(text)) {
    const year = Number(text.slice(0, 4));
    const month = Number(text.slice(4, 6));
    const day = Number(text.slice(6, 8));
    if (year >= 1900 && year <= 2100 && month >= 1 && month <= 12 && day >= 1 && day <= 31) {
      return `${text.slice(0, 4)}-${text.slice(4, 6)}-${text.slice(6, 8)}`;
    }
    return null;
  }
  if (/^\d{6}$/.test(text)) {
    const year = Number(text.slice(0, 4));
    const month = Number(text.slice(4, 6));
    if (year >= 1900 && year <= 2100 && month >= 1 && month <= 12) {
      return `${text.slice(0, 4)}-${text.slice(4, 6)}-01`;
    }
    return null;
  }

  // Excel 日期序列号（1900 日期系统）
  if (/^\d{5,7}$/.test(text)) {
    const serial = Number(text);
    if (serial >= 20000 && serial <= 2958465) {
      const date = new Date(Date.UTC(1899, 11, 30) + serial * 86400000);
      return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}-${String(date.getUTCDate()).padStart(2, '0')}`;
    }
  }

  return null;
}
