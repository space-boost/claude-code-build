// Real Meta Ads data, read from the snapshot that scripts/sync-meta.mjs writes.
// Everything here is computed from that file; nothing is invented.

// The snapshot and roster hold client data, so they're git-ignored (the repo is
// public). When they're missing, the app still builds from the example roster.
const snapshotFile = import.meta.glob('./meta-snapshot.json', { eager: true, import: 'default' });
const rosterFile = import.meta.glob(['../../scripts/clients.json', '../../scripts/clients.example.json'], { eager: true, import: 'default' });

export type Currency = 'USD' | 'CAD';

export interface MetaCounts {
  spend: number;
  impressions: number;
  reach: number;
  clicks: number;
  linkClicks: number;
  leads: number;
  views3s: number;
  thruplays: number;
  p75: number;
}
interface DayRow extends MetaCounts { date: string }
interface AdDayRow extends DayRow { adId: string }
interface MetaCampaign { id: string; name: string; status: string; objective: string; dailyBudget: number | null; lifetimeBudget: number | null; startTime: string | null }
interface MetaAdSet { id: string; campaignId: string; name: string; status: string; optimizationGoal: string; dailyBudget: number | null; ageMin: number | null; ageMax: number | null; geo: string | null }
interface MetaAd { id: string; adsetId: string; campaignId: string; name: string; status: string; createdTime: string; format: string; headline: string | null; body: string | null; thumb: string | null }
type Breakdown = Record<string, string | number>[];
interface MetaAccount {
  id: string; name: string; status: number; currency: Currency; timezone: string; lifetimeSpend: number; createdTime: string;
  daily: DayRow[]; adDaily: AdDayRow[]; campaigns: MetaCampaign[]; adsets: MetaAdSet[]; ads: MetaAd[];
  breakdowns: Record<'last_30d' | 'last_90d', { placement: Breakdown; ageGender: Breakdown; region: Breakdown }>;
}
interface RosterEntry { id: string; name: string; metaAccountId: string | null; metaAccountLabel?: string; ghlLocationId: string | null; status: string }

interface Snapshot {
  syncedAt: string;
  roster: { clients: RosterEntry[]; agency: RosterEntry };
  accounts: Record<string, MetaAccount>;
  errors: Record<string, string>;
}
const roster = (rosterFile['../../scripts/clients.json'] ?? rosterFile['../../scripts/clients.example.json']) as Snapshot['roster'];
const snap: Snapshot = (snapshotFile['./meta-snapshot.json'] as Snapshot | undefined)
  ?? { syncedAt: new Date().toISOString(), roster, accounts: {}, errors: {} };
// The roster file is the source of truth for who the clients are; the snapshot only adds data.
snap.roster = roster;

export const SYNCED_AT = new Date(snap.syncedAt);
// The sync day is partial, so ranges end on the last full day.
const END = (() => { const d = new Date(SYNCED_AT); d.setUTCDate(d.getUTCDate() - 1); return d.toISOString().slice(0, 10); })();
export const DATA_THROUGH = END;

export interface Entity {
  id: string;
  name: string;
  kind: 'client' | 'agency';
  account: MetaAccount | null;
  accountLabel: string | null;
  ghlLinked: boolean;
  syncError: string | null;
  currency: Currency;
}

const toEntity = (r: RosterEntry, kind: Entity['kind']): Entity => {
  const account = r.metaAccountId ? snap.accounts[r.metaAccountId] ?? null : null;
  return {
    id: r.id,
    name: r.name,
    kind,
    account,
    accountLabel: account ? (r.metaAccountLabel ?? account.name.trim()) : null,
    ghlLinked: !!r.ghlLocationId,
    syncError: r.metaAccountId ? snap.errors[r.metaAccountId] ?? null : null,
    currency: account?.currency ?? 'USD',
  };
};

export const CLIENTS: Entity[] = snap.roster.clients.map((r) => toEntity(r, 'client'));
export const AGENCY: Entity = toEntity(snap.roster.agency, 'agency');
export const ENTITIES = [...CLIENTS, AGENCY];
export const entityById = (id: string) => ENTITIES.find((e) => e.id === id);
export const linkedClients = () => CLIENTS.filter((c) => c.account);

// ── date windows ─────────────────────────────────────────────────────────────
export function shift(iso: string, days: number) {
  const d = new Date(iso + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}
export interface Window { from: string; to: string }
export const windowFor = (days: number, offset = 0): Window => ({
  from: shift(END, -(days * (offset + 1)) + 1),
  to: shift(END, -days * offset),
});
const inWindow = (date: string, w: Window) => date >= w.from && date <= w.to;

// ── metrics ──────────────────────────────────────────────────────────────────
const ZERO: MetaCounts = { spend: 0, impressions: 0, reach: 0, clicks: 0, linkClicks: 0, leads: 0, views3s: 0, thruplays: 0, p75: 0 };
const KEYS = Object.keys(ZERO) as (keyof MetaCounts)[];

export function add(rows: MetaCounts[]): MetaCounts {
  const t = { ...ZERO };
  for (const r of rows) for (const k of KEYS) t[k] += r[k] ?? 0;
  return t;
}

const div = (a: number, b: number) => (b > 0 ? a / b : NaN);

export function derive(t: MetaCounts) {
  return {
    ...t,
    cpl: div(t.spend, t.leads),
    ctr: div(t.linkClicks, t.impressions),
    cpc: div(t.spend, t.linkClicks),
    cpm: div(t.spend, t.impressions) * 1000,
    hookRate: div(t.views3s, t.impressions),
    holdRate: div(t.thruplays, t.views3s),
    clickToLead: div(t.leads, t.linkClicks),
  };
}
export type Metrics = ReturnType<typeof derive>;

/** Totals for a set of entities over a window. Daily account rows are the source of truth. */
export function totals(es: Entity[], w: Window): Metrics {
  return derive(add(es.flatMap((e) => (e.account?.daily ?? []).filter((r) => inWindow(r.date, w)))));
}

/** One row per day (or per week for long ranges), summed across entities. */
export function series(es: Entity[], w: Window, bucket: 'day' | 'week' | 'month' = 'day') {
  const key = (date: string) => {
    if (bucket === 'month') return date.slice(0, 7) + '-01';
    if (bucket === 'week') {
      const d = new Date(date + 'T00:00:00Z');
      d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7)); // Monday
      return d.toISOString().slice(0, 10);
    }
    return date;
  };
  const by = new Map<string, MetaCounts>();
  for (const e of es) for (const r of e.account?.daily ?? []) {
    if (!inWindow(r.date, w)) continue;
    const k = key(r.date);
    by.set(k, add([by.get(k) ?? ZERO, r]));
  }
  return [...by.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([date, t]) => ({ date, ...derive(t) }));
}

/** The full history window the snapshot holds. */
export const HISTORY: Window = (() => {
  let from = END;
  for (const e of ENTITIES) for (const r of e.account?.daily ?? []) if (r.date < from) from = r.date;
  return { from, to: END };
})();

// ── campaign / ad set / ad rollups (from ad-level daily rows) ────────────────
export interface AdRow { entity: Entity; ad: MetaAd; adset?: MetaAdSet; campaign?: MetaCampaign; m: Metrics; prev: Metrics }

export function adRows(es: Entity[], w: Window, prevW: Window): AdRow[] {
  const out: AdRow[] = [];
  for (const e of es) {
    const a = e.account;
    if (!a) continue;
    const cur = new Map<string, MetaCounts[]>();
    const prv = new Map<string, MetaCounts[]>();
    for (const r of a.adDaily) {
      if (inWindow(r.date, w)) (cur.get(r.adId) ?? cur.set(r.adId, []).get(r.adId)!).push(r);
      else if (inWindow(r.date, prevW)) (prv.get(r.adId) ?? prv.set(r.adId, []).get(r.adId)!).push(r);
    }
    const adsets = new Map(a.adsets.map((s) => [s.id, s]));
    const camps = new Map(a.campaigns.map((c) => [c.id, c]));
    for (const ad of a.ads) {
      const rows = cur.get(ad.id);
      if (!rows && ad.status !== 'ACTIVE') continue;
      out.push({
        entity: e, ad, adset: adsets.get(ad.adsetId), campaign: camps.get(ad.campaignId),
        m: derive(add(rows ?? [])), prev: derive(add(prv.get(ad.id) ?? [])),
      });
    }
  }
  return out;
}

export interface GroupRow {
  id: string;
  name: string;
  status: string;
  entity: Entity;
  budget: number | null;
  detail: string;
  m: Metrics;
  prev: Metrics;
  ads: number;
}

function group(rows: AdRow[], keyOf: (r: AdRow) => string | undefined, describe: (r: AdRow) => Omit<GroupRow, 'm' | 'prev' | 'ads' | 'entity'>): GroupRow[] {
  const by = new Map<string, AdRow[]>();
  for (const r of rows) {
    const k = keyOf(r);
    if (!k) continue;
    (by.get(k) ?? by.set(k, []).get(k)!).push(r);
  }
  return [...by.values()].map((rs) => ({
    ...describe(rs[0]),
    entity: rs[0].entity,
    m: derive(add(rs.map((r) => r.m))),
    prev: derive(add(rs.map((r) => r.prev))),
    ads: rs.length,
  }));
}

export const campaignRows = (rows: AdRow[]) =>
  group(rows, (r) => r.campaign?.id, (r) => ({
    id: r.campaign!.id,
    name: r.campaign!.name,
    status: r.campaign!.status,
    budget: r.campaign!.dailyBudget,
    detail: prettyObjective(r.campaign!.objective),
  }));

export const adSetRows = (rows: AdRow[]) =>
  group(rows, (r) => r.adset?.id, (r) => ({
    id: r.adset!.id,
    name: r.adset!.name,
    status: r.adset!.status,
    budget: r.adset!.dailyBudget,
    detail: [r.campaign?.name, r.adset!.ageMin ? `Age ${r.adset!.ageMin}–${r.adset!.ageMax ?? '65+'}` : null, r.adset!.geo].filter(Boolean).join(' · '),
  }));

function prettyObjective(o: string) {
  return ({ OUTCOME_LEADS: 'Leads', OUTCOME_TRAFFIC: 'Traffic', OUTCOME_AWARENESS: 'Awareness', OUTCOME_ENGAGEMENT: 'Engagement', OUTCOME_SALES: 'Sales', LEAD_GENERATION: 'Leads', LINK_CLICKS: 'Traffic', CONVERSIONS: 'Conversions', MESSAGES: 'Messages' } as Record<string, string>)[o] ?? o;
}

// ── breakdowns ───────────────────────────────────────────────────────────────
export function breakdown(es: Entity[], preset: 'last_30d' | 'last_90d', kind: 'placement' | 'ageGender' | 'region', keyOf: (r: Record<string, string | number>) => string) {
  const by = new Map<string, MetaCounts>();
  for (const e of es) for (const r of e.account?.breakdowns?.[preset]?.[kind] ?? []) {
    const k = keyOf(r);
    by.set(k, add([by.get(k) ?? ZERO, r as unknown as MetaCounts]));
  }
  return [...by.entries()].map(([key, t]) => ({ key, ...derive(t) })).sort((a, b) => b.spend - a.spend);
}

// ── health & alerts ──────────────────────────────────────────────────────────
export function lastSpendDate(e: Entity) {
  const rows = e.account?.daily ?? [];
  for (let i = rows.length - 1; i >= 0; i--) if (rows[i].spend > 0) return rows[i].date;
  return null;
}

export function health(e: Entity, days: number) {
  if (!e.account) return { tone: 'neutral' as const, label: 'Not linked' };
  const m = totals([e], windowFor(days));
  const p = totals([e], windowFor(days, 1));
  const last = lastSpendDate(e);
  if (!last || last < shift(END, -2)) return { tone: 'bad' as const, label: 'Not spending' };
  if (m.spend > 50 && m.leads === 0) return { tone: 'bad' as const, label: 'No leads' };
  if (isFinite(m.cpl) && isFinite(p.cpl) && m.cpl > p.cpl * 1.3) return { tone: 'warn' as const, label: 'CPL rising' };
  return { tone: 'good' as const, label: 'Healthy' };
}

export interface Alert { level: 'critical' | 'warning' | 'info'; title: string; detail: string; entityId?: string }

export function alerts(es: Entity[], days: number): Alert[] {
  const out: Alert[] = [];
  const w = windowFor(days), pw = windowFor(days, 1);
  for (const e of es) {
    if (!e.account) continue;
    const last = lastSpendDate(e);
    if (!last || last < shift(END, -2)) {
      out.push({ level: 'critical', title: `${e.name}: ads not spending`, detail: last ? `Last spend on ${last}. Check billing, rejected ads or paused campaigns.` : 'No spend in the synced history.', entityId: e.id });
      continue;
    }
    const m = totals([e], w), p = totals([e], pw);
    const last3 = totals([e], windowFor(3));
    if (last3.spend > 30 && last3.leads === 0)
      out.push({ level: 'critical', title: `${e.name}: zero leads in 3 days`, detail: `Spent ${Math.round(last3.spend)} ${e.currency} with no leads. Check the form and the lead delivery to GoHighLevel.`, entityId: e.id });
    if (isFinite(m.cpl) && isFinite(p.cpl) && m.cpl > p.cpl * 1.3)
      out.push({ level: 'warning', title: `${e.name}: CPL up ${Math.round((m.cpl / p.cpl - 1) * 100)}%`, detail: `${m.cpl.toFixed(0)} vs ${p.cpl.toFixed(0)} ${e.currency} in the previous ${days} days. Look for creative fatigue.`, entityId: e.id });
    if (isFinite(m.ctr) && m.ctr < 0.006 && m.impressions > 5000)
      out.push({ level: 'warning', title: `${e.name}: low link CTR (${(m.ctr * 100).toFixed(2)}%)`, detail: 'Under 0.6%. The hook or offer is not landing; test new creative.', entityId: e.id });
  }
  const unlinked = es.filter((e) => e.kind === 'client' && !e.account);
  if (unlinked.length)
    out.push({ level: 'info', title: `${unlinked.length} client${unlinked.length > 1 ? 's' : ''} not syncing`, detail: `${unlinked.map((e) => e.name).join(', ')}. Assign their ad accounts to the Conversions API System User in Business Settings.`, entityId: unlinked.length === 1 ? unlinked[0].id : undefined });
  const order = { critical: 0, warning: 1, info: 2 };
  return out.sort((a, b) => order[a.level] - order[b.level]);
}
