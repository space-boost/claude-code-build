import { Link } from 'react-router-dom';
import { AlertTriangle, ArrowRight, Info, Lock, OctagonAlert } from 'lucide-react';
import { useFilters } from '../lib/filters';
import { adRows, alerts, CLIENTS, health, series, totals, windowFor, type Entity } from '../data/live';
import { Badge, Card, Grid, Kpi, LiveBadge, Page, Table, Td } from '../components/ui';
import { Spark, TrendChart } from '../components/charts';
import { money, num, pct } from '../lib/format';

// eslint-disable-next-line react-refresh/only-export-components
export const change = (a: number, b: number) => (isFinite(a) && isFinite(b) && b ? a / b - 1 : undefined);

export function MetaKpis({ entities, days }: { entities: Entity[]; days: number }) {
  const cur = entities[0]?.currency ?? 'USD';
  const w = windowFor(days), pw = windowFor(days, 1);
  const m = totals(entities, w), p = totals(entities, pw);
  const live = adRows(entities, w, pw).filter((r) => r.ad.status === 'ACTIVE').length;
  return (
    <Grid cols={4}>
      <Kpi label="Ad spend" value={money(m.spend, cur)} delta={change(m.spend, p.spend)} goodWhen="neutral" sub={`vs prior ${days} days`} />
      <Kpi label="Leads" value={num(m.leads)} delta={change(m.leads, p.leads)} sub="as reported by Meta" def="Lead events Meta attributes to the ads (instant forms and pixel). GoHighLevel will confirm the real count." />
      <Kpi label="Cost per lead" value={money(m.cpl, cur, { cents: m.cpl < 100 })} delta={change(m.cpl, p.cpl)} goodWhen="down" />
      <Kpi label="Link CTR" value={pct(m.ctr, 2)} delta={change(m.ctr, p.ctr)} target={{ text: 'Target ≥ 1%', met: m.ctr >= 0.01 }} def="Link clicks ÷ impressions" />
      <Kpi label="Cost per link click" value={money(m.cpc, cur, { cents: true })} delta={change(m.cpc, p.cpc)} goodWhen="down" />
      <Kpi label="CPM" value={money(m.cpm, cur, { cents: true })} delta={change(m.cpm, p.cpm)} goodWhen="down" def="Cost per 1,000 impressions" />
      <Kpi label="Hook rate" value={pct(m.hookRate)} delta={change(m.hookRate, p.hookRate)} target={isFinite(m.hookRate) ? { text: 'Target ≥ 25%', met: m.hookRate >= 0.25 } : undefined} sub={isFinite(m.hookRate) ? undefined : 'no video ads'} def="3-second video views ÷ impressions" />
      <Kpi label="Live ads" value={num(live)} sub={`${num(m.impressions)} impressions`} />
    </Grid>
  );
}

export function MetaTrends({ entities, days }: { entities: Entity[]; days: number }) {
  const cur = entities[0]?.currency ?? 'USD';
  const data = series(entities, windowFor(days), days > 30 ? 'week' : 'day');
  const hint = days > 30 ? 'Weekly totals' : 'Daily totals';
  return (
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
      <Card title="Leads" hint={hint}>
        <TrendChart data={data} series={[{ key: 'leads', label: 'Leads', slot: 1 }]} height={230} />
      </Card>
      <Card title="Ad spend" hint={hint}>
        <TrendChart data={data} series={[{ key: 'spend', label: 'Spend', slot: 2 }]} height={230} format={(v) => money(v, cur)} />
      </Card>
    </div>
  );
}

export default function Overview() {
  const { entities, range, clientId } = useFilters();
  const list = alerts(clientId === 'all' ? CLIENTS : entities, range);
  const single = clientId !== 'all' ? entities[0] : undefined;

  return (
    <Page
      title="Overview"
      subtitle={single
        ? `${single.name} · last ${range} days vs the ${range} days before`
        : `${entities.length} clients with Meta access · last ${range} days vs the ${range} days before`}
      actions={<LiveBadge text="Live Meta data" />}
    >
      {single && !single.account ? (
        <NoAccess e={single} />
      ) : (
        <>
          <MetaKpis entities={entities} days={range} />
          <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
            <div className="xl:col-span-2"><MetaTrends entities={entities} days={range} /></div>
            <AttentionCard list={list} />
          </div>
        </>
      )}
      {!single && <Scoreboard days={range} />}
      <PipelinePlaceholder />
    </Page>
  );
}

function AttentionCard({ list }: { list: ReturnType<typeof alerts> }) {
  return (
    <Card title="Needs attention" hint="Computed from the latest sync">
      <ul className="-mx-1 max-h-[560px] space-y-1 overflow-y-auto">
        {list.map((a, i) => {
          const Icon = a.level === 'critical' ? OctagonAlert : a.level === 'warning' ? AlertTriangle : Info;
          const color = a.level === 'critical' ? 'text-bad' : a.level === 'warning' ? 'text-warn' : 'text-muted';
          const body = (
            <div className="flex gap-3 rounded-xl px-1 py-2 transition hover:bg-sunken">
              <Icon size={16} className={`mt-0.5 shrink-0 ${color}`} aria-label={a.level} />
              <div className="min-w-0">
                <div className="text-[13px] font-medium text-ink">{a.title}</div>
                <div className="mt-0.5 text-xs leading-snug text-muted">{a.detail}</div>
              </div>
            </div>
          );
          return <li key={i}>{a.entityId ? <Link to={`/clients/${a.entityId}`}>{body}</Link> : body}</li>;
        })}
        {list.length === 0 && <li className="py-6 text-center text-sm text-muted">All clear.</li>}
      </ul>
    </Card>
  );
}

function Scoreboard({ days }: { days: number }) {
  const w = windowFor(days), pw = windowFor(days, 1);
  const rows = CLIENTS.map((e) => ({
    e,
    m: totals([e], w),
    p: totals([e], pw),
    h: health(e, days),
    spark: series([e], windowFor(Math.max(days, 28)), 'week').map((d) => d.leads),
  })).sort((a, b) => b.m.spend - a.m.spend);

  return (
    <Card title="Client scoreboard" hint={`All active clients · last ${days} days`} right={<Link to="/clients" className="inline-flex items-center gap-1 text-xs font-medium text-brand hover:underline">Clients <ArrowRight size={12} /></Link>}>
      <Table minWidth={900} head={[
        { label: 'Client' }, { label: 'Status' }, { label: 'Leads trend' }, { label: 'Spend', right: true }, { label: 'Leads', right: true },
        { label: 'CPL', right: true }, { label: 'CPL change', right: true }, { label: 'Link CTR', right: true }, { label: 'GoHighLevel' },
      ]}>
        {rows.map(({ e, m, p, h, spark }) => {
          const d = change(m.cpl, p.cpl);
          return (
            <tr key={e.id} className="hover:bg-sunken/50">
              <Td>
                <Link to={`/clients/${e.id}`} className="font-medium hover:text-brand">{e.name}</Link>
                <div className="text-xs text-muted">{e.accountLabel && e.accountLabel !== e.name ? `Meta: ${e.accountLabel}` : e.account ? e.currency : 'Ad account not shared'}</div>
              </Td>
              <Td><Badge tone={h.tone}>{h.label}</Badge></Td>
              <Td>{e.account ? <Spark values={spark} /> : <span className="text-muted">—</span>}</Td>
              <Td right>{e.account ? money(m.spend, e.currency) : '—'}</Td>
              <Td right>{e.account ? num(m.leads) : '—'}</Td>
              <Td right className="font-medium">{e.account ? money(m.cpl, e.currency, { cents: m.cpl < 100 }) : '—'}</Td>
              <Td right>{d === undefined ? <span className="text-muted">—</span> : <span className={d > 0 ? 'text-bad' : 'text-good'}>{d > 0 ? '+' : ''}{Math.round(d * 100)}%</span>}</Td>
              <Td right>{e.account ? pct(m.ctr, 2) : '—'}</Td>
              <Td>{e.ghlLinked ? <Badge tone="good">Linked</Badge> : <Badge>Not linked</Badge>}</Td>
            </tr>
          );
        })}
      </Table>
    </Card>
  );
}

function PipelinePlaceholder() {
  return (
    <Card>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sunken text-ink2"><Lock size={16} /></span>
          <div>
            <div className="text-[15px] font-semibold text-ink">Booked estimates, show rate, jobs sold and revenue</div>
            <p className="mt-0.5 max-w-2xl text-[13px] text-ink2">These come from GoHighLevel. Once the token is fixed they appear here next to the Meta numbers, and cost per booked estimate and ROAS become real.</p>
          </div>
        </div>
        <Link to="/integrations" className="rounded-xl border border-line px-3 py-1.5 text-[13px] font-medium text-ink2 hover:bg-sunken hover:text-ink">Connection status</Link>
      </div>
    </Card>
  );
}

export function NoAccess({ e }: { e: Entity }) {
  return (
    <Card>
      <div className="py-6 text-center">
        <div className="text-[15px] font-semibold text-ink">{e.name} isn't syncing yet</div>
        <p className="mx-auto mt-1 max-w-xl text-[13px] text-ink2">
          {e.syncError
            ? `Meta returned an error: ${e.syncError}`
            : 'Its ad account isn’t shared with Space Boost’s Conversions API System User. In Meta Business Settings → Users → System users, assign the account with "View performance" access, then run the sync again.'}
        </p>
      </div>
    </Card>
  );
}
