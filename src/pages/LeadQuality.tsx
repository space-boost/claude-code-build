import { useFilters } from '../lib/filters';
import { adRows, adSetRows, campaignRows, totals, windowFor } from '../data/live';
import { Awaiting, Badge, Card, Grid, Kpi, LiveBadge, Page, Table, Td } from '../components/ui';
import { money, num, pct } from '../lib/format';
import { NoAccess } from './Overview';

export default function LeadQuality() {
  const { entities, range, clientId } = useFilters();
  const linked = entities.filter((e) => e.account);
  if (!linked.length) return <Page title="Lead Quality">{entities[0] && <NoAccess e={entities[0]} />}</Page>;

  const w = windowFor(range), pw = windowFor(range, 1);
  const m = totals(linked, w), p = totals(linked, pw);
  const rows = adRows(linked, w, pw);
  const adsets = adSetRows(rows).filter((r) => r.m.spend > 0);
  const campaigns = campaignRows(rows).filter((r) => r.m.leads > 0).sort((a, b) => b.m.leads - a.m.leads);
  // Spend that produced nothing: ad sets with no leads after spending at least 1.5× the account's CPL.
  const waste = adsets.filter((r) => {
    const acct = totals([r.entity], w);
    return r.m.leads === 0 && r.m.spend >= Math.max(25, (isFinite(acct.cpl) ? acct.cpl : 50) * 1.5);
  }).sort((a, b) => b.m.spend - a.m.spend);
  const wasted = waste.reduce((a, r) => a + r.m.spend, 0);
  const cur = linked[0].currency;
  const showClient = clientId === 'all';

  return (
    <Page
      title="Lead Quality"
      subtitle="What Meta can tell us about lead quality: where leads come from, how many clicks turn into leads, and which spend produced nothing. Disqualification reasons need GoHighLevel."
      actions={<LiveBadge text="Live Meta data" />}
    >
      <Grid cols={4}>
        <Kpi label="Instant-form share" value={pct(m.formShare)} sub={`${num(m.formLeads)} form · ${num(m.siteLeads)} website`} def="Instant forms are easy to submit, so they bring more volume and usually more unqualified leads than website forms." />
        <Kpi label="Click to lead" value={pct(m.clickToLead, 1)} delta={m.clickToLead / p.clickToLead - 1} sub={`vs prior ${range} days`} def="Leads ÷ link clicks" />
        <Kpi label="Website conversion" value={pct(m.siteConv, 1)} delta={m.siteConv / p.siteConv - 1} sub={`${num(m.lpv)} page views → ${num(m.siteLeads)} leads`} def="Website leads ÷ landing page views. Measures the landing page itself, separate from the ad." />
        <Kpi label="Spend with no leads" value={money(wasted, cur, { compact: true })} sub={`${waste.length} ad set${waste.length === 1 ? '' : 's'}, ${pct(wasted / m.spend)} of spend`} def="Ad sets with zero leads after spending at least 1.5× their account's CPL (minimum 25) in this window." />
      </Grid>

      <Card title="Ad sets spending without leads" hint={`Last ${range} days. Pause, or fix the audience or form.`}>
        {waste.length ? (
          <Table minWidth={760} head={[
            ...(showClient ? [{ label: 'Client' }] : []), { label: 'Ad set' }, { label: 'Status' }, { label: 'Spend', right: true },
            { label: 'Link clicks', right: true }, { label: 'CTR', right: true }, { label: 'Ads', right: true },
          ]}>
            {waste.map((r) => (
              <tr key={r.id} className="hover:bg-sunken/50">
                {showClient && <Td className="text-ink2">{r.entity.name}</Td>}
                <Td><div className="font-medium">{r.name}</div><div className="max-w-[360px] truncate text-xs text-muted">{r.detail}</div></Td>
                <Td><Badge tone={r.status === 'ACTIVE' ? 'bad' : 'neutral'}>{r.status === 'ACTIVE' ? 'Still running' : 'Off'}</Badge></Td>
                <Td right className="font-medium">{money(r.m.spend, r.entity.currency)}</Td>
                <Td right>{num(r.m.linkClicks)}</Td>
                <Td right>{pct(r.m.ctr, 2)}</Td>
                <Td right>{num(r.ads)}</Td>
              </tr>
            ))}
          </Table>
        ) : <p className="py-4 text-center text-sm text-muted">No ad set spent 1.5× its account's CPL without a lead in this window.</p>}
      </Card>

      <Card title="Lead sources by campaign" hint="Instant form vs website, with cost per lead">
        <Table minWidth={760} head={[
          ...(showClient ? [{ label: 'Client' }] : []), { label: 'Campaign' }, { label: 'Leads', right: true }, { label: 'Form', right: true },
          { label: 'Website', right: true }, { label: 'Click to lead', right: true }, { label: 'CPL', right: true },
        ]}>
          {campaigns.map((r) => (
            <tr key={r.id} className="hover:bg-sunken/50">
              {showClient && <Td className="text-ink2">{r.entity.name}</Td>}
              <Td className="font-medium">{r.name}</Td>
              <Td right className="font-medium">{num(r.m.leads)}</Td>
              <Td right>{num(r.m.formLeads)}</Td>
              <Td right>{num(r.m.siteLeads)}</Td>
              <Td right>{pct(r.m.clickToLead, 1)}</Td>
              <Td right>{money(r.m.cpl, r.entity.currency, { cents: r.m.cpl < 100 })}</Td>
            </tr>
          ))}
        </Table>
      </Card>

      <Awaiting items={[
        'Qualified vs unqualified leads, by client, campaign and ad',
        'Disqualification reasons (out of area, renter, price shopper, wrong number)',
        'Duplicate and junk leads',
        'Cost per qualified lead',
      ]} />
    </Page>
  );
}
