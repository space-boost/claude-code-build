// Turns raw rows into the metrics defined in the blueprint (§3). Definitions
// follow the doc exactly — e.g. show rate excludes cancellations, speed to lead
// is a median, close rate is reported three ways.

import {
  ADS, ADSETS, CAMPAIGNS, CLIENTS, DAYS, SETTERS,
  type Ad, type AdSet, type Campaign, type Client, type Currency, type DayRow, type Setter,
} from './mock';

export interface Scope {
  clientIds: string[];
  currency: Currency;
  days: number;
}

export function scopeFor(clientId: string, currency: Currency, days: number): Scope {
  if (clientId !== 'all') {
    const c = CLIENTS.find((x) => x.id === clientId);
    if (c) return { clientIds: [c.id], currency: c.currency, days };
  }
  return { clientIds: CLIENTS.filter((c) => c.currency === currency).map((c) => c.id), currency, days };
}

export const scopeClients = (s: Scope) => CLIENTS.filter((c) => s.clientIds.includes(c.id));

function rowsFor(s: Scope, offset = 0): DayRow[] {
  const set = new Set(s.clientIds);
  return DAYS.filter((r) => set.has(r.clientId) && r.dayIndex >= offset && r.dayIndex < offset + s.days);
}

// ── funnel totals + derived ratios ───────────────────────────────────────────
export type Totals = Omit<DayRow, 'date' | 'dayIndex' | 'clientId'>;
const ZERO: Totals = {
  spend: 0, impressions: 0, clicks: 0, leads: 0, contacted: 0, qualified: 0, booked: 0,
  cancelled: 0, showed: 0, noShow: 0, quoted: 0, won: 0, revenue: 0,
};

function sum(rows: DayRow[]): Totals {
  const t = { ...ZERO };
  for (const r of rows) for (const k of Object.keys(ZERO) as (keyof Totals)[]) t[k] += r[k];
  return t;
}

const div = (a: number, b: number) => (b > 0 ? a / b : 0);

export function derive(t: Totals) {
  return {
    ...t,
    cpl: div(t.spend, t.leads),
    cpm: div(t.spend, t.impressions) * 1000,
    ctr: div(t.clicks, t.impressions),
    contactRate: div(t.contacted, t.leads),
    qualRate: div(t.qualified, t.leads),
    unqualRate: 1 - div(t.qualified, t.leads),
    bookRate: div(t.booked, t.leads),
    bookRateContacted: div(t.booked, t.contacted),
    qualBookRate: div(t.booked, t.qualified),
    costPerBooked: div(t.spend, t.booked),
    showRate: div(t.showed, t.showed + t.noShow),
    noShowRate: div(t.noShow, t.showed + t.noShow),
    cancelRate: div(t.cancelled, t.booked),
    effectiveShowRate: div(t.showed, t.booked),
    closePerShown: div(t.won, t.showed),
    closePerBooked: div(t.won, t.booked),
    closePerLead: div(t.won, t.leads),
    cac: div(t.spend, t.won),
    aov: div(t.revenue, t.won),
    roas: div(t.revenue, t.spend),
  };
}
export type Metrics = ReturnType<typeof derive>;

export const metrics = (s: Scope) => derive(sum(rowsFor(s)));
export const prevMetrics = (s: Scope) => derive(sum(rowsFor(s, s.days)));
export const clientMetrics = (c: Client, days: number) =>
  derive(sum(rowsFor({ clientIds: [c.id], currency: c.currency, days })));
export const clientPrevMetrics = (c: Client, days: number) =>
  derive(sum(rowsFor({ clientIds: [c.id], currency: c.currency, days }, days)));

export function daily(s: Scope) {
  const by = new Map<string, Totals & { date: string }>();
  for (const r of rowsFor(s)) {
    const t = by.get(r.date) ?? { ...ZERO, date: r.date };
    for (const k of Object.keys(ZERO) as (keyof Totals)[]) t[k] += r[k];
    by.set(r.date, t);
  }
  return [...by.values()].sort((a, b) => a.date.localeCompare(b.date));
}

/** Weekly buckets read better than daily once the range is 90 days. */
export function trend(s: Scope, weekly = s.days > 30) {
  const d = daily(s);
  if (!weekly) return d.map((x) => ({ ...derive(x), date: x.date }));
  const out: (Metrics & { date: string })[] = [];
  for (let i = 0; i < d.length; i += 7) {
    const chunk = d.slice(i, i + 7);
    const t = { ...ZERO };
    for (const x of chunk) for (const k of Object.keys(ZERO) as (keyof Totals)[]) t[k] += x[k];
    out.push({ ...derive(t), date: chunk[0].date });
  }
  return out;
}

// ── call-centre layer (§3.1) ─────────────────────────────────────────────────
function weighted(clients: Client[], days: number, pick: (c: Client) => number) {
  let w = 0, acc = 0;
  for (const c of clients) {
    const leads = clientMetrics(c, days).leads;
    w += leads;
    acc += leads * pick(c);
  }
  return div(acc, w);
}

export function callCenter(s: Scope) {
  const cs = scopeClients(s);
  const m = metrics(s);
  const speedMedian = weighted(cs, s.days, (c) => c.p.speedMedianMin);
  const firstDial = weighted(cs, s.days, (c) => c.p.firstDialMedianMin);
  return {
    speedMedian,
    under5: weighted(cs, s.days, (c) => c.p.under5),
    firstDialMedian: firstDial,
    firstDialUnder15: Math.max(0.2, Math.min(0.9, 0.92 - firstDial * 0.016)),
    dialsPerLead: weighted(cs, s.days, (c) => c.p.dialsPerLead),
    attemptsToContact: weighted(cs, s.days, (c) => 1.4 + c.p.dialsPerLead * 0.22),
    noTouch24h: weighted(cs, s.days, (c) => c.p.noTouch24h),
    contactRate: m.contactRate,
    bookRate: m.bookRate,
    bookRateContacted: m.bookRateContacted,
    leads: m.leads,
  };
}

/** Contact + booking rate by speed-to-lead bucket — "the chart that sells retention". */
export function decayCurve(s: Scope) {
  const m = metrics(s);
  const cScale = m.contactRate / 0.6 || 1;
  const bScale = m.bookRate / 0.22 || 1;
  const buckets = ['< 1 min', '1–5 min', '5–30 min', '30 min–2 h', '2–24 h', '> 24 h'];
  const contact = [0.8, 0.73, 0.61, 0.49, 0.37, 0.24];
  const book = [0.33, 0.29, 0.22, 0.16, 0.11, 0.06];
  return buckets.map((bucket, i) => ({
    bucket,
    contactRate: Math.min(0.95, contact[i] * cScale),
    bookRate: Math.min(0.6, book[i] * bScale),
  }));
}

export const HOURS = Array.from({ length: 13 }, (_, i) => 8 + i); // 8am–8pm
export const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/** Answer rate (connected ÷ dialled) by local weekday × hour. */
export function answerHeatmap(s: Scope) {
  const scale = metrics(s).contactRate / 0.6 || 1;
  return WEEKDAYS.map((day, d) =>
    HOURS.map((h) => {
      const morning = Math.exp(-((h - 9.5) ** 2) / 3) * 0.12;
      const evening = Math.exp(-((h - 18) ** 2) / 4) * 0.2;
      const lunch = -Math.exp(-((h - 12.5) ** 2) / 1.5) * 0.06;
      const sat = d === 5 ? (h < 13 ? 0.08 : -0.1) : 0;
      const fri = d === 4 && h > 16 ? -0.08 : 0;
      const v = (0.3 + morning + evening + lunch + sat + fri + ((d * 7 + h) % 5) * 0.006) * scale;
      return { day, hour: h, rate: Math.max(0.08, Math.min(0.8, v)) };
    }),
  );
}

const SETTER_SCORE: Record<Setter, number> = { Ann: 78, Lizzy: 71, Dave: 63, Lindsay: 74 };

export function leaderboard(s: Scope) {
  const cs = scopeClients(s);
  return SETTERS.map((name) => {
    const mine = cs.filter((c) => c.setter === name);
    if (!mine.length) return null;
    const t = derive(sum(rowsFor({ ...s, clientIds: mine.map((c) => c.id) })));
    return {
      name,
      clients: mine.length,
      leads: t.leads,
      speedMedian: weighted(mine, s.days, (c) => c.p.speedMedianMin),
      under5: weighted(mine, s.days, (c) => c.p.under5),
      dials: Math.round(t.leads * weighted(mine, s.days, (c) => c.p.dialsPerLead)),
      contactRate: t.contactRate,
      setRate: t.bookRate,
      showRate: t.showRate,
      closeRate: t.closePerLead,
      score: SETTER_SCORE[name],
    };
  }).filter((x): x is NonNullable<typeof x> => x !== null)
    .sort((a, b) => b.setRate - a.setRate);
}

// ── qualification (§3.4) ─────────────────────────────────────────────────────
export const DQ_REASONS = [
  { reason: 'Out of service area', w: 0.22 },
  { reason: 'Renter', w: 0.17 },
  { reason: 'Price shopper', w: 0.15 },
  { reason: 'Wrong service', w: 0.13 },
  { reason: 'Bad number', w: 0.12 },
  { reason: 'No decision maker', w: 0.09 },
  { reason: 'Budget', w: 0.07 },
  { reason: 'Spam / duplicate', w: 0.05 },
];

export function qualification(s: Scope) {
  const m = metrics(s);
  const cs = scopeClients(s);
  const unq = m.leads - m.qualified;
  return {
    leads: m.leads,
    qualified: m.qualified,
    unqualified: unq,
    unqualRate: m.unqualRate,
    dupRate: weighted(cs, s.days, (c) => c.p.dupRate),
    badNumberRate: weighted(cs, s.days, (c) => c.p.badNumberRate),
    reasons: DQ_REASONS.map((r) => ({ reason: r.reason, count: Math.round(unq * r.w) })),
  };
}

// ── Meta entities (§5) ───────────────────────────────────────────────────────
export interface EntityStats {
  spend: number;
  impressions: number;
  clicks: number;
  leads: number;
  booked: number;
  showed: number;
  won: number;
  revenue: number;
  qualified: number;
  cpl: number;
  ctr: number;
  costPerBooked: number;
  cac: number;
  roas: number;
  unqualRate: number;
}

function stats(base: Metrics, share: number, leadShare: number, quality: number): EntityStats {
  const spend = base.spend * share;
  const impressions = base.impressions * share;
  const clicks = base.clicks * share * (0.85 + leadShare / Math.max(share, 1e-6) * 0.15);
  const leads = base.leads * leadShare;
  const qualRate = Math.min(0.92, base.qualRate * (0.8 + 0.2 * quality));
  const booked = leads * base.bookRate * quality;
  const showed = booked * base.effectiveShowRate;
  const won = showed * base.closePerShown * Math.sqrt(quality);
  const revenue = won * (base.aov || 0);
  return {
    spend, impressions, clicks, leads, booked, showed, won, revenue,
    qualified: leads * qualRate,
    cpl: div(spend, leads),
    ctr: div(clicks, impressions),
    costPerBooked: div(spend, booked),
    cac: div(spend, won),
    roas: div(revenue, spend),
    unqualRate: 1 - qualRate,
  };
}

/** Split a parent's spend by `share` and its leads by `share × leadEff`, normalised across siblings. */
function split<T extends { share: number; leadEff: number }>(items: T[]) {
  const total = items.reduce((a, x) => a + x.share * x.leadEff, 0);
  return (x: T) => div(x.share * x.leadEff, total);
}

export type Row<T> = T & { client: Client; s: EntityStats };

export function campaignRows(s: Scope): Row<Campaign>[] {
  return scopeClients(s).flatMap((c) => {
    const base = clientMetrics(c, s.days);
    const mine = CAMPAIGNS.filter((x) => x.clientId === c.id);
    const ls = split(mine);
    return mine.map((x) => ({ ...x, client: c, s: stats(base, x.share, ls(x), x.quality) }));
  });
}

export function adSetRows(s: Scope): Row<AdSet & { campaign: Campaign }>[] {
  const camps = campaignRows(s);
  return camps.flatMap((camp) => {
    const mine = ADSETS.filter((x) => x.campaignId === camp.id);
    const ls = split(mine);
    const base = clientMetrics(camp.client, s.days);
    return mine.map((x) => {
      const share = camp.share * x.share;
      const leadShare = (camp.s.leads / Math.max(base.leads, 1)) * ls(x);
      return { ...x, campaign: camp, client: camp.client, s: stats(base, share, leadShare, Math.sqrt(camp.quality * x.quality)) };
    });
  });
}

export function adRows(s: Scope): Row<Ad & { adSet: AdSet; campaign: Campaign }>[] {
  const sets = adSetRows(s);
  return sets.flatMap((set) => {
    const mine = ADS.filter((x) => x.adSetId === set.id);
    const ls = split(mine);
    const base = clientMetrics(set.client, s.days);
    return mine.map((x) => {
      const share = set.campaign.share * set.share * x.share;
      const leadShare = (set.s.leads / Math.max(base.leads, 1)) * ls(x);
      return {
        ...x, adSet: set, campaign: set.campaign, client: set.client,
        s: stats(base, share, leadShare, Math.cbrt(set.campaign.quality * set.quality * x.quality)),
      };
    });
  });
}

export function placements(s: Scope) {
  const m = metrics(s);
  const rows = [
    { placement: 'Facebook Feed', share: 0.38, ctr: 1.0, book: 1.05 },
    { placement: 'Instagram Feed', share: 0.18, ctr: 0.92, book: 0.95 },
    { placement: 'Instagram Reels', share: 0.16, ctr: 0.62, book: 0.78 },
    { placement: 'Facebook Stories', share: 0.12, ctr: 1.9, book: 1.22 },
    { placement: 'Facebook Reels', share: 0.1, ctr: 0.8, book: 0.9 },
    { placement: 'Audience Network', share: 0.06, ctr: 0.55, book: 0.45 },
  ];
  return rows.map((r) => {
    const spend = m.spend * r.share;
    const booked = m.booked * r.share * r.book;
    return { placement: r.placement, spend, ctr: m.ctr * r.ctr * 1.6, costPerBooked: div(spend, booked) };
  });
}

// ── attribution / CAPI (§4) ──────────────────────────────────────────────────
export function eventLadder(s: Scope) {
  const m = metrics(s);
  // The qualifying trick: everyone can book, only ideal customers are sent to Meta.
  return [
    { step: 'Form submit', event: 'Lead', occurred: m.leads, fired: m.leads, emq: 6.4, value: false },
    { step: 'Passes qualifier', event: 'SubmitApplication', occurred: m.qualified, fired: m.qualified, emq: 7.6, value: false },
    { step: 'Estimate booked', event: 'Schedule', occurred: m.booked, fired: m.booked * 0.58, emq: 8.2, value: false },
    { step: 'Estimate held', event: 'StartTrial', occurred: m.showed, fired: m.showed * 0.62, emq: 8.4, value: false },
    { step: 'Job sold', event: 'Purchase', occurred: m.won, fired: m.won, emq: 8.9, value: true },
  ];
}

const EVENT_NAMES = ['Purchase', 'Schedule', 'StartTrial', 'Schedule', 'SubmitApplication', 'Lead', 'Schedule', 'Purchase'];
export function eventLog(s: Scope) {
  const cs = scopeClients(s);
  return Array.from({ length: 10 }, (_, i) => {
    const c = cs[(i * 7) % cs.length];
    const name = EVENT_NAMES[i % EVENT_NAMES.length];
    const failed = i === 3;
    return {
      id: `evt_${(9137 + i * 131).toString(36)}`,
      event: name,
      client: c,
      minutesAgo: 4 + i * 23,
      status: failed ? 'Rejected' : 'Accepted',
      detail: failed ? 'Invalid phone hash (not E.164)' : name === 'Purchase' ? `value ${Math.round(c.p.aov * (0.8 + (i % 3) * 0.15)).toLocaleString()} ${c.currency}` : 'deduplicated with pixel',
      emq: failed ? 0 : 6.8 + ((i * 3) % 7) * 0.3,
    };
  });
}

// ── call AI (§6) ─────────────────────────────────────────────────────────────
export const SCORE_PILLARS = [
  { pillar: 'Homeowner + decision maker', score: 82 },
  { pillar: 'In service area', score: 91 },
  { pillar: 'Project size / openings', score: 68 },
  { pillar: 'Timeline', score: 61 },
  { pillar: 'Budget realism', score: 54 },
  { pillar: 'Engagement', score: 73 },
];
export const OBJECTIONS = [
  { label: 'Price — "getting 3 quotes"', share: 0.31 },
  { label: 'Timing — "maybe next spring"', share: 0.22 },
  { label: 'Spouse not available', share: 0.17 },
  { label: 'Only wanted a ballpark', share: 0.14 },
  { label: 'Already have a contractor', share: 0.09 },
];
export const PAIN_POINTS = [
  { label: 'Drafts / high heating bills', share: 0.38 },
  { label: 'Fogged or failed seals', share: 0.24 },
  { label: 'Security / old entry door', share: 0.16 },
  { label: 'Curb appeal before selling', share: 0.13 },
  { label: 'Noise', share: 0.09 },
];

const HOMEOWNERS = ['Karen M.', 'Raj P.', 'Tom W.', 'Sophie L.', 'Mike D.', 'Grace H.', 'Ahmed S.', 'Julie R.', 'Paul B.', 'Nina K.'];
const OUTCOMES = ['Booked', 'Booked', 'Voicemail', 'Disqualified', 'Booked', 'Callback set', 'Booked', 'Wrong number', 'Booked', 'Callback set'];

export function recentCalls(s: Scope) {
  const cs = scopeClients(s);
  return HOMEOWNERS.map((who, i) => {
    const c = cs[(i * 5) % cs.length];
    const outcome = OUTCOMES[i];
    const score = outcome === 'Booked' ? 68 + ((i * 11) % 27) : outcome === 'Voicemail' || outcome === 'Wrong number' ? 0 : 38 + ((i * 7) % 20);
    return {
      id: `call-${i}`,
      who,
      client: c,
      setter: c.setter,
      minutesAgo: 6 + i * 17,
      duration: outcome === 'Voicemail' ? 0.6 : outcome === 'Wrong number' ? 0.3 : 3 + ((i * 13) % 9),
      outcome,
      score,
      objection: score ? OBJECTIONS[i % OBJECTIONS.length].label.split(' — ')[0] : '—',
    };
  });
}

// ── appointments (§3.2–3.3) ──────────────────────────────────────────────────
export function upcoming(s: Scope) {
  const cs = scopeClients(s);
  const slots = ['Today 4:30 pm', 'Today 6:00 pm', 'Tomorrow 10:00 am', 'Tomorrow 1:30 pm', 'Mon 9:00 am', 'Mon 11:30 am', 'Tue 5:00 pm', 'Wed 10:00 am'];
  return slots.map((when, i) => {
    const c = cs[(i * 3) % cs.length];
    return {
      id: `appt-${i}`,
      when,
      who: HOMEOWNERS[(i + 3) % HOMEOWNERS.length],
      client: c,
      setter: c.setter,
      confirmed: i % 3 !== 1,
      openings: 3 + ((i * 5) % 9),
      leadDays: [0, 0, 1, 1, 3, 3, 4, 5][i],
    };
  });
}

export function leadTimeVsShow() {
  return [
    { bucket: 'Same day', showRate: 0.86 },
    { bucket: '1 day', showRate: 0.81 },
    { bucket: '2–3 days', showRate: 0.74 },
    { bucket: '4–7 days', showRate: 0.63 },
    { bucket: '8+ days', showRate: 0.49 },
  ];
}

// ── attention list for the overview ──────────────────────────────────────────
export function attention(s: Scope) {
  const items: { level: 'critical' | 'warning'; title: string; detail: string; clientId?: string }[] = [];
  for (const c of scopeClients(s)) {
    const now = clientMetrics(c, s.days);
    const prev = clientPrevMetrics(c, s.days);
    if (c.p.noTouch24h > 0.07)
      items.push({ level: 'critical', title: `${c.name}: follow-up leak`, detail: `${Math.round(c.p.noTouch24h * 100)}% of leads had zero attempts in the first 24 h (target < 5%).`, clientId: c.id });
    if (prev.cpl > 0 && now.cpl / prev.cpl > 1.2)
      items.push({ level: 'warning', title: `${c.name}: CPL up ${Math.round((now.cpl / prev.cpl - 1) * 100)}%`, detail: 'Cost per lead rose sharply versus the previous period. Check creative fatigue.', clientId: c.id });
    if (now.showRate < 0.62 && now.booked > 4)
      items.push({ level: 'warning', title: `${c.name}: show rate ${Math.round(now.showRate * 100)}%`, detail: 'Below the 65% floor. Confirmation workflow may not be firing.', clientId: c.id });
  }
  const m = metrics(s);
  items.unshift({
    level: 'warning',
    title: `${Math.max(1, Math.round(m.booked * 0.06))} appointments with no outcome set`,
    detail: 'Showed / no-show / cancelled is still blank after the start time. Metrics stay decorative until these are set.',
  });
  return items.slice(0, 5);
}

// ── client health ─────────────────────────────────────────────────────────────
export function health(c: Client, m: Metrics, prev: Metrics) {
  if (c.p.noTouch24h > 0.08 || m.roas < 2.5) return { tone: 'bad' as const, label: 'At risk' };
  if (m.showRate < 0.65 || (prev.cpl > 0 && m.cpl / prev.cpl > 1.15)) return { tone: 'warn' as const, label: 'Watch' };
  return { tone: 'good' as const, label: 'Healthy' };
}
