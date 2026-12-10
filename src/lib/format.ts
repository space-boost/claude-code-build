import type { Currency } from '../data/live';

const sym = (c: Currency) => (c === 'USD' ? 'US$' : 'CA$');

export function money(n: number, c: Currency, opts: { compact?: boolean; cents?: boolean } = {}) {
  if (!isFinite(n)) return '—';
  if (opts.compact && Math.abs(n) >= 1000) {
    return sym(c) + new Intl.NumberFormat('en-CA', { notation: 'compact', maximumFractionDigits: 1 }).format(n);
  }
  return sym(c) + n.toLocaleString('en-CA', { maximumFractionDigits: opts.cents ? 2 : 0, minimumFractionDigits: opts.cents ? 2 : 0 });
}

export const num = (n: number, digits = 0) =>
  isFinite(n) ? n.toLocaleString('en-CA', { maximumFractionDigits: digits, minimumFractionDigits: digits }) : '—';

export const compact = (n: number) =>
  new Intl.NumberFormat('en-CA', { notation: 'compact', maximumFractionDigits: 1 }).format(n);

export const pct = (n: number, digits = 0) => (isFinite(n) ? `${(n * 100).toFixed(digits)}%` : '—');

export const ratio = (n: number) => (isFinite(n) && n > 0 ? `${n.toFixed(1)}×` : '—');

export function minutes(m: number) {
  if (!isFinite(m)) return '—';
  if (m < 1) return `${Math.round(m * 60)}s`;
  if (m < 60) return `${m.toFixed(m < 10 ? 1 : 0)}m`;
  return `${(m / 60).toFixed(1)}h`;
}

export function ago(mins: number) {
  if (mins < 60) return `${mins}m ago`;
  if (mins < 1440) return `${Math.floor(mins / 60)}h ago`;
  return `${Math.floor(mins / 1440)}d ago`;
}

export const shortDate = (iso: string) =>
  new Date(iso + 'T12:00:00').toLocaleDateString('en-CA', { month: 'short', day: 'numeric' });

export const cx = (...xs: (string | false | null | undefined)[]) => xs.filter(Boolean).join(' ');
