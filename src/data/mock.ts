// Demo data for the Signal MVP. Everything here is generated from a fixed seed so
// the dashboard looks the same on every load. When the GoHighLevel and Meta
// connections land, this module is replaced by queries against the warehouse —
// the shapes below mirror the blueprint's tables (§2.1).

export type Currency = 'CAD' | 'USD';
export type Health = 'healthy' | 'watch' | 'at-risk';

export const TODAY = new Date('2026-10-03T12:00:00');
export const HISTORY_DAYS = 180;

export const SETTERS = ['Ann', 'Lizzy', 'Dave', 'Lindsay'] as const;
export type Setter = (typeof SETTERS)[number];

export interface ClientProfile {
  dailySpend: number;
  cpl: number;
  cpm: number;
  ctr: number; // fraction
  contactRate: number;
  qualRate: number;
  bookRate: number; // appointments ÷ leads
  showRate: number; // showed ÷ (showed + no-show)
  cancelRate: number;
  closeRate: number; // won ÷ showed
  aov: number;
  speedMedianMin: number;
  under5: number; // share of leads touched < 5 min
  firstDialMedianMin: number;
  dialsPerLead: number;
  noTouch24h: number; // follow-up leak
  dupRate: number;
  badNumberRate: number;
  salesCycleDays: number;
}

export interface Client {
  id: string;
  name: string;
  city: string;
  region: string;
  currency: Currency;
  setter: Setter;
  metaAccountId: string;
  ghlLocationId: string;
  qualifier: string;
  p: ClientProfile;
}

export interface DayRow {
  date: string; // yyyy-mm-dd
  dayIndex: number; // 0 = today, increasing into the past
  clientId: string;
  spend: number;
  impressions: number;
  clicks: number;
  leads: number;
  contacted: number;
  qualified: number;
  booked: number;
  cancelled: number;
  showed: number;
  noShow: number;
  quoted: number;
  won: number;
  revenue: number;
}

// ── seeded random ────────────────────────────────────────────────────────────
function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rng = mulberry32(20261003);
const between = (a: number, b: number) => a + (b - a) * rng();
const jitter = (spread = 0.25) => 1 + (rng() - 0.5) * 2 * spread;
// Stochastic rounding keeps small daily counts honest (0.3 → 0 or 1, averaging 0.3).
const sround = (x: number) => Math.floor(x + rng());

// ── clients ──────────────────────────────────────────────────────────────────
const CLIENT_SEED: [string, string, string, Currency][] = [
  ['Northshore Windows & Doors', 'Barrie', 'ON', 'CAD'],
  ['Clearview Home Exteriors', 'Mississauga', 'ON', 'CAD'],
  ['Lakeside Window Co.', 'Kingston', 'ON', 'CAD'],
  ['Maple Crest Windows', 'Oakville', 'ON', 'CAD'],
  ['Summit Door & Window', 'Ottawa', 'ON', 'CAD'],
  ['TrueFrame Renovations', 'Hamilton', 'ON', 'CAD'],
  ['Heritage Glass & Entry', 'London', 'ON', 'CAD'],
  ['Brightline Windows', 'Kitchener', 'ON', 'CAD'],
  ['Evergreen Window Pros', 'Guelph', 'ON', 'CAD'],
  ['Pinnacle Entry Systems', 'Burlington', 'ON', 'CAD'],
  ['Cornerstone Windows', 'Calgary', 'AB', 'CAD'],
  ['Prairie Sky Windows', 'Saskatoon', 'SK', 'CAD'],
  ['Coastline Doors', 'Halifax', 'NS', 'CAD'],
  ['Westwind Exteriors', 'Kelowna', 'BC', 'CAD'],
  ['Rideau Window Works', 'Nepean', 'ON', 'CAD'],
  ['Great Lakes Window Co.', 'Grand Rapids', 'MI', 'USD'],
  ['Empire State Doors', 'Buffalo', 'NY', 'USD'],
  ['Golden Coast Windows', 'Sacramento', 'CA', 'USD'],
  ['Ironwood Entry Doors', 'Columbus', 'OH', 'USD'],
];

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

export const CLIENTS: Client[] = CLIENT_SEED.map(([name, city, region, currency], i) => {
  const quality = between(0.75, 1.25); // >1 = strong account
  const setterSkill = between(0.8, 1.2);
  const p: ClientProfile = {
    dailySpend: Math.round(between(70, 260)),
    cpl: between(26, 70) / Math.sqrt(quality),
    cpm: between(13, 28),
    ctr: between(0.009, 0.022),
    contactRate: Math.min(0.78, between(0.5, 0.68) * setterSkill),
    qualRate: Math.min(0.82, between(0.52, 0.72) * quality),
    bookRate: Math.min(0.38, between(0.16, 0.27) * setterSkill * Math.sqrt(quality)),
    showRate: Math.min(0.9, between(0.62, 0.82) * Math.sqrt(setterSkill)),
    cancelRate: between(0.07, 0.16),
    closeRate: Math.min(0.4, between(0.17, 0.3) * quality),
    aov: Math.round(between(5200, 12500) / 100) * 100,
    speedMedianMin: between(1.2, 14) / setterSkill,
    under5: 0,
    firstDialMedianMin: 0,
    dialsPerLead: between(3.6, 7.2) * setterSkill,
    noTouch24h: between(0.015, 0.11) / setterSkill,
    dupRate: between(0.03, 0.09),
    badNumberRate: between(0.04, 0.12) / quality,
    salesCycleDays: Math.round(between(9, 32)),
  };
  p.under5 = Math.max(0.25, Math.min(0.92, 0.95 - p.speedMedianMin * 0.045));
  p.firstDialMedianMin = p.speedMedianMin * between(1.8, 4);
  const setter = SETTERS[i % SETTERS.length];
  return {
    id: slug(name),
    name,
    city,
    region,
    currency,
    setter,
    metaAccountId: `act_${(1048576 + Math.floor(rng() * 8_000_000)).toString()}`,
    ghlLocationId: Array.from({ length: 20 }, () => 'abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(rng() * 56)]).join(''),
    qualifier: `Homeowner · in ${city} service area · ≥${3 + (i % 4)} openings · decision maker present`,
    p,
  };
});

export const clientById = (id: string) => CLIENTS.find((c) => c.id === id);

// ── daily history ────────────────────────────────────────────────────────────
const WEEKDAY = [0.78, 1.08, 1.06, 1.04, 1.02, 0.98, 0.84]; // Sun..Sat

function isoDate(d: Date) {
  return d.toISOString().slice(0, 10);
}

export const DAYS: DayRow[] = [];
for (const c of CLIENTS) {
  const { p } = c;
  // Each account drifts a little over time so trends aren't flat.
  const drift = between(-0.25, 0.3);
  for (let i = HISTORY_DAYS - 1; i >= 0; i--) {
    const d = new Date(TODAY);
    d.setDate(d.getDate() - i);
    const t = 1 - i / HISTORY_DAYS; // 0 → 1 toward today
    const season = 1 + 0.12 * Math.sin((t * Math.PI * 2) / 1.3);
    const trend = 1 + drift * t;
    const spend = p.dailySpend * WEEKDAY[d.getDay()] * season * jitter(0.18);
    const impressions = Math.round((spend / p.cpm) * 1000);
    const clicks = Math.round(impressions * p.ctr * jitter(0.15));
    const leads = sround((spend / p.cpl) * trend * jitter(0.35));
    const contacted = sround(leads * p.contactRate * jitter(0.1));
    const qualified = Math.min(contacted, sround(leads * p.qualRate * jitter(0.12)));
    const booked = Math.min(qualified, sround(leads * p.bookRate * jitter(0.25)));
    const cancelled = sround(booked * p.cancelRate);
    const held = booked - cancelled;
    const showed = sround(held * p.showRate * jitter(0.08));
    const noShow = Math.max(0, held - showed);
    const quoted = sround(showed * 0.88);
    const won = Math.min(showed, sround(showed * p.closeRate * jitter(0.3)));
    const revenue = won * p.aov * jitter(0.35);
    DAYS.push({
      date: isoDate(d),
      dayIndex: i,
      clientId: c.id,
      spend,
      impressions,
      clicks,
      leads,
      contacted,
      qualified,
      booked,
      cancelled,
      showed,
      noShow,
      quoted,
      won,
      revenue,
    });
  }
}

// ── Meta structure: campaigns → ad sets → ads ────────────────────────────────
export interface Campaign {
  id: string;
  clientId: string;
  name: string;
  objective: string;
  status: 'Active' | 'Paused' | 'Learning';
  share: number; // share of client spend
  leadEff: number; // lead efficiency multiplier
  quality: number; // downstream (booking/close) multiplier
}
export interface AdSet {
  id: string;
  campaignId: string;
  clientId: string;
  name: string;
  audience: string;
  placement: string;
  share: number; // share of campaign spend
  leadEff: number;
  quality: number;
  frequency: number;
}
export interface Ad {
  id: string;
  adSetId: string;
  campaignId: string;
  clientId: string;
  name: string;
  format: 'UGC video' | 'Static' | 'Carousel' | 'Before/after video';
  angle: 'Offer-led' | 'Bold claim' | 'Before/after' | 'Financing' | 'Fear (drafts & bills)';
  share: number;
  leadEff: number;
  quality: number;
  hookRate: number;
  holdRate: number;
  thumb: number; // gradient index for the placeholder thumbnail
}

const CAMPAIGN_TEMPLATES = [
  { name: 'Window Replacement — Instant Form', objective: 'Leads' },
  { name: 'Entry Door Promo — Instant Form', objective: 'Leads' },
  { name: 'Fall Savings Event — Lead Form', objective: 'Leads' },
  { name: 'Patio Door Upgrade — Lead Form', objective: 'Leads' },
  { name: 'Retargeting — Financing Offer', objective: 'Leads' },
];
const ADSET_TEMPLATES = [
  { name: 'Homeowners 35–65 · 25 km', audience: 'Homeowners 35–65, 25 km radius', placement: 'Facebook Feed' },
  { name: 'Advantage+ Audience', audience: 'Broad, Advantage+ targeting', placement: 'Advantage+ placements' },
  { name: 'Lookalike 1% · Past Jobs', audience: '1% lookalike of signed customers', placement: 'Instagram Reels' },
  { name: 'Site visitors 90d', audience: 'Website visitors, 90 days', placement: 'Facebook Stories' },
];
const AD_TEMPLATES: Pick<Ad, 'name' | 'format' | 'angle'>[] = [
  { name: 'Owner walkthrough — "We beat any quote"', format: 'UGC video', angle: 'Bold claim' },
  { name: '30% off install — this month only', format: 'Static', angle: 'Offer-led' },
  { name: 'Drafty windows = high bills', format: 'UGC video', angle: 'Fear (drafts & bills)' },
  { name: 'Before / after — 1970s bungalow', format: 'Before/after video', angle: 'Before/after' },
  { name: '$0 down, 0% for 24 months', format: 'Carousel', angle: 'Financing' },
  { name: 'Customer testimonial — Linda', format: 'UGC video', angle: 'Bold claim' },
  { name: 'Door styles carousel', format: 'Carousel', angle: 'Offer-led' },
];

export const CAMPAIGNS: Campaign[] = [];
export const ADSETS: AdSet[] = [];
export const ADS: Ad[] = [];

for (const c of CLIENTS) {
  const n = 2 + Math.floor(rng() * 2);
  const start = Math.floor(rng() * CAMPAIGN_TEMPLATES.length);
  const weights = Array.from({ length: n }, () => between(0.4, 1.6));
  const wsum = weights.reduce((a, b) => a + b, 0);
  for (let k = 0; k < n; k++) {
    const tpl = CAMPAIGN_TEMPLATES[(start + k) % CAMPAIGN_TEMPLATES.length];
    const camp: Campaign = {
      id: `${c.id}-c${k}`,
      clientId: c.id,
      name: tpl.name,
      objective: tpl.objective,
      status: rng() < 0.12 ? 'Paused' : rng() < 0.15 ? 'Learning' : 'Active',
      share: weights[k] / wsum,
      leadEff: between(0.75, 1.3),
      quality: between(0.7, 1.3),
    };
    CAMPAIGNS.push(camp);
    const sets = 2;
    const sw = Array.from({ length: sets }, () => between(0.5, 1.5));
    const ssum = sw.reduce((a, b) => a + b, 0);
    for (let s = 0; s < sets; s++) {
      const st = ADSET_TEMPLATES[(k + s + Math.floor(rng() * 4)) % ADSET_TEMPLATES.length];
      const adset: AdSet = {
        id: `${camp.id}-s${s}`,
        campaignId: camp.id,
        clientId: c.id,
        name: st.name,
        audience: st.audience,
        placement: st.placement,
        share: sw[s] / ssum,
        leadEff: between(0.75, 1.3),
        quality: between(0.7, 1.3),
        frequency: between(1.3, 3.4),
      };
      ADSETS.push(adset);
      const aw = [between(0.5, 1.5), between(0.5, 1.5)];
      const asum = aw[0] + aw[1];
      for (let a = 0; a < 2; a++) {
        const at = AD_TEMPLATES[Math.floor(rng() * AD_TEMPLATES.length)];
        const isVideo = at.format.includes('video');
        ADS.push({
          id: `${adset.id}-a${a}`,
          adSetId: adset.id,
          campaignId: camp.id,
          clientId: c.id,
          ...at,
          share: aw[a] / asum,
          leadEff: between(0.7, 1.35),
          quality: between(0.65, 1.35),
          hookRate: isVideo ? between(0.17, 0.36) : 0,
          holdRate: isVideo ? between(0.18, 0.48) : 0,
          thumb: Math.floor(rng() * 6),
        });
      }
    }
  }
}
