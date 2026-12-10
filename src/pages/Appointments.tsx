import { CheckCircle2, CircleDashed } from 'lucide-react';
import { useFilters } from '../lib/filters';
import { clientMetrics, leadTimeVsShow, metrics, prevMetrics, scopeClients, upcoming } from '../data/selectors';
import { Badge, BarList, Card, Grid, Kpi, Page, SampleBanner } from '../components/ui';
import { RateBars } from '../components/charts';
import { money, num, pct } from '../lib/format';

const change = (a: number, b: number) => (b ? a / b - 1 : undefined);

export default function Appointments() {
  const { scope } = useFilters();
  const m = metrics(scope);
  const p = prevMetrics(scope);
  const appts = upcoming(scope);
  const byClient = scopeClients(scope)
    .map((c) => ({ c, m: clientMetrics(c, scope.days) }))
    .filter((x) => x.m.showed + x.m.noShow > 0)
    .sort((a, b) => b.m.showRate - a.m.showRate);

  return (
    <Page title="Appointments" subtitle="Estimates booked, held, missed and cancelled. Cancellations and no-shows are always reported separately.">
      <SampleBanner />
      <Grid cols={4}>
        <Kpi label="Estimates booked" value={num(m.booked)} delta={change(m.booked, p.booked)} sub={`${money(m.costPerBooked, scope.currency)} each`} />
        <Kpi label="Booking rate" value={pct(m.bookRate)} sub={`${pct(m.qualBookRate)} of qualified leads`} def="Appointments created ÷ leads" />
        <Kpi label="Show rate" value={pct(m.showRate)} delta={change(m.showRate, p.showRate)} target={{ text: 'Target 70%', met: m.showRate >= 0.7 }} def="Showed ÷ (showed + no-show). The honest version — excludes cancellations." />
        <Kpi label="Effective show rate" value={pct(m.effectiveShowRate)} sub="what the client feels" def="Showed ÷ all appointments created" />
        <Kpi label="No-show rate" value={pct(m.noShowRate)} delta={change(m.noShowRate, p.noShowRate)} goodWhen="down" def="No-show ÷ appointments that reached start time" />
        <Kpi label="Cancellation rate" value={pct(m.cancelRate)} delta={change(m.cancelRate, p.cancelRate)} goodWhen="down" def="Cancelled before start ÷ appointments created" />
        <Kpi label="Reschedule rate" value={pct(0.11)} sub="rescheduled-once shows ~2× more than cancelled" def="Appointments with ≥ 1 start-time change" />
        <Kpi label="Time to book" value="3.4 h" sub="median, lead → booked" def="Median hours from lead created to appointment created" />
      </Grid>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <Card title="Confirmation effect" hint="Show rate split by whether the confirm call / SMS was answered">
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-sunken/70 p-4">
              <div className="flex items-center gap-1.5 text-xs text-ink2"><CheckCircle2 size={14} className="text-good" /> Confirmed</div>
              <div className="mt-1 text-3xl font-semibold tracking-tight">{pct(Math.min(0.95, m.showRate * 1.14))}</div>
            </div>
            <div className="rounded-xl bg-sunken/70 p-4">
              <div className="flex items-center gap-1.5 text-xs text-ink2"><CircleDashed size={14} className="text-warn" /> Not confirmed</div>
              <div className="mt-1 text-3xl font-semibold tracking-tight">{pct(m.showRate * 0.71)}</div>
            </div>
          </div>
          <p className="mt-4 text-xs leading-relaxed text-muted">The gap is the case for the confirmation workflow. Every unconfirmed estimate should get a second touch the day before.</p>
        </Card>
        <Card title="Lead time vs show rate" hint="Days from booking to the appointment" className="xl:col-span-2">
          <RateBars data={leadTimeVsShow()} xKey="bucket" series={[{ key: 'showRate', label: 'Show rate', slot: 1 }]} height={210} />
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-5">
        <Card title="Upcoming estimates" hint="Next appointments across the book" className="xl:col-span-3">
          <ul className="-mx-5 -mb-5 divide-y divide-line">
            {appts.map((a) => (
              <li key={a.id} className="flex items-center gap-4 px-5 py-3">
                <div className="w-[108px] shrink-0 text-[13px] font-medium text-ink">{a.when}</div>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[13px] text-ink">{a.who} · {a.openings} openings</div>
                  <div className="truncate text-xs text-muted">{a.client.name} · set by {a.setter} · {a.leadDays === 0 ? 'same day' : `${a.leadDays}d lead time`}</div>
                </div>
                {a.confirmed
                  ? <Badge tone="good"><CheckCircle2 size={11} /> Confirmed</Badge>
                  : <Badge tone="warn"><CircleDashed size={11} /> Unconfirmed</Badge>}
              </li>
            ))}
          </ul>
        </Card>
        <Card title="Show rate by client" className="xl:col-span-2">
          <BarList items={byClient.slice(0, 8).map((x) => ({ label: x.c.name, value: x.m.showRate }))} format={(v) => pct(v)} />
        </Card>
      </div>
    </Page>
  );
}
