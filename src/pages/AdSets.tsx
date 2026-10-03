import { useFilters } from '../lib/filters';
import { adSetRows } from '../data/selectors';
import { Grid, Kpi, Page } from '../components/ui';
import { EntityTable } from '../components/EntityTable';
import { money, num } from '../lib/format';

export default function AdSets() {
  const { scope } = useFilters();
  const rows = adSetRows(scope);
  const spend = rows.reduce((a, r) => a + r.s.spend, 0);
  const booked = rows.reduce((a, r) => a + r.s.booked, 0);
  const freq = rows.reduce((a, r) => a + r.frequency * r.s.spend, 0) / Math.max(spend, 1);
  const fatigued = rows.filter((r) => r.frequency > 3).length;

  return (
    <Page title="Ad Sets" subtitle="Audiences and placements. Watch frequency — above 3 the same homeowners are seeing the ad too often.">
      <Grid cols={4}>
        <Kpi label="Ad sets" value={num(rows.length)} />
        <Kpi label="Avg. frequency" value={num(freq, 2)} target={{ text: 'Keep under 3.0', met: freq < 3 }} />
        <Kpi label="Fatigue risk" value={num(fatigued)} sub="ad sets above 3.0 frequency" />
        <Kpi label="Cost per booked estimate" value={money(spend / Math.max(booked, 1), scope.currency)} />
      </Grid>
      <EntityTable
        title="All ad sets"
        extraLabel="Frequency"
        rows={rows.map((r) => ({
          id: r.id,
          name: r.name,
          sub: `${r.client.name} · ${r.campaign.name}`,
          client: r.client,
          s: r.s,
          extra: <span className={r.frequency > 3 ? 'font-medium text-bad' : ''}>{r.frequency.toFixed(2)}</span>,
        }))}
      />
    </Page>
  );
}
