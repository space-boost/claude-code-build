import { useState, useMemo } from 'react';
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import { clients, generateTimeSeries } from '../../data/mockData';

type SortKey = 'name' | 'spend' | 'leads' | 'cpl' | 'ctr' | 'impressions' | 'score';

export default function CampaignPerformance() {
  const [selectedClient, setSelectedClient] = useState('all');
  const [dateRange, setDateRange] = useState('30');
  const [sortKey, setSortKey] = useState<SortKey>('spend');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');

  const allCampaigns = useMemo(() => {
    const base = selectedClient === 'all'
      ? clients.flatMap(c => c.campaigns.map(camp => ({ ...camp, clientName: c.name })))
      : clients.find(c => c.id === selectedClient)?.campaigns.map(camp => ({
          ...camp,
          clientName: clients.find(c => c.id === selectedClient)?.name || ''
        })) || [];
    return [...base].sort((a, b) => {
      const av = a[sortKey as keyof typeof a] as number | string;
      const bv = b[sortKey as keyof typeof b] as number | string;
      if (typeof av === 'number' && typeof bv === 'number') return sortDir === 'asc' ? av - bv : bv - av;
      return sortDir === 'asc' ? String(av).localeCompare(String(bv)) : String(bv).localeCompare(String(av));
    });
  }, [selectedClient, sortKey, sortDir]);

  const barData = allCampaigns.slice(0, 8).map(c => ({
    name: c.name.substring(0, 20) + (c.name.length > 20 ? '...' : ''),
    spend: c.spend,
    leads: c.leads,
  }));

  const timeSeries = generateTimeSeries(parseInt(dateRange)).map(d => ({
    ...d,
    date: new Date(d.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  }));

  const handleSort = (key: SortKey) => {
    if (sortKey === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortKey(key); setSortDir('desc'); }
  };

  const Th = ({ label, field }: { label: string; field: SortKey }) => (
    <th
      className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider cursor-pointer hover:text-white transition-colors"
      style={{ color: sortKey === field ? '#D4AF37' : '#737373' }}
      onClick={() => handleSort(field)}
    >
      {label} {sortKey === field ? (sortDir === 'asc' ? '↑' : '↓') : ''}
    </th>
  );

  const totalSpend = allCampaigns.reduce((s, c) => s + c.spend, 0);
  const totalLeads = allCampaigns.reduce((s, c) => s + c.leads, 0);
  const avgCPL = totalLeads > 0 ? Math.round(totalSpend / totalLeads) : 0;

  return (
    <div className="p-6 min-h-full animate-fade-in">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Campaign Performance</h1>
        <p className="text-sm mt-1" style={{ color: '#737373' }}>Analyze campaign results across all accounts</p>
      </div>

      {/* Filters */}
      <div className="flex gap-3 mb-6 flex-wrap">
        <select
          value={selectedClient}
          onChange={e => setSelectedClient(e.target.value)}
          className="px-4 py-2 rounded-lg text-sm"
          style={{ backgroundColor: '#111111', border: '1px solid #2A2A2A', color: '#fff' }}
        >
          <option value="all">All Accounts</option>
          {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <div className="flex gap-1">
          {['7', '14', '30', '60', '90'].map(d => (
            <button
              key={d}
              onClick={() => setDateRange(d)}
              className="px-3 py-2 rounded-lg text-sm font-medium transition-all"
              style={{
                backgroundColor: dateRange === d ? '#D4AF37' : '#111111',
                color: dateRange === d ? '#000' : '#A3A3A3',
                border: `1px solid ${dateRange === d ? '#D4AF37' : '#2A2A2A'}`
              }}
            >{d}d</button>
          ))}
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {[
          { label: 'Total Spend', value: `$${(totalSpend / 1000).toFixed(1)}k`, color: '#D4AF37' },
          { label: 'Total Leads', value: `${totalLeads}`, color: '#22C55E' },
          { label: 'Avg CPL', value: `$${avgCPL}`, color: avgCPL > 75 ? '#EF4444' : '#22C55E' },
        ].map(kpi => (
          <div key={kpi.label} className="rounded-xl p-4" style={{ backgroundColor: '#111111', border: '1px solid #2A2A2A' }}>
            <div className="text-xs uppercase tracking-wider mb-1" style={{ color: '#737373' }}>{kpi.label}</div>
            <div className="text-2xl font-bold" style={{ color: kpi.color }}>{kpi.value}</div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 mb-6">
        <div className="rounded-xl p-5" style={{ backgroundColor: '#111111', border: '1px solid #2A2A2A' }}>
          <h3 className="text-base font-semibold text-white mb-4">Spend by Campaign</h3>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={barData} margin={{ top: 5, right: 5, left: -20, bottom: 60 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1A1A1A" />
              <XAxis dataKey="name" tick={{ fill: '#737373', fontSize: 10 }} angle={-35} textAnchor="end" axisLine={{ stroke: '#2A2A2A' }} tickLine={false} />
              <YAxis tick={{ fill: '#737373', fontSize: 11 }} axisLine={{ stroke: '#2A2A2A' }} tickLine={false} />
              <Tooltip contentStyle={{ backgroundColor: '#1A1A1A', border: '1px solid #2A2A2A', borderRadius: '8px', color: '#fff' }} />
              <Legend wrapperStyle={{ fontSize: '12px', color: '#A3A3A3' }} />
              <Bar dataKey="spend" name="Spend ($)" fill="#D4AF37" radius={[4, 4, 0, 0]} />
              <Bar dataKey="leads" name="Leads" fill="#22C55E" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="rounded-xl p-5" style={{ backgroundColor: '#111111', border: '1px solid #2A2A2A' }}>
          <h3 className="text-base font-semibold text-white mb-4">CPL Trend</h3>
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={timeSeries} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1A1A1A" />
              <XAxis dataKey="date" tick={{ fill: '#737373', fontSize: 11 }} interval={Math.floor(timeSeries.length / 6)} axisLine={{ stroke: '#2A2A2A' }} tickLine={false} />
              <YAxis tick={{ fill: '#737373', fontSize: 11 }} axisLine={{ stroke: '#2A2A2A' }} tickLine={false} />
              <Tooltip contentStyle={{ backgroundColor: '#1A1A1A', border: '1px solid #2A2A2A', borderRadius: '8px', color: '#fff' }} />
              <Legend wrapperStyle={{ fontSize: '12px', color: '#A3A3A3' }} />
              <Line type="monotone" dataKey="cpl" name="CPL ($)" stroke="#D4AF37" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="leads" name="Leads" stroke="#22C55E" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-xl overflow-hidden" style={{ backgroundColor: '#111111', border: '1px solid #2A2A2A' }}>
        <div className="px-5 py-4 border-b flex items-center justify-between" style={{ borderColor: '#2A2A2A' }}>
          <h3 className="text-base font-semibold text-white">All Campaigns</h3>
          <span className="text-sm" style={{ color: '#737373' }}>{allCampaigns.length} campaigns</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr style={{ backgroundColor: '#0A0A0A', borderBottom: '1px solid #2A2A2A' }}>
                <Th label="Campaign" field="name" />
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider" style={{ color: '#737373' }}>Account</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider" style={{ color: '#737373' }}>Status</th>
                <Th label="Spend" field="spend" />
                <Th label="Impressions" field="impressions" />
                <Th label="CTR %" field="ctr" />
                <Th label="Leads" field="leads" />
                <Th label="CPL" field="cpl" />
                <Th label="Score" field="score" />
              </tr>
            </thead>
            <tbody>
              {allCampaigns.map((camp, i) => (
                <tr key={camp.id} style={{ backgroundColor: i % 2 === 0 ? '#111111' : '#0A0A0A', borderBottom: '1px solid #1A1A1A' }}
                  className="hover:bg-zinc-800 transition-colors">
                  <td className="px-4 py-3 text-sm font-medium text-white">{camp.name}</td>
                  <td className="px-4 py-3 text-xs" style={{ color: '#A3A3A3' }}>{(camp as typeof camp & { clientName: string }).clientName}</td>
                  <td className="px-4 py-3">
                    <span className="text-xs px-2 py-1 rounded-full font-semibold"
                      style={{ backgroundColor: camp.status === 'Active' ? '#14532D' : '#1C1C1C', color: camp.status === 'Active' ? '#22C55E' : '#737373' }}>
                      {camp.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-white">${camp.spend.toLocaleString()}</td>
                  <td className="px-4 py-3 text-sm" style={{ color: '#A3A3A3' }}>{camp.impressions.toLocaleString()}</td>
                  <td className="px-4 py-3 text-sm" style={{ color: camp.ctr > 2 ? '#22C55E' : '#A3A3A3' }}>{camp.ctr}%</td>
                  <td className="px-4 py-3 text-sm text-white">{camp.leads}</td>
                  <td className="px-4 py-3 text-sm" style={{ color: camp.cpl > 75 ? '#EF4444' : camp.cpl > 0 ? '#22C55E' : '#737373' }}>
                    {camp.cpl > 0 ? `$${camp.cpl.toFixed(0)}` : '—'}
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-xs font-bold px-2 py-1 rounded-full"
                      style={{
                        backgroundColor: `${camp.score >= 8 ? '#22C55E' : camp.score >= 6 ? '#3B82F6' : camp.score >= 4 ? '#F59E0B' : '#EF4444'}20`,
                        color: camp.score >= 8 ? '#22C55E' : camp.score >= 6 ? '#3B82F6' : camp.score >= 4 ? '#F59E0B' : '#EF4444'
                      }}>{camp.score}/10</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
