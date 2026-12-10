import { useFilters } from '../lib/filters';
import { leadTiming, totals, windowFor, WEEKDAYS } from '../data/live';
import { Awaiting, Card, Grid, Kpi, LiveBadge, Page, Table, Td } from '../components/ui';
import { Heatmap } from '../components/charts';
import { num, pct } from '../lib/format';
import { NoAccess } from './Overview';

const HOURS = Array.from({ length: 24 }, (_, h) => h);
const hourLabel = (h: number) => (h === 0 ? '12am' : h === 12 ? '12pm' : h > 12 ? `${h - 12}pm` : `${h}am`);

export default function CallCenter() {
  const { entities, range } = useFilters();
  const linked = entities.filter((e) => e.account);
  if (!linked.length) return <Page title="Call Center">{entities[0] && <NoAccess e={entities[0]} />}</Page>;

  // Timing needs a decent sample, so use at least 30 days for the heatmap.
  const heatDays = Math.max(range, 30);
  const t = leadTiming(linked, windowFor(heatDays));
  const now = totals(linked, windowFor(range));
  const prev = totals(linked, windowFor(range, 1));
  const week = totals(linked, windowFor(7));
  const perClient = linked.map((e) => {
    const lt = leadTiming([e], windowFor(heatDays));
    return { e, week: totals([e], windowFor(7)).leads, perDay: totals([e], windowFor(range)).leads / range, lt };
  }).sort((a, b) => b.week - a.week);

  return (
    <Page
      title="Call Center"
      subtitle="The lead flow setters have to work: how many leads arrive, and when. Setter performance appears once GoHighLevel is connected."
      actions={<LiveBadge text="Live Meta data" />}
    >
      <Grid cols={4}>
        <Kpi label="Leads to call" value={num(now.leads)} delta={prev.leads ? now.leads / prev.leads - 1 : undefined} goodWhen="neutral" sub={`last ${range} days`} />
        <Kpi label="Leads per day" value={num(now.leads / range, 1)} sub={`${num(week.leads)} in the last 7 days`} />
        <Kpi
          label="Outside business hours"
          value={t.total ? pct((t.afterHours + t.weekend) / t.total) : '—'}
          sub={`last ${heatDays} days`}
          def="Weekdays before 8am or after 6pm, plus all weekend, in each client's local time zone. These leads wait unless someone covers those hours."
        />
        <Kpi label="Busiest hour" value={t.total ? hourLabel(t.peakHour) : '—'} sub={t.total ? `${pct(t.byHour[t.peakHour] / t.total)} of leads` : undefined} />
      </Grid>

      <Card title="When leads arrive" hint={`Leads by weekday and hour, last ${heatDays} days, in each client's local time. Use it to schedule setters.`}>
        {t.hasData ? (
          <>
            <Heatmap rows={WEEKDAYS} cols={HOURS} cell={(r, c) => t.grid[r][c]} format={(v) => num(v)} unit="leads" />
            <p className="mt-3 text-xs text-muted">Meta counts a lead in the hour its ad was seen or clicked. For instant forms that's normally within minutes of the submission.</p>
          </>
        ) : <p className="py-6 text-center text-sm text-muted">Run the Meta sync to load hourly data.</p>}
      </Card>

      <Card title="Lead flow by client" hint="What each client's setters need to cover">
        <Table minWidth={620} head={[
          { label: 'Client' }, { label: 'Last 7 days', right: true }, { label: `Per day (${range}d)`, right: true },
          { label: 'Weekdays before 8am / after 6pm', right: true }, { label: 'Weekend', right: true }, { label: 'Busiest hour', right: true },
        ]}>
          {perClient.map(({ e, week, perDay, lt }) => (
            <tr key={e.id} className="hover:bg-sunken/50">
              <Td className="font-medium">{e.name}</Td>
              <Td right>{num(week)}</Td>
              <Td right>{num(perDay, 1)}</Td>
              <Td right>{lt.total ? pct(lt.afterHours / lt.total) : '—'}</Td>
              <Td right>{lt.total ? pct(lt.weekend / lt.total) : '—'}</Td>
              <Td right>{lt.total ? hourLabel(lt.peakHour) : '—'}</Td>
            </tr>
          ))}
        </Table>
      </Card>

      <Awaiting items={[
        'Speed to lead (first call and first touch), with the share under 5 minutes',
        'Contact rate and dials per lead',
        'Leads with no attempt in the first 24 hours',
        'Booking rate for all leads and for contacted leads',
        'Speed-to-lead decay curve',
        'Answer rate by hour',
        'Setter leaderboard',
      ]} />
    </Page>
  );
}
