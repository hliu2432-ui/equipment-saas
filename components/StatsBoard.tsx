import type { ReactNode } from 'react';

export type StatsBoardStats = {
  total: number;
  expired: number;
  soon: number;
  ok: number;
  unknown?: number;
};

type StatsBoardProps = {
  stats: StatsBoardStats;
  className?: string;
};

type CardConfig = {
  key: keyof StatsBoardStats;
  label: string;
  caption: string;
  icon: ReactNode;
  accentClass: string;
  iconClass: string;
  dotClass: string;
  valueClass: string;
  chipClass: string;
  barClass: string;
  glowClass: string;
};

function LayersIcon() {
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
      <path d="m12 3 9 5-9 5-9-5 9-5Z" />
      <path d="m3 12 9 5 9-5M3 16l9 5 9-5" />
    </svg>
  );
}

function AlertIcon() {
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
      <path d="M10.3 3.9 2.4 18a2 2 0 0 0 1.7 3h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
      <path d="M12 9v4m0 4h.01" />
    </svg>
  );
}

function ClockIcon() {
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
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </svg>
  );
}

function ShieldCheckIcon() {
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
      <path d="M12 3 5 6v5c0 4.4 2.9 8.3 7 10 4.1-1.7 7-5.6 7-10V6l-7-3Z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}

const CARDS: CardConfig[] = [
  {
    key: 'total',
    label: '设备总数',
    caption: '台账全部设备',
    icon: <LayersIcon />,
    accentClass: 'bg-blue-500',
    iconClass: 'bg-blue-50 text-blue-600 ring-blue-100',
    dotClass: 'bg-blue-500',
    valueClass: 'text-slate-900',
    chipClass: 'bg-blue-50 text-blue-600',
    barClass: 'bg-blue-500',
    glowClass: 'bg-blue-400/20',
  },
  {
    key: 'expired',
    label: '已过期',
    caption: '需立即安排检验',
    icon: <AlertIcon />,
    accentClass: 'bg-red-500',
    iconClass: 'bg-red-50 text-red-600 ring-red-100',
    dotClass: 'bg-red-500',
    valueClass: 'text-red-600',
    chipClass: 'bg-red-50 text-red-600',
    barClass: 'bg-red-500',
    glowClass: 'bg-red-400/20',
  },
  {
    key: 'soon',
    label: '30 天内临期',
    caption: '建议本周关注',
    icon: <ClockIcon />,
    accentClass: 'bg-amber-500',
    iconClass: 'bg-amber-50 text-amber-600 ring-amber-100',
    dotClass: 'bg-amber-500',
    valueClass: 'text-amber-600',
    chipClass: 'bg-amber-50 text-amber-600',
    barClass: 'bg-amber-500',
    glowClass: 'bg-amber-400/20',
  },
  {
    key: 'ok',
    label: '检验有效',
    caption: '检验状态正常',
    icon: <ShieldCheckIcon />,
    accentClass: 'bg-emerald-500',
    iconClass: 'bg-emerald-50 text-emerald-600 ring-emerald-100',
    dotClass: 'bg-emerald-500',
    valueClass: 'text-emerald-600',
    chipClass: 'bg-emerald-50 text-emerald-600',
    barClass: 'bg-emerald-500',
    glowClass: 'bg-emerald-400/20',
  },
];

function toCount(value: number): number {
  return Number.isFinite(value) ? Math.max(0, Math.trunc(value)) : 0;
}

export default function StatsBoard({
  stats,
  className = '',
  loading = false,
}: StatsBoardProps & { loading?: boolean }) {
  const total = toCount(stats.total);

  return (
    <section
      aria-label="设备检验统计"
      className={`grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4 ${className}`}
    >
      {CARDS.map((card) => {
        const value = toCount(stats[card.key] ?? 0);
        const percent =
          card.key === 'total' ? 100 : total > 0 ? Math.min(100, Math.round((value / total) * 100)) : 0;

        return (
          <article
            key={card.key}
            className="group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-lg"
          >
            <span
              className={`absolute inset-x-0 top-0 h-0.5 ${card.accentClass}`}
              aria-hidden="true"
            />
            <span
              className={`pointer-events-none absolute -right-10 -top-12 h-32 w-32 rounded-full blur-2xl transition-opacity duration-300 group-hover:opacity-80 ${card.glowClass}`}
              aria-hidden="true"
            />

            <div className="relative flex items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="flex items-center gap-2 text-xs font-semibold tracking-wide text-slate-500">
                  <span className={`h-1.5 w-1.5 rounded-full ${card.dotClass}`} aria-hidden="true" />
                  {card.label}
                </p>
                <p
                  className={`mt-3 text-4xl font-bold leading-none tracking-tight tabular-nums ${card.valueClass}`}
                >
                  {loading ? '—' : value.toLocaleString('zh-CN')}
                </p>
              </div>
              <span
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ring-1 ${card.iconClass}`}
              >
                {card.icon}
              </span>
            </div>

            <div className="relative mt-5 flex items-center justify-between gap-3">
              <span
                className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums ${card.chipClass}`}
              >
                {card.key === 'total' ? '全部' : `${percent}%`}
              </span>
              <span className="truncate text-xs text-slate-400">
                {card.key === 'total' && stats.unknown ? `含 ${stats.unknown} 条日期缺失` : card.caption}
              </span>
            </div>

            <div className="relative mt-3 h-1.5 overflow-hidden rounded-full bg-slate-100">
              <span
                className={`block h-full rounded-full ${card.barClass}`}
                style={{ width: `${percent}%` }}
              />
            </div>
          </article>
        );
      })}
    </section>
  );
}
