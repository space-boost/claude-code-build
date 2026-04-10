import { useState } from 'react';
import { FileText, Download, Send, Calendar, BarChart2, TrendingUp, Clock, CheckCircle } from 'lucide-react';
import { clients } from '../data/mockData';

type ReportType = 'Daily' | 'Weekly' | 'Monthly';
type ReportStatus = 'Ready' | 'Generating' | 'Scheduled';

interface Report {
  id: string;
  clientId: string;
  clientName: string;
  type: ReportType;
  period: string;
  generatedAt: string;
  status: ReportStatus;
  highlights: string[];
  topAd: string;
  topScore: number;
  totalLeads: number;
  totalSpend: number;
  avgCPL: number;
  cplChange: number; // vs prior period
}

const mockReports: Report[] = [
  {
    id: 'r1', clientId: 'client-1', clientName: 'ProWindow Co', type: 'Daily', period: 'Apr 9, 2024',
    generatedAt: '2024-04-10T08:00:00Z', status: 'Ready',
    highlights: ['CPL improved 8% vs prior week avg', '2 new leads from Storm Protection campaign', 'Frequency on Urgency ad approaching 3.5 — action needed'],
    topAd: 'Energy Savings Hero Image', topScore: 9, totalLeads: 7, totalSpend: 284, avgCPL: 40.6, cplChange: -8
  },
  {
    id: 'r2', clientId: 'client-2', clientName: 'Coastal Door Systems', type: 'Daily', period: 'Apr 9, 2024',
    generatedAt: '2024-04-10T08:00:00Z', status: 'Ready',
    highlights: ['CRITICAL: CPL $127 — 69% over $75 benchmark', 'Budget on pace to overspend by $2,400 this month', 'Hurricane Season campaign CTR dropped to 1.4%'],
    topAd: 'Sliding Doors Premium Video', topScore: 5, totalLeads: 4, totalSpend: 488, avgCPL: 122, cplChange: 22
  },
  {
    id: 'r3', clientId: 'client-3', clientName: 'Premier Windows', type: 'Weekly', period: 'Apr 1–7, 2024',
    generatedAt: '2024-04-08T08:00:00Z', status: 'Ready',
    highlights: ['Best CPL across all accounts at $34.4', 'Energy Efficient Windows campaign score: 9/10', 'Lookalike audience nearing saturation (freq 3.8)'],
    topAd: 'Energy Windows Chicago', topScore: 9, totalLeads: 44, totalSpend: 1540, avgCPL: 35, cplChange: -12
  },
  {
    id: 'r4', clientId: 'client-4', clientName: 'SunShield Windows', type: 'Weekly', period: 'Apr 1–7, 2024',
    generatedAt: '2024-04-08T08:00:00Z', status: 'Ready',
    highlights: ['203 leads MTD — highest volume account', 'Solar Windows campaign at 2.6% CTR (above benchmark)', 'Monsoon season begins July — recommend new campaign prep'],
    topAd: 'Solar Hero Static', topScore: 9, totalLeads: 49, totalSpend: 2170, avgCPL: 44.3, cplChange: -5
  },
  {
    id: 'r5', clientId: 'client-1', clientName: 'ProWindow Co', type: 'Monthly', period: 'March 2024',
    generatedAt: '2024-04-01T08:00:00Z', status: 'Ready',
    highlights: ['142 total leads at $59 avg CPL (21% under benchmark)', 'Before/After Carousel was top performer (CPL $44)', 'Spring remodeling season starting — increase budget 20%'],
    topAd: 'Before/After Carousel', topScore: 8, totalLeads: 142, totalSpend: 8400, avgCPL: 59, cplChange: -8
  },
  {
    id: 'r6', clientId: 'client-6', clientName: 'Pacific View Windows', type: 'Monthly', period: 'March 2024',
    generatedAt: '2024-04-01T08:00:00Z', status: 'Ready',
    highlights: ['156 leads at $47 CPL — 37% under benchmark', 'Pacific Northwest video ad drove 61% of leads', 'Rainy season angle resonating well in Seattle market'],
    topAd: 'Pacific Northwest Weather Angle', topScore: 8, totalLeads: 156, totalSpend: 7300, avgCPL: 47, cplChange: -4
  },
  {
    id: 'r7', clientId: 'client-3', clientName: 'Premier Windows', type: 'Daily', period: 'Apr 10, 2024 (Today)',
    generatedAt: '2024-04-10T08:00:00Z', status: 'Scheduled',
    highlights: [], topAd: '—', topScore: 0, totalLeads: 0, totalSpend: 0, avgCPL: 0, cplChange: 0
  },
];

const typeColors: Record<ReportType, string> = {
  Daily: '#3B82F6',
  Weekly: '#D4AF37',
  Monthly: '#22C55E',
};

const typeIcons: Record<ReportType, React.ReactNode> = {
  Daily: <Clock size={14} />,
  Weekly: <BarChart2 size={14} />,
  Monthly: <TrendingUp size={14} />,
};

export default function Reports() {
  const [typeFilter, setTypeFilter] = useState<'All' | ReportType>('All');
  const [clientFilter, setClientFilter] = useState('All');
  const [generating, setGenerating] = useState<string | null>(null);
  const [expandedReport, setExpandedReport] = useState<string | null>(null);

  const filtered = mockReports.filter(r => {
    if (typeFilter !== 'All' && r.type !== typeFilter) return false;
    if (clientFilter !== 'All' && r.clientId !== clientFilter) return false;
    return true;
  });

  const handleGenerate = (clientId: string, type: ReportType) => {
    const key = `${clientId}-${type}`;
    setGenerating(key);
    setTimeout(() => setGenerating(null), 2000);
  };

  return (
    <div className="p-6 min-h-full animate-fade-in">
      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Reports</h1>
          <p className="text-sm mt-1" style={{ color: '#737373' }}>Auto-generated daily, weekly, and monthly performance reports</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => handleGenerate('all', 'Daily')}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all"
            style={{ border: '1px solid #D4AF37', color: '#D4AF37', backgroundColor: 'transparent' }}
          >
            {generating === 'all-Daily' ? <div className="w-3 h-3 rounded-full border-2 border-t-transparent animate-spin" style={{ borderColor: '#D4AF37', borderTopColor: 'transparent' }} /> : <FileText size={14} />}
            Generate All Daily Reports
          </button>
        </div>
      </div>

      {/* Schedule Info Banner */}
      <div className="rounded-xl p-4 mb-6 flex items-center gap-4" style={{ backgroundColor: '#111111', border: '1px solid #2A2A2A' }}>
        <div className="rounded-lg p-2" style={{ backgroundColor: '#1A1507' }}>
          <Calendar size={18} style={{ color: '#D4AF37' }} />
        </div>
        <div className="flex-1">
          <p className="text-sm font-semibold text-white">Automated Report Schedule</p>
          <p className="text-xs" style={{ color: '#737373' }}>Daily reports at 8:00 AM · Weekly reports every Monday 8:00 AM · Monthly reports on the 1st at 8:00 AM</p>
        </div>
        <button className="text-xs px-3 py-1.5 rounded-lg font-medium" style={{ border: '1px solid #2A2A2A', color: '#A3A3A3' }}>
          Configure
        </button>
      </div>

      {/* Filters */}
      <div className="flex gap-3 mb-6">
        <div className="flex gap-1 p-1 rounded-lg" style={{ backgroundColor: '#111111', border: '1px solid #2A2A2A' }}>
          {(['All', 'Daily', 'Weekly', 'Monthly'] as const).map(t => (
            <button
              key={t}
              onClick={() => setTypeFilter(t)}
              className="px-3 py-1.5 rounded-md text-xs font-medium transition-all"
              style={{
                backgroundColor: typeFilter === t ? '#D4AF37' : 'transparent',
                color: typeFilter === t ? '#000' : '#A3A3A3',
              }}
            >
              {t}
            </button>
          ))}
        </div>
        <select
          value={clientFilter}
          onChange={e => setClientFilter(e.target.value)}
          className="px-3 py-1.5 rounded-lg text-sm"
          style={{ backgroundColor: '#111111', border: '1px solid #2A2A2A', color: '#fff' }}
        >
          <option value="All">All Clients</option>
          {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>

      {/* Reports List */}
      <div className="space-y-3">
        {filtered.map(report => (
          <div
            key={report.id}
            className="rounded-xl overflow-hidden transition-all"
            style={{ backgroundColor: '#111111', border: '1px solid #2A2A2A' }}
          >
            {/* Report Row */}
            <button
              className="w-full px-5 py-4 flex items-center gap-4 hover:bg-zinc-900 transition-colors text-left"
              onClick={() => setExpandedReport(expandedReport === report.id ? null : report.id)}
            >
              {/* Type Badge */}
              <span
                className="flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full whitespace-nowrap"
                style={{ backgroundColor: `${typeColors[report.type]}20`, color: typeColors[report.type] }}
              >
                {typeIcons[report.type]} {report.type}
              </span>

              {/* Client + Period */}
              <div className="flex-1 min-w-0">
                <div className="text-sm font-semibold text-white">{report.clientName}</div>
                <div className="text-xs" style={{ color: '#737373' }}>{report.period}</div>
              </div>

              {/* Metrics (only if ready) */}
              {report.status === 'Ready' && (
                <div className="hidden md:flex items-center gap-6">
                  <div className="text-center">
                    <div className="text-xs" style={{ color: '#737373' }}>Leads</div>
                    <div className="text-sm font-bold text-white">{report.totalLeads}</div>
                  </div>
                  <div className="text-center">
                    <div className="text-xs" style={{ color: '#737373' }}>Spend</div>
                    <div className="text-sm font-bold text-white">${report.totalSpend.toLocaleString()}</div>
                  </div>
                  <div className="text-center">
                    <div className="text-xs" style={{ color: '#737373' }}>CPL</div>
                    <div className="text-sm font-bold" style={{ color: report.avgCPL > 75 ? '#EF4444' : '#22C55E' }}>${report.avgCPL}</div>
                  </div>
                  <div className="text-center">
                    <div className="text-xs" style={{ color: '#737373' }}>CPL Δ</div>
                    <div className="text-sm font-bold" style={{ color: report.cplChange <= 0 ? '#22C55E' : '#EF4444' }}>
                      {report.cplChange > 0 ? '+' : ''}{report.cplChange}%
                    </div>
                  </div>
                </div>
              )}

              {/* Status + Actions */}
              <div className="flex items-center gap-2 ml-4">
                {report.status === 'Ready' && (
                  <>
                    <span className="flex items-center gap-1 text-xs" style={{ color: '#22C55E' }}>
                      <CheckCircle size={12} /> Ready
                    </span>
                    <button
                      onClick={e => { e.stopPropagation(); }}
                      className="p-1.5 rounded-lg transition-all hover:opacity-80"
                      style={{ backgroundColor: '#1A1A1A', color: '#D4AF37' }}
                      title="Download PDF"
                    >
                      <Download size={14} />
                    </button>
                    <button
                      onClick={e => { e.stopPropagation(); }}
                      className="p-1.5 rounded-lg transition-all hover:opacity-80"
                      style={{ backgroundColor: '#1A1A1A', color: '#A3A3A3' }}
                      title="Send via Email"
                    >
                      <Send size={14} />
                    </button>
                  </>
                )}
                {report.status === 'Scheduled' && (
                  <span className="text-xs px-2 py-1 rounded-full" style={{ backgroundColor: '#1A1A1A', color: '#737373' }}>
                    Scheduled
                  </span>
                )}
                {report.status === 'Generating' && (
                  <div className="w-4 h-4 rounded-full border-2 border-t-transparent animate-spin" style={{ borderColor: '#D4AF37', borderTopColor: 'transparent' }} />
                )}
              </div>
            </button>

            {/* Expanded Content */}
            {expandedReport === report.id && report.status === 'Ready' && (
              <div className="px-5 pb-5 border-t" style={{ borderColor: '#2A2A2A' }}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                  {/* Highlights */}
                  <div>
                    <h4 className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: '#737373' }}>Key Highlights</h4>
                    <ul className="space-y-2">
                      {report.highlights.map((h, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm" style={{ color: '#A3A3A3' }}>
                          <span style={{ color: h.includes('CRITICAL') ? '#EF4444' : '#D4AF37', marginTop: '1px' }}>•</span>
                          <span style={{ color: h.includes('CRITICAL') ? '#FCA5A5' : '#A3A3A3' }}>{h}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  {/* Top Ad */}
                  <div className="rounded-xl p-4" style={{ backgroundColor: '#1A1A1A' }}>
                    <h4 className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: '#737373' }}>Top Performing Ad</h4>
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-lg flex items-center justify-center" style={{ backgroundColor: '#0A0A0A' }}>
                        <FileText size={18} style={{ color: '#2A2A2A' }} />
                      </div>
                      <div>
                        <div className="text-sm font-semibold text-white">{report.topAd}</div>
                        <div className="flex items-center gap-2 mt-1">
                          <span
                            className="text-xs font-bold px-1.5 py-0.5 rounded"
                            style={{
                              backgroundColor: report.topScore >= 8 ? '#14532D' : report.topScore >= 6 ? '#1E3A5F' : '#451A03',
                              color: report.topScore >= 8 ? '#22C55E' : report.topScore >= 6 ? '#3B82F6' : '#F59E0B',
                            }}
                          >
                            {report.topScore}/10
                          </span>
                          <span className="text-xs" style={{ color: '#737373' }}>Performance Score</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                {/* Report Actions */}
                <div className="flex gap-2 mt-4">
                  <button
                    className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all hover:opacity-90"
                    style={{ backgroundColor: '#D4AF37', color: '#000' }}
                  >
                    <Download size={14} /> Download PDF
                  </button>
                  <button
                    className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all"
                    style={{ border: '1px solid #2A2A2A', color: '#A3A3A3', backgroundColor: 'transparent' }}
                  >
                    <Send size={14} /> Email to Client
                  </button>
                  <button
                    className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all"
                    style={{ border: '1px solid #2A2A2A', color: '#A3A3A3', backgroundColor: 'transparent' }}
                  >
                    Copy Share Link
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Generate Report Section */}
      <div className="mt-8 rounded-xl p-6" style={{ backgroundColor: '#111111', border: '1px solid #2A2A2A' }}>
        <h3 className="text-base font-semibold text-white mb-4">Generate Report On-Demand</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {clients.filter(c => c.status !== 'Paused').map(client => (
            <div key={client.id} className="rounded-xl p-4" style={{ backgroundColor: '#1A1A1A' }}>
              <div className="flex items-center gap-2 mb-3">
                <div
                  className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white"
                  style={{ backgroundColor: client.avatarColor }}
                >
                  {client.initials}
                </div>
                <div className="text-xs font-medium text-white truncate">{client.name}</div>
              </div>
              <div className="flex flex-col gap-1.5">
                {(['Daily', 'Weekly', 'Monthly'] as ReportType[]).map(type => (
                  <button
                    key={type}
                    onClick={() => handleGenerate(client.id, type)}
                    disabled={generating === `${client.id}-${type}`}
                    className="w-full py-1 rounded text-xs font-medium transition-all"
                    style={{
                      backgroundColor: generating === `${client.id}-${type}` ? '#1A1507' : '#0A0A0A',
                      color: typeColors[type],
                      border: `1px solid ${typeColors[type]}40`,
                    }}
                  >
                    {generating === `${client.id}-${type}` ? '...' : type}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
