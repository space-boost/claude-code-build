import type { ReactNode } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import { useFilters } from '../lib/filters';
import { adRows, campaignRows, entityById, health, lastSpendDate, windowFor } from '../data/live';
import { Badge, Card, LiveBadge, Page } from '../components/ui';
import { LiveTable } from '../components/LiveTable';
import { MetaKpis, MetaTrends, NoAccess } from './Overview';
import { money } from '../lib/format';

export default function ClientDetail() {
  const { id } = useParams();
  const { range, setClientId } = useFilters();
  const e = id ? entityById(id) : undefined;
  if (!e) return <Navigate to="/clients" replace />;
  const h = health(e, range);
  const a = e.account;

  return (
    <Page
      title={e.name}
      subtitle={a ? `${a.timezone} · ${a.currency} · last ${range} days` : 'Not syncing yet'}
      actions={
        <div className="flex flex-wrap items-center gap-2">
          {a && <LiveBadge text="Live Meta data" />}
          <Link to="/clients" className="inline-flex items-center gap-1 rounded-xl border border-line bg-surface px-3 py-1.5 text-[13px] font-medium text-ink2 shadow-card hover:text-ink"><ChevronLeft size={14} /> Clients</Link>
          <Link to="/" onClick={() => setClientId(e.id)} className="rounded-xl bg-ink px-3 py-1.5 text-[13px] font-medium text-surface shadow-card hover:opacity-90">Filter whole app to this client</Link>
        </div>
      }
    >
      <Card pad={false}>
        <div className="grid grid-cols-2 gap-4 p-5 text-[13px] sm:grid-cols-3 lg:grid-cols-5">
          <Meta k="Health"><Badge tone={h.tone}>{h.label}</Badge></Meta>
          <Meta k="Meta ad account">{a ? <><div>{e.accountLabel}</div><code className="text-xs text-muted">{a.id}</code></> : <Badge tone="warn">Needs access</Badge>}</Meta>
          <Meta k="Lifetime spend">{a ? money(a.lifetimeSpend, a.currency) : '—'}</Meta>
          <Meta k="Last spend">{lastSpendDate(e) ?? '—'}</Meta>
          <Meta k="GoHighLevel">{e.ghlLinked ? <Badge tone="good">Linked</Badge> : <Badge>Not linked</Badge>}</Meta>
        </div>
      </Card>
      {a ? (
        <>
          <MetaKpis entities={[e]} days={range} />
          <MetaTrends entities={[e]} days={range} />
          <LiveTable title="Campaigns" rows={campaignRows(adRows([e], windowFor(range), windowFor(range, 1)))} showClient={false} />
        </>
      ) : <NoAccess e={e} />}
    </Page>
  );
}

function Meta({ k, children }: { k: string; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <div className="mb-1 text-[11px] font-medium uppercase tracking-wide text-muted">{k}</div>
      <div className="text-ink">{children}</div>
    </div>
  );
}
