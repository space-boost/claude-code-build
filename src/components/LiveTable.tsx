import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { GroupRow } from '../data/live';
import { Badge, Card, Segmented, Table, Td } from './ui';
import { money, num, pct } from '../lib/format';

type SortKey = 'spend' | 'leads' | 'cpl' | 'ctr';

const statusTone = (s: string) => (s === 'ACTIVE' ? 'good' : s.includes('PAUSED') ? 'neutral' : s.includes('DISAPPROVED') || s.includes('ISSUES') ? 'bad' : 'warn');
const statusLabel = (s: string) => s.replace(/_/g, ' ').toLowerCase().replace(/^\w/, (c) => c.toUpperCase());

/** Campaign / ad set table on real Meta numbers, with change vs the prior window. */
export function LiveTable({ title, hint, rows, showClient }: { title: string; hint?: string; rows: GroupRow[]; showClient: boolean }) {
  const [sort, setSort] = useState<SortKey>('spend');
  const [onlyActive, setOnlyActive] = useState(false);
  const [limit, setLimit] = useState(20);
  const filtered = rows.filter((r) => (onlyActive ? r.status === 'ACTIVE' : r.m.spend > 0 || r.status === 'ACTIVE'));
  const sorted = [...filtered].sort((a, b) => {
    const va = a.m[sort], vb = b.m[sort];
    const fa = isFinite(va) ? va : sort === 'cpl' ? Infinity : -Infinity;
    const fb = isFinite(vb) ? vb : sort === 'cpl' ? Infinity : -Infinity;
    return sort === 'cpl' ? fa - fb : fb - fa;
  });

  return (
    <Card
      title={title}
      hint={hint}
      right={
        <div className="flex flex-wrap items-center gap-2">
          <Segmented size="sm" value={onlyActive ? 'active' : 'all'} onChange={(v) => setOnlyActive(v === 'active')} options={[{ value: 'all', label: 'Delivered' }, { value: 'active', label: 'Active now' }]} />
          <Segmented<SortKey> size="sm" value={sort} onChange={setSort} options={[
            { value: 'spend', label: 'Spend' }, { value: 'leads', label: 'Leads' }, { value: 'cpl', label: 'CPL' }, { value: 'ctr', label: 'CTR' },
          ]} />
        </div>
      }
    >
      <Table minWidth={1000} head={[
        { label: 'Name' }, { label: 'Status' }, { label: 'Daily budget', right: true }, { label: 'Spend', right: true },
        { label: 'Leads', right: true }, { label: 'CPL', right: true }, { label: 'vs prior', right: true },
        { label: 'Link CTR', right: true }, { label: 'CPM', right: true }, { label: 'Hook', right: true },
      ]}>
        {sorted.slice(0, limit).map((r) => {
          const cur = r.entity.currency;
          const d = isFinite(r.m.cpl) && isFinite(r.prev.cpl) && r.prev.cpl ? r.m.cpl / r.prev.cpl - 1 : undefined;
          return (
            <tr key={r.id} className="hover:bg-sunken/50">
              <Td>
                <div className="max-w-[340px] truncate font-medium" title={r.name}>{r.name}</div>
                <div className="max-w-[380px] truncate text-xs text-muted" title={r.detail}>
                  {showClient && <Link to={`/clients/${r.entity.id}`} className="hover:text-brand">{r.entity.name}</Link>}
                  {showClient && r.detail && ' · '}
                  {r.detail}
                </div>
              </Td>
              <Td><Badge tone={statusTone(r.status)}>{statusLabel(r.status)}</Badge></Td>
              <Td right>{r.budget ? money(r.budget, cur) : <span className="text-muted">—</span>}</Td>
              <Td right>{money(r.m.spend, cur)}</Td>
              <Td right>{num(r.m.leads)}</Td>
              <Td right className="font-medium">{isFinite(r.m.cpl) ? money(r.m.cpl, cur, { cents: r.m.cpl < 100 }) : '—'}</Td>
              <Td right>{d === undefined ? <span className="text-muted">—</span> : <span className={d > 0 ? 'text-bad' : 'text-good'}>{d > 0 ? '+' : ''}{Math.round(d * 100)}%</span>}</Td>
              <Td right>{pct(r.m.ctr, 2)}</Td>
              <Td right>{isFinite(r.m.cpm) ? money(r.m.cpm, cur, { cents: true }) : '—'}</Td>
              <Td right>{r.m.views3s ? pct(r.m.hookRate) : <span className="text-muted">—</span>}</Td>
            </tr>
          );
        })}
      </Table>
      {sorted.length === 0 && <p className="pt-8 text-center text-sm text-muted">Nothing delivered in this window.</p>}
      {sorted.length > limit && (
        <div className="-mb-2 mt-7 text-center">
          <button onClick={() => setLimit((l) => l + 20)} className="rounded-xl border border-line px-3 py-1.5 text-xs font-medium text-ink2 hover:bg-sunken hover:text-ink">
            Show more ({sorted.length - limit} left)
          </button>
        </div>
      )}
    </Card>
  );
}
