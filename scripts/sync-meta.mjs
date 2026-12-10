// Pulls Meta Ads data for every account in scripts/clients.json into
// src/data/meta-snapshot.json. Read-only: it only calls GET endpoints.
//
//   META_ACCESS_TOKEN=... node scripts/sync-meta.mjs
//
// Use a System User token with ads_read. Thumbnails are saved to
// public/creatives/ because Meta's thumbnail URLs expire.

import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const API = 'https://graph.facebook.com/v21.0/';
const TOKEN = process.env.META_ACCESS_TOKEN;
if (!TOKEN) {
  console.error('Set META_ACCESS_TOKEN (System User token with ads_read).');
  process.exit(1);
}

const HISTORY_DAYS = 400; // ~13 months of daily account history
const DETAIL_DAYS = 180; // ad-level daily rows: current 90 days + the prior 90 for comparison

const iso = (d) => d.toISOString().slice(0, 10);
const daysAgo = (n) => { const d = new Date(); d.setUTCDate(d.getUTCDate() - n); return iso(d); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function get(path, params = {}) {
  const url = path.startsWith('http') ? path : API + path + '?' + new URLSearchParams(params);
  for (let attempt = 0; ; attempt++) {
    const res = await fetch(url, { headers: { Authorization: `Bearer ${TOKEN}` } });
    const body = await res.json();
    if (res.ok) return body;
    const code = body?.error?.code;
    // 17/80004 = rate limited; back off and retry a few times.
    if ((code === 17 || code === 80004 || res.status >= 500) && attempt < 4) {
      await sleep(5000 * 2 ** attempt);
      continue;
    }
    throw new Error(`${res.status} ${path.split('?')[0]}: ${body?.error?.message ?? 'unknown error'}`);
  }
}

async function all(path, params, limit = 500) {
  const out = [];
  let page = await get(path, { limit, ...params });
  for (;;) {
    out.push(...(page.data ?? []));
    if (!page.paging?.next) return out;
    page = await get(page.paging.next);
  }
}

const INSIGHT_FIELDS = [
  'spend', 'impressions', 'reach', 'clicks', 'inline_link_clicks', 'actions',
  'video_thruplay_watched_actions', 'video_p75_watched_actions',
].join(',');

// Collapse Meta's action arrays into the handful of numbers the dashboard uses.
function slim(row) {
  const act = Object.fromEntries((row.actions ?? []).map((a) => [a.action_type, Number(a.value)]));
  const first = (arr) => Number(arr?.[0]?.value ?? 0);
  return {
    spend: Number(row.spend ?? 0),
    impressions: Number(row.impressions ?? 0),
    reach: Number(row.reach ?? 0),
    clicks: Number(row.clicks ?? 0),
    linkClicks: Number(row.inline_link_clicks ?? 0),
    leads: act['lead'] ?? act['onsite_conversion.lead_grouped'] ?? act['offsite_conversion.fb_pixel_lead'] ?? 0,
    formLeads: act['onsite_conversion.lead_grouped'] ?? 0, // Meta instant forms
    siteLeads: act['offsite_conversion.fb_pixel_lead'] ?? 0, // website Lead events from the pixel
    lpv: act['landing_page_view'] ?? 0,
    views3s: act['video_view'] ?? 0,
    thruplays: first(row.video_thruplay_watched_actions),
    p75: first(row.video_p75_watched_actions),
  };
}

async function saveThumb(adId, url) {
  if (!url) return null;
  const dir = join(ROOT, 'public', 'creatives');
  mkdirSync(dir, { recursive: true });
  const file = `${adId}.jpg`;
  if (!existsSync(join(dir, file))) {
    try {
      const res = await fetch(url);
      if (!res.ok) { console.warn(`  thumbnail ${adId}: HTTP ${res.status}`); return null; }
      writeFileSync(join(dir, file), Buffer.from(await res.arrayBuffer()));
    } catch (e) { console.warn(`  thumbnail ${adId}: ${e.cause?.code ?? e.message}`); return null; }
  }
  return `creatives/${file}`;
}

async function syncAccount(accountId) {
  const today = daysAgo(0);
  const account = await get(accountId, { fields: 'name,account_status,currency,timezone_name,amount_spent,created_time' });

  const daily = (await all(`${accountId}/insights`, {
    fields: INSIGHT_FIELDS, time_increment: 1, level: 'account',
    time_range: JSON.stringify({ since: daysAgo(HISTORY_DAYS), until: today }),
  })).map((r) => ({ date: r.date_start, ...slim(r) }));

  const adDaily = (await all(`${accountId}/insights`, {
    fields: INSIGHT_FIELDS + ',ad_id,adset_id,campaign_id', time_increment: 1, level: 'ad',
    time_range: JSON.stringify({ since: daysAgo(DETAIL_DAYS), until: today }),
  })).map((r) => ({ date: r.date_start, adId: r.ad_id, ...slim(r) }));

  const campaigns = (await all(`${accountId}/campaigns`, {
    fields: 'name,status,effective_status,objective,daily_budget,lifetime_budget,start_time,stop_time',
  })).map((c) => ({
    id: c.id, name: c.name, status: c.effective_status, objective: c.objective,
    dailyBudget: c.daily_budget ? Number(c.daily_budget) / 100 : null,
    lifetimeBudget: c.lifetime_budget ? Number(c.lifetime_budget) / 100 : null,
    startTime: c.start_time ?? null,
  }));

  const adsets = (await all(`${accountId}/adsets`, {
    fields: 'name,campaign_id,effective_status,optimization_goal,daily_budget,lifetime_budget,targeting{age_min,age_max,genders,geo_locations}',
  })).map((s) => ({
    id: s.id, campaignId: s.campaign_id, name: s.name, status: s.effective_status,
    optimizationGoal: s.optimization_goal,
    dailyBudget: s.daily_budget ? Number(s.daily_budget) / 100 : null,
    ageMin: s.targeting?.age_min ?? null, ageMax: s.targeting?.age_max ?? null,
    geo: summariseGeo(s.targeting?.geo_locations),
  }));

  const activeAdIds = new Set(adDaily.map((r) => r.adId));
  const adsRaw = await all(`${accountId}/ads`, {
    fields: 'name,adset_id,campaign_id,effective_status,created_time,creative{title,body,object_type,video_id,thumbnail_url,image_url}',
    thumbnail_width: 400, thumbnail_height: 400,
  }, 50); // creative fields are heavy; big pages get rejected
  const ads = [];
  for (const a of adsRaw) {
    // Keep ads that delivered in the detail window, plus anything live now.
    if (!activeAdIds.has(a.id) && a.effective_status !== 'ACTIVE') continue;
    const cr = a.creative ?? {};
    ads.push({
      id: a.id, adsetId: a.adset_id, campaignId: a.campaign_id, name: a.name, status: a.effective_status,
      createdTime: a.created_time,
      format: cr.video_id ? 'Video' : cr.object_type === 'SHARE' ? 'Image / link' : (cr.object_type ?? 'Unknown'),
      headline: cr.title ?? null,
      body: cr.body ? cr.body.slice(0, 400) : null,
      thumb: await saveThumb(a.id, cr.thumbnail_url ?? cr.image_url),
    });
  }

  const breakdown = async (breakdowns, preset) =>
    (await all(`${accountId}/insights`, { fields: INSIGHT_FIELDS, breakdowns, date_preset: preset }))
      .map((r) => ({ ...Object.fromEntries(breakdowns.split(',').map((k) => [k, r[k]])), ...slim(r) }));

  const breakdowns = {};
  for (const preset of ['last_30d', 'last_90d']) {
    breakdowns[preset] = {
      placement: await breakdown('publisher_platform,platform_position', preset),
      ageGender: await breakdown('age,gender', preset),
      region: await breakdown('region', preset),
    };
  }

  // Every action type Meta reports, for the attribution funnel and event audit.
  const actionTotals = async (preset) => {
    const row = (await get(`${accountId}/insights`, { fields: 'actions', date_preset: preset })).data?.[0];
    return Object.fromEntries((row?.actions ?? []).map((a) => [a.action_type, Number(a.value)]));
  };
  const actions = { last_30d: await actionTotals('last_30d'), last_90d: await actionTotals('last_90d') };

  // Leads by day and hour (account time zone), for setter staffing.
  const HOUR_KEY = 'hourly_stats_aggregated_by_advertiser_time_zone';
  const hourly = (await all(`${accountId}/insights`, {
    fields: 'spend,inline_link_clicks,actions', breakdowns: HOUR_KEY, time_increment: 1,
    time_range: JSON.stringify({ since: daysAgo(90), until: today }),
  })).map((r) => {
    const s = slim(r);
    return { date: r.date_start, hour: Number(String(r[HOUR_KEY]).slice(0, 2)), leads: s.leads, linkClicks: s.linkClicks, spend: s.spend };
  }).filter((r) => r.leads || r.linkClicks || r.spend);

  let pixels = [];
  try {
    pixels = (await all(`${accountId}/adspixels`, { fields: 'name,last_fired_time,is_unavailable' }))
      .map((p) => ({ id: p.id, name: p.name, lastFired: p.last_fired_time ?? null, unavailable: !!p.is_unavailable }));
  } catch (e) { console.warn(`  pixels: ${e.message}`); }

  return {
    id: accountId, name: account.name, status: account.account_status, currency: account.currency,
    timezone: account.timezone_name, lifetimeSpend: Number(account.amount_spent ?? 0) / 100,
    createdTime: account.created_time,
    daily, adDaily, campaigns, adsets, ads, breakdowns, actions, hourly, pixels,
  };
}

function summariseGeo(g) {
  if (!g) return null;
  const parts = [];
  for (const c of g.custom_locations ?? []) parts.push(`${c.name ?? c.address_string ?? 'pin'} +${c.radius}${c.distance_unit === 'kilometer' ? 'km' : 'mi'}`);
  for (const c of g.cities ?? []) parts.push(`${c.name} +${c.radius ?? 0}${c.distance_unit === 'kilometer' ? 'km' : 'mi'}`);
  for (const z of g.zips ?? []) parts.push(z.name ?? z.key);
  for (const r of g.regions ?? []) parts.push(r.name);
  if (!parts.length && g.countries) parts.push(...g.countries);
  return parts.slice(0, 6).join(', ') + (parts.length > 6 ? ` +${parts.length - 6} more` : '');
}

// Roster: scripts/clients.json locally, or the CLIENTS_JSON secret in a hosted build.
const rosterPath = join(ROOT, 'scripts', 'clients.json');
const roster = JSON.parse(process.env.CLIENTS_JSON ?? readFileSync(rosterPath, 'utf8'));
if (process.env.CLIENTS_JSON && !existsSync(rosterPath)) writeFileSync(rosterPath, process.env.CLIENTS_JSON);
const accounts = {};
const errors = {};
for (const entity of [...roster.clients, roster.agency]) {
  if (!entity.metaAccountId) continue;
  process.stdout.write(`${entity.name} (${entity.metaAccountId})… `);
  try {
    accounts[entity.metaAccountId] = await syncAccount(entity.metaAccountId);
    const a = accounts[entity.metaAccountId];
    console.log(`${a.daily.length} days, ${a.campaigns.length} campaigns, ${a.ads.length} ads`);
  } catch (e) {
    errors[entity.metaAccountId] = String(e.message ?? e);
    console.log('FAILED', errors[entity.metaAccountId]);
  }
}

// Every ad account the token can see, with last-30-day spend, so accounts that
// spend without being on the roster don't go unnoticed.
let directory = [];
try {
  directory = (await all('me/adaccounts', { fields: 'name,account_id,currency,account_status,insights.date_preset(last_30d){spend}' }, 100))
    .map((a) => ({ id: `act_${a.account_id}`, name: a.name.trim(), currency: a.currency, status: a.account_status, spend30: Number(a.insights?.data?.[0]?.spend ?? 0) }));
} catch (e) { console.warn(`directory: ${e.message}`); }

writeFileSync(
  join(ROOT, 'src', 'data', 'meta-snapshot.json'),
  JSON.stringify({ syncedAt: new Date().toISOString(), roster, accounts, directory, errors }),
);
console.log('Wrote src/data/meta-snapshot.json');
