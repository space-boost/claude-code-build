import { useFilters } from '../lib/filters';
import { answerHeatmap, callCenter, decayCurve, HOURS, leaderboard, WEEKDAYS } from '../data/selectors';
import { Avatar, Badge, Card, Grid, Kpi, Page, Table, Td, SampleBanner } from '../components/ui';
import { Heatmap, RateBars } from '../components/charts';
import { minutes, num, pct } from '../lib/format';

export default function CallCenter() {
  const { scope } = useFilters();
  const cc = callCenter(scope);
  const decay = decayCurve(scope);
  const heat = answerHeatmap(scope);
  const reps = leaderboard(scope);

  return (
    <Page title="Call Center" subtitle="How fast and how well Space Boost setters work every lead. Medians, never means — one 3-day outlier would wreck an average.">
      <SampleBanner />
      <Grid cols={4}>
        <Kpi label="Speed to lead · first touch" value={minutes(cc.speedMedian)} sub="median" target={{ text: `${pct(cc.under5)} under 5 min`, met: cc.under5 >= 0.7 }} def="First outbound call OR SMS minus lead created. Goal: ≥ 70% under 5 minutes." />
        <Kpi label="Speed to lead · first dial" value={minutes(cc.firstDialMedian)} sub="median, calls only" target={{ text: `${pct(cc.firstDialUnder15)} under 15 min`, met: cc.firstDialUnder15 >= 0.5 }} def="Calls only — SMS automations make the first-touch number look perfect. Goal: ≥ 50% under 15 minutes." />
        <Kpi label="Contact rate" value={pct(cc.contactRate)} target={{ text: 'Target 55–70%', met: cc.contactRate >= 0.55 }} def="Leads with ≥ 1 connected call (≥ 30 s) ÷ leads" />
        <Kpi label="Follow-up leak" value={pct(cc.noTouch24h, 1)} target={{ text: 'Target < 5%', met: cc.noTouch24h < 0.05 }} def="Share of leads with zero attempts in the first 24 hours" />
        <Kpi label="Dials per lead" value={num(cc.dialsPerLead, 1)} sub="first 7 days" target={{ text: '≥ 6 before unreachable', met: cc.dialsPerLead >= 6 }} def="Outbound calls per contact in the first 7 days" />
        <Kpi label="Attempts to contact" value={num(cc.attemptsToContact, 1)} sub="before first connect" def="Attempts before the first connected call (duration ≥ 30 s)" />
        <Kpi label="Booking rate · all leads" value={pct(cc.bookRate)} sub="lead quality + setter skill" def="Appointments created ÷ all leads" />
        <Kpi label="Booking rate · contacted" value={pct(cc.bookRateContacted)} sub="setter skill" def="Appointments created ÷ contacted leads" />
      </Grid>

      <Card title="Speed-to-lead decay curve" hint="Contact and booking rate by how fast the first touch happened. The single chart that sells retention.">
        <RateBars
          data={decay}
          xKey="bucket"
          series={[{ key: 'contactRate', label: 'Contact rate', slot: 1 }, { key: 'bookRate', label: 'Booking rate', slot: 2 }]}
          height={260}
        />
        <p className="mt-3 text-xs text-muted">
          Leads touched in under a minute book <span className="font-medium text-ink">{(decay[0].bookRate / decay[5].bookRate).toFixed(1)}×</span> more often than leads left for a day.
        </p>
      </Card>

      <Card title="Answer rate by hour" hint="Connected ÷ dialled, by the homeowner's local time. Use it to set the dial window.">
        <Heatmap rows={WEEKDAYS} cols={HOURS} cell={(r, c) => heat[r][c].rate} />
      </Card>

      <Card title="Setter leaderboard" hint="Ranked by booking rate. AI score is the average call scorecard.">
        <Table head={[
          { label: 'Setter' }, { label: 'Leads', right: true }, { label: 'Speed (median)', right: true }, { label: '< 5 min', right: true },
          { label: 'Dials', right: true }, { label: 'Contact', right: true }, { label: 'Set rate', right: true }, { label: 'Show', right: true },
          { label: 'Close / lead', right: true }, { label: 'AI score', right: true },
        ]}>
          {reps.map((r, i) => (
            <tr key={r.name} className="hover:bg-sunken/50">
              <Td>
                <div className="flex items-center gap-2.5">
                  <span className="w-4 text-xs text-muted">{i + 1}</span>
                  <Avatar name={r.name} />
                  <div>
                    <div className="font-medium">{r.name}</div>
                    <div className="text-xs text-muted">{r.clients} client{r.clients > 1 ? 's' : ''}</div>
                  </div>
                </div>
              </Td>
              <Td right>{num(r.leads)}</Td>
              <Td right>{minutes(r.speedMedian)}</Td>
              <Td right><Badge tone={r.under5 >= 0.7 ? 'good' : 'warn'}>{pct(r.under5)}</Badge></Td>
              <Td right>{num(r.dials)}</Td>
              <Td right>{pct(r.contactRate)}</Td>
              <Td right className="font-medium">{pct(r.setRate)}</Td>
              <Td right>{pct(r.showRate)}</Td>
              <Td right>{pct(r.closeRate, 1)}</Td>
              <Td right><Badge tone={r.score >= 75 ? 'good' : r.score >= 65 ? 'neutral' : 'warn'}>{r.score}</Badge></Td>
            </tr>
          ))}
        </Table>
      </Card>
    </Page>
  );
}
