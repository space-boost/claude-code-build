import { Link } from 'react-router-dom';
import { AlertTriangle, ArrowRight, OctagonAlert } from 'lucide-react';
import { useFilters } from '../lib/filters';
import { attention, callCenter, clientMetrics, metrics, prevMetrics, scopeClients, trend, type Scope } from '../data/selectors';
import { Badge, Card, Grid, Kpi, Page, Table, Td } from '../components/ui';
import { Funnel, TrendChart } from '../components/charts';
import { minutes, money, num, pct, ratio } from '../lib/format';

const change = (a: number, b: number) => (b ? a / b - 1 : undefined);

export function OverviewBody({ scope }: { scope: Scope }) {
  const m = metrics(scope);
  const p = prevMetrics(scope);
  const cc = callCenter(scope);
  const cur = scope.currency;
  const t = trend(scope);
  const alerts = attention(scope);

  return (
    <>
      <Grid cols={4}>
        <Kpi label="Ad spend" value={money(m.spend, cur, { compact: true })} delta={change(m.spend, p.spend)} goodWhen="neutral" sub="vs prev. period" />
        <Kpi label="Leads" value={num(m.leads)} delta={change(m.leads, p.leads)} sub={`${money(m.cpl, cur)} per lead`} />
        <Kpi label="Estimates booked" value={num(m.booked)} delta={change(m.booked, p.booked)} sub={`${pct(m.bookRate)} of leads`} def="Appointments created ÷ leads" />
        <Kpi label="Cost per booked estimate" value={money(m.costPerBooked, cur)} delta={change(m.costPerBooked, p.costPerBooked)} goodWhen="down" def="Client spend ÷ appointments created" />
        <Kpi label="Show rate" value={pct(m.showRate)} delta={change(m.showRate, p.showRate)} target={{ text: 'Target 70%', met: m.showRate >= 0.7 }} def="Showed ÷ (showed + no-show). Excludes cancellations." />
        <Kpi label="Jobs won" value={num(m.won)} delta={change(m.won, p.won)} sub={`${pct(m.closePerShown)} of estimates held`} def="Opportunities moved to Won in HighLevel" />
        <Kpi label="Revenue" value={money(m.revenue, cur, { compact: true })} delta={change(m.revenue, p.revenue)} sub={`AOV ${money(m.aov, cur, { compact: true })}`} def="Sum of monetaryValue on won opportunities, in source currency" />
        <Kpi label="ROAS" value={ratio(m.roas)} delta={change(m.roas, p.roas)} sub={`CAC ${money(m.cac, cur)}`} def="Revenue ÷ ad spend" />
      </Grid>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <Card title="Leads → booked estimates" hint={scope.days > 30 ? 'Weekly totals' : 'Daily totals'} className="xl:col-span-2">
          <TrendChart
            data={t}
            series={[{ key: 'leads', label: 'Leads', slot: 1 }, { key: 'booked', label: 'Booked', slot: 2 }]}
            height={330}
          />
        </Card>
        <Card title="Needs attention" hint="Things a human should fix today">
          <ul className="-mx-1 space-y-1">
            {alerts.map((a, i) => {
              const body = (
                <div className="flex gap-3 rounded-xl px-1 py-2 transition hover:bg-sunken">
                  {a.level === 'critical'
                    ? <OctagonAlert size={16} className="mt-0.5 shrink-0 text-bad" aria-label="Critical" />
                    : <AlertTriangle size={16} className="mt-0.5 shrink-0 text-warn" aria-label="Warning" />}
                  <div className="min-w-0">
                    <div className="text-[13px] font-medium text-ink">{a.title}</div>
                    <div className="mt-0.5 text-xs leading-snug text-muted">{a.detail}</div>
                  </div>
                </div>
              );
              return <li key={i}>{a.clientId ? <Link to={`/clients/${a.clientId}`}>{body}</Link> : body}</li>;
            })}
            {alerts.length === 0 && <li className="py-6 text-center text-sm text-muted">All clear.</li>}
          </ul>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <Card title="Pipeline leakage" hint="Conversion and absolute loss at every step" right={<Link to="/pipeline" className="text-xs font-medium text-brand hover:underline">Details</Link>}>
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
        <Card title="Call center pulse" hint="Space Boost setters — the part clients pay for" right={<Link to="/call-center" className="text-xs font-medium text-brand hover:underline">Details</Link>}>
          <div className="grid grid-cols-2 gap-3">
            <Pulse label="Speed to lead (median)" value={minutes(cc.speedMedian)} ok={cc.speedMedian <= 5} goal="≤ 5 min" />
            <Pulse label="Touched under 5 min" value={pct(cc.under5)} ok={cc.under5 >= 0.7} goal="≥ 70%" />
            <Pulse label="Contact rate" value={pct(cc.contactRate)} ok={cc.contactRate >= 0.55} goal="55–70%" />
            <Pulse label="No touch in 24 h" value={pct(cc.noTouch24h, 1)} ok={cc.noTouch24h < 0.05} goal="< 5%" />
            <Pulse label="Dials per lead (7 d)" value={num(cc.dialsPerLead, 1)} ok={cc.dialsPerLead >= 6} goal="≥ 6" />
            <Pulse label="Booking rate (contacted)" value={pct(cc.bookRateContacted)} ok={cc.bookRateContacted >= 0.35} goal="≥ 35%" />
          </div>
        </Card>
      </div>

      {scope.clientIds.length > 1 && <ClientSnapshot scope={scope} />}
    </>
  );
}

function Pulse({ label, value, ok, goal }: { label: string; value: string; ok: boolean; goal: string }) {
  return (
    <div className="rounded-xl bg-sunken/70 p-3.5">
      <div className="text-xs text-ink2">{label}</div>
      <div className="mt-1 text-xl font-semibold tracking-tight text-ink">{value}</div>
      <div className={`mt-1 inline-flex items-center gap-1 text-[11px] font-medium ${ok ? 'text-good' : 'text-warn'}`}>
        <span className={`h-1.5 w-1.5 rounded-full ${ok ? 'bg-good' : 'bg-warn'}`} />
        {ok ? 'On target' : 'Below target'} · {goal}
      </div>
    </div>
  );
}

function ClientSnapshot({ scope }: { scope: Scope }) {
  const rows = scopeClients(scope)
    .map((c) => ({ c, m: clientMetrics(c, scope.days) }))
    .sort((a, b) => b.m.spend - a.m.spend)
    .slice(0, 8);
  return (
    <Card title="Clients at a glance" hint="Top accounts by spend" right={<Link to="/clients" className="inline-flex items-center gap-1 text-xs font-medium text-brand hover:underline">All clients <ArrowRight size={12} /></Link>}>
      <Table head={[{ label: 'Client' }, { label: 'Spend', right: true }, { label: 'Leads', right: true }, { label: 'CPL', right: true }, { label: 'Cost / booked', right: true }, { label: 'Show rate', right: true }, { label: 'ROAS', right: true }]}>
        {rows.map(({ c, m }) => (
          <tr key={c.id} className="hover:bg-sunken/50">
            <Td><Link to={`/clients/${c.id}`} className="font-medium hover:text-brand">{c.name}</Link><div className="text-xs text-muted">{c.city}, {c.region}</div></Td>
            <Td right>{money(m.spend, c.currency)}</Td>
            <Td right>{num(m.leads)}</Td>
            <Td right>{money(m.cpl, c.currency)}</Td>
            <Td right>{money(m.costPerBooked, c.currency)}</Td>
            <Td right><Badge tone={m.showRate >= 0.7 ? 'good' : m.showRate >= 0.62 ? 'warn' : 'bad'}>{pct(m.showRate)}</Badge></Td>
            <Td right className="font-medium">{ratio(m.roas)}</Td>
          </tr>
        ))}
      </Table>
    </Card>
  );
}

export default function Overview() {
  const { scope, clientId } = useFilters();
  const name = scopeClients(scope)[0]?.name;
  return (
    <Page
      title="Overview"
      subtitle={clientId === 'all'
        ? `All ${scope.clientIds.length} ${scope.currency} clients · last ${scope.days} days. From ad spend to signed jobs.`
        : `${name} · last ${scope.days} days`}
    >
      <OverviewBody scope={scope} />
    </Page>
  );
}
