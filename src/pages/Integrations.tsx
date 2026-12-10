import type { ReactNode } from 'react';
import { AlertTriangle, Check, CheckCircle2, Clock } from 'lucide-react';
import { CLIENTS, DIRECTORY_SIZE, SYNCED_AT, HISTORY, UNROSTERED_SPENDERS } from '../data/live';
import { Badge, Card, Page } from '../components/ui';

function Source({ name, role, status, children }: { name: string; role: string; status: ReactNode; children: ReactNode }) {
  return (
    <Card>
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-[15px] font-semibold text-ink">{name}</h2>
          <p className="text-xs text-muted">{role}</p>
        </div>
        {status}
      </div>
      <div className="mt-4 space-y-1.5 text-[13px] text-ink">{children}</div>
    </Card>
  );
}
const Line = ({ ok, children }: { ok?: boolean; children: ReactNode }) => (
  <div className="flex items-start gap-2">{ok === false ? <AlertTriangle size={14} className="mt-0.5 shrink-0 text-warn" /> : <Check size={14} className="mt-0.5 shrink-0 text-muted" />}<span>{children}</span></div>
);

export default function Integrations() {
  const linked = CLIENTS.filter((c) => c.account);
  const missing = CLIENTS.filter((c) => !c.account);
  return (
    <Page title="Integrations" subtitle="Where Signal's numbers come from, and what's left to connect.">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Source name="Meta Ads" role="Spend, campaigns, ad sets, ads, creatives, breakdowns" status={<Badge tone="good"><CheckCircle2 size={11} /> Connected</Badge>}>
          <Line>Read through the "Conversions API System User" token</Line>
          <Line>Last sync {SYNCED_AT.toLocaleString('en-US')}</Line>
          <Line>Daily history from {HISTORY.from}</Line>
          <Line>{linked.length} of {CLIENTS.length} clients linked: {linked.map((c) => c.name).join(', ')}</Line>
          <Line>{DIRECTORY_SIZE} ad accounts visible to the token; pixels, hourly leads and conversion events included in the sync</Line>
          {UNROSTERED_SPENDERS.length > 0 && <Line ok={false}>Spending but not on the client list: {UNROSTERED_SPENDERS.map((d) => d.name).join(', ')}</Line>}
          {missing.length > 0 && <Line ok={false}>Needs access: {missing.map((c) => c.name).join(', ')}. Assign each ad account to the system user in Business Settings.</Line>}
        </Source>
        <Source name="GoHighLevel" role="Contacts, calls, SMS, appointments, opportunities" status={<Badge tone="warn"><Clock size={11} /> Token rejected</Badge>}>
          <Line ok={false}>The saved token returns "Invalid JWT". It needs an agency Private Integration token (Agency Settings → Private Integrations).</Line>
          <Line>Scopes: locations, contacts, conversations, calendars/events, opportunities (all read-only)</Line>
          <Line>Adds setter stats, bookings, shows, disqualification reasons, revenue and cost per booked estimate to the Sales ops pages</Line>
        </Source>
        <Source name="Meta Conversions API" role="Send booked / sold events back to Meta" status={<Badge>Phase 2</Badge>}>
          <Line>Needs GoHighLevel first, plus a dataset per client ad account</Line>
        </Source>
        <Source name="Payments (Stripe or GHL)" role="Agency revenue, retainers, MRR. Owner only" status={<Badge>Later</Badge>}>
          <Line>Shown only to the owner role once logins exist</Line>
        </Source>
      </div>
      <Card title="Refreshing the data" hint="How the numbers stay current">
        <ol className="list-decimal space-y-1.5 pl-5 text-[13px] text-ink2">
          <li>Run <code className="rounded bg-sunken px-1 text-ink">npm run sync:meta</code> (about 10 minutes) with <code className="rounded bg-sunken px-1 text-ink">META_ACCESS_TOKEN</code> set. It rewrites the snapshot and thumbnails.</li>
          <li>Once hosted, a scheduled job runs the same script every few hours and redeploys. See docs/HOSTING_AND_ACCESS.md.</li>
        </ol>
      </Card>
    </Page>
  );
}
