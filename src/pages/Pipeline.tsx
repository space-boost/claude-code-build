import { Link } from 'react-router-dom';
import { useFilters } from '../lib/filters';
import { clientMetrics, metrics, prevMetrics, scopeClients, trend } from '../data/selectors';
import { BarList, Card, Grid, Kpi, Page, SampleBanner } from '../components/ui';
import { Funnel, TrendChart } from '../components/charts';
import { money, num, pct, ratio } from '../lib/format';

const change = (a: number, b: number) => (b ? a / b - 1 : undefined);

export default function Pipeline() {
  const { scope } = useFilters();
  const m = metrics(scope);
  const p = prevMetrics(scope);
  const cur = scope.currency;
  const cs = scopeClients(scope);
  const cycle = cs.reduce((a, c) => a + c.p.salesCycleDays, 0) / Math.max(cs.length, 1);
  const byClient = cs.map((c) => ({ c, m: clientMetrics(c, scope.days) })).sort((a, b) => b.m.revenue - a.m.revenue);

  return (
    <Page title="Pipeline & Revenue" subtitle={`From lead to signed job. Revenue comes from HighLevel opportunity values, shown in ${cur} only — currencies are never blended.`}>
      <SampleBanner />
      <Grid cols={4}>
        <Kpi label="Revenue (won)" value={money(m.revenue, cur, { compact: true })} delta={change(m.revenue, p.revenue)} />
        <Kpi label="ROAS" value={ratio(m.roas)} delta={change(m.roas, p.roas)} def="Revenue ÷ ad spend" />
        <Kpi label="Cost per close (CAC)" value={money(m.cac, cur)} delta={change(m.cac, p.cac)} goodWhen="down" def="Ad spend ÷ jobs won" />
        <Kpi label="Average job value" value={money(m.aov, cur)} def="Revenue ÷ jobs won" />
      </Grid>

      <Grid cols={4}>
        <Kpi label="Close rate · per shown" value={pct(m.closePerShown)} sub="contractor's selling skill" def="Won ÷ showed" />
        <Kpi label="Close rate · per booked" value={pct(m.closePerBooked)} sub="drives agency cost per close" def="Won ÷ appointments" />
        <Kpi label="Close rate · per lead" value={pct(m.closePerLead, 1)} sub="the only cross-client comparable" def="Won ÷ leads" />
        <Kpi label="Sales cycle" value={`${Math.round(cycle)} days`} sub="median, lead → won" />
      </Grid>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <Card title="Pipeline leakage map" hint="Every step, its conversion, and how many people fell out">
          <Funnel steps={[
            { label: 'Leads', value: m.leads },
            { label: 'Contacted', value: m.contacted },
            { label: 'Qualified', value: m.qualified },
            { label: 'Booked', value: m.booked },
            { label: 'Showed', value: m.showed },
            { label: 'Quoted', value: m.quoted },
            { label: 'Won', value: m.won },
          ]} />
        </Card>
        <Card title="Jobs won over time" hint={scope.days > 7 ? 'Weekly' : 'Daily'}>
          <TrendChart data={trend(scope, scope.days > 7)} series={[{ key: 'won', label: 'Jobs won', slot: 1 }]} height={250} />
        </Card>
      </div>

      {byClient.length > 1 && (
        <Card title="Revenue by client" hint={`${cur} accounts, last ${scope.days} days`}>
          <BarList
            items={byClient.slice(0, 10).map((x) => ({
              label: <Link to={`/clients/${x.c.id}`} className="hover:text-brand">{x.c.name}</Link>,
              value: x.m.revenue,
              note: `${num(x.m.won)} jobs · ${ratio(x.m.roas)}`,
            }))}
            format={(v) => money(v, cur, { compact: true })}
          />
        </Card>
      )}
    </Page>
  );
}
