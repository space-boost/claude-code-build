import { useFilters } from '../lib/filters';
import { totals, windowFor } from '../data/live';
import { Awaiting, Badge, Card, Grid, Kpi, LiveBadge, Page, Table, Td } from '../components/ui';
import { money, num } from '../lib/format';
import { NoAccess } from './Overview';

export default function Appointments() {
  const { entities } = useFilters();
  const linked = entities.filter((e) => e.account);
  if (!linked.length) return <Page title="Appointments">{entities[0] && <NoAccess e={entities[0]} />}</Page>;

  const w = windowFor(7), pw = windowFor(7, 1);
  const now = totals(linked, w), prev = totals(linked, pw);
  const rows = linked.map((e) => ({ e, now: totals([e], w), prev: totals([e], pw) })).sort((a, b) => b.now.leads - a.now.leads);
  const cur = linked[0].currency;

  return (
    <Page
      title="Appointments"
      subtitle="Booked estimates, shows and no-shows live in GoHighLevel's calendars. Until it's connected, this shows the leads that feed those calendars."
      actions={<LiveBadge text="Leads: live Meta data" />}
    >
      <Grid cols={3}>
        <Kpi label="New leads this week" value={num(now.leads)} delta={prev.leads ? now.leads / prev.leads - 1 : undefined} sub="last 7 days vs the 7 before" />
        <Kpi label="Instant-form leads" value={num(now.formLeads)} sub={`${num(now.siteLeads)} from websites`} def="Form and website leads often book at different rates. Once GoHighLevel is connected, compare them here." />
        <Kpi label="Ad cost per lead" value={isFinite(now.cpl) ? money(now.cpl, cur, { cents: true }) : '—'} sub="cost per booked estimate needs GHL" />
      </Grid>

      <Card title="Leads feeding each calendar" hint="Last 7 days vs the 7 before">
        <Table minWidth={560} head={[{ label: 'Client' }, { label: 'Leads', right: true }, { label: 'Week before', right: true }, { label: 'Change', right: true }, { label: 'Form / website', right: true }]}>
          {rows.map(({ e, now: n, prev: p }) => {
            const ch = p.leads ? n.leads / p.leads - 1 : NaN;
            return (
              <tr key={e.id} className="hover:bg-sunken/50">
                <Td className="font-medium">{e.name}</Td>
                <Td right>{num(n.leads)}</Td>
                <Td right>{num(p.leads)}</Td>
                <Td right>{isFinite(ch) ? <Badge tone={ch >= 0 ? 'good' : ch < -0.25 ? 'bad' : 'warn'}>{ch >= 0 ? '+' : ''}{Math.round(ch * 100)}%</Badge> : '—'}</Td>
                <Td right>{num(n.formLeads)} / {num(n.siteLeads)}</Td>
              </tr>
            );
          })}
        </Table>
      </Card>

      <Awaiting items={[
        'Estimates booked, by client and by setter',
        'Show rate, no-show rate and cancellations',
        'Cost per booked estimate and per shown estimate',
        'Days from lead to appointment, and how it affects show rate',
        'Upcoming appointments for the next 7 days',
        'Reschedules and same-day confirmations',
      ]} />
    </Page>
  );
}
