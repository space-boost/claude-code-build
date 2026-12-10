import { useFilters } from '../lib/filters';
import { adRows, campaignRows, windowFor } from '../data/live';
import { Grid, Kpi, LiveBadge, Page } from '../components/ui';
import { LiveTable } from '../components/LiveTable';
import { money, num } from '../lib/format';

export default function Campaigns() {
  const { entities, range, clientId } = useFilters();
  const rows = campaignRows(adRows(entities, windowFor(range), windowFor(range, 1)));
  const delivered = rows.filter((r) => r.m.spend > 0);
  const active = rows.filter((r) => r.status === 'ACTIVE');
  const budget = active.reduce((a, r) => a + (r.budget ?? 0), 0);
  const cur = entities[0]?.currency ?? 'USD';
  const best = [...delivered].filter((r) => r.m.leads >= 3).sort((a, b) => a.m.cpl - b.m.cpl)[0];

  return (
    <Page title="Campaigns" subtitle={`Every Meta campaign that spent in the last ${range} days, with cost per lead against the ${range} days before.`} actions={<LiveBadge text="Live Meta data" />}>
      <Grid cols={4}>
        <Kpi label="Campaigns delivering" value={num(delivered.length)} sub={`${active.length} active now`} />
        <Kpi label="Daily budget (active)" value={money(budget, cur)} sub="campaign-level budgets only" def="Sum of daily budgets set at campaign level. Ad-set budgets are on the Ad Sets page." />
        <Kpi label="Best CPL" value={best ? money(best.m.cpl, best.entity.currency, { cents: true }) : '—'} sub={best ? best.name.slice(0, 32) : 'needs ≥ 3 leads'} />
        <Kpi label="Zero-lead spenders" value={num(delivered.filter((r) => r.m.leads === 0 && r.m.spend > 25).length)} sub="spent > 25 with no leads" />
      </Grid>
      <LiveTable title="Campaigns" hint="Delivered = spent in this window" rows={rows} showClient={clientId === 'all'} />
    </Page>
  );
}
