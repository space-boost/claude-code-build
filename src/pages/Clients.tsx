import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import { useFilters } from '../lib/filters';
import { CLIENTS } from '../data/mock';
import { clientMetrics, clientPrevMetrics, daily, health } from '../data/selectors';
import { Badge, Card, Grid, Kpi, Page, Table, Td } from '../components/ui';
import { Spark } from '../components/charts';
import { minutes, money, num, pct, ratio } from '../lib/format';

export default function Clients() {
  const { range } = useFilters();
  const [q, setQ] = useState('');
  const rows = CLIENTS.map((c) => {
    const m = clientMetrics(c, range);
    const prev = clientPrevMetrics(c, range);
    const spark = daily({ clientIds: [c.id], currency: c.currency, days: Math.max(range, 30) }).map((d) => d.leads);
    // Smooth the sparkline into ~10 points so it shows direction, not noise.
    const step = Math.ceil(spark.length / 10);
    const pts = Array.from({ length: Math.ceil(spark.length / step) }, (_, i) => spark.slice(i * step, i * step + step).reduce((a, b) => a + b, 0));
    return { c, m, h: health(c, m, prev), pts };
  })
    .filter((r) => r.c.name.toLowerCase().includes(q.toLowerCase()) || r.c.city.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => b.m.spend - a.m.spend);

  const all = CLIENTS.map((c) => health(c, clientMetrics(c, range), clientPrevMetrics(c, range)));
  const cad = CLIENTS.filter((c) => c.currency === 'CAD').length;

  return (
    <Page title="Clients" subtitle={`${CLIENTS.length} window & door companies — ${cad} in CAD, ${CLIENTS.length - cad} in USD. Each row is shown in the client's own currency.`}>
      <Grid cols={4}>
        <Kpi label="Active clients" value={num(CLIENTS.length)} sub="HighLevel sub-accounts" />
        <Kpi label="Healthy" value={num(all.filter((h) => h.tone === 'good').length)} />
        <Kpi label="Watch" value={num(all.filter((h) => h.tone === 'warn').length)} />
        <Kpi label="At risk" value={num(all.filter((h) => h.tone === 'bad').length)} />
      </Grid>

      <Card
        title="All clients"
        hint={`Last ${range} days`}
        right={
          <label className="relative">
            <Search size={14} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-muted" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search clients" className="h-8 w-44 rounded-xl border border-line bg-surface pl-8 pr-3 text-[13px] text-ink outline-none placeholder:text-muted focus:ring-2 focus:ring-brand/30" />
          </label>
        }
      >
        <Table minWidth={1080} head={[
          { label: 'Client' }, { label: 'Status' }, { label: 'Lead trend' }, { label: 'Spend', right: true }, { label: 'Leads', right: true },
          { label: 'CPL', right: true }, { label: 'Cost / booked', right: true }, { label: 'Show', right: true }, { label: 'Speed', right: true },
          { label: 'ROAS', right: true }, { label: 'Setter' },
        ]}>
          {rows.map(({ c, m, h, pts }) => (
            <tr key={c.id} className="hover:bg-sunken/50">
              <Td>
                <Link to={`/clients/${c.id}`} className="font-medium hover:text-brand">{c.name}</Link>
                <div className="text-xs text-muted">{c.city}, {c.region} · {c.currency}</div>
              </Td>
              <Td><Badge tone={h.tone}>{h.label}</Badge></Td>
              <Td><Spark values={pts} /></Td>
              <Td right>{money(m.spend, c.currency)}</Td>
              <Td right>{num(m.leads)}</Td>
              <Td right>{money(m.cpl, c.currency)}</Td>
              <Td right>{money(m.costPerBooked, c.currency)}</Td>
              <Td right>{pct(m.showRate)}</Td>
              <Td right>{minutes(c.p.speedMedianMin)}</Td>
              <Td right className="font-medium">{ratio(m.roas)}</Td>
              <Td className="text-ink2">{c.setter}</Td>
            </tr>
          ))}
        </Table>
      </Card>
    </Page>
  );
}
