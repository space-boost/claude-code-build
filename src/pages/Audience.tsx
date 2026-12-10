import { useFilters } from '../lib/filters';
import { breakdown } from '../data/live';
import { BarList, Card, LiveBadge, Page, Table, Td } from '../components/ui';
import { money, num, pct } from '../lib/format';

const PLACEMENT: Record<string, string> = {
  feed: 'Feed', facebook_reels: 'Reels', facebook_reels_overlay: 'Reels overlay', instagram_reels: 'Reels', instagram_search: 'Search', facebook_notification: 'Notifications', threads_feed: 'Feed', status: 'Status', rewarded_video: 'Rewarded video', instagram_stories: 'Stories', facebook_stories: 'Stories',
  marketplace: 'Marketplace', video_feeds: 'Video feeds', instagram_explore: 'Explore', instagram_explore_grid_home: 'Explore home',
  search: 'Search', right_hand_column: 'Right column', an_classic: 'Audience Network', instream_video: 'In-stream video',
  facebook_profile_feed: 'Profile feed', instagram_profile_feed: 'Profile feed', notification: 'Notifications',
};
const platform = (p: string) => ({ facebook: 'Facebook', instagram: 'Instagram', audience_network: 'Audience Network', messenger: 'Messenger', threads: 'Threads', whatsapp: 'WhatsApp' } as Record<string, string>)[p] ?? 'Other';
function placementLabel(r: Record<string, string | number>) {
  const plat = platform(String(r.publisher_platform));
  const pos = String(r.platform_position);
  if (pos === 'an_classic') return 'Audience Network';
  const name = PLACEMENT[pos] ?? pos.replace(/^(facebook|instagram|threads|whatsapp)_/, '').replace(/_/g, ' ').replace(/^\w/, (c) => c.toUpperCase());
  return plat === 'Other' || name.toLowerCase() === 'unknown' ? 'Other / unknown' : `${plat} ${name}`;
}

export default function Audience() {
  const { entities, range } = useFilters();
  const preset = range === 90 ? 'last_90d' : 'last_30d';
  const cur = entities[0]?.currency ?? 'USD';
  const place = breakdown(entities, preset, 'placement', placementLabel).filter((r) => r.spend > 1);
  const age = breakdown(entities, preset, 'ageGender', (r) => String(r.age)).sort((a, b) => a.key.localeCompare(b.key));
  const gender = breakdown(entities, preset, 'ageGender', (r) => String(r.gender));
  const region = breakdown(entities, preset, 'region', (r) => String(r.region)).filter((r) => r.spend > 1).slice(0, 12);
  const windowLabel = range === 90 ? 'last 90 days' : 'last 30 days';

  return (
    <Page title="Audience & Placements" subtitle={`Where the ads run and who responds, ${windowLabel}. Meta only gives breakdowns for preset windows, so 7d shows the 30-day view.`} actions={<LiveBadge text="Live Meta data" />}>
      <Card title="Placements" hint="A placement with a much lower CPL deserves its own ad set and budget">
        <Table minWidth={720} head={[{ label: 'Placement' }, { label: 'Spend', right: true }, { label: 'Share', right: true }, { label: 'Leads', right: true }, { label: 'CPL', right: true }, { label: 'Link CTR', right: true }, { label: 'CPM', right: true }]}>
          {place.map((p) => {
            const total = place.reduce((a, r) => a + r.spend, 0);
            return (
              <tr key={p.key} className="hover:bg-sunken/50">
                <Td className="font-medium">{p.key}</Td>
                <Td right>{money(p.spend, cur)}</Td>
                <Td right>{pct(p.spend / total)}</Td>
                <Td right>{num(p.leads)}</Td>
                <Td right className="font-medium">{isFinite(p.cpl) ? money(p.cpl, cur, { cents: p.cpl < 100 }) : '—'}</Td>
                <Td right>{pct(p.ctr, 2)}</Td>
                <Td right>{money(p.cpm, cur, { cents: true })}</Td>
              </tr>
            );
          })}
        </Table>
      </Card>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <Card title="Leads by age" hint="Cost per lead beside each band">
          <BarList items={age.filter((a) => a.key !== 'Unknown').map((a) => ({ label: a.key, value: a.leads, note: isFinite(a.cpl) ? `${money(a.cpl, cur)} CPL` : undefined }))} format={(v) => num(v)} />
        </Card>
        <Card title="Leads by gender">
          <BarList items={gender.map((g) => ({ label: g.key === 'female' ? 'Women' : g.key === 'male' ? 'Men' : 'Unknown', value: g.leads, note: isFinite(g.cpl) ? `${money(g.cpl, cur)} CPL` : undefined }))} format={(v) => num(v)} />
        </Card>
        <Card title="Top regions" hint="By spend. Meta doesn't report instant-form leads reliably by region, so leads are left out here.">
          <BarList items={region.map((r) => ({ label: r.key, value: r.spend, note: `${num(r.impressions)} impr.` }))} format={(v) => money(v, cur)} color="bg-[#1baf7a]" />
        </Card>
      </div>
    </Page>
  );
}
