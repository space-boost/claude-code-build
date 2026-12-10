import { ArrowRight, CheckCircle2, XCircle } from 'lucide-react';
import { useFilters } from '../lib/filters';
import { eventLadder, eventLog } from '../data/selectors';
import { Badge, Card, Grid, Kpi, Page, Table, Td, SampleBanner } from '../components/ui';
import { ago, num } from '../lib/format';

export default function Attribution() {
  const { scope } = useFilters();
  const ladder = eventLadder(scope);
  const log = eventLog(scope);
  const sent = ladder.reduce((a, e) => a + e.fired, 0);
  const emq = ladder.reduce((a, e) => a + e.emq * e.fired, 0) / Math.max(sent, 1);
  const schedule = ladder.find((e) => e.event === 'Schedule')!;

  return (
    <Page title="Attribution" subtitle="Deep-funnel events sent back to Meta's Conversions API, so the algorithm optimises for signed jobs instead of form fills.">
      <SampleBanner />
      <Grid cols={4}>
        <Kpi label="Events sent to Meta" value={num(sent)} sub={`last ${scope.days} days`} />
        <Kpi label="Event match quality" value={`${emq.toFixed(1)} / 10`} target={{ text: 'Target ≥ 7.0', met: emq >= 7 }} def="Meta's score for how well our hashed email/phone/zip match a person" />
        <Kpi label="Rejected sends" value="1" sub="silent failures are worse than none" />
        <Kpi label="Campaign-id coverage" value="74%" sub="leads with campaign + ad id in HighLevel" def="Instant forms must pass campaign/ad ids into GHL or ad-level ROI stays estimated" />
      </Grid>

      <Card title="Event ladder" hint="Each funnel step maps to a standard Meta event, ordered by value">
        <Table head={[{ label: 'Funnel step' }, { label: 'Meta event' }, { label: 'Happened', right: true }, { label: 'Sent to Meta', right: true }, { label: 'Filter', right: true }, { label: 'EMQ', right: true }]} minWidth={680}>
          {ladder.map((e) => (
            <tr key={e.event} className="hover:bg-sunken/50">
              <Td className="font-medium">{e.step}</Td>
              <Td><code className="rounded-md bg-sunken px-1.5 py-0.5 text-xs text-ink">{e.event}</code>{e.value && <span className="ml-2 text-xs text-muted">+ value</span>}</Td>
              <Td right>{num(e.occurred)}</Td>
              <Td right className="font-medium">{num(e.fired)}</Td>
              <Td right>{e.fired < e.occurred ? <Badge tone="brand">Qualifier only</Badge> : <span className="text-xs text-muted">All</span>}</Td>
              <Td right>{e.emq.toFixed(1)}</Td>
            </tr>
          ))}
        </Table>
      </Card>

      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-5">
        <Card title="The qualifying trick" className="xl:col-span-2">
          <div className="flex items-center gap-4">
            <div>
              <div className="text-3xl font-semibold tracking-tight">{num(schedule.occurred)}</div>
              <div className="text-xs text-muted">estimates booked</div>
            </div>
            <ArrowRight className="text-muted" size={18} />
            <div>
              <div className="text-3xl font-semibold tracking-tight text-brand">{num(schedule.fired)}</div>
              <div className="text-xs text-muted">Schedule events fired</div>
            </div>
          </div>
          <p className="mt-4 text-[13px] leading-relaxed text-ink2">
            Everyone can book, but Meta only hears about in-area homeowners with the right number of openings. The algorithm then hunts for those people instead of whoever fills a form fastest.
          </p>
        </Card>

        <Card title="Recent sends" hint="events_out audit log" className="xl:col-span-3">
          <ul className="-mx-5 -mb-5 divide-y divide-line">
            {log.map((e) => (
              <li key={e.id} className="flex items-center gap-3 px-5 py-2.5">
                {e.status === 'Accepted'
                  ? <CheckCircle2 size={16} className="shrink-0 text-good" aria-label="Accepted" />
                  : <XCircle size={16} className="shrink-0 text-bad" aria-label="Rejected" />}
                <code className="w-[130px] shrink-0 text-xs text-ink">{e.event}</code>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[13px] text-ink">{e.client.name}</div>
                  <div className={`truncate text-xs ${e.status === 'Accepted' ? 'text-muted' : 'text-bad'}`}>{e.detail}</div>
                </div>
                <span className="shrink-0 text-xs text-muted tnum">{ago(e.minutesAgo)}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </Page>
  );
}
