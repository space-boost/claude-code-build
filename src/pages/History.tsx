import { useFilters } from '../lib/filters';
import { CLIENTS, HISTORY, series, type Entity } from '../data/live';
import { Card, LiveBadge, Page, Table, Td } from '../components/ui';
import { TrendChart } from '../components/charts';
import { money, num, pct } from '../lib/format';

const month = (iso: string) => new Date(iso + 'T12:00:00Z').toLocaleDateString('en-US', { month: 'short', year: '2-digit', timeZone: 'UTC' });

export default function History() {
  const { entities, clientId } = useFilters();
  const cur = entities[0]?.currency ?? 'USD';
  const months = series(entities, HISTORY, 'month');
  const withClients = CLIENTS.filter((c) => c.account);

  return (
    <Page title="History & Trends" subtitle={`Month by month since ${month(HISTORY.from)}. The current month is partial.`} actions={<LiveBadge text="Live Meta data" />}>
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <Card title="Leads per month"><TrendChart data={months} series={[{ key: 'leads', label: 'Leads', slot: 1 }]} height={240} format={(v) => num(v)} /></Card>
        <Card title="Cost per lead per month"><TrendChart data={months.map((m) => ({ ...m, cpl: isFinite(m.cpl) ? m.cpl : 0 }))} series={[{ key: 'cpl', label: 'CPL', slot: 2 }]} height={240} format={(v) => money(v, cur, { cents: true })} /></Card>
      </div>

      <Card title="Monthly detail" hint={clientId === 'all' ? 'All linked clients combined' : entities[0]?.name}>
        <Table minWidth={760} head={[{ label: 'Month' }, { label: 'Spend', right: true }, { label: 'Leads', right: true }, { label: 'CPL', right: true }, { label: 'CPL vs prior month', right: true }, { label: 'Link CTR', right: true }, { label: 'CPM', right: true }]}>
          {[...months].reverse().map((m, i, arr) => {
            const prev = arr[i + 1];
            const d = prev && isFinite(m.cpl) && isFinite(prev.cpl) ? m.cpl / prev.cpl - 1 : undefined;
            return (
              <tr key={m.date} className="hover:bg-sunken/50">
                <Td className="font-medium">{month(m.date)}{i === 0 && <span className="ml-2 text-xs font-normal text-muted">to date</span>}</Td>
                <Td right>{money(m.spend, cur)}</Td>
                <Td right>{num(m.leads)}</Td>
                <Td right className="font-medium">{isFinite(m.cpl) ? money(m.cpl, cur, { cents: true }) : '—'}</Td>
                <Td right>{d === undefined ? <span className="text-muted">—</span> : <span className={d > 0 ? 'text-bad' : 'text-good'}>{d > 0 ? '+' : ''}{Math.round(d * 100)}%</span>}</Td>
                <Td right>{pct(m.ctr, 2)}</Td>
                <Td right>{money(m.cpm, cur, { cents: true })}</Td>
              </tr>
            );
          })}
        </Table>
      </Card>

      {clientId === 'all' && withClients.length > 1 && <CplGrid clients={withClients} />}
    </Page>
  );
}

/** Client × month CPL grid: spot which account got expensive, and when. */
function CplGrid({ clients }: { clients: Entity[] }) {
  const rows = clients.map((c) => ({ c, months: series([c], HISTORY, 'month') }));
  const keys = [...new Set(rows.flatMap((r) => r.months.map((m) => m.date)))].sort().slice(-12);
  return (
    <Card title="Cost per lead by client and month" hint="Last 12 months">
      <Table minWidth={1100} head={[{ label: 'Client' }, ...keys.map((k) => ({ label: month(k), right: true }))]}>
        {rows.map(({ c, months }) => {
          const by = new Map(months.map((m) => [m.date, m]));
          return (
            <tr key={c.id} className="hover:bg-sunken/50">
              <Td className="font-medium">{c.name}</Td>
              {keys.map((k) => {
                const m = by.get(k);
                return <Td key={k} right>{m && isFinite(m.cpl) ? money(m.cpl, c.currency) : <span className="text-muted">—</span>}</Td>;
              })}
            </tr>
          );
        })}
      </Table>
    </Card>
  );
}
