import { Fragment } from 'react';
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import { useTheme } from '../lib/theme';
import { ChartTooltip, Legend } from './ui';
import { compact, num, pct, shortDate } from '../lib/format';

interface Series { key: string; label: string; slot: 1 | 2 | 3 | 4 }

/** Counts over time on one axis (never dual-axis). */
export function TrendChart({ data, series, height = 240, format = (v: number) => num(v) }: {
  data: Record<string, number | string>[]; series: Series[]; height?: number; format?: (v: number) => string;
}) {
  const { c } = useTheme();
  const color = (s: Series) => ({ 1: c.s1, 2: c.s2, 3: c.s3, 4: c.s4 })[s.slot];
  return (
    <div>
      {series.length > 1 && <div className="mb-3"><Legend items={series.map((s) => ({ label: s.label, color: color(s) }))} /></div>}
      <div style={{ height }}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 6, right: 8, bottom: 0, left: -12 }}>
            <defs>
              {series.map((s) => (
                <linearGradient key={s.key} id={`g-${s.key}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={color(s)} stopOpacity={0.16} />
                  <stop offset="100%" stopColor={color(s)} stopOpacity={0} />
                </linearGradient>
              ))}
            </defs>
            <CartesianGrid vertical={false} stroke={c.grid} />
            <XAxis dataKey="date" tickFormatter={shortDate} tick={{ fontSize: 11, fill: c.axis }} tickLine={false} axisLine={{ stroke: c.grid }} minTickGap={28} />
            <YAxis tick={{ fontSize: 11, fill: c.axis }} tickLine={false} axisLine={false} tickFormatter={(v) => compact(v)} width={44} />
            <Tooltip cursor={{ stroke: c.axis, strokeWidth: 1 }} content={<ChartTooltip format={format} labelFormat={shortDate} />} />
            {series.map((s) => (
              <Area key={s.key} type="monotone" dataKey={s.key} name={s.label} stroke={color(s)} strokeWidth={2} fill={`url(#g-${s.key})`} dot={false} activeDot={{ r: 4, strokeWidth: 2, stroke: c.surface }} animationDuration={500} />
            ))}
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

/** Grouped vertical bars for percentages that share one axis. */
export function RateBars({ data, xKey, series, height = 240 }: {
  data: Record<string, number | string>[]; xKey: string; series: Series[]; height?: number;
}) {
  const { c } = useTheme();
  const color = (s: Series) => ({ 1: c.s1, 2: c.s2, 3: c.s3, 4: c.s4 })[s.slot];
  return (
    <div>
      {series.length > 1 && <div className="mb-3"><Legend items={series.map((s) => ({ label: s.label, color: color(s) }))} /></div>}
      <div style={{ height }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 6, right: 8, bottom: 0, left: -12 }} barGap={2} barCategoryGap="24%">
            <CartesianGrid vertical={false} stroke={c.grid} />
            <XAxis dataKey={xKey} tick={{ fontSize: 11, fill: c.axis }} tickLine={false} axisLine={{ stroke: c.grid }} interval={0} />
            <YAxis tick={{ fontSize: 11, fill: c.axis }} tickLine={false} axisLine={false} tickFormatter={(v) => pct(v)} width={44} />
            <Tooltip cursor={{ fill: c.grid, opacity: 0.5 }} content={<ChartTooltip format={(v) => pct(v, 1)} />} />
            {series.map((s) => (
              <Bar key={s.key} dataKey={s.key} name={s.label} fill={color(s)} radius={[4, 4, 0, 0]} maxBarSize={28} animationDuration={500} />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

/** Pipeline leakage map: each step's conversion and the absolute loss. */
export function Funnel({ steps }: { steps: { label: string; value: number }[] }) {
  const top = steps[0]?.value || 1;
  return (
    <ol className="space-y-2.5">
      {steps.map((s, i) => {
        const prev = steps[i - 1]?.value;
        const conv = prev ? s.value / prev : 1;
        const lost = prev ? prev - s.value : 0;
        return (
          <li key={s.label} className="grid grid-cols-[96px_1fr_auto] items-center gap-3 sm:grid-cols-[120px_1fr_150px]">
            <span className="truncate text-[13px] text-ink2">{s.label}</span>
            <div className="h-7 rounded-lg bg-sunken" title={`${s.label}: ${num(s.value)}`}>
              <div className="flex h-7 items-center">
                <div
                  className="flex h-7 items-center rounded-lg bg-brand px-2.5 text-xs font-semibold text-white tnum"
                  style={{ width: `${Math.max(2, (s.value / top) * 100)}%`, opacity: 1 - i * 0.09 }}
                >
                  {s.value / top >= 0.2 && num(s.value)}
                </div>
                {s.value / top < 0.2 && <span className="ml-2 text-xs font-semibold text-ink tnum">{num(s.value)}</span>}
              </div>
            </div>
            <span className="text-right text-xs tnum">
              {i === 0 ? <span className="text-muted">100%</span> : (
                <>
                  <span className="font-medium text-ink">{pct(conv)}</span>
                  <span className="ml-2 text-bad">−{num(lost)}</span>
                </>
              )}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

/** Weekday × hour heatmap on a single-hue sequential ramp. */
export function Heatmap({ rows, cols, cell, format = (v: number) => pct(v), unit = 'answered' }: {
  rows: string[]; cols: number[]; cell: (r: number, col: number) => number; format?: (v: number) => string; unit?: string;
}) {
  const { c } = useTheme();
  const ramp = c.ramp;
  const all = rows.flatMap((_, r) => cols.map((__, k) => cell(r, k)));
  const min = Math.min(...all), max = Math.max(...all);
  const step = (v: number) => ramp[Math.min(ramp.length - 1, Math.floor(((v - min) / (max - min || 1)) * ramp.length))];
  const hour = (h: number) => (h === 12 ? '12p' : h > 12 ? `${h - 12}p` : `${h}a`);
  return (
    <div className="overflow-x-auto">
      <div className="min-w-[560px]">
        <div className="grid gap-[3px]" style={{ gridTemplateColumns: `40px repeat(${cols.length}, 1fr)` }}>
          <span />
          {cols.map((h) => <span key={h} className="pb-1 text-center text-[10px] text-muted">{hour(h)}</span>)}
          {rows.map((r, ri) => (
            <Fragment key={r}>
              <span className="flex items-center text-[11px] text-ink2">{r}</span>
              {cols.map((h, ci) => {
                const v = cell(ri, ci);
                return (
                  <div key={`${r}-${h}`} title={`${r} ${hour(h)}: ${format(v)} ${unit}`} className="h-7 rounded-[5px] transition hover:ring-2 hover:ring-ink/30" style={{ background: step(v) }} />
                );
              })}
            </Fragment>
          ))}
        </div>
        <div className="mt-3 flex items-center justify-end gap-2 text-[11px] text-muted">
          {format(min)}
          <div className="flex">{ramp.map((x) => <span key={x} className="h-2 w-5 first:rounded-l last:rounded-r" style={{ background: x }} />)}</div>
          {format(max)}
        </div>
      </div>
    </div>
  );
}

/** Tiny inline trend for table rows. */
export function Spark({ values, width = 80, height = 24 }: { values: number[]; width?: number; height?: number }) {
  const { c } = useTheme();
  if (values.length < 2) return null;
  const min = Math.min(...values), max = Math.max(...values);
  const pts = values.map((v, i) => `${(i / (values.length - 1)) * width},${height - 2 - ((v - min) / (max - min || 1)) * (height - 4)}`);
  return (
    <svg width={width} height={height} className="overflow-visible">
      <polyline points={pts.join(' ')} fill="none" stroke={c.s1} strokeWidth={1.5} strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}
