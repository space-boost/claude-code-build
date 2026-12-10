import { useFilters } from '../lib/filters';
import { OBJECTIONS, PAIN_POINTS, SCORE_PILLARS, leaderboard, recentCalls } from '../data/selectors';
import { Avatar, Badge, BarList, Card, Grid, Kpi, Page, Table, Td, SampleBanner } from '../components/ui';
import { ago, num, pct } from '../lib/format';

const tone = (s: number) => (s >= 75 ? 'good' : s >= 60 ? 'neutral' : s > 0 ? 'warn' : 'neutral') as 'good' | 'neutral' | 'warn';

export default function CallAI() {
  const { scope } = useFilters();
  const calls = recentCalls(scope);
  const reps = leaderboard(scope);
  const avg = reps.reduce((a, r) => a + r.score * r.leads, 0) / Math.max(reps.reduce((a, r) => a + r.leads, 0), 1);

  return (
    <Page title="Call AI" subtitle="Every recorded call is transcribed and scored against the window & door scorecard. Use it for setter coaching and as evidence when a client says the leads are bad.">
      <SampleBanner />
      <Grid cols={4}>
        <Kpi label="Calls analysed" value={num(Math.round(scope.days * scope.clientIds.length * 4.2))} sub={`last ${scope.days} days`} />
        <Kpi label="Average call score" value={num(avg)} sub="out of 100" />
        <Kpi label="Qualified on call" value={pct(0.58)} sub="all pillars passed" />
        <Kpi label="Competitor mentioned" value={pct(0.21)} sub="of connected calls" />
      </Grid>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <Card title="Scorecard pillars" hint="Average score per pillar">
          <BarList items={SCORE_PILLARS.map((p) => ({ label: p.pillar, value: p.score }))} format={(v) => `${v}`} />
        </Card>
        <Card title="Top objections" hint="Share of connected calls">
          <BarList items={OBJECTIONS.map((o) => ({ label: o.label, value: o.share }))} format={(v) => pct(v)} color="bg-[#eb6834]" />
        </Card>
        <Card title="Pain points" hint="Feed these into the next creative brief">
          <BarList items={PAIN_POINTS.map((o) => ({ label: o.label, value: o.share }))} format={(v) => pct(v)} color="bg-[#1baf7a]" />
        </Card>
      </div>

      <Card title="Recent calls" hint="Latest scored conversations">
        <Table head={[{ label: 'Homeowner' }, { label: 'Client' }, { label: 'Setter' }, { label: 'Outcome' }, { label: 'Main objection' }, { label: 'Length', right: true }, { label: 'Score', right: true }, { label: 'When', right: true }]} minWidth={880}>
          {calls.map((c) => (
            <tr key={c.id} className="hover:bg-sunken/50">
              <Td className="font-medium">{c.who}</Td>
              <Td className="text-ink2">{c.client.name}</Td>
              <Td><span className="inline-flex items-center gap-2"><Avatar name={c.setter} size={22} />{c.setter}</span></Td>
              <Td><Badge tone={c.outcome === 'Booked' ? 'good' : c.outcome === 'Disqualified' || c.outcome === 'Wrong number' ? 'bad' : 'neutral'}>{c.outcome}</Badge></Td>
              <Td className="text-ink2">{c.objection}</Td>
              <Td right>{c.duration < 1 ? `${Math.round(c.duration * 60)}s` : `${Math.round(c.duration)}m`}</Td>
              <Td right>{c.score ? <Badge tone={tone(c.score)}>{c.score}</Badge> : <span className="text-muted">—</span>}</Td>
              <Td right className="text-muted">{ago(c.minutesAgo)}</Td>
            </tr>
          ))}
        </Table>
      </Card>
    </Page>
  );
}
