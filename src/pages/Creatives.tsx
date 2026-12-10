import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Play, Image as ImageIcon, Trophy, TrendingDown } from 'lucide-react';
import { useFilters } from '../lib/filters';
import { add, adRows, derive, windowFor, DATA_THROUGH, type AdRow } from '../data/live';
import { Badge, Card, Grid, Kpi, LiveBadge, Page, Segmented } from '../components/ui';
import { money, num, pct } from '../lib/format';
import { useThumb } from '../lib/thumbs';

type SortKey = 'cpl' | 'leads' | 'spend' | 'hook' | 'ctr';

const ageDays = (iso: string) => Math.max(0, Math.round((new Date(DATA_THROUGH).getTime() - new Date(iso).getTime()) / 86_400_000));

export default function Creatives() {
  const { entities, range, clientId } = useFilters();
  const [sort, setSort] = useState<SortKey>('cpl');
  const [limit, setLimit] = useState(12);
  const rows = adRows(entities, windowFor(range), windowFor(range, 1)).filter((r) => r.m.spend > 0);
  const all = derive(add(rows.map((r) => r.m)));
  const videos = rows.filter((r) => r.m.views3s > 0);
  const vid = derive(add(videos.map((r) => r.m)));
  const fatigued = rows.filter(isFatigued);

  const sorted = [...rows].sort((a, b) => {
    if (sort === 'cpl') {
      // Rank by CPL among ads with enough leads to trust; the rest go last.
      const ok = (r: AdRow) => r.m.leads >= 2;
      if (ok(a) !== ok(b)) return ok(a) ? -1 : 1;
      return (isFinite(a.m.cpl) ? a.m.cpl : 1e9) - (isFinite(b.m.cpl) ? b.m.cpl : 1e9);
    }
    if (sort === 'hook') return (b.m.hookRate || 0) - (a.m.hookRate || 0);
    if (sort === 'ctr') return (b.m.ctr || 0) - (a.m.ctr || 0);
    return b.m[sort] - a.m[sort];
  });
  const list = (sort === 'hook' ? sorted.filter((r) => r.m.views3s > 0) : sorted).slice(0, limit);

  return (
    <Page title="Ads & Creatives" subtitle={`Every ad that spent in the last ${range} days. What stops the scroll, what holds attention, and what turns into leads.`} actions={<LiveBadge text="Live Meta data" />}>
      <Grid cols={4}>
        <Kpi label="Ads delivering" value={num(rows.length)} sub={`${videos.length} video`} />
        <Kpi label="Hook rate" value={pct(vid.hookRate)} target={{ text: 'Target ≥ 25%', met: vid.hookRate >= 0.25 }} def="3-second video views ÷ impressions, video ads only" />
        <Kpi label="Hold rate" value={pct(vid.holdRate)} sub="ThruPlays ÷ 3-sec views" def="Of the people who stopped, how many watched 15 s or to the end" />
        <Kpi label="Fatigue flags" value={num(fatigued.length)} sub="CPL up 40%+ vs prior window" />
      </Grid>

      <Card
        title="Creative board"
        hint={`Ranked across ${clientId === 'all' ? 'all clients' : entities[0]?.name}. Link CTR ${pct(all.ctr, 2)} overall.`}
        right={<Segmented<SortKey> size="sm" value={sort} onChange={setSort} options={[
          { value: 'cpl', label: 'Best CPL' }, { value: 'leads', label: 'Leads' }, { value: 'spend', label: 'Spend' },
          { value: 'hook', label: 'Hook' }, { value: 'ctr', label: 'CTR' },
        ]} />}
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {list.map((r, i) => <AdCard key={r.ad.id} r={r} rank={i} showClient={clientId === 'all'} />)}
        </div>
        {list.length === 0 && <p className="py-10 text-center text-sm text-muted">No ads delivered in this window.</p>}
        {sorted.length > limit && (
          <div className="mt-6 text-center">
            <button onClick={() => setLimit((l) => l + 12)} className="rounded-xl border border-line px-3 py-1.5 text-xs font-medium text-ink2 hover:bg-sunken hover:text-ink">Show more ({sorted.length - limit} left)</button>
          </div>
        )}
      </Card>
    </Page>
  );
}

function isFatigued(r: AdRow) {
  return r.m.leads >= 2 && r.prev.leads >= 2 && r.m.cpl > r.prev.cpl * 1.4;
}

function AdCard({ r, rank, showClient }: { r: AdRow; rank: number; showClient: boolean }) {
  const cur = r.entity.currency;
  const video = r.m.views3s > 0 || r.ad.format === 'Video';
  const age = ageDays(r.ad.createdTime);
  const thumb = useThumb(r.ad.thumb);
  return (
    <article className="flex flex-col overflow-hidden rounded-xl border border-line bg-surface transition hover:shadow-pop">
      <div className="relative h-44 bg-sunken">
        {thumb
          ? <img src={thumb} alt="" loading="lazy" className="h-full w-full object-cover" />
          : <div className="flex h-full items-center justify-center text-muted">{video ? <Play size={22} /> : <ImageIcon size={22} />}</div>}
        <div className="absolute left-3 top-3 flex gap-1.5">
          {rank < 3 && <span className="inline-flex items-center gap-1 rounded-full bg-white/90 px-2 py-0.5 text-[11px] font-semibold text-[#0b0b0b]"><Trophy size={11} /> #{rank + 1}</span>}
          <span className="rounded-full bg-black/55 px-2 py-0.5 text-[11px] font-medium text-white">{video ? 'Video' : r.ad.format}</span>
        </div>
        {isFatigued(r) && <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-[#d03b3b] px-2 py-0.5 text-[11px] font-semibold text-white"><TrendingDown size={11} /> Fatigue</span>}
      </div>
      <div className="flex flex-1 flex-col p-4">
        <div className="truncate text-[13px] font-semibold text-ink" title={r.ad.name}>{r.ad.name}</div>
        <div className="mt-0.5 truncate text-xs text-muted">
          {showClient && <Link to={`/clients/${r.entity.id}`} className="hover:text-brand">{r.entity.name} · </Link>}
          {r.campaign?.name ?? ''}
        </div>
        {(r.ad.headline || r.ad.body) && (
          <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-ink2" title={r.ad.body ?? ''}>
            {r.ad.headline && <span className="font-medium text-ink">{r.ad.headline}. </span>}{r.ad.body}
          </p>
        )}
        <div className="mt-2 flex flex-wrap gap-1.5">
          <Badge tone={r.ad.status === 'ACTIVE' ? 'good' : 'neutral'}>{r.ad.status === 'ACTIVE' ? 'Active' : 'Off'}</Badge>
          <Badge>{age} days old</Badge>
        </div>
        <dl className="mt-auto grid grid-cols-3 gap-y-2 pt-3 text-xs tnum">
          <Stat k="Spend" v={money(r.m.spend, cur)} />
          <Stat k="Leads" v={num(r.m.leads)} />
          <Stat k="CPL" v={isFinite(r.m.cpl) ? money(r.m.cpl, cur, { cents: r.m.cpl < 100 }) : '—'} />
          <Stat k="Hook" v={r.m.views3s ? pct(r.m.hookRate) : '—'} />
          <Stat k="Hold" v={r.m.views3s ? pct(r.m.holdRate) : '—'} />
          <Stat k="Link CTR" v={pct(r.m.ctr, 2)} />
        </dl>
      </div>
    </article>
  );
}

function Stat({ k, v }: { k: string; v: string }) {
  return (
    <div>
      <dt className="text-[10px] uppercase tracking-wide text-muted">{k}</dt>
      <dd className="font-medium text-ink">{v}</dd>
    </div>
  );
}
