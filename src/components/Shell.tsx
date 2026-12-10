import { useEffect, useState, type ReactNode } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  LayoutGrid, PhoneCall, CalendarCheck, Filter, Wallet, Megaphone, Layers, Clapperboard,
  Radar, AudioLines, Building2, Plug, Menu, X, Moon, Sun, ChevronDown, Users, History, Rocket, Lock,
} from 'lucide-react';
import { AGENCY, CLIENTS, DATA_THROUGH, SYNCED_AT } from '../data/live';
import { useFilters, type Range } from '../lib/filters';
import { useTheme } from '../lib/theme';
import { cx } from '../lib/format';
import { Segmented } from './ui';

type NavItem = { to: string; label: string; icon: ReactNode; partial?: boolean; owner?: boolean };
const NAV: { group?: string; items: NavItem[] }[] = [
  { items: [{ to: '/', label: 'Overview', icon: <LayoutGrid size={17} /> }] },
  {
    group: 'Meta ads',
    items: [
      { to: '/campaigns', label: 'Campaigns', icon: <Megaphone size={17} /> },
      { to: '/ad-sets', label: 'Ad Sets', icon: <Layers size={17} /> },
      { to: '/creatives', label: 'Ads & Creatives', icon: <Clapperboard size={17} /> },
      { to: '/audience', label: 'Audience & Placements', icon: <Users size={17} /> },
      { to: '/history', label: 'History & Trends', icon: <History size={17} /> },
    ],
  },
  {
    group: 'Sales ops',
    items: [
      { to: '/call-center', label: 'Call Center', icon: <PhoneCall size={17} />, partial: true },
      { to: '/appointments', label: 'Appointments', icon: <CalendarCheck size={17} />, partial: true },
      { to: '/lead-quality', label: 'Lead Quality', icon: <Filter size={17} />, partial: true },
      { to: '/pipeline', label: 'Pipeline & Revenue', icon: <Wallet size={17} />, partial: true },
    ],
  },
  {
    group: 'Intelligence',
    items: [
      { to: '/attribution', label: 'Attribution', icon: <Radar size={17} />, partial: true },
      { to: '/call-ai', label: 'Call AI', icon: <AudioLines size={17} />, partial: true },
    ],
  },
  {
    group: 'Agency',
    items: [
      { to: '/clients', label: 'Clients', icon: <Building2 size={17} /> },
      { to: '/agency', label: 'Space Boost', icon: <Rocket size={17} />, owner: true },
      { to: '/integrations', label: 'Integrations', icon: <Plug size={17} /> },
    ],
  },
];

export function Logo() {
  return (
    <div className="flex items-center gap-2.5">
      <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden>
        <rect width="32" height="32" rx="9" className="fill-ink" />
        <path d="M8 20.5c3.5 0 4-9 8-9s4.5 9 8 9" fill="none" className="stroke-surface" strokeWidth="2.6" strokeLinecap="round" />
        <circle cx="24" cy="10" r="2.4" fill="#3987e5" />
      </svg>
      <div className="leading-tight">
        <div className="text-[15px] font-semibold tracking-[-0.01em] text-ink">Signal</div>
        <div className="text-[11px] text-muted">by Space Boost</div>
      </div>
    </div>
  );
}

function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <nav className="flex h-full flex-col">
      <div className="px-5 pb-4 pt-5"><Logo /></div>
      <div className="flex-1 space-y-5 overflow-y-auto px-3">
        {NAV.map((g, i) => (
          <div key={i}>
            {g.group && <div className="px-3 pb-1.5 text-[11px] font-medium uppercase tracking-wider text-muted">{g.group}</div>}
            <ul className="space-y-0.5">
              {g.items.map((it) => (
                <li key={it.to}>
                  <NavLink
                    to={it.to}
                    end={it.to === '/'}
                    onClick={onNavigate}
                    className={({ isActive }) => cx(
                      'flex items-center gap-3 rounded-xl px-3 py-[7px] text-[13.5px] font-medium transition',
                      isActive ? 'bg-ink text-surface shadow-card' : 'text-ink2 hover:bg-sunken hover:text-ink',
                    )}
                  >
                    {it.icon}
                    <span className="flex-1">{it.label}</span>
                    {it.partial && <span className="h-1.5 w-1.5 rounded-full bg-warn" title="Meta data only. More appears once GoHighLevel is connected" />}
                    {it.owner && <Lock size={12} className="opacity-60" aria-label="Owner only" />}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="space-y-1 border-t border-line px-6 py-3 text-[11px] text-ink2">
        <div className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-good" /> Meta: live</div>
        <div className="flex items-center gap-2" title="Amber-dot screens show Meta data only until GoHighLevel is linked"><span className="h-1.5 w-1.5 rounded-full bg-warn" /> GoHighLevel: not connected</div>
      </div>
    </nav>
  );
}

function FilterBar() {
  const { clientId, setClientId, range, setRange } = useFilters();
  return (
    <div className="flex flex-wrap items-center gap-2">
      <label className="relative">
        <span className="sr-only">Client</span>
        <select
          value={clientId}
          onChange={(e) => setClientId(e.target.value)}
          className="h-[34px] max-w-[230px] appearance-none truncate rounded-xl border border-line bg-surface pl-3 pr-8 text-[13px] font-medium text-ink shadow-card outline-none focus:ring-2 focus:ring-brand/30"
        >
          <option value="all">All clients</option>
          {CLIENTS.map((c) => <option key={c.id} value={c.id}>{c.name}{c.account ? '' : ' (no Meta access)'}</option>)}
          <option value={AGENCY.id}>{AGENCY.name} (our account)</option>
        </select>
        <ChevronDown size={14} className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-muted" />
      </label>
      <Segmented<Range> size="sm" value={range} onChange={setRange} options={[{ value: 7, label: '7d' }, { value: 30, label: '30d' }, { value: 90, label: '90d' }]} />
    </div>
  );
}

export default function Shell() {
  const [open, setOpen] = useState(false);
  const { theme, toggle } = useTheme();
  const { pathname } = useLocation();
  useEffect(() => window.scrollTo(0, 0), [pathname]);

  return (
    <div className="min-h-screen bg-page">
      {/* desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[248px] border-r border-line bg-surface lg:block">
        <Sidebar />
      </aside>

      {/* mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-black/30" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-[264px] bg-surface shadow-pop">
            <button onClick={() => setOpen(false)} className="absolute right-3 top-5 rounded-lg p-1.5 text-ink2 hover:bg-sunken" aria-label="Close menu"><X size={18} /></button>
            <Sidebar onNavigate={() => setOpen(false)} />
          </aside>
        </div>
      )}

      <div className="lg:pl-[248px]">
        <header className="sticky top-0 z-20 border-b border-line bg-page/80 backdrop-blur-md">
          <div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-8">
            <div className="flex items-center gap-3">
              <button onClick={() => setOpen(true)} className="rounded-lg p-1.5 text-ink2 hover:bg-sunken lg:hidden" aria-label="Open menu"><Menu size={20} /></button>
              <div className="lg:hidden"><Logo /></div>
              <div className="hidden items-center gap-2 text-xs text-muted lg:flex">
                <span className="h-1.5 w-1.5 rounded-full bg-good" />
                Meta synced {SYNCED_AT.toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })} · data through {DATA_THROUGH}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <FilterBar />
              <button onClick={toggle} className="flex h-[34px] w-[34px] items-center justify-center rounded-xl border border-line bg-surface text-ink2 shadow-card hover:text-ink" aria-label="Toggle theme">
                {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
              </button>
            </div>
          </div>
        </header>
        <main><Outlet /></main>
      </div>
    </div>
  );
}
