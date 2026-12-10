import { Lock } from 'lucide-react';
import { useFilters } from '../lib/filters';
import { AGENCY, adRows, campaignRows, windowFor } from '../data/live';
import { Card, LiveBadge, Page } from '../components/ui';
import { LiveTable } from '../components/LiveTable';
import { MetaKpis, MetaTrends, NoAccess } from './Overview';

/** Space Boost's own acquisition ads plus, later, agency revenue. Owner-only once logins exist. */
export default function Agency() {
  const { range } = useFilters();
  return (
    <Page title="Space Boost" subtitle={`Our own ad account (${AGENCY.accountLabel ?? 'not linked'}): what it costs us to win new window & door clients. Owner only once logins are set up.`} actions={<LiveBadge text="Live Meta data" />}>
      {AGENCY.account ? (
        <>
          <MetaKpis entities={[AGENCY]} days={range} />
          <MetaTrends entities={[AGENCY]} days={range} />
          <LiveTable title="Our campaigns" rows={campaignRows(adRows([AGENCY], windowFor(range), windowFor(range, 1)))} showClient={false} />
        </>
      ) : <NoAccess e={AGENCY} />}
      <Card>
        <div className="flex items-start gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sunken text-ink2"><Lock size={16} /></span>
          <div>
            <div className="text-[15px] font-semibold text-ink">Agency revenue and payments</div>
            <p className="mt-0.5 max-w-2xl text-[13px] text-ink2">Monthly retainers, payments received, MRR and churn per client. Planned for the owner role only: employees will not see this page or its menu item. Needs a payments source (Stripe or GoHighLevel payments) to be connected.</p>
          </div>
        </div>
      </Card>
    </Page>
  );
}
