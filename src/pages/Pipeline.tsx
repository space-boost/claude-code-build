import { useFilters } from '../lib/filters';
import { pacing } from '../data/live';
import { Awaiting, Badge, Card, Grid, Kpi, LiveBadge, Page, Table, Td } from '../components/ui';
import { money, num } from '../lib/format';
import { NoAccess } from './Overview';

const monthName = (ym: string) => new Date(ym + '-15T00:00:00Z').toLocaleString('en-US', { month: 'long', timeZone: 'UTC' });

export default function Pipeline() {
  const { entities } = useFilters();
  const linked = entities.filter((e) => e.account);
  if (!linked.length) return <Page title="Pipeline & Revenue">{entities[0] && <NoAccess e={entities[0]} />}</Page>;

  const rows = linked.map((e) => ({ e, p: pacing(e) })).sort((a, b) => b.p.mtd.spend - a.p.mtd.spend);
  const first = rows[0].p;
  // Only total across clients when they share a currency.
  const oneCurrency = new Set(linked.map((e) => e.currency)).size === 1;
  const cur = linked[0].currency;
  const sum = (f: (p: ReturnType<typeof pacing>) => number) => rows.reduce((a, r) => a + f(r.p), 0);
  const mtd = sum((p) => p.mtd.spend), same = sum((p) => p.lastMonthSamePoint.spend);
  const leads = sum((p) => p.mtd.leads);

  return (
    <Page
      title="Pipeline & Revenue"
      subtitle={`Ad spend for ${monthName(first.month)} so far (${first.elapsed} of ${first.daysIn} days) and where it's heading. Revenue, close rate and ROAS need GoHighLevel.`}
      actions={<LiveBadge text="Spend: live Meta data" />}
    >
      {oneCurrency && (
        <Grid cols={4}>
          <Kpi label="Spend this month" value={money(mtd, cur)} delta={same ? mtd / same - 1 : undefined} goodWhen="neutral" sub={`vs the same ${first.elapsed} days last month`} />
          <Kpi label="Projected month end" value={money(sum((p) => p.projected), cur)} sub="spend so far + current daily budgets" def="Month-to-date spend plus today's active daily budgets for each remaining day. Lifetime budgets and spend caps aren't included." />
          <Kpi label="Leads this month" value={num(leads)} sub={leads ? `${money(mtd / leads, cur, { cents: true })} per lead` : undefined} />
          <Kpi label="Daily budget now" value={money(sum((p) => p.budget), cur)} sub="active campaigns and ad sets" />
        </Grid>
      )}

      <Card title="Spend pacing by client" hint={`${monthName(first.month)} to date vs last month`}>
        <Table minWidth={860} head={[
          { label: 'Client' }, { label: 'Month to date', right: true }, { label: 'Same point last month', right: true }, { label: 'Last month total', right: true },
          { label: 'Daily budget', right: true }, { label: 'Projected', right: true }, { label: 'Leads MTD', right: true }, { label: 'CPL MTD', right: true },
        ]}>
          {rows.map(({ e, p }) => {
            const ch = p.lastMonthSamePoint.spend ? p.mtd.spend / p.lastMonthSamePoint.spend - 1 : NaN;
            return (
              <tr key={e.id} className="hover:bg-sunken/50">
                <Td className="font-medium">{e.name}</Td>
                <Td right className="font-medium">{money(p.mtd.spend, e.currency)}</Td>
                <Td right>
                  {money(p.lastMonthSamePoint.spend, e.currency)}
                  {isFinite(ch) && <span className="ml-2"><Badge tone="neutral">{ch >= 0 ? '+' : ''}{Math.round(ch * 100)}%</Badge></span>}
                </Td>
                <Td right>{money(p.lastMonth.spend, e.currency)}</Td>
                <Td right>{p.budget ? money(p.budget, e.currency) : <span className="text-muted">none active</span>}</Td>
                <Td right>{money(p.projected, e.currency)}</Td>
                <Td right>{num(p.mtd.leads)}</Td>
                <Td right>{isFinite(p.mtd.cpl) ? money(p.mtd.cpl, e.currency, { cents: p.mtd.cpl < 100 }) : '—'}</Td>
              </tr>
            );
          })}
        </Table>
        <p className="mt-3 text-xs text-muted">Each client's monthly budget isn't recorded anywhere yet. Add it to the client roster and this table can flag over- and under-spend.</p>
      </Card>

      <Awaiting items={[
        'Opportunities by stage: lead, booked, shown, quoted, sold',
        'Close rate and average job value',
        'Revenue sold per client, campaign and ad',
        'ROAS and cost per sold job',
        'Pipeline value still open',
        'Days from lead to sale',
      ]} />
    </Page>
  );
}
