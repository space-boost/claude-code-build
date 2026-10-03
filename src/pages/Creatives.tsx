import { useState } from 'react';
import { Play, Image as ImageIcon, GalleryHorizontal, Trophy } from 'lucide-react';
import { useFilters } from '../lib/filters';
import { adRows, placements } from '../data/selectors';
import { Badge, Card, Grid, Kpi, Page, Segmented, Table, Td } from '../components/ui';
import { money, num, pct, ratio } from '../lib/format';

type SortKey = 'hook' | 'costPerBooked' | 'cpl' | 'roas';

const THUMBS = [
  'from-[#cfe0f6] to-[#86b6ef]', 'from-[#f6dccf] to-[#eb9a74]', 'from-[#d2efe3] to-[#6fcca6]',
  'from-[#f4e6c6] to-[#e7b84e]', 'from-[#e3def6] to-[#9a8fe0]', 'from-[#e9e7e1] to-[#bdb9ad]',
];

export default function Creatives() {
  const { scope } = useFilters();
  const [sort, setSort] = useState<SortKey>('costPerBooked');
  const ads = adRows(scope).filter((a) => a.s.leads >= 2);
  const videos = ads.filter((a) => a.hookRate > 0);
  const spendW = (f: (a: (typeof ads)[number]) => number, list = ads) =>
    list.reduce((acc, a) => acc + f(a) * a.s.spend, 0) / Math.max(list.reduce((acc, a) => acc + a.s.spend, 0), 1);

  const sorted = [...ads].sort((a, b) => {
    if (sort === 'hook') return b.hookRate - a.hookRate;
    if (sort === 'roas') return b.s.roas - a.s.roas;
    return a.s[sort] - b.s[sort];
  });
  const list = (sort === 'hook' ? sorted.filter((a) => a.hookRate > 0) : sorted).slice(0, 9);
  const cur = scope.currency;

  return (
    <Page title="Ads & Creatives" subtitle="What stops the scroll, what holds attention, and what turns into booked estimates. Answers the only question that matters before a shoot: what do we film next?">
      <Grid cols={4}>
        <Kpi label="Hook rate" value={pct(spendW((a) => a.hookRate, videos))} sub="3-sec views ÷ impressions" def="3-second video views ÷ impressions (video ads only)" />
        <Kpi label="Hold rate" value={pct(spendW((a) => a.holdRate, videos))} sub="ThruPlays ÷ 3-sec views" def="Of the people who stopped, who stayed" />
        <Kpi label="CTR" value={pct(spendW((a) => a.s.ctr), 2)} />
        <Kpi label="Live ads" value={num(ads.length)} sub={`${videos.length} video`} />
      </Grid>

      <Card
        title="Winner board"
        hint="Ranked creatives across the selected clients"
        right={<Segmented<SortKey> size="sm" value={sort} onChange={setSort} options={[
          { value: 'costPerBooked', label: 'Cost/booked' }, { value: 'cpl', label: 'CPL' },
          { value: 'hook', label: 'Hook rate' }, { value: 'roas', label: 'ROAS' },
        ]} />}
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {list.map((a, i) => {
            const c = a.client.currency;
            const Icon = a.format.includes('video') ? Play : a.format === 'Carousel' ? GalleryHorizontal : ImageIcon;
            return (
              <article key={a.id} className="overflow-hidden rounded-xl border border-line bg-surface transition hover:shadow-pop">
                <div className={`relative flex h-32 items-center justify-center bg-gradient-to-br ${THUMBS[a.thumb]}`}>
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/80 text-[#0b0b0b] backdrop-blur"><Icon size={16} /></span>
                  {i < 3 && <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-white/85 px-2 py-0.5 text-[11px] font-semibold text-[#0b0b0b]"><Trophy size={11} /> #{i + 1}</span>}
                </div>
                <div className="p-4">
                  <div className="truncate text-[13px] font-semibold text-ink" title={a.name}>{a.name}</div>
                  <div className="mt-0.5 truncate text-xs text-muted">{a.client.name}</div>
                  <div className="mt-2 flex flex-wrap gap-1.5"><Badge>{a.format}</Badge><Badge>{a.angle}</Badge></div>
                  <dl className="mt-3 grid grid-cols-3 gap-y-2 text-xs tnum">
                    <Stat k="Hook" v={a.hookRate ? pct(a.hookRate) : '—'} />
                    <Stat k="Hold" v={a.holdRate ? pct(a.holdRate) : '—'} />
                    <Stat k="CTR" v={pct(a.s.ctr, 2)} />
                    <Stat k="CPL" v={money(a.s.cpl, c)} />
                    <Stat k="Cost/booked" v={money(a.s.costPerBooked, c)} />
                    <Stat k="ROAS" v={ratio(a.s.roas)} />
                  </dl>
                </div>
              </article>
            );
          })}
        </div>
      </Card>

      <Card title="Placement breakdown" hint="Placements that outperform deserve their own ad set">
        <Table head={[{ label: 'Placement' }, { label: 'Spend', right: true }, { label: 'CTR', right: true }, { label: 'Cost / booked', right: true }]} minWidth={520}>
          {placements(scope).map((p) => (
            <tr key={p.placement} className="hover:bg-sunken/50">
              <Td className="font-medium">{p.placement}</Td>
              <Td right>{money(p.spend, cur)}</Td>
              <Td right>{pct(p.ctr, 2)}</Td>
              <Td right>{money(p.costPerBooked, cur)}</Td>
            </tr>
          ))}
        </Table>
      </Card>
    </Page>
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
