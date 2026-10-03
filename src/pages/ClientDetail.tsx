import { Link, Navigate, useParams } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import { useFilters } from '../lib/filters';
import { clientById } from '../data/mock';
import { campaignRows, clientMetrics, clientPrevMetrics, health, type Scope } from '../data/selectors';
import { Avatar, Badge, Card, Page } from '../components/ui';
import { EntityTable } from '../components/EntityTable';
import { OverviewBody } from './Overview';

export default function ClientDetail() {
  const { id } = useParams();
  const { range, setClientId } = useFilters();
  const c = id ? clientById(id) : undefined;
  if (!c) return <Navigate to="/clients" replace />;

  const scope: Scope = { clientIds: [c.id], currency: c.currency, days: range };
  const h = health(c, clientMetrics(c, range), clientPrevMetrics(c, range));
  const camps = campaignRows(scope);

  return (
    <Page
      title={c.name}
      subtitle={`${c.city}, ${c.region} · ${c.currency} · last ${range} days`}
      actions={
        <div className="flex items-center gap-2">
          <Link to="/clients" className="inline-flex items-center gap-1 rounded-xl border border-line bg-surface px-3 py-1.5 text-[13px] font-medium text-ink2 shadow-card hover:text-ink"><ChevronLeft size={14} /> Clients</Link>
          <Link to="/" onClick={() => setClientId(c.id)} className="rounded-xl bg-ink px-3 py-1.5 text-[13px] font-medium text-surface shadow-card hover:opacity-90">Filter whole app to this client</Link>
        </div>
      }
    >
      <Card pad={false}>
        <div className="grid grid-cols-2 gap-4 p-5 text-[13px] sm:grid-cols-3 lg:grid-cols-5">
          <Meta k="Health"><Badge tone={h.tone}>{h.label}</Badge></Meta>
          <Meta k="Setter"><span className="inline-flex items-center gap-2"><Avatar name={c.setter} size={20} />{c.setter}</span></Meta>
          <Meta k="Meta ad account"><code className="text-xs">{c.metaAccountId}</code></Meta>
          <Meta k="HighLevel location"><code className="text-xs">{c.ghlLocationId.slice(0, 10)}…</code></Meta>
          <Meta k="Qualifier"><span className="text-ink2">{c.qualifier}</span></Meta>
        </div>
      </Card>
      <OverviewBody scope={scope} />
      <EntityTable title="Campaigns" rows={camps.map((r) => ({ id: r.id, name: r.name, sub: r.objective, status: r.status, client: r.client, s: r.s }))} />
    </Page>
  );
}

function Meta({ k, children }: { k: string; children: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <div className="mb-1 text-[11px] font-medium uppercase tracking-wide text-muted">{k}</div>
      <div className="text-ink">{children}</div>
    </div>
  );
}
