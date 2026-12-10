import { Link } from 'react-router-dom';
import { useFilters } from '../lib/filters';
import { CLIENTS, health, lastSpendDate, series, totals, windowFor } from '../data/live';
import { Badge, Card, Grid, Kpi, Page, Table, Td } from '../components/ui';
import { Spark } from '../components/charts';
import { money, num, pct } from '../lib/format';

export default function Clients() {
  const { range } = useFilters();
  const w = windowFor(range);
  const rows = CLIENTS.map((e) => ({ e, m: totals([e], w), h: health(e, range), last: lastSpendDate(e), spark: series([e], windowFor(Math.max(range, 28)), 'week').map((d) => d.leads) }))
    .sort((a, b) => b.m.spend - a.m.spend);
  const linked = CLIENTS.filter((c) => c.account).length;

  return (
    <Page title="Clients" subtitle={`${CLIENTS.length} active clients. ${linked} have their Meta ad account shared with Space Boost; ${CLIENTS.length - linked} still need access.`}>
      <Grid cols={4}>
        <Kpi label="Active clients" value={num(CLIENTS.length)} />
        <Kpi label="Meta linked" value={`${linked} / ${CLIENTS.length}`} target={{ text: 'All should be linked', met: linked === CLIENTS.length }} />
        <Kpi label="GoHighLevel linked" value={`${CLIENTS.filter((c) => c.ghlLinked).length} / ${CLIENTS.length}`} sub="token pending" />
        <Kpi label="Healthy" value={num(rows.filter((r) => r.h.tone === 'good').length)} sub={`of ${linked} linked`} />
      </Grid>

      <Card title="All clients" hint={`Last ${range} days`}>
        <Table minWidth={1040} head={[
          { label: 'Client' }, { label: 'Status' }, { label: 'Leads trend' }, { label: 'Spend', right: true }, { label: 'Leads', right: true },
          { label: 'CPL', right: true }, { label: 'Link CTR', right: true }, { label: 'Last spend' }, { label: 'Meta account' }, { label: 'GoHighLevel' },
        ]}>
          {rows.map(({ e, m, h, last, spark }) => (
            <tr key={e.id} className="hover:bg-sunken/50">
              <Td><Link to={`/clients/${e.id}`} className="font-medium hover:text-brand">{e.name}</Link></Td>
              <Td><Badge tone={h.tone}>{h.label}</Badge></Td>
              <Td>{e.account ? <Spark values={spark} /> : <span className="text-muted">—</span>}</Td>
              <Td right>{e.account ? money(m.spend, e.currency) : '—'}</Td>
              <Td right>{e.account ? num(m.leads) : '—'}</Td>
              <Td right className="font-medium">{e.account && isFinite(m.cpl) ? money(m.cpl, e.currency, { cents: m.cpl < 100 }) : '—'}</Td>
              <Td right>{e.account ? pct(m.ctr, 2) : '—'}</Td>
              <Td className="text-ink2">{last ?? '—'}</Td>
              <Td>{e.account ? <span className="text-xs text-ink2">{e.accountLabel}<br /><code className="text-muted">{e.account.id}</code></span> : <Badge tone="warn">Needs access</Badge>}</Td>
              <Td>{e.ghlLinked ? <Badge tone="good">Linked</Badge> : <Badge>Not linked</Badge>}</Td>
            </tr>
          ))}
        </Table>
      </Card>
    </Page>
  );
}
