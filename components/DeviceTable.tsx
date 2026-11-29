'use client';

import { useMemo, type KeyboardEvent } from 'react';
import {
  formatUpdated,
  getDateInfo,
  getDeviceStatus,
  getDeviceType,
  getUsage,
  type DateInfo,
  type DateTone,
  type DeviceRow,
  type DeviceTone,
} from '../lib/ledger';

/* ------------------------------ 类型 ------------------------------ */

export type DeviceTableProps = {
  data: DeviceRow[];
  onView: (row: DeviceRow) => void;
  emptyTitle?: string;
  emptyHint?: string;
  className?: string;
};

type DecoratedRow = {
  row: DeviceRow;
  name: string;
  deviceNo: string;
  updated: { date: string; time: string };
  tank: DateInfo;
  valve: DateInfo;
  gauge: DateInfo;
  usage: '在用' | '停用';
  status: ReturnType<typeof getDeviceStatus>;
  type: ReturnType<typeof getDeviceType>;
};

/* ----------------------------- 样式映射 ----------------------------- */

const DATE_TEXT_CLASS: Record<DateTone, string> = {
  expired: 'text-red-600',
  soon: 'text-amber-600',
  ok: 'text-emerald-600',
  invalid: 'text-slate-400',
};

const DATE_SUB_CLASS: Record<DateTone, string> = {
  expired: 'text-red-500',
  soon: 'text-amber-500',
  ok: 'text-emerald-500',
  invalid: 'text-slate-400',
};

const CELL_TINT: Record<DateTone, string> = {
  expired: 'bg-red-50/50',
  soon: 'bg-amber-50/50',
  ok: '',
  invalid: '',
};

const STATUS_META: Record<DeviceTone, { label: string; badge: string; dot: string }> = {
  expired: { label: '已过期', badge: 'bg-red-50 text-red-700 ring-red-200', dot: 'bg-red-500' },
  soon: { label: '临期', badge: 'bg-amber-50 text-amber-700 ring-amber-200', dot: 'bg-amber-500' },
  ok: { label: '有效', badge: 'bg-emerald-50 text-emerald-700 ring-emerald-200', dot: 'bg-emerald-500' },
  unknown: { label: '日期异常', badge: 'bg-slate-100 text-slate-500 ring-slate-200', dot: 'bg-slate-400' },
};

const TYPE_META = {
  special: 'bg-blue-50 text-blue-600 ring-blue-200',
  pressure: 'bg-cyan-50 text-cyan-700 ring-cyan-200',
} as const;

/* ------------------------------ 子组件 ------------------------------ */

function handleActivate(event: KeyboardEvent<HTMLElement>, action: () => void) {
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    action();
  }
}

function DateCell({ info }: { info: DateInfo }) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className={`text-sm font-semibold tabular-nums ${DATE_TEXT_CLASS[info.tone]}`}>
        {info.date}
      </span>
      <span className={`text-xs ${DATE_SUB_CLASS[info.tone]}`}>{info.label}</span>
    </div>
  );
}

function StatusBadge({ status }: { status: ReturnType<typeof getDeviceStatus> }) {
  const meta = STATUS_META[status.tone];
  return (
    <span
      title={status.label}
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${meta.badge}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} aria-hidden="true" />
      {meta.label}
    </span>
  );
}

function UsageCell({ usage }: { usage: '在用' | '停用' }) {
  const active = usage === '在用';
  return (
    <span
      className={`inline-flex items-center gap-1.5 text-xs font-medium ${
        active ? 'text-emerald-600' : 'text-slate-400'
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${active ? 'bg-emerald-500' : 'bg-slate-300'}`}
        aria-hidden="true"
      />
      {usage}
    </span>
  );
}

function InboxIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-6 w-6"
      aria-hidden="true"
    >
      <path d="M4 13h4l1.5 3h5L16 13h4" />
      <path d="M6 4h12l2 9v5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-5l2-9Z" />
    </svg>
  );
}

/* ------------------------------- 组件 ------------------------------- */

export default function DeviceTable({
  data,
  onView,
  emptyTitle = '暂无设备数据',
  emptyHint = '请先在 Supabase 的 ledger 表中导入数据。',
  className = '',
}: DeviceTableProps) {
  const decorated = useMemo<DecoratedRow[]>(
    () =>
      data.map((row) => ({
        row,
        name: row.device_name || '未命名设备',
        deviceNo: row.device_no || '—',
        updated: formatUpdated(row.updated_at),
        tank: getDateInfo(row.tank_date),
        valve: getDateInfo(row.safety_valve_date),
        gauge: getDateInfo(row.pressure_gauge_date),
        usage: getUsage(row),
        status: getDeviceStatus(row),
        type: getDeviceType(row),
      })),
    [data],
  );

  if (!data || data.length === 0) {
    return (
      <div className={`overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm ${className}`}>
        <div className="flex flex-col items-center gap-3 px-6 py-16 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
            <InboxIcon />
          </span>
          <div>
            <p className="text-sm font-medium text-slate-700">{emptyTitle}</p>
            <p className="mt-1 text-xs text-slate-400">{emptyHint}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm ${className}`}>
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[960px] text-left text-sm">
          <caption className="sr-only">设备台账与检验到期状态</caption>
          <thead className="bg-slate-50/80 text-xs text-slate-500">
            <tr>
              <th scope="col" className="px-4 py-3 font-semibold">设备名称 / 编号</th>
              <th scope="col" className="px-4 py-3 font-semibold">台账更新日期</th>
              <th scope="col" className="px-4 py-3 font-semibold">储气罐检验</th>
              <th scope="col" className="px-4 py-3 font-semibold">安全阀检验</th>
              <th scope="col" className="px-4 py-3 font-semibold">压力表检验</th>
              <th scope="col" className="px-4 py-3 font-semibold">设备状态</th>
              <th scope="col" className="px-4 py-3 font-semibold">状态</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {decorated.map((item, index) => (
              <tr
                key={item.row.id ?? `${item.deviceNo}-${index}`}
                tabIndex={0}
                title="点击查看 / 编辑设备"
                onClick={() => onView(item.row)}
                onKeyDown={(event) => handleActivate(event, () => onView(item.row))}
                className="cursor-pointer transition-colors hover:bg-slate-50/80 focus:outline-none focus-visible:bg-blue-50/60"
              >
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <span
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-sm font-semibold text-slate-500"
                      aria-hidden="true"
                    >
                      {item.name.trim().slice(0, 1) || '?'}
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-medium text-slate-900">{item.name}</span>
                        <span
                          className={`inline-flex items-center rounded px-1.5 py-0.5 text-[10px] font-semibold ring-1 ring-inset ${TYPE_META[item.type.key]}`}
                        >
                          {item.type.label}
                        </span>
                      </div>
                      <p className="mt-0.5 font-mono text-xs text-slate-400">{item.deviceNo}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <div className="flex flex-col gap-0.5">
                    <span className="text-sm tabular-nums text-slate-700">{item.updated.date}</span>
                    {item.updated.time ? (
                      <span className="text-xs tabular-nums text-slate-400">{item.updated.time}</span>
                    ) : null}
                  </div>
                </td>
                <td className={`px-4 py-3 ${CELL_TINT[item.tank.tone]}`}>
                  <DateCell info={item.tank} />
                </td>
                <td className={`px-4 py-3 ${CELL_TINT[item.valve.tone]}`}>
                  <DateCell info={item.valve} />
                </td>
                <td className={`px-4 py-3 ${CELL_TINT[item.gauge.tone]}`}>
                  <DateCell info={item.gauge} />
                </td>
                <td className="px-4 py-3">
                  <UsageCell usage={item.usage} />
                </td>
                <td className="px-4 py-3">
                  <StatusBadge status={item.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul className="divide-y divide-slate-100 md:hidden">
        {decorated.map((item, index) => (
          <li key={item.row.id ?? `${item.deviceNo}-${index}`}>
            <div
              role="button"
              tabIndex={0}
              onClick={() => onView(item.row)}
              onKeyDown={(event) => handleActivate(event, () => onView(item.row))}
              className="cursor-pointer px-4 py-4 transition-colors hover:bg-slate-50 focus:outline-none focus-visible:bg-blue-50/60"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="truncate font-medium text-slate-900">{item.name}</p>
                    <span
                      className={`inline-flex items-center rounded px-1.5 py-0.5 text-[10px] font-semibold ring-1 ring-inset ${TYPE_META[item.type.key]}`}
                    >
                      {item.type.label}
                    </span>
                  </div>
                  <p className="mt-0.5 font-mono text-xs text-slate-500">{item.deviceNo}</p>
                </div>
                <StatusBadge status={item.status} />
              </div>

              <div className="mt-3 grid grid-cols-3 gap-2">
                <div className={`rounded-lg px-2 py-1.5 ${CELL_TINT[item.tank.tone] || 'bg-slate-50'}`}>
                  <p className="text-[11px] text-slate-400">储气罐</p>
                  <p className={`mt-0.5 text-xs font-semibold tabular-nums ${DATE_TEXT_CLASS[item.tank.tone]}`}>
                    {item.tank.date}
                  </p>
                  <p className={`text-[11px] ${DATE_SUB_CLASS[item.tank.tone]}`}>{item.tank.label}</p>
                </div>
                <div className={`rounded-lg px-2 py-1.5 ${CELL_TINT[item.valve.tone] || 'bg-slate-50'}`}>
                  <p className="text-[11px] text-slate-400">安全阀</p>
                  <p className={`mt-0.5 text-xs font-semibold tabular-nums ${DATE_TEXT_CLASS[item.valve.tone]}`}>
                    {item.valve.date}
                  </p>
                  <p className={`text-[11px] ${DATE_SUB_CLASS[item.valve.tone]}`}>{item.valve.label}</p>
                </div>
                <div className={`rounded-lg px-2 py-1.5 ${CELL_TINT[item.gauge.tone] || 'bg-slate-50'}`}>
                  <p className="text-[11px] text-slate-400">压力表</p>
                  <p className={`mt-0.5 text-xs font-semibold tabular-nums ${DATE_TEXT_CLASS[item.gauge.tone]}`}>
                    {item.gauge.date}
                  </p>
                  <p className={`text-[11px] ${DATE_SUB_CLASS[item.gauge.tone]}`}>{item.gauge.label}</p>
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between text-xs text-slate-400">
                <span className="tabular-nums">
                  更新 {item.updated.date}
                  {item.updated.time ? ` ${item.updated.time}` : ''}
                </span>
                <div className="flex items-center gap-3">
                  <UsageCell usage={item.usage} />
                  <span className="font-medium text-blue-600">查看 →</span>
                </div>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
