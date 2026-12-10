import type { ReactNode } from 'react';
import { ArrowDownRight, ArrowUpRight, Info, Lock } from 'lucide-react';
import { cx } from '../lib/format';

export function Page({ title, subtitle, actions, children }: { title: string; subtitle?: string; actions?: ReactNode; children: ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-[1320px] px-4 pb-16 pt-6 sm:px-8 sm:pt-8 animate-rise">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[26px] font-semibold tracking-[-0.02em] text-ink">{title}</h1>
          {subtitle && <p className="mt-1 max-w-2xl text-sm text-ink2">{subtitle}</p>}
        </div>
        {actions}
      </div>
      <div className="space-y-5">{children}</div>
    </div>
  );
}

export function Card({ title, hint, right, children, className, pad = true }: {
  title?: string; hint?: string; right?: ReactNode; children: ReactNode; className?: string; pad?: boolean;
}) {
  return (
    <section className={cx('rounded-2xl border border-line bg-surface shadow-card', className)}>
      {(title || right) && (
        <header className="flex items-start justify-between gap-3 px-5 pt-4">
          <div>
            {title && <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-ink">{title}</h2>}
            {hint && <p className="mt-0.5 text-xs text-muted">{hint}</p>}
          </div>
          {right}
        </header>
      )}
      <div className={cx(pad ? 'p-5' : '', title && pad && 'pt-3')}>{children}</div>
    </section>
  );
}

export function Grid({ cols = 4, children }: { cols?: 2 | 3 | 4 | 5; children: ReactNode }) {
  const map = {
    2: 'sm:grid-cols-2',
    3: 'sm:grid-cols-2 lg:grid-cols-3',
    4: 'grid-cols-2 lg:grid-cols-4',
    5: 'sm:grid-cols-2 lg:grid-cols-5',
  };
  return <div className={cx('grid gap-3 sm:gap-4', cols === 4 ? '' : 'grid-cols-1', map[cols])}>{children}</div>;
}

/** Stat tile: the number is the chart. Delta is coloured by whether the move is good. */
export function Kpi({ label, value, delta, goodWhen = 'up', sub, def, target }: {
  label: string; value: string; delta?: number; goodWhen?: 'up' | 'down' | 'neutral'; sub?: string; def?: string; target?: { text: string; met: boolean };
}) {
  const hasDelta = delta !== undefined && isFinite(delta) && Math.abs(delta) >= 0.005;
  const good = hasDelta && (goodWhen === 'up' ? delta! > 0 : delta! < 0);
  return (
    <div className="min-w-0 rounded-2xl border border-line bg-surface p-4 shadow-card transition hover:shadow-pop sm:p-5">
      <div className="flex items-center gap-1.5 text-[13px] font-medium text-ink2">
        {label}
        {def && (
          <span className="peer relative cursor-help" title={def}>
            <Info size={13} className="text-muted" />
          </span>
        )}
      </div>
      <div className="mt-2 text-[22px] font-semibold sm:text-[28px] leading-none tracking-[-0.02em] text-ink">{value}</div>
      <div className="mt-3 flex min-h-[20px] flex-wrap items-center gap-x-2 gap-y-1 text-xs">
        {hasDelta && (
          <span className={cx('inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 font-medium tnum', goodWhen === 'neutral' ? 'bg-sunken text-ink2' : good ? 'bg-good/10 text-good' : 'bg-bad/10 text-bad')}>
            {delta! > 0 ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
            {Math.abs(delta! * 100).toFixed(0)}%
          </span>
        )}
        {target && (
          <span className={cx('inline-flex items-center gap-1 font-medium', target.met ? 'text-good' : 'text-warn')}>
            <span className={cx('h-1.5 w-1.5 rounded-full', target.met ? 'bg-good' : 'bg-warn')} />
            {target.text}
          </span>
        )}
        {sub && <span className="text-muted">{sub}</span>}
      </div>
    </div>
  );
}

export function Badge({ tone = 'neutral', children }: { tone?: 'neutral' | 'good' | 'warn' | 'bad' | 'brand'; children: ReactNode }) {
  const tones = {
    neutral: 'bg-sunken text-ink2',
    good: 'bg-good/10 text-good',
    warn: 'bg-warn/15 text-warn',
    bad: 'bg-bad/10 text-bad',
    brand: 'bg-brand/10 text-brand',
  };
  return <span className={cx('inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-medium', tones[tone])}>{children}</span>;
}

export function Segmented<T extends string | number>({ value, options, onChange, size = 'md' }: {
  value: T; options: { value: T; label: string }[]; onChange: (v: T) => void; size?: 'sm' | 'md';
}) {
  return (
    <div className="inline-flex rounded-xl border border-line bg-sunken p-0.5">
      {options.map((o) => (
        <button
          key={String(o.value)}
          onClick={() => onChange(o.value)}
          className={cx(
            'rounded-[10px] font-medium transition',
            size === 'sm' ? 'px-2.5 py-1 text-xs' : 'px-3 py-1.5 text-[13px]',
            value === o.value ? 'bg-surface text-ink shadow-card' : 'text-ink2 hover:text-ink',
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** Horizontal bars in HTML — crisper than a chart for ranked lists. */
export function BarList({ items, format, color = 'bg-brand' }: {
  items: { label: ReactNode; value: number; note?: string }[]; format: (v: number) => string; color?: string;
}) {
  const max = Math.max(...items.map((i) => i.value), 1e-9);
  return (
    <ul className="space-y-3">
      {items.map((it, i) => (
        <li key={i} title={`${typeof it.label === 'string' ? it.label : ''} ${format(it.value)}`}>
          <div className="mb-1 flex items-baseline justify-between gap-3 text-[13px]">
            <span className="truncate text-ink">{it.label}</span>
            <span className="shrink-0 font-medium text-ink tnum">
              {format(it.value)}
              {it.note && <span className="ml-1.5 font-normal text-muted">{it.note}</span>}
            </span>
          </div>
          <div className="h-1.5 rounded-full bg-sunken">
            <div className={cx('h-1.5 rounded-full', color)} style={{ width: `${(it.value / max) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

export function Table({ head, children, minWidth = 720 }: { head: { label: string; right?: boolean }[]; children: ReactNode; minWidth?: number }) {
  return (
    <div className="-mx-5 -mb-5 overflow-x-auto">
      <table className="w-full text-[13px]" style={{ minWidth }}>
        <thead>
          <tr className="border-y border-line bg-sunken/60 text-left text-[11px] font-medium uppercase tracking-wide text-muted">
            {head.map((h) => (
              <th key={h.label} className={cx('whitespace-nowrap px-5 py-2.5 font-medium', h.right && 'text-right')}>{h.label}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line tnum">{children}</tbody>
      </table>
    </div>
  );
}

export const Td = ({ children, right, className }: { children: ReactNode; right?: boolean; className?: string }) => (
  <td className={cx('whitespace-nowrap px-5 py-3 text-ink', right && 'text-right', className)}>{children}</td>
);

export function Legend({ items }: { items: { label: string; color: string }[] }) {
  return (
    <div className="flex flex-wrap items-center gap-4 text-xs text-ink2">
      {items.map((i) => (
        <span key={i.label} className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full" style={{ background: i.color }} />
          {i.label}
        </span>
      ))}
    </div>
  );
}

export function ChartTooltip({ active, payload, label, format, labelFormat }: {
  active?: boolean;
  payload?: { name?: string; value?: number; color?: string; dataKey?: string }[];
  label?: string | number;
  format: (v: number, key?: string) => string;
  labelFormat?: (l: string) => string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-line bg-surface px-3 py-2 text-xs shadow-pop">
      <div className="mb-1 font-medium text-ink">{labelFormat ? labelFormat(String(label)) : label}</div>
      {payload.map((p) => (
        <div key={p.dataKey} className="flex items-center justify-between gap-4 text-ink2">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full" style={{ background: p.color }} />
            {p.name}
          </span>
          <span className="font-medium text-ink tnum">{format(p.value ?? 0, p.dataKey)}</span>
        </div>
      ))}
    </div>
  );
}

export function Avatar({ name, size = 28 }: { name: string; size?: number }) {
  const initials = name.split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase();
  return (
    <span className="inline-flex shrink-0 items-center justify-center rounded-full bg-sunken font-semibold text-ink2" style={{ width: size, height: size, fontSize: size * 0.38 }}>
      {initials}
    </span>
  );
}

/** What a screen will add once GoHighLevel is connected. Shows no numbers, so nothing is invented. */
export function Awaiting({ title = 'Unlocks with GoHighLevel', items, note }: { title?: string; items: string[]; note?: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-line bg-surface/60 p-4 sm:p-5">
      <div className="flex items-center gap-2 text-[13px] font-semibold text-ink">
        <Lock size={14} className="text-muted" /> {title}
      </div>
      <p className="mt-1 text-xs text-muted">{note ?? 'The GoHighLevel token is rejected, so these stay empty rather than showing made-up numbers. Fix it on the Integrations page.'}</p>
      <ul className="mt-3 grid grid-cols-1 gap-x-6 gap-y-1.5 text-[13px] text-ink2 sm:grid-cols-2">
        {items.map((i) => <li key={i} className="flex gap-2"><span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-muted" />{i}</li>)}
      </ul>
    </div>
  );
}

/** Marks a screen backed by real synced data. */
export function LiveBadge({ text }: { text: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-2.5 py-1 text-xs text-ink2 shadow-card">
      <span className="h-1.5 w-1.5 rounded-full bg-good" />
      {text}
    </span>
  );
}
