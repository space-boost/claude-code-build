import { useFilters } from '../lib/filters';
import { campaignRows } from '../data/selectors';
import { Grid, Kpi, Page } from '../components/ui';
import { EntityTable } from '../components/EntityTable';
import { money, num } from '../lib/format';

export default function Campaigns() {
  const { scope } = useFilters();
  const rows = campaignRows(scope);
  const spend = rows.reduce((a, r) => a + r.s.spend, 0);
  const leads = rows.reduce((a, r) => a + r.s.leads, 0);
  const booked = rows.reduce((a, r) => a + r.s.booked, 0);
  const active = rows.filter((r) => r.status === 'Active').length;

  return (
    <Page title="Campaigns" subtitle="Every Meta campaign, judged on what happened after the form fill — booked estimates and signed jobs, not just leads.">
      <Grid cols={4}>
        <Kpi label="Campaigns" value={num(rows.length)} sub={`${active} active`} />
        <Kpi label="Spend" value={money(spend, scope.currency, { compact: true })} />
        <Kpi label="Cost per lead" value={money(spend / Math.max(leads, 1), scope.currency)} />
        <Kpi label="Cost per booked estimate" value={money(spend / Math.max(booked, 1), scope.currency)} />
      </Grid>
      <EntityTable
        title="All campaigns"
        hint="Downstream numbers are attributed via the campaign id passed from the lead form into HighLevel"
        rows={rows.map((r) => ({ id: r.id, name: r.name, sub: r.client.name, status: r.status, client: r.client, s: r.s }))}
      />
    </Page>
  );
}
