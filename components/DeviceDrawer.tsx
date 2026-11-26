'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { supabase } from '../lib/supabaseClient';
import { INSERT_COLUMNS } from '../lib/deviceSchema';

/* ------------------------------ 类型 ------------------------------ */

export type DeviceRecord = {
  id?: string | number | null;
  device_type?: string | null;
  device_name?: string | null;
  device_id?: string | null;
  device_no?: string | null;
  device_code?: string | null;
  updated_at?: string | null;
  [key: string]: unknown;
};

export type DeviceDrawerProps = {
  device: DeviceRecord | null;
  mode?: 'create' | 'edit';
  onClose: () => void;
  onRefresh: () => void | Promise<void>;
};

type FieldType = 'text' | 'date' | 'select';

type FieldDef = {
  key: string;
  label: string;
  type?: FieldType;
  required?: boolean;
  full?: boolean;
  options?: string[];
  aliases?: string[];
  placeholder?: string;
};

type SectionDef = {
  id: string;
  title: string;
  fields: FieldDef[];
};

/* ----------------------------- 字段配置 ----------------------------- */

const DEVICE_NAME_FIELD: FieldDef = {
  key: 'device_name',
  label: '设备名称',
  required: true,
  aliases: ['device_name', 'equipment_name', 'equip_name', 'name'],
  placeholder: '如：1#储气罐',
};

const DEVICE_NO_FIELD: FieldDef = {
  key: 'device_no',
  label: '设备编号',
  required: true,
  aliases: ['device_id', 'device_no', 'device_code', 'device_number'],
  placeholder: '如：630183M11',
};

const STATUS_FIELD: FieldDef = {
  key: 'equip_status',
  label: '设备状态',
  type: 'select',
  options: ['在用', '停用'],
  aliases: ['equip_status', 'device_status', 'status'],
};

// 区块一 · 特种设备
const SPECIAL_FIELDS: FieldDef[] = [
  DEVICE_NAME_FIELD,
  DEVICE_NO_FIELD,
  { key: 'reg_code', label: '设备注册代码', aliases: ['reg_code', 'register_code', 'registration_code'] },
  { key: 'use_cert_no', label: '使用证编号', aliases: ['use_cert_no', 'cert_no', 'certificate_no'] },
  { key: 'manufacture_date', label: '制造日期', type: 'date', aliases: ['manufacture_date', 'produce_date'] },
  { key: 'design_life', label: '设计使用年限', aliases: ['design_life', 'design_lifetime', 'service_life'] },
  { key: 'commission_date', label: '投入使用日期', type: 'date', aliases: ['commission_date', 'use_date'] },
  { key: 'device_variety', label: '设备品种', aliases: ['device_variety', 'variety'] },
  {
    key: 'install_addr',
    label: '设备安装地址',
    full: true,
    aliases: ['install_addr', 'install_address', 'address', 'location'],
  },
  { key: 'use_dept', label: '设备使用部门', aliases: ['use_dept', 'department', 'dept'] },
  { key: 'inspector', label: '责任点检', aliases: ['inspector', 'checker'] },
  STATUS_FIELD,
];

// 区块一 · 简单压力容器
const PRESSURE_FIELDS: FieldDef[] = [
  DEVICE_NAME_FIELD,
  DEVICE_NO_FIELD,
  { key: 'volume', label: '容积m³', aliases: ['volume', 'tank_volume'], placeholder: '如：1.05' },
  {
    key: 'design_pressure',
    label: '设计压力Mp',
    aliases: ['design_pressure'],
    placeholder: '如：1.05',
  },
  { key: 'design_temp', label: '设计温度℃', aliases: ['design_temp', 'design_temperature'] },
  { key: 'medium', label: '介质', aliases: ['medium', 'medium_type'] },
  { key: 'manufacture_date', label: '制造日期', type: 'date', aliases: ['manufacture_date', 'produce_date'] },
  { key: 'recommend_life', label: '推荐使用寿命', aliases: ['recommend_life', 'recommended_life'] },
  {
    key: 'archive_complete',
    label: '档案是否齐全',
    type: 'select',
    options: ['', '齐全', '不齐全'],
    aliases: ['archive_complete', 'archive_completed', 'archive'],
  },
  STATUS_FIELD,
];

// 区块二 ~ 五：通用，任何设备种类都显示
const COMMON_SECTIONS: SectionDef[] = [
  {
    id: 'tank',
    title: '储气罐检验信息',
    fields: [
      { key: 'tank_service_std', label: '检修标准', aliases: ['tank_service_std', 'tank_standard'] },
      {
        key: 'tank_date',
        label: '下次检验日期',
        type: 'date',
        aliases: ['tank_inspect_date', 'tank_inspection_date', 'tank_date'],
      },
    ],
  },
  {
    id: 'valve',
    title: '安全阀检验信息',
    fields: [
      { key: 'valve_service_std', label: '检修标准', aliases: ['valve_service_std', 'valve_standard'] },
      {
        key: 'safety_valve_date',
        label: '下次检验日期',
        type: 'date',
        aliases: ['safety_valve_inspect_date', 'safety_valve_inspection_date', 'safety_valve_date'],
      },
    ],
  },
  {
    id: 'gauge',
    title: '压力表检验信息',
    fields: [
      { key: 'gauge_service_std', label: '检修标准', aliases: ['gauge_service_std', 'gauge_standard'] },
      {
        key: 'pressure_gauge_date',
        label: '下次检验日期',
        type: 'date',
        aliases: ['pressure_gauge_inspect_date', 'pressure_gauge_inspection_date', 'pressure_gauge_date'],
      },
    ],
  },
  {
    id: 'pipe',
    title: '储气罐管路信息',
    fields: [
      { key: 'inlet_dn', label: '入口管径', aliases: ['inlet_dn', 'inlet_diameter'] },
      { key: 'outlet_dn', label: '出口管径', aliases: ['outlet_dn', 'outlet_diameter'] },
      { key: 'outlet_length', label: '出口长度', aliases: ['outlet_length'] },
      { key: 'frost_protection', label: '防冻保温', aliases: ['frost_protection'] },
    ],
  },
];

const ALL_FIELDS: FieldDef[] = [
  ...SPECIAL_FIELDS,
  ...PRESSURE_FIELDS,
  ...COMMON_SECTIONS.flatMap((section) => section.fields),
];

const TYPE_FIELD: FieldDef = {
  key: 'device_type',
  label: '设备种类',
  aliases: ['device_type', 'device_category', 'type'],
};

const UPDATED_FIELD: FieldDef = {
  key: 'updated_at',
  label: '更新时间',
  aliases: ['updated_at', 'update_time', 'updated_time'],
};

/* ----------------------------- 数据转换 ----------------------------- */

function resolveColumn(device: DeviceRecord, field: FieldDef): string | null {
  const candidates = field.aliases ?? [field.key];
  for (const key of candidates) {
    if (Object.prototype.hasOwnProperty.call(device, key)) return key;
  }
  return null;
}

function toText(value: unknown): string {
  if (value === null || value === undefined) return '';
  if (typeof value === 'boolean') return value ? '是' : '否';
  return String(value);
}

function toDateInput(value: unknown): string {
  const text = toText(value);
  const match = /^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/.exec(text);
  if (!match) return '';
  return `${match[1]}-${String(match[2]).padStart(2, '0')}-${String(match[3]).padStart(2, '0')}`;
}

function normalizeType(value: unknown): 'special' | 'pressure' {
  const text = toText(value).toLowerCase();
  return text.includes('pressure') || text.includes('压力容器') || text.includes('简单压力')
    ? 'pressure'
    : 'special';
}

function normalizeStatus(value: unknown): '在用' | '停用' {
  const text = toText(value).toLowerCase();
  return text === '停用' || text === 'disabled' || text === 'inactive' || text === '0' || text === 'false'
    ? '停用'
    : '在用';
}

function normalizeArchive(value: unknown): string {
  const text = toText(value).trim();
  if (value === true || text === 'true' || text === '是' || text === '齐全') return '齐全';
  if (value === false || text === 'false' || text === '否' || text === '不齐全') return '不齐全';
  return '';
}

function buildForm(device: DeviceRecord | null): Record<string, string> {
  const source = device ?? {};
  const form: Record<string, string> = {};

  for (const field of ALL_FIELDS) {
    const column = resolveColumn(source, field);
    const raw = column ? source[column] : undefined;
    form[field.key] = field.type === 'date' ? toDateInput(raw) : toText(raw);
  }

  const typeColumn = resolveColumn(source, TYPE_FIELD);
  form.device_type = normalizeType(typeColumn ? source[typeColumn] : '');

  const statusColumn = resolveColumn(source, STATUS_FIELD);
  form.equip_status = normalizeStatus(statusColumn ? source[statusColumn] : '');

  const archiveColumn = resolveColumn(source, {
    key: 'archive_complete',
    label: '档案是否齐全',
    aliases: ['archive_complete', 'archive_completed', 'archive'],
  });
  form.archive_complete = normalizeArchive(archiveColumn ? source[archiveColumn] : '');

  return form;
}

function insertColumn(field: FieldDef): string {
  return INSERT_COLUMNS[field.key] ?? field.key;
}

function getErrorMessage(error: unknown): string {
  if (error && typeof error === 'object' && 'message' in error) {
    const message = (error as { message?: unknown }).message;
    if (typeof message === 'string' && message) return message;
  }
  return '保存失败，请稍后重试。';
}

function resolvePrimaryKey(
  device: DeviceRecord,
): { column: string; value: string | number } | null {
  for (const column of ['id', 'ledger_id']) {
    const value = device[column];
    if (typeof value === 'string' && value !== '') return { column, value };
    if (typeof value === 'number' && Number.isFinite(value)) return { column, value };
  }
  return null;
}

/* ------------------------------ 子组件 ------------------------------ */

function Field({
  field,
  value,
  error,
  onChange,
}: {
  field: FieldDef;
  value: string;
  error?: string;
  onChange: (key: string, value: string) => void;
}) {
  const id = `device-field-${field.key}`;
  const borderClass = error
    ? 'border-red-300 focus:border-red-400 focus:ring-red-100'
    : 'border-slate-200 focus:border-blue-500 focus:ring-blue-100';
  const controlClass = `w-full rounded-lg border bg-white px-3 py-2 text-sm text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:ring-4 ${borderClass}`;

  return (
    <div className={field.full ? 'sm:col-span-2' : ''}>
      <label htmlFor={id} className="mb-1.5 block text-xs font-semibold text-slate-600">
        {field.label}
        {field.required ? <span className="ml-0.5 text-red-500">*</span> : null}
      </label>

      {field.type === 'select' ? (
        <select
          id={id}
          value={value}
          onChange={(event) => onChange(field.key, event.target.value)}
          className={controlClass}
        >
          {(field.options ?? []).map((option) => (
            <option key={option || 'empty'} value={option}>
              {option || '未填写'}
            </option>
          ))}
        </select>
      ) : (
        <input
          id={id}
          type={field.type === 'date' ? 'date' : 'text'}
          value={value}
          placeholder={field.placeholder}
          onChange={(event) => onChange(field.key, event.target.value)}
          className={controlClass}
        />
      )}

      {error ? <p className="mt-1 text-xs text-red-500">{error}</p> : null}
    </div>
  );
}

function Section({
  index,
  title,
  children,
}: {
  index: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="flex items-center gap-2 border-b border-slate-100 bg-slate-50 px-4 py-2.5">
        <span className="flex h-5 w-5 items-center justify-center rounded bg-blue-100 text-[11px] font-bold text-blue-700">
          {index}
        </span>
        <h3 className="text-sm font-semibold text-slate-800">{title}</h3>
      </div>
      <div className="grid grid-cols-1 gap-4 p-4 sm:grid-cols-2">{children}</div>
    </section>
  );
}

/* ------------------------------ 抽屉主体 ------------------------------ */

function DeviceDrawerPanel({
  device,
  mode,
  onClose,
  onRefresh,
}: {
  device: DeviceRecord | null;
  mode: 'create' | 'edit';
  onClose: () => void;
  onRefresh: () => void | Promise<void>;
}) {
  const isCreate = mode === 'create';
  const [form, setForm] = useState<Record<string, string>>(() => buildForm(device));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const isPressure = form.device_type === 'pressure';
  const baseFields = isPressure ? PRESSURE_FIELDS : SPECIAL_FIELDS;
  const activeFields = [...baseFields, ...COMMON_SECTIONS.flatMap((section) => section.fields)];

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const updateField = (key: string, value: string) => {
    setForm((previous) => ({ ...previous, [key]: value }));
    setErrors((previous) => (previous[key] ? { ...previous, [key]: '' } : previous));
  };

  const handleSave = async () => {
    const nextErrors: Record<string, string> = {};
    for (const field of activeFields) {
      if (field.required && !(form[field.key] ?? '').trim()) {
        nextErrors[field.key] = `请填写${field.label}`;
      }
    }
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    if (!isCreate && !device) {
      setSaveError('设备数据缺失，请关闭后重试。');
      return;
    }

    const primaryKey = isCreate || !device ? null : resolvePrimaryKey(device);
    if (!isCreate && !primaryKey) {
      setSaveError('缺少记录主键 id，无法更新。');
      return;
    }

    setSaving(true);
    setSaveError(null);

    try {
      const payload: Record<string, unknown> = {};

      for (const field of activeFields) {
        const column = isCreate ? insertColumn(field) : device ? resolveColumn(device, field) : null;
        if (!column) continue;

        const raw = (form[field.key] ?? '').trim();

        if (!isCreate && device && field.key === 'archive_complete' && typeof device[column] === 'boolean') {
          payload[column] = raw === '齐全' ? true : raw === '不齐全' ? false : null;
          continue;
        }

        if (isCreate && !raw) continue;
        payload[column] = raw || null;
      }

      if (isCreate) {
        payload.device_type = isPressure ? 'pressure' : 'special';
        payload.updated_at = new Date().toISOString();
      } else if (device) {
        const typeColumn = resolveColumn(device, TYPE_FIELD);
        if (typeColumn) {
          const original = toText(device[typeColumn]);
          const useChinese = /[\u4e00-\u9fa5]/.test(original);
          const englishValue = isPressure ? 'pressure' : 'special';
          const chineseValue = isPressure ? '简单压力容器' : '特种设备';
          payload[typeColumn] = useChinese ? chineseValue : englishValue;
        }

        const updatedColumn = resolveColumn(device, UPDATED_FIELD);
        if (updatedColumn) payload[updatedColumn] = new Date().toISOString();
      }

      if (Object.keys(payload).length === 0) {
        setSaveError('没有可保存的字段（数据表可能缺少对应列）。');
        return;
      }

      if (isCreate) {
        const { error } = await supabase.from('ledger').insert(payload);
        if (error) {
          setSaveError(error.message || '新增失败，请稍后重试。');
          return;
        }
      } else if (primaryKey) {
        const { error } = await supabase
          .from('ledger')
          .update(payload)
          .eq(primaryKey.column, primaryKey.value);
        if (error) {
          setSaveError(error.message || '保存失败，请稍后重试。');
          return;
        }
      }

      try {
        await onRefresh();
      } catch {
        // 刷新失败不影响已保存结果，关闭抽屉后父组件可再次手动刷新
      }
      onClose();
    } catch (error) {
      setSaveError(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!device || isCreate) return;
    const primaryKey = resolvePrimaryKey(device);
    if (!primaryKey) {
      setSaveError('缺少记录主键 id，无法删除。');
      return;
    }

    setDeleting(true);
    setSaveError(null);

    try {
      const { error } = await supabase
        .from('ledger')
        .delete()
        .eq(primaryKey.column, primaryKey.value);
      if (error) {
        setSaveError(error.message || '删除失败，请稍后重试。');
        return;
      }

      try {
        await onRefresh();
      } catch {
        // 删除已成功，刷新失败不影响结果
      }
      onClose();
    } catch (error) {
      setSaveError(getErrorMessage(error));
    } finally {
      setDeleting(false);
    }
  };

  const deviceName = isCreate ? '新增设备' : form.device_name || '设备详情';
  const deviceNo = isCreate ? '填写基础信息后保存到 ledger 表' : form.device_no || '—';

  return (
    <div className="fixed inset-0 z-50">
      <style>{`
        @keyframes device-drawer-in { from { transform: translateX(100%); } to { transform: translateX(0); } }
        @keyframes device-drawer-fade { from { opacity: 0; } to { opacity: 1; } }
      `}</style>

      <div
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
        style={{ animation: 'device-drawer-fade 200ms ease-out' }}
        onClick={onClose}
        aria-hidden="true"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="device-drawer-title"
        className="absolute right-0 top-0 flex h-full w-full max-w-2xl flex-col bg-white shadow-2xl"
        style={{ animation: 'device-drawer-in 260ms cubic-bezier(0.16, 1, 0.3, 1)' }}
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-5 py-5 sm:px-6">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-blue-600">设备档案</p>
            <h2 id="device-drawer-title" className="mt-1 truncate text-lg font-semibold text-slate-900">
              {deviceName}
            </h2>
            <p className="mt-0.5 truncate font-mono text-xs text-slate-400">{deviceNo}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭抽屉"
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.8}
              strokeLinecap="round"
              className="h-5 w-5"
              aria-hidden="true"
            >
              <path d="m6 6 12 12M18 6 6 18" />
            </svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto bg-slate-50/60 px-5 py-5 sm:px-6">
          <div className="space-y-4">
            <Section index="1" title={isPressure ? '简单压力容器基础信息' : '特种设备基础信息'}>
              <div className="sm:col-span-2">
                <span className="mb-1.5 block text-xs font-semibold text-slate-600">设备种类</span>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { value: 'special', label: '特种设备', desc: '注册代码、使用证等' },
                    { value: 'pressure', label: '简单压力容器', desc: '容积、设计压力等' },
                  ].map((item) => {
                    const active = form.device_type === item.value;
                    return (
                      <button
                        key={item.value}
                        type="button"
                        aria-pressed={active}
                        onClick={() => updateField('device_type', item.value)}
                        className={`rounded-xl border px-3 py-2.5 text-left transition ${
                          active
                            ? 'border-blue-500 bg-blue-50 ring-1 ring-blue-200'
                            : 'border-slate-200 bg-white hover:border-slate-300'
                        }`}
                      >
                        <span
                          className={`block text-sm font-medium ${
                            active ? 'text-blue-700' : 'text-slate-700'
                          }`}
                        >
                          {item.label}
                        </span>
                        <span className="mt-0.5 block text-[11px] text-slate-400">{item.desc}</span>
                      </button>
                    );
                  })}
                </div>
                <p className="mt-1.5 text-[11px] text-slate-400">
                  切换设备种类会切换基础字段，区块二至五的通用检验信息始终保留。
                </p>
              </div>

              {baseFields.map((field) => (
                <Field
                  key={field.key}
                  field={field}
                  value={form[field.key] ?? ''}
                  error={errors[field.key]}
                  onChange={updateField}
                />
              ))}
            </Section>

            {COMMON_SECTIONS.map((section, sectionIndex) => (
              <Section key={section.id} index={String(sectionIndex + 2)} title={section.title}>
                {section.fields.map((field) => (
                  <Field
                    key={field.key}
                    field={field}
                    value={form[field.key] ?? ''}
                    error={errors[field.key]}
                    onChange={updateField}
                  />
                ))}
              </Section>
            ))}
          </div>
        </div>

        <div className="border-t border-slate-200 bg-white px-5 py-4 sm:px-6">
          <div className="flex flex-wrap items-center gap-3">
            {!isCreate ? (
              confirmDelete ? (
                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium text-red-600">确认删除该设备？</span>
                  <button
                    type="button"
                    onClick={() => void handleDelete()}
                    disabled={deleting}
                    className="rounded-md bg-red-600 px-2.5 py-1 text-xs font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {deleting ? '删除中…' : '确认删除'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    disabled={deleting}
                    className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-500 transition hover:bg-slate-50 disabled:opacity-60"
                  >
                    取消
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  disabled={saving}
                  className="text-xs font-medium text-red-600 transition hover:text-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  删除设备
                </button>
              )
            ) : null}

            <p className="mr-auto min-w-0 flex-1 truncate text-xs text-red-600">{saveError ?? ''}</p>
            <button
              type="button"
              onClick={onClose}
              disabled={saving || deleting}
              className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              取消
            </button>
            <button
              type="button"
              onClick={() => void handleSave()}
              disabled={saving || deleting}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {saving ? (
                <>
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                    className="h-4 w-4 animate-spin"
                    aria-hidden="true"
                  >
                    <path d="M12 3a9 9 0 1 1-6.4 2.6" />
                  </svg>
                  {isCreate ? '创建中…' : '保存中…'}
                </>
              ) : isCreate ? (
                '创建设备'
              ) : (
                '保存修改'
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------ 对外组件 ------------------------------ */

export default function DeviceDrawer({
  device,
  mode = 'edit',
  onClose,
  onRefresh,
}: DeviceDrawerProps) {
  if (mode === 'edit' && !device) return null;
  return (
    <DeviceDrawerPanel
      key={mode === 'create' ? 'create' : String(device?.id ?? 'device')}
      device={device}
      mode={mode}
      onClose={onClose}
      onRefresh={onRefresh}
    />
  );
}
