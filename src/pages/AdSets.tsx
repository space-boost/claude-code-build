import { useFilters } from '../lib/filters';
import { adRows, adSetRows, windowFor } from '../data/live';
import { Grid, Kpi, LiveBadge, Page } from '../components/ui';
import { LiveTable } from '../components/LiveTable';
import { money, num } from '../lib/format';

export default function AdSets() {
  const { entities, range, clientId } = useFilters();
  const rows = adSetRows(adRows(entities, windowFor(range), windowFor(range, 1)));
  const delivered = rows.filter((r) => r.m.spend > 0);
  const active = rows.filter((r) => r.status === 'ACTIVE');
  const budget = active.reduce((a, r) => a + (r.budget ?? 0), 0);
  const cur = entities[0]?.currency ?? 'USD';
  const noLeads = delivered.filter((r) => r.m.leads === 0 && r.m.spend > 25);

  return (
    <Page title="Ad Sets" subtitle="Audiences, ages and locations each ad set targets, and what each one costs per lead." actions={<LiveBadge text="Live Meta data" />}>
      <Grid cols={4}>
        <Kpi label="Ad sets delivering" value={num(delivered.length)} sub={`${active.length} active now`} />
        <Kpi label="Daily budget (active)" value={money(budget, cur)} sub="ad-set-level budgets" />
        <Kpi label="Zero-lead ad sets" value={num(noLeads.length)} sub={noLeads.length ? `${money(noLeads.reduce((a, r) => a + r.m.spend, 0), cur)} spent` : 'none'} />
        <Kpi label="Avg. ads per ad set" value={num(delivered.reduce((a, r) => a + r.ads, 0) / Math.max(delivered.length, 1), 1)} sub="3–6 is the sweet spot" />
      </Grid>
      <LiveTable title="Ad sets" hint="Targeting summary under each name" rows={rows} showClient={clientId === 'all'} />
    </Page>
  );
}
