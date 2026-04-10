import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Line, LineChart, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area,
  RadarChart, Radar, PolarGrid, PolarAngleAxis, Legend,
  BarChart, Bar
} from 'recharts';
import {
  ArrowLeft, AlertCircle, Image, CheckCircle, Play
} from 'lucide-react';
import { clients, alerts, generateTimeSeries } from '../data/mockData';
import { MessagingMatrix, SentimentBars } from '../components/research/CompetitorCharts';

type TabId = 'overview' | 'campaigns' | 'adsets' | 'ads' | 'creatives' | 'research' | 'recommendations';

const scoreColor = (score: number) => {
  if (score >= 8) return '#22C55E';
  if (score >= 6) return '#3B82F6';
  if (score >= 4) return '#F59E0B';
  if (score >= 2) return '#F97316';
  return '#EF4444';
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const sortData = <T extends Record<string, any>>(data: T[], key: keyof T, dir: 'asc' | 'desc') =>
  [...data].sort((a, b) => {
    const av = a[key] as number | string;
    const bv = b[key] as number | string;
    if (typeof av === 'number' && typeof bv === 'number') return dir === 'asc' ? av - bv : bv - av;
    return dir === 'asc' ? String(av).localeCompare(String(bv)) : String(bv).localeCompare(String(av));
  });

export default function ClientDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<TabId>('overview');
  const [sortKey, setSortKey] = useState('spend');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');

  const client = clients.find(c => c.id === id);
  if (!client) return (
    <div className="p-6">
      <button onClick={() => navigate('/clients')} className="text-gold hover:underline flex items-center gap-2">
        <ArrowLeft size={16} /> Back to Clients
      </button>
      <p className="text-gray-400 mt-4">Client not found.</p>
    </div>
  );

  const clientAlerts = alerts.filter(a => a.clientId === client.id);
  const timeSeries = generateTimeSeries(30).map(d => ({
    ...d,
    date: new Date(d.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  }));

  const tabs: { id: TabId; label: string }[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'campaigns', label: 'Campaigns' },
    { id: 'adsets', label: 'Ad Sets' },
    { id: 'ads', label: 'Ads' },
    { id: 'creatives', label: 'Creatives' },
    { id: 'research', label: 'Market Research' },
    { id: 'recommendations', label: 'Recommendations' },
  ];

  const handleSort = (key: string) => {
    if (sortKey === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortKey(key); setSortDir('desc'); }
  };

  const SortableHeader = ({ label, field }: { label: string; field: string }) => (
    <th
      className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider cursor-pointer hover:text-white transition-colors"
      style={{ color: sortKey === field ? '#D4AF37' : '#737373' }}
      onClick={() => handleSort(field)}
    >
      {label} {sortKey === field ? (sortDir === 'asc' ? '↑' : '↓') : ''}
    </th>
  );

  const sortedCampaigns = sortData(client.campaigns, sortKey as keyof typeof client.campaigns[0], sortDir);
  const sortedAdSets = sortData(client.adSets, sortKey as keyof typeof client.adSets[0], sortDir);

  return (
    <div className="p-6 min-h-full animate-fade-in">
      {/* Header */}
      <button
        onClick={() => navigate('/clients')}
        className="flex items-center gap-2 text-sm mb-4 transition-colors hover:opacity-80"
        style={{ color: '#D4AF37' }}
      >
        <ArrowLeft size={15} /> Back to Clients
      </button>

      <div className="flex items-start justify-between mb-6">
        <div className="flex items-center gap-4">
          <div
            className="rounded-full flex items-center justify-center font-bold text-white text-lg"
            style={{ backgroundColor: client.avatarColor, width: '52px', height: '52px' }}
          >
            {client.initials}
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">{client.name}</h1>
            <p className="text-sm" style={{ color: '#737373' }}>{client.location} · {client.metaAccountId}</p>
          </div>
          <span
            className="px-3 py-1 rounded-full text-sm font-semibold"
            style={{
              backgroundColor: client.status === 'Active' ? '#14532D' : client.status === 'Alert' ? '#450A0A' : '#1C1C1C',
              color: client.status === 'Active' ? '#22C55E' : client.status === 'Alert' ? '#EF4444' : '#737373'
            }}
          >
            {client.status}
          </span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-6 border-b overflow-x-auto" style={{ borderColor: '#2A2A2A' }}>
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className="px-4 py-2.5 text-sm font-medium whitespace-nowrap transition-all border-b-2 -mb-px"
            style={{
              color: activeTab === tab.id ? '#D4AF37' : '#737373',
              borderBottomColor: activeTab === tab.id ? '#D4AF37' : 'transparent',
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* KPI Row */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: 'Monthly Spend', value: `$${(client.monthlySpend / 1000).toFixed(1)}k`, color: '#D4AF37' },
              { label: 'Leads MTD', value: `${client.leads}`, color: '#22C55E' },
              { label: 'CPL', value: client.cpl > 0 ? `$${client.cpl}` : 'N/A', color: client.cpl > client.benchmarkCPL ? '#EF4444' : '#22C55E' },
              { label: 'Benchmark CPL', value: `$${client.benchmarkCPL}`, color: '#A3A3A3' },
            ].map(kpi => (
              <div key={kpi.label} className="rounded-xl p-4" style={{ backgroundColor: '#111111', border: '1px solid #2A2A2A' }}>
                <div className="text-xs uppercase tracking-wider mb-1" style={{ color: '#737373' }}>{kpi.label}</div>
                <div className="text-2xl font-bold" style={{ color: kpi.color }}>{kpi.value}</div>
              </div>
            ))}
          </div>

          {/* Performance Chart */}
          <div className="rounded-xl p-5" style={{ backgroundColor: '#111111', border: '1px solid #2A2A2A' }}>
            <h3 className="text-base font-semibold text-white mb-4">30-Day Performance</h3>
            <ResponsiveContainer width="100%" height={240}>
              <AreaChart data={timeSeries} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
                <defs>
                  <linearGradient id="spendG" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#D4AF37" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#D4AF37" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1A1A1A" />
                <XAxis dataKey="date" tick={{ fill: '#737373', fontSize: 11 }} interval={4} axisLine={{ stroke: '#2A2A2A' }} tickLine={false} />
                <YAxis tick={{ fill: '#737373', fontSize: 11 }} axisLine={{ stroke: '#2A2A2A' }} tickLine={false} />
                <Tooltip contentStyle={{ backgroundColor: '#1A1A1A', border: '1px solid #2A2A2A', borderRadius: '8px', color: '#fff' }} />
                <Legend wrapperStyle={{ fontSize: '12px', color: '#A3A3A3' }} />
                <Area type="monotone" dataKey="spend" name="Spend ($)" stroke="#D4AF37" fill="url(#spendG)" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="leads" name="Leads" stroke="#22C55E" strokeWidth={2} dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Recent Alerts */}
          {clientAlerts.length > 0 && (
            <div className="rounded-xl p-5" style={{ backgroundColor: '#111111', border: '1px solid #2A2A2A' }}>
              <h3 className="text-base font-semibold text-white mb-4 flex items-center gap-2">
                <AlertCircle size={16} style={{ color: '#EF4444' }} /> Recent Alerts
              </h3>
              <div className="space-y-3">
                {clientAlerts.map(alert => (
                  <div
                    key={alert.id}
                    className="rounded-lg p-3"
                    style={{ backgroundColor: '#1A1A1A', borderLeft: `3px solid ${alert.severity === 'CRITICAL' ? '#EF4444' : alert.severity === 'HIGH' ? '#F97316' : '#F59E0B'}` }}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-bold text-white">{alert.title}</span>
                    </div>
                    <p className="text-xs" style={{ color: '#A3A3A3' }}>{alert.description}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === 'campaigns' && (
        <div className="rounded-xl overflow-hidden" style={{ backgroundColor: '#111111', border: '1px solid #2A2A2A' }}>
          <table className="w-full">
            <thead>
              <tr style={{ backgroundColor: '#0A0A0A', borderBottom: '1px solid #2A2A2A' }}>
                <SortableHeader label="Campaign" field="name" />
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider" style={{ color: '#737373' }}>Status</th>
                <SortableHeader label="Budget" field="budget" />
                <SortableHeader label="Spend" field="spend" />
                <SortableHeader label="Impressions" field="impressions" />
                <SortableHeader label="CPM" field="cpm" />
                <SortableHeader label="CTR %" field="ctr" />
                <SortableHeader label="Leads" field="leads" />
                <SortableHeader label="CPL" field="cpl" />
                <SortableHeader label="Score" field="score" />
              </tr>
            </thead>
            <tbody>
              {sortedCampaigns.map((camp, i) => (
                <tr key={camp.id} style={{ backgroundColor: i % 2 === 0 ? '#111111' : '#0A0A0A', borderBottom: '1px solid #1A1A1A' }}
                  className="hover:bg-zinc-800 transition-colors">
                  <td className="px-4 py-3 text-sm font-medium text-white">{camp.name}</td>
                  <td className="px-4 py-3">
                    <span
                      className="text-xs px-2 py-1 rounded-full font-semibold"
                      style={{
                        backgroundColor: camp.status === 'Active' ? '#14532D' : '#1C1C1C',
                        color: camp.status === 'Active' ? '#22C55E' : '#737373'
                      }}
                    >{camp.status}</span>
                  </td>
                  <td className="px-4 py-3 text-sm" style={{ color: '#A3A3A3' }}>${camp.budget.toLocaleString()}</td>
                  <td className="px-4 py-3 text-sm text-white">${camp.spend.toLocaleString()}</td>
                  <td className="px-4 py-3 text-sm" style={{ color: '#A3A3A3' }}>{camp.impressions.toLocaleString()}</td>
                  <td className="px-4 py-3 text-sm" style={{ color: '#A3A3A3' }}>${camp.cpm.toFixed(2)}</td>
                  <td className="px-4 py-3 text-sm" style={{ color: camp.ctr > 2 ? '#22C55E' : '#A3A3A3' }}>{camp.ctr}%</td>
                  <td className="px-4 py-3 text-sm text-white">{camp.leads}</td>
                  <td className="px-4 py-3 text-sm" style={{ color: camp.cpl > client.benchmarkCPL ? '#EF4444' : '#22C55E' }}>
                    {camp.cpl > 0 ? `$${camp.cpl.toFixed(0)}` : '—'}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className="text-xs font-bold px-2 py-1 rounded-full"
                      style={{ backgroundColor: `${scoreColor(camp.score)}20`, color: scoreColor(camp.score) }}
                    >{camp.score}/10</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'adsets' && (
        <div className="rounded-xl overflow-hidden" style={{ backgroundColor: '#111111', border: '1px solid #2A2A2A' }}>
          <table className="w-full">
            <thead>
              <tr style={{ backgroundColor: '#0A0A0A', borderBottom: '1px solid #2A2A2A' }}>
                <SortableHeader label="Ad Set" field="name" />
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider" style={{ color: '#737373' }}>Audience</th>
                <SortableHeader label="Budget" field="budget" />
                <SortableHeader label="Spend" field="spend" />
                <SortableHeader label="Reach" field="reach" />
                <SortableHeader label="Frequency" field="frequency" />
                <SortableHeader label="CPL" field="cpl" />
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider" style={{ color: '#737373' }}>Budget Use</th>
              </tr>
            </thead>
            <tbody>
              {sortedAdSets.map((adSet, i) => (
                <tr key={adSet.id} style={{ backgroundColor: i % 2 === 0 ? '#111111' : '#0A0A0A', borderBottom: '1px solid #1A1A1A' }}
                  className="hover:bg-zinc-800 transition-colors">
                  <td className="px-4 py-3 text-sm font-medium text-white">{adSet.name}</td>
                  <td className="px-4 py-3 text-xs" style={{ color: '#A3A3A3' }}>{adSet.audience}</td>
                  <td className="px-4 py-3 text-sm" style={{ color: '#A3A3A3' }}>${adSet.budget.toLocaleString()}</td>
                  <td className="px-4 py-3 text-sm text-white">${adSet.spend.toLocaleString()}</td>
                  <td className="px-4 py-3 text-sm" style={{ color: '#A3A3A3' }}>{adSet.reach.toLocaleString()}</td>
                  <td className="px-4 py-3 text-sm">
                    <span style={{ color: adSet.frequency > 3.5 ? '#EF4444' : '#A3A3A3' }}>
                      {adSet.frequency} {adSet.frequency > 3.5 && '⚠'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm" style={{ color: adSet.cpl > client.benchmarkCPL ? '#EF4444' : '#22C55E' }}>${adSet.cpl}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 rounded-full h-1.5" style={{ backgroundColor: '#2A2A2A' }}>
                        <div
                          className="h-1.5 rounded-full"
                          style={{ width: `${adSet.budgetUtilization}%`, backgroundColor: adSet.budgetUtilization > 95 ? '#EF4444' : '#D4AF37' }}
                        />
                      </div>
                      <span className="text-xs" style={{ color: '#A3A3A3' }}>{adSet.budgetUtilization}%</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'ads' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {client.ads.map(ad => {
            const sparkData = ad.scoreHistory.map((s, i) => ({ i, s }));
            const trend = ad.scoreHistory[ad.scoreHistory.length - 1] - ad.scoreHistory[0];
            return (
              <div key={ad.id} className="card-hover rounded-xl overflow-hidden" style={{ backgroundColor: '#111111', border: '1px solid #2A2A2A' }}>
                {/* Thumbnail */}
                <div className="h-36 flex items-center justify-center relative" style={{ backgroundColor: '#000' }}>
                  <Image size={32} style={{ color: '#2A2A2A' }} />
                  <div className="absolute top-2 left-2">
                    <span className="text-xs px-2 py-1 rounded" style={{ backgroundColor: '#1A1A1A', color: '#A3A3A3' }}>{ad.format}</span>
                  </div>
                  <div className="absolute top-2 right-2">
                    <span
                      className="text-xs font-bold px-2 py-1 rounded"
                      style={{ backgroundColor: `${scoreColor(ad.performanceScore)}20`, color: scoreColor(ad.performanceScore) }}
                    >{ad.performanceScore}/10</span>
                  </div>
                  {/* Status badge bottom */}
                  <div className="absolute bottom-2 left-2">
                    <span className="text-xs px-1.5 py-0.5 rounded font-medium"
                      style={{ backgroundColor: ad.status === 'Active' ? '#14532D' : '#1C1C1C', color: ad.status === 'Active' ? '#22C55E' : '#737373' }}>
                      {ad.status}
                    </span>
                  </div>
                </div>
                <div className="p-4">
                  <div className="font-medium text-white text-sm mb-0.5 truncate">{ad.name}</div>
                  <div className="text-xs mb-3 truncate" style={{ color: '#737373' }}>{ad.headline}</div>

                  {/* Score Sparkline */}
                  <div className="flex items-center gap-2 mb-3 p-2 rounded-lg" style={{ backgroundColor: '#1A1A1A' }}>
                    <div>
                      <div className="text-xs" style={{ color: '#737373' }}>Score trend</div>
                      <div className="text-xs font-semibold" style={{ color: trend > 0 ? '#22C55E' : trend < 0 ? '#EF4444' : '#737373' }}>
                        {trend > 0 ? `+${trend}` : trend} (14d)
                      </div>
                    </div>
                    <div style={{ flex: 1, height: 32 }}>
                      <LineChart width={110} height={32} data={sparkData}>
                        <Line type="monotone" dataKey="s" stroke={scoreColor(ad.performanceScore)} strokeWidth={1.5} dot={false} />
                      </LineChart>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <div className="text-center">
                      <div className="text-xs" style={{ color: '#737373' }}>CTR</div>
                      <div className="text-sm font-semibold" style={{ color: ad.ctr > 2 ? '#22C55E' : '#A3A3A3' }}>{ad.ctr}%</div>
                    </div>
                    <div className="text-center">
                      <div className="text-xs" style={{ color: '#737373' }}>CPL</div>
                      <div className="text-sm font-semibold" style={{ color: ad.cpl > client.benchmarkCPL ? '#EF4444' : '#22C55E' }}>
                        {ad.cpl > 0 ? `$${ad.cpl}` : '—'}
                      </div>
                    </div>
                    <div className="text-center">
                      <div className="text-xs" style={{ color: '#737373' }}>Freq</div>
                      <div className="text-sm font-semibold" style={{ color: ad.frequency > 3.5 ? '#EF4444' : '#A3A3A3' }}>{ad.frequency}</div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {activeTab === 'creatives' && (
        <div>
          <div className="flex items-center gap-3 mb-4">
            <span className="text-sm" style={{ color: '#737373' }}>All creative assets for this account</span>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {client.ads.map(ad => (
              <div key={ad.id} className="card-hover rounded-xl overflow-hidden relative" style={{ backgroundColor: '#111111', border: '1px solid #2A2A2A' }}>
                <div className="h-44 flex items-center justify-center relative" style={{ backgroundColor: '#000' }}>
                  {ad.format === 'Video' ? <Play size={28} style={{ color: '#2A2A2A' }} /> : <Image size={28} style={{ color: '#2A2A2A' }} />}
                  <div className="absolute top-2 right-2">
                    <span
                      className="text-xs font-bold px-2 py-1 rounded"
                      style={{ backgroundColor: `${scoreColor(ad.performanceScore)}20`, color: scoreColor(ad.performanceScore) }}
                    >{ad.performanceScore}</span>
                  </div>
                  <div className="absolute bottom-2 left-2 flex gap-1">
                    <span className="text-xs px-1.5 py-0.5 rounded" style={{ backgroundColor: '#1A1A1A', color: '#A3A3A3' }}>{ad.format}</span>
                    <span
                      className="text-xs px-1.5 py-0.5 rounded"
                      style={{
                        backgroundColor: ad.status === 'Active' ? '#14532D' : '#1C1C1C',
                        color: ad.status === 'Active' ? '#22C55E' : '#737373'
                      }}
                    >{ad.status}</span>
                  </div>
                </div>
                <div className="p-3">
                  <div className="text-sm font-medium text-white truncate">{ad.name}</div>
                  <div className="text-xs mt-1" style={{ color: '#737373' }}>{ad.impressions.toLocaleString()} impressions</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'research' && (
        <div className="space-y-6">
          {/* Competitor Table */}
          <div className="rounded-xl overflow-hidden" style={{ backgroundColor: '#111111', border: '1px solid #2A2A2A' }}>
            <div className="px-5 py-4 border-b" style={{ borderColor: '#2A2A2A' }}>
              <h3 className="text-base font-semibold text-white">Active Competitors in Market</h3>
            </div>
            <table className="w-full">
              <thead>
                <tr style={{ backgroundColor: '#0A0A0A', borderBottom: '1px solid #2A2A2A' }}>
                  {['Competitor', 'Est. Spend', 'Active Ads', 'Top Offer', 'Review Score', 'Sentiment'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider" style={{ color: '#737373' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {client.marketResearch.competitors.map((comp, i) => (
                  <tr key={comp.id} style={{ backgroundColor: i % 2 === 0 ? '#111111' : '#0A0A0A', borderBottom: '1px solid #1A1A1A' }}
                    className="hover:bg-zinc-800 transition-colors">
                    <td className="px-4 py-3 text-sm font-medium text-white">{comp.name}</td>
                    <td className="px-4 py-3 text-sm" style={{ color: '#A3A3A3' }}>{comp.estimatedSpendRange}</td>
                    <td className="px-4 py-3 text-sm text-white">{comp.activeAds}</td>
                    <td className="px-4 py-3 text-sm" style={{ color: '#A3A3A3' }}>{comp.topOffer}</td>
                    <td className="px-4 py-3 text-sm" style={{ color: comp.reviewScore >= 4.5 ? '#22C55E' : comp.reviewScore >= 3.5 ? '#F59E0B' : '#EF4444' }}>
                      ★ {comp.reviewScore} <span style={{ color: '#737373' }}>({comp.reviewCount})</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-xs px-2 py-0.5 rounded-full font-semibold"
                        style={{
                          backgroundColor: comp.sentiment === 'positive' ? '#14532D' : comp.sentiment === 'neutral' ? '#1C1C1C' : '#450A0A',
                          color: comp.sentiment === 'positive' ? '#22C55E' : comp.sentiment === 'neutral' ? '#A3A3A3' : '#EF4444'
                        }}>
                        {comp.sentiment}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* 4 Visuals Grid */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

            {/* Visual 1 — Radar Chart */}
            <div className="rounded-xl p-5" style={{ backgroundColor: '#111111', border: '1px solid #2A2A2A' }}>
              <h3 className="text-base font-semibold text-white mb-1">Ad Messaging Strategy Radar</h3>
              <p className="text-xs mb-4" style={{ color: '#737373' }}>Competitive positioning across 6 dimensions</p>
              <ResponsiveContainer width="100%" height={260}>
                <RadarChart data={client.marketResearch.radarData}>
                  <PolarGrid stroke="#2A2A2A" />
                  <PolarAngleAxis dataKey="subject" tick={{ fill: '#737373', fontSize: 10 }} />
                  <Radar name={client.name} dataKey={client.name} stroke="#D4AF37" fill="#D4AF37" fillOpacity={0.2} strokeWidth={2} />
                  <Radar name="HomeStars Windows" dataKey="HomeStars Windows" stroke="#6B7280" fill="#6B7280" fillOpacity={0.1} strokeWidth={1} />
                  <Radar name="ClearView Solutions" dataKey="ClearView Solutions" stroke="#9CA3AF" fill="#9CA3AF" fillOpacity={0.05} strokeWidth={1} />
                  <Legend wrapperStyle={{ fontSize: '11px', color: '#A3A3A3' }} />
                  <Tooltip contentStyle={{ backgroundColor: '#1A1A1A', border: '1px solid #2A2A2A', color: '#fff' }} />
                </RadarChart>
              </ResponsiveContainer>
              <p className="text-xs italic mt-2" style={{ color: '#D4AF37' }}>
                AI Insight: {client.name} leads on Guarantee Messaging. Consider boosting Financing Offers to counter competitors.
              </p>
            </div>

            {/* Visual 2 — Ad Volume Timeline */}
            <div className="rounded-xl p-5" style={{ backgroundColor: '#111111', border: '1px solid #2A2A2A' }}>
              <h3 className="text-base font-semibold text-white mb-1">Ad Volume Over Past 30 Days</h3>
              <p className="text-xs mb-4" style={{ color: '#737373' }}>Weekly active ad count vs competitors</p>
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={client.marketResearch.adVolumeData} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1A1A1A" />
                  <XAxis dataKey="week" tick={{ fill: '#737373', fontSize: 11 }} axisLine={{ stroke: '#2A2A2A' }} tickLine={false} />
                  <YAxis tick={{ fill: '#737373', fontSize: 11 }} axisLine={{ stroke: '#2A2A2A' }} tickLine={false} />
                  <Tooltip contentStyle={{ backgroundColor: '#1A1A1A', border: '1px solid #2A2A2A', borderRadius: '8px', color: '#fff' }} />
                  <Legend wrapperStyle={{ fontSize: '11px', color: '#A3A3A3' }} />
                  <Bar dataKey={client.name} fill="#D4AF37" radius={[2, 2, 0, 0]} />
                  <Bar dataKey="HomeStars Windows" fill="#6B7280" radius={[2, 2, 0, 0]} />
                  <Bar dataKey="ClearView Solutions" fill="#9CA3AF" radius={[2, 2, 0, 0]} />
                  <Bar dataKey="Budget Window Pros" fill="#4B5563" radius={[2, 2, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
              <p className="text-xs italic mt-2" style={{ color: '#D4AF37' }}>
                AI Insight: ClearView Solutions runs 60-70% more ads than average — monitor for new offer angles.
              </p>
            </div>

            {/* Visual 3 — Messaging Matrix */}
            <div className="rounded-xl p-5" style={{ backgroundColor: '#111111', border: '1px solid #2A2A2A' }}>
              <h3 className="text-base font-semibold text-white mb-1">Offer Messaging Matrix</h3>
              <p className="text-xs mb-4" style={{ color: '#737373' }}>Positioning by price/value and urgency/trust</p>
              <MessagingMatrix data={client.marketResearch.messagingMatrix} />
              <p className="text-xs italic mt-2" style={{ color: '#D4AF37' }}>
                AI Insight: Opportunity in the Value + Trust quadrant — lean into warranties and social proof.
              </p>
            </div>

            {/* Visual 4 — Review Sentiment */}
            <div className="rounded-xl p-5" style={{ backgroundColor: '#111111', border: '1px solid #2A2A2A' }}>
              <h3 className="text-base font-semibold text-white mb-1">Review Sentiment Analysis</h3>
              <p className="text-xs mb-4" style={{ color: '#737373' }}>Star ratings and keyword themes from customer reviews</p>
              <SentimentBars data={client.marketResearch.sentimentData} />
              <p className="text-xs italic mt-2" style={{ color: '#D4AF37' }}>
                AI Insight: Highlight "professional" and "on time" in ad copy — your strongest review keywords.
              </p>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'recommendations' && (
        <div className="space-y-4">
          {client.recommendations.map(rec => (
            <div
              key={rec.id}
              className="rounded-xl p-5"
              style={{ backgroundColor: '#111111', border: '1px solid #2A2A2A' }}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3 mb-2">
                  <span
                    className="text-xs font-bold px-2 py-1 rounded-full"
                    style={{
                      backgroundColor: rec.priority === 'CRITICAL' ? '#450A0A' : rec.priority === 'HIGH' ? '#450A0A' : rec.priority === 'MEDIUM' ? '#451A03' : '#0C1A0C',
                      color: rec.priority === 'CRITICAL' ? '#FF6B6B' : rec.priority === 'HIGH' ? '#EF4444' : rec.priority === 'MEDIUM' ? '#F59E0B' : '#22C55E',
                      border: rec.priority === 'CRITICAL' ? '1px solid #EF4444' : 'none',
                      animation: rec.priority === 'CRITICAL' ? 'pulse-red 2s infinite' : 'none',
                    }}
                  >{rec.priority}</span>
                  <span className="text-xs px-2 py-1 rounded-full" style={{ backgroundColor: '#1A1A1A', color: '#A3A3A3' }}>{rec.category}</span>
                </div>
                <button
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold transition-all hover:opacity-90"
                  style={{ backgroundColor: '#D4AF37', color: '#000' }}
                >
                  Take Action
                </button>
              </div>
              <h4 className="text-base font-semibold text-white mb-2">{rec.title}</h4>
              <p className="text-sm mb-3" style={{ color: '#A3A3A3' }}>{rec.description}</p>
              <div className="flex items-center gap-2">
                <CheckCircle size={14} style={{ color: '#22C55E' }} />
                <span className="text-xs font-medium" style={{ color: '#22C55E' }}>{rec.expectedImpact}</span>
              </div>
            </div>
          ))}
          {client.recommendations.length === 0 && (
            <div className="text-center py-12" style={{ color: '#737373' }}>No recommendations available.</div>
          )}
        </div>
      )}
    </div>
  );
}
