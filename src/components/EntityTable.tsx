import { useState, type ReactNode } from 'react';
import type { Client } from '../data/mock';
import type { EntityStats } from '../data/selectors';
import { Badge, Card, Segmented, Table, Td } from './ui';
import { money, num, pct, ratio } from '../lib/format';

type SortKey = 'spend' | 'cpl' | 'costPerBooked' | 'roas';

export interface EntityRow {
  id: string;
  name: ReactNode;
  sub: ReactNode;
  status?: 'Active' | 'Paused' | 'Learning';
  extra?: ReactNode;
  client: Client;
  s: EntityStats;
}

/** Shared table for campaigns and ad sets: same columns, sortable by the money metrics. */
export function EntityTable({ title, hint, rows, extraLabel }: { title: string; hint?: string; rows: EntityRow[]; extraLabel?: string }) {
  const [sort, setSort] = useState<SortKey>('spend');
  const [limit, setLimit] = useState(15);
  const asc = sort === 'cpl' || sort === 'costPerBooked';
  const sorted = [...rows].sort((a, b) => (asc ? a.s[sort] - b.s[sort] : b.s[sort] - a.s[sort]));

  const head = [
    { label: 'Name' },
    ...(extraLabel ? [{ label: extraLabel }] : []),
    { label: 'Spend', right: true }, { label: 'Leads', right: true }, { label: 'CPL', right: true },
    { label: 'CTR', right: true }, { label: 'Booked', right: true }, { label: 'Cost / booked', right: true },
    { label: 'Won', right: true }, { label: 'ROAS', right: true },
  ];

  return (
    <Card
      title={title}
      hint={hint}
      right={
        <Segmented<SortKey> size="sm" value={sort} onChange={setSort} options={[
          { value: 'spend', label: 'Spend' }, { value: 'cpl', label: 'CPL' },
          { value: 'costPerBooked', label: 'Cost/booked' }, { value: 'roas', label: 'ROAS' },
        ]} />
      }
    >
      <Table head={head} minWidth={980}>
        {sorted.slice(0, limit).map((r) => {
          const cur = r.client.currency;
          return (
            <tr key={r.id} className="hover:bg-sunken/50">
              <Td>
                <div className="flex items-center gap-2">
                  <span className="max-w-[300px] truncate font-medium">{r.name}</span>
                  {r.status && r.status !== 'Active' && <Badge tone={r.status === 'Paused' ? 'neutral' : 'brand'}>{r.status}</Badge>}
                </div>
                <div className="max-w-[340px] truncate text-xs text-muted">{r.sub}</div>
              </Td>
              {extraLabel && <Td className="text-ink2">{r.extra}</Td>}
              <Td right>{money(r.s.spend, cur)}</Td>
              <Td right>{num(r.s.leads)}</Td>
              <Td right>{money(r.s.cpl, cur)}</Td>
              <Td right>{pct(r.s.ctr, 2)}</Td>
              <Td right>{num(r.s.booked)}</Td>
              <Td right>{money(r.s.costPerBooked, cur)}</Td>
              <Td right>{num(r.s.won, 1)}</Td>
              <Td right className="font-medium">{ratio(r.s.roas)}</Td>
            </tr>
          );
        })}
      </Table>
      {sorted.length > limit && (
        <div className="-mb-2 mt-7 text-center">
          <button onClick={() => setLimit((l) => l + 15)} className="rounded-xl border border-line px-3 py-1.5 text-xs font-medium text-ink2 hover:bg-sunken hover:text-ink">
            Show more ({sorted.length - limit} left)
          </button>
        </div>
      )}
    </Card>
  );
}
