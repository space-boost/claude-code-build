import { CheckCircle2, CircleAlert, XCircle } from 'lucide-react';
import { useFilters } from '../lib/filters';
import { deepEvents, SYNCED_AT, totals, windowFor } from '../data/live';
import { Awaiting, Badge, Card, Grid, Kpi, LiveBadge, Page, Table, Td } from '../components/ui';
import { num, pct } from '../lib/format';
import { NoAccess } from './Overview';

// Standard Meta events that mean a lead went further than a form fill.
const DEEP = ['schedule', 'purchase', 'submit_application', 'contact', 'complete_registration'];

const hoursSince = (iso: string) => (SYNCED_AT.getTime() - new Date(iso).getTime()) / 36e5;
function freshness(lastFired: string | null) {
  if (!lastFired) return { tone: 'neutral' as const, label: 'Never fired', icon: XCircle };
  const h = hoursSince(lastFired);
  if (h <= 48) return { tone: 'good' as const, label: 'Firing', icon: CheckCircle2 };
  if (h <= 24 * 7) return { tone: 'warn' as const, label: `${Math.round(h / 24)}d ago`, icon: CircleAlert };
  return { tone: 'neutral' as const, label: `${Math.round(h / 24)}d ago`, icon: XCircle };
}

export default function Attribution() {
  const { entities, range } = useFilters();
  const linked = entities.filter((e) => e.account);
  if (!linked.length) return <Page title="Attribution">{entities[0] && <NoAccess e={entities[0]} />}</Page>;

  const preset = range === 90 ? 'last_90d' : 'last_30d';
  const days = range === 90 ? 90 : 30;
  const w = windowFor(days);
  const events = deepEvents(linked, preset);
  const deep = events.filter((e) => DEEP.includes(e.event));
  const pixels = linked.flatMap((e) => (e.account?.pixels ?? []).map((p) => ({ e, p, f: freshness(p.lastFired) })))
    .sort((a, b) => (b.p.lastFired ?? '').localeCompare(a.p.lastFired ?? ''));
  const clientsFiring = linked.filter((e) => (e.account?.pixels ?? []).some((p) => freshness(p.lastFired).tone === 'good')).length;
  const rows = linked.map((e) => {
    const m = totals([e], w);
    const ev = deepEvents([e], preset);
    return { e, m, ev };
  });
  const all = totals(linked, w);

  return (
    <Page
      title="Attribution"
      subtitle="What Meta can measure for each client: the click-to-lead path, which pixel events it receives, and whether booked and sold jobs are sent back. Meta can only optimise for what it's told."
      actions={<LiveBadge text="Live Meta data" />}
    >
      <Grid cols={4}>
        <Kpi label="Clients with a live pixel" value={`${clientsFiring} / ${linked.length}`} sub="a pixel fired in the last 48 hours" target={{ text: clientsFiring === linked.length ? 'All tracking' : 'Check the site', met: clientsFiring === linked.length }} def="If no pixel on a client’s ad account fired in the last 2 days, website leads and page views stop being counted. Old pixels that are no longer used are listed below but don't count against this." />
        <Kpi label="Website leads tracked" value={num(all.siteLeads)} sub={`last ${days} days, ${pct(all.siteLeads / all.leads)} of leads`} />
        <Kpi label="Landing page views" value={num(all.lpv)} sub={`${pct(all.siteConv, 1)} become a website lead`} />
        <Kpi
          label="Booked or sold events"
          value={num(deep.reduce((a, x) => a + x.count, 0))}
          sub={`sent to Meta, last ${days} days`}
          target={{ text: deep.length ? 'Deep events flowing' : 'None sent yet', met: deep.length > 0 }}
          def="Schedule, Purchase, SubmitApplication, Contact or CompleteRegistration events received through the pixel or Conversions API. Without them Meta optimises for form fills, not jobs."
        />
      </Grid>

      <Card title="Click-to-lead path by client" hint={`Last ${days} days`}>
        <Table minWidth={860} head={[
          { label: 'Client' }, { label: 'Impressions', right: true }, { label: 'Link clicks', right: true }, { label: 'Page views', right: true },
          { label: 'Form leads', right: true }, { label: 'Website leads', right: true }, { label: 'Other pixel events' },
        ]}>
          {rows.map(({ e, m, ev }) => (
            <tr key={e.id} className="hover:bg-sunken/50">
              <Td className="font-medium">{e.name}</Td>
              <Td right>{num(m.impressions)}</Td>
              <Td right>{num(m.linkClicks)}</Td>
              <Td right>{num(m.lpv)}</Td>
              <Td right>{num(m.formLeads)}</Td>
              <Td right>{num(m.siteLeads)}</Td>
              <Td className="text-xs text-ink2">{ev.filter((x) => x.event !== 'lead').map((x) => `${x.event.replace(/_/g, ' ')} ${num(x.count)}`).join(' · ') || <span className="text-muted">none</span>}</Td>
            </tr>
          ))}
        </Table>
      </Card>

      <Card title="Pixels" hint="Last time each pixel sent an event to Meta">
        {pixels.length ? (
          <ul className="-mx-5 -mb-5 divide-y divide-line">
            {pixels.map(({ e, p, f }) => (
              <li key={e.id + p.id} className="flex items-center gap-3 px-5 py-2.5">
                <f.icon size={16} className={`shrink-0 ${f.tone === 'good' ? 'text-good' : f.tone === 'warn' ? 'text-warn' : 'text-muted'}`} aria-hidden />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[13px] font-medium text-ink">{p.name}</div>
                  <div className="truncate text-xs text-muted">{e.name}</div>
                </div>
                <span className="shrink-0 text-xs text-muted tnum">{p.lastFired ? new Date(p.lastFired).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) : '—'}</span>
                <Badge tone={f.tone}>{f.label}</Badge>
              </li>
            ))}
          </ul>
        ) : <p className="py-4 text-center text-sm text-muted">No pixels on these ad accounts, or the sync hasn't loaded them yet.</p>}
      </Card>

      <Awaiting title="Next: send booked and sold jobs back to Meta" note="This needs GoHighLevel connected first, then a Conversions API dataset per client." items={[
        'Schedule event when an estimate is booked, for qualified leads only',
        'Purchase event with the job value when a deal is won',
        'Event match quality per client',
        'Campaign and ad id coverage on GoHighLevel contacts',
      ]} />
    </Page>
  );
}
