import type { ReactNode } from 'react';
import { Check, Clock, Plug } from 'lucide-react';
import { Badge, Card, Page } from '../components/ui';

interface Source {
  name: string;
  role: string;
  logo: ReactNode;
  scope: string;
  pulls: string[];
  primary?: boolean;
  phase: string;
}

const GHL = (
  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#1baf7a]/12 text-sm font-bold text-[#138a60]">HL</span>
);
const META = (
  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#2a78d6]/12 text-[#2a78d6]">
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M3 15c0-5 2.5-8 4.5-8 3.5 0 5.5 10 9 10 2 0 3.5-2 3.5-5s-1.5-5-3.5-5C13 7 11 17 7.5 17 5 17 3 16.5 3 15Z" /></svg>
  </span>
);
const Generic = (label: string) => (
  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sunken text-xs font-bold text-ink2">{label}</span>
);

const SOURCES: Source[] = [
  {
    name: 'GoHighLevel', role: 'CRM, calls, appointments, pipeline', logo: GHL, primary: true, phase: 'Phase 0–1',
    scope: 'Agency OAuth with stored refresh token · 19 sub-accounts',
    pulls: ['Contacts & lead source', 'Calls & SMS (speed to lead, dials)', 'Appointments & outcomes', 'Opportunities & monetaryValue'],
  },
  {
    name: 'Meta Ads', role: 'Spend, campaigns, ad sets, ads, creatives', logo: META, primary: true, phase: 'Phase 1',
    scope: 'Business Manager system user · 15 ad accounts',
    pulls: ['Daily spend, impressions, clicks', 'Campaign / ad set / ad structure', 'Video metrics (hook & hold)', 'Placement & demographic breakdowns'],
  },
  {
    name: 'Meta Conversions API', role: 'Send deep-funnel events back to Meta', logo: Generic('CAPI'), phase: 'Phase 2',
    scope: 'One dataset + token per client ad account',
    pulls: ['Lead → SubmitApplication → Schedule → Purchase', 'SHA-256 hashed identity', 'Audit log of every send'],
  },
  {
    name: 'Call recordings', role: 'Transcription and AI scorecards', logo: Generic('AI'), phase: 'Phase 4',
    scope: 'HighLevel call-completed webhook',
    pulls: ['Transcripts', 'Objections & pain points', 'Setter scorecards'],
  },
];

export default function Integrations() {
  return (
    <Page title="Integrations" subtitle="Signal reads from two main sources: GoHighLevel and Meta. Nothing is connected yet, so every screen is running on sample data.">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {SOURCES.map((s) => (
          <Card key={s.name}>
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                {s.logo}
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-[15px] font-semibold text-ink">{s.name}</h2>
                    {s.primary && <Badge tone="brand">Main source</Badge>}
                  </div>
                  <p className="text-xs text-muted">{s.role}</p>
                </div>
              </div>
              <Badge tone="warn"><Clock size={11} /> Not connected</Badge>
            </div>
            <p className="mt-4 text-xs text-ink2">{s.scope}</p>
            <ul className="mt-3 space-y-1.5">
              {s.pulls.map((p) => (
                <li key={p} className="flex items-center gap-2 text-[13px] text-ink"><Check size={14} className="text-muted" />{p}</li>
              ))}
            </ul>
            <div className="mt-5 flex items-center justify-between border-t border-line pt-4">
              <span className="text-xs text-muted">{s.phase}</span>
              <button disabled title="Connections come in the next build" className="inline-flex cursor-not-allowed items-center gap-1.5 rounded-xl bg-ink px-3 py-1.5 text-[13px] font-medium text-surface opacity-50">
                <Plug size={14} /> Connect
              </button>
            </div>
          </Card>
        ))}
      </div>

      <Card title="Sync plan" hint="How data will flow once connected">
        <ol className="grid grid-cols-1 gap-4 text-[13px] sm:grid-cols-2 lg:grid-cols-4">
          {[
            ['Ingest', 'Scheduled sync pulls Meta and HighLevel 6× a day.'],
            ['Warehouse', 'Rows land in contacts, conversations, appointments, opportunities and creatives tables.'],
            ['Metrics', 'Every number on these screens is computed with the definitions in the blueprint.'],
            ['Feedback', 'Qualified events are sent back to Meta through the Conversions API.'],
          ].map(([k, v], i) => (
            <li key={k} className="rounded-xl bg-sunken/70 p-4">
              <div className="mb-1 text-xs font-medium text-muted">Step {i + 1}</div>
              <div className="font-semibold text-ink">{k}</div>
              <p className="mt-1 text-xs leading-relaxed text-ink2">{v}</p>
            </li>
          ))}
        </ol>
      </Card>
    </Page>
  );
}
