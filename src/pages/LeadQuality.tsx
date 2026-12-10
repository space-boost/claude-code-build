import { useFilters } from '../lib/filters';
import { adRows, campaignRows, qualification, scopeClients } from '../data/selectors';
import { Badge, BarList, Card, Grid, Kpi, Page, Table, Td, SampleBanner } from '../components/ui';
import { num, pct } from '../lib/format';

export default function LeadQuality() {
  const { scope } = useFilters();
  const q = qualification(scope);
  const camps = campaignRows(scope).sort((a, b) => b.s.unqualRate - a.s.unqualRate).slice(0, 8);
  const ads = adRows(scope).filter((a) => a.s.leads >= 3);
  const byAngle = Object.entries(
    ads.reduce<Record<string, { leads: number; unq: number }>>((acc, a) => {
      const k = a.angle;
      acc[k] ??= { leads: 0, unq: 0 };
      acc[k].leads += a.s.leads;
      acc[k].unq += a.s.leads * a.s.unqualRate;
      return acc;
    }, {}),
  ).map(([angle, v]) => ({ label: angle, value: v.unq / v.leads })).sort((a, b) => b.value - a.value);

  return (
    <Page title="Lead Quality" subtitle="Which leads are worth calling, and why the rest aren't. This is the feedback that fixes targeting instead of blaming setters.">
      <SampleBanner />
      <Grid cols={4}>
        <Kpi label="Qualified leads" value={num(q.qualified)} sub={`of ${num(q.leads)} leads`} def="Meets the client's qualifier (configured per location)" />
        <Kpi label="Unqualified rate" value={pct(q.unqualRate)} target={{ text: 'Target < 35%', met: q.unqualRate < 0.35 }} def="Leads marked disqualified ÷ leads" />
        <Kpi label="Duplicate rate" value={pct(q.dupRate, 1)} def="Same phone or email within 90 days in the client's account" />
        <Kpi label="Bad-number rate" value={pct(q.badNumberRate, 1)} sub="a signal Meta won't give you" def="Invalid or disconnected numbers ÷ leads" />
      </Grid>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <Card title="Disqualification reasons" hint={`${num(q.unqualified)} unqualified leads, by reason code`}>
          <BarList items={q.reasons.map((r) => ({ label: r.reason, value: r.count, note: pct(r.count / Math.max(q.unqualified, 1)) }))} format={(v) => num(v)} />
        </Card>
        <Card title="Unqualified rate by creative angle" hint="Which messages attract the wrong people">
          <BarList items={byAngle} format={(v) => pct(v)} color="bg-[#eb6834]" />
        </Card>
      </div>

      <Card title="Unqualified rate by campaign" hint="Worst first">
        <Table head={[{ label: 'Campaign' }, { label: 'Client' }, { label: 'Leads', right: true }, { label: 'Qualified', right: true }, { label: 'Unqualified rate', right: true }]}>
          {camps.map((c) => (
            <tr key={c.id} className="hover:bg-sunken/50">
              <Td className="font-medium">{c.name}</Td>
              <Td className="text-ink2">{c.client.name}</Td>
              <Td right>{num(c.s.leads)}</Td>
              <Td right>{num(c.s.qualified)}</Td>
              <Td right><Badge tone={c.s.unqualRate > 0.45 ? 'bad' : c.s.unqualRate > 0.35 ? 'warn' : 'good'}>{pct(c.s.unqualRate)}</Badge></Td>
            </tr>
          ))}
        </Table>
      </Card>

      <Card title="Qualifier definitions" hint="Stored as config per HighLevel location — never hard-coded">
        <ul className="-mx-5 -mb-5 divide-y divide-line">
          {scopeClients(scope).slice(0, 8).map((c) => (
            <li key={c.id} className="flex flex-col gap-0.5 px-5 py-3 sm:flex-row sm:items-center sm:gap-4">
              <span className="w-56 shrink-0 text-[13px] font-medium text-ink">{c.name}</span>
              <span className="text-[13px] text-ink2">{c.qualifier}</span>
            </li>
          ))}
        </ul>
      </Card>
    </Page>
  );
}
