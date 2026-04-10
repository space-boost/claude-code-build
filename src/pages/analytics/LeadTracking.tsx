import { useMemo } from 'react';
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';
import { generateTimeSeries, clients } from '../../data/mockData';

export default function LeadTracking() {
  const timeSeries = useMemo(() => generateTimeSeries(30).map(d => ({
    date: new Date(d.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    leads: d.leads,
    cpl: d.cpl,
    spend: d.spend
  })), []);

  const sourceData = [
    { name: 'Facebook Feed', value: 52, color: '#D4AF37' },
    { name: 'Instagram Feed', value: 21, color: '#F0C040' },
    { name: 'Facebook Stories', value: 12, color: '#B8860B' },
    { name: 'Instagram Stories', value: 9, color: '#6B7280' },
    { name: 'Facebook Reels', value: 6, color: '#4B5563' },
  ];

  const campaignLeads = clients.flatMap(c =>
    c.campaigns.map(camp => ({
      campaign: camp.name.substring(0, 24),
      client: c.name,
      leads: camp.leads,
      cpl: camp.cpl,
      trend: camp.cpl > 0 ? (camp.cpl < 75 ? 'down' : 'up') : 'neutral'
    }))
  ).sort((a, b) => b.leads - a.leads);

  const totalLeads = timeSeries.reduce((s, d) => s + d.leads, 0);
  const avgCPL = Math.round(timeSeries.reduce((s, d) => s + d.cpl, 0) / timeSeries.length);

  return (
    <div className="p-6 min-h-full animate-fade-in">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Lead Tracking</h1>
        <p className="text-sm mt-1" style={{ color: '#737373' }}>Lead volume, CPL trends, and source breakdown</p>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {[
          { label: 'Total Leads (30d)', value: totalLeads.toString(), color: '#22C55E' },
          { label: 'Avg CPL (30d)', value: `$${avgCPL}`, color: avgCPL > 75 ? '#EF4444' : '#22C55E' },
          { label: 'Best Day', value: `${Math.max(...timeSeries.map(d => d.leads))} leads`, color: '#D4AF37' },
        ].map(kpi => (
          <div key={kpi.label} className="rounded-xl p-4" style={{ backgroundColor: '#111111', border: '1px solid #2A2A2A' }}>
            <div className="text-xs uppercase tracking-wider mb-1" style={{ color: '#737373' }}>{kpi.label}</div>
            <div className="text-2xl font-bold" style={{ color: kpi.color }}>{kpi.value}</div>
          </div>
        ))}
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 mb-6">
        <div className="rounded-xl p-5" style={{ backgroundColor: '#111111', border: '1px solid #2A2A2A' }}>
          <h3 className="text-base font-semibold text-white mb-4">Daily Lead Volume (30 Days)</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={timeSeries} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1A1A1A" />
              <XAxis dataKey="date" tick={{ fill: '#737373', fontSize: 10 }} interval={4} axisLine={{ stroke: '#2A2A2A' }} tickLine={false} />
              <YAxis tick={{ fill: '#737373', fontSize: 11 }} axisLine={{ stroke: '#2A2A2A' }} tickLine={false} />
              <Tooltip contentStyle={{ backgroundColor: '#1A1A1A', border: '1px solid #2A2A2A', borderRadius: '8px', color: '#fff' }} />
              <Bar dataKey="leads" name="Leads" fill="#D4AF37" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="rounded-xl p-5" style={{ backgroundColor: '#111111', border: '1px solid #2A2A2A' }}>
          <h3 className="text-base font-semibold text-white mb-4">CPL Trend (30 Days)</h3>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={timeSeries} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1A1A1A" />
              <XAxis dataKey="date" tick={{ fill: '#737373', fontSize: 10 }} interval={4} axisLine={{ stroke: '#2A2A2A' }} tickLine={false} />
              <YAxis tick={{ fill: '#737373', fontSize: 11 }} axisLine={{ stroke: '#2A2A2A' }} tickLine={false} />
              <Tooltip contentStyle={{ backgroundColor: '#1A1A1A', border: '1px solid #2A2A2A', borderRadius: '8px', color: '#fff' }} />
              <Line type="monotone" dataKey="cpl" name="CPL ($)" stroke="#D4AF37" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Pie Chart + Table */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <div className="rounded-xl p-5" style={{ backgroundColor: '#111111', border: '1px solid #2A2A2A' }}>
          <h3 className="text-base font-semibold text-white mb-4">Lead Source Breakdown</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={sourceData} cx="50%" cy="50%" outerRadius={80} dataKey="value" label={({ value }) => `${value}%`}>
                {sourceData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
              </Pie>
              <Tooltip contentStyle={{ backgroundColor: '#1A1A1A', border: '1px solid #2A2A2A', borderRadius: '8px', color: '#fff' }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="mt-3 space-y-1">
            {sourceData.map(s => (
              <div key={s.name} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: s.color, display: 'inline-block' }} />
                  <span style={{ color: '#A3A3A3' }}>{s.name}</span>
                </div>
                <span className="font-semibold text-white">{s.value}%</span>
              </div>
            ))}
          </div>
        </div>

        <div className="xl:col-span-2 rounded-xl overflow-hidden" style={{ backgroundColor: '#111111', border: '1px solid #2A2A2A' }}>
          <div className="px-5 py-4 border-b" style={{ borderColor: '#2A2A2A' }}>
            <h3 className="text-base font-semibold text-white">Leads by Campaign</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr style={{ backgroundColor: '#0A0A0A', borderBottom: '1px solid #2A2A2A' }}>
                  {['Campaign', 'Account', 'Leads', 'CPL', 'Trend'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider" style={{ color: '#737373' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {campaignLeads.slice(0, 10).map((row, i) => (
                  <tr key={i} style={{ backgroundColor: i % 2 === 0 ? '#111111' : '#0A0A0A', borderBottom: '1px solid #1A1A1A' }}
                    className="hover:bg-zinc-800 transition-colors">
                    <td className="px-4 py-3 text-sm font-medium text-white">{row.campaign}</td>
                    <td className="px-4 py-3 text-xs" style={{ color: '#A3A3A3' }}>{row.client}</td>
                    <td className="px-4 py-3 text-sm font-semibold text-white">{row.leads}</td>
                    <td className="px-4 py-3 text-sm" style={{ color: row.cpl > 75 ? '#EF4444' : row.cpl > 0 ? '#22C55E' : '#737373' }}>
                      {row.cpl > 0 ? `$${row.cpl.toFixed(0)}` : '—'}
                    </td>
                    <td className="px-4 py-3">
                      <span style={{ color: row.trend === 'down' ? '#22C55E' : row.trend === 'up' ? '#EF4444' : '#737373', fontSize: '18px' }}>
                        {row.trend === 'down' ? '↓' : row.trend === 'up' ? '↑' : '→'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
