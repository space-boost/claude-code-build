import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Map, Home, Users, TrendingUp } from 'lucide-react';
import { clients } from '../../data/mockData';
import { useState } from 'react';

const serviceAreaStats = {
  'client-1': { city: 'Dallas, TX', population: '1.3M', medianHomeValue: '$312,000', homeownerPct: 46, competitorDensity: 'Medium', radius: '25 mi' },
  'client-2': { city: 'Miami, FL', population: '470K', medianHomeValue: '$598,000', homeownerPct: 31, competitorDensity: 'High', radius: '20 mi' },
  'client-3': { city: 'Chicago, IL', population: '2.7M', medianHomeValue: '$285,000', homeownerPct: 44, competitorDensity: 'High', radius: '30 mi' },
  'client-4': { city: 'Phoenix, AZ', population: '1.6M', medianHomeValue: '$378,000', homeownerPct: 55, competitorDensity: 'Medium', radius: '35 mi' },
  'client-5': { city: 'Boston, MA', population: '695K', medianHomeValue: '$685,000', homeownerPct: 34, competitorDensity: 'Medium', radius: '20 mi' },
  'client-6': { city: 'Seattle, WA', population: '749K', medianHomeValue: '$812,000', homeownerPct: 46, competitorDensity: 'Low', radius: '25 mi' },
};

const demographicData = [
  { age: '25-34', pct: 18, color: '#D4AF37' },
  { age: '35-44', pct: 26, color: '#F0C040' },
  { age: '45-54', pct: 24, color: '#B8860B' },
  { age: '55-64', pct: 18, color: '#9CA3AF' },
  { age: '65+', pct: 14, color: '#6B7280' },
];

const incomeData = [
  { range: '<$50k', pct: 12 },
  { range: '$50-75k', pct: 21 },
  { range: '$75-100k', pct: 24 },
  { range: '$100-150k', pct: 22 },
  { range: '$150k+', pct: 21 },
];

export default function ServiceAreaAnalysis() {
  const [selectedClient, setSelectedClient] = useState(clients[0].id);
  const stats = serviceAreaStats[selectedClient as keyof typeof serviceAreaStats] || serviceAreaStats['client-1'];

  return (
    <div className="p-6 min-h-full animate-fade-in">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Service Area Analysis</h1>
        <p className="text-sm mt-1" style={{ color: '#737373' }}>Market demographics and competitive density by service area</p>
      </div>

      <div className="flex gap-3 mb-6">
        <select
          value={selectedClient}
          onChange={e => setSelectedClient(e.target.value)}
          className="px-4 py-2 rounded-lg text-sm"
          style={{ backgroundColor: '#111111', border: '1px solid #2A2A2A', color: '#fff' }}
        >
          {clients.map(c => <option key={c.id} value={c.id}>{c.name} — {c.location}</option>)}
        </select>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Map Placeholder */}
        <div className="xl:col-span-2 rounded-xl overflow-hidden" style={{ backgroundColor: '#111111', border: '1px solid #2A2A2A' }}>
          <div
            className="h-80 flex flex-col items-center justify-center gap-3"
            style={{ backgroundColor: '#0A0A0A' }}
          >
            <Map size={48} style={{ color: '#2A2A2A' }} />
            <p className="text-base font-semibold" style={{ color: '#2A2A2A' }}>Map View — Google Maps Integration</p>
            <p className="text-sm" style={{ color: '#1A1A1A' }}>Service radius: {stats.radius} around {stats.city}</p>
            <div
              className="mt-2 px-4 py-2 rounded-lg text-sm font-medium"
              style={{ border: '1px solid #2A2A2A', color: '#737373' }}
            >
              Connect Google Maps API in Settings → Integrations
            </div>
          </div>
          <div className="p-4 border-t" style={{ borderColor: '#2A2A2A' }}>
            <div className="grid grid-cols-4 gap-4">
              {[
                { label: 'Service Radius', value: stats.radius, icon: <Map size={16} style={{ color: '#D4AF37' }} /> },
                { label: 'Coverage City', value: stats.city, icon: <Home size={16} style={{ color: '#D4AF37' }} /> },
                { label: 'Competitor Density', value: stats.competitorDensity, icon: <TrendingUp size={16} style={{ color: '#F59E0B' }} /> },
                { label: 'Homeowner Rate', value: `${stats.homeownerPct}%`, icon: <Users size={16} style={{ color: '#22C55E' }} /> },
              ].map(item => (
                <div key={item.label} className="flex items-center gap-2">
                  {item.icon}
                  <div>
                    <div className="text-xs" style={{ color: '#737373' }}>{item.label}</div>
                    <div className="text-sm font-semibold text-white">{item.value}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Stats Panel */}
        <div className="space-y-4">
          <div className="rounded-xl p-5" style={{ backgroundColor: '#111111', border: '1px solid #2A2A2A' }}>
            <h3 className="text-sm font-semibold text-white mb-4">Market Statistics</h3>
            <div className="space-y-3">
              {[
                { label: 'Population', value: stats.population },
                { label: 'Median Home Value', value: stats.medianHomeValue },
                { label: 'Homeowner %', value: `${stats.homeownerPct}%` },
                { label: 'Competitor Density', value: stats.competitorDensity },
              ].map(item => (
                <div key={item.label} className="flex justify-between items-center">
                  <span className="text-sm" style={{ color: '#737373' }}>{item.label}</span>
                  <span className="text-sm font-semibold text-white">{item.value}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl p-5" style={{ backgroundColor: '#111111', border: '1px solid #2A2A2A' }}>
            <h3 className="text-sm font-semibold text-white mb-4">Audience Insights</h3>
            <div className="space-y-2 text-xs" style={{ color: '#A3A3A3' }}>
              <p>• High homeownership rate ({stats.homeownerPct}%) indicates strong replacement market</p>
              <p>• Median home value suggests {parseInt(stats.medianHomeValue.replace(/\D/g, '')) > 400000 ? 'premium' : 'value-focused'} positioning opportunity</p>
              <p>• Competitor density is {stats.competitorDensity.toLowerCase()} — {stats.competitorDensity === 'High' ? 'aggressive differentiation needed' : 'room to capture market share'}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Demographic Charts */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mt-6">
        <div className="rounded-xl p-5" style={{ backgroundColor: '#111111', border: '1px solid #2A2A2A' }}>
          <h3 className="text-base font-semibold text-white mb-4">Age Distribution (Homeowners)</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={demographicData} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1A1A1A" />
              <XAxis dataKey="age" tick={{ fill: '#737373', fontSize: 11 }} axisLine={{ stroke: '#2A2A2A' }} tickLine={false} />
              <YAxis tick={{ fill: '#737373', fontSize: 11 }} axisLine={{ stroke: '#2A2A2A' }} tickLine={false} tickFormatter={v => `${v}%`} />
              <Tooltip contentStyle={{ backgroundColor: '#1A1A1A', border: '1px solid #2A2A2A', borderRadius: '8px', color: '#fff' }} formatter={(v) => [`${v}%`, 'Share']} />
              <Bar dataKey="pct" name="% of Homeowners" radius={[4, 4, 0, 0]}>
                {demographicData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="rounded-xl p-5" style={{ backgroundColor: '#111111', border: '1px solid #2A2A2A' }}>
          <h3 className="text-base font-semibold text-white mb-4">Income Distribution</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={incomeData} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1A1A1A" />
              <XAxis dataKey="range" tick={{ fill: '#737373', fontSize: 11 }} axisLine={{ stroke: '#2A2A2A' }} tickLine={false} />
              <YAxis tick={{ fill: '#737373', fontSize: 11 }} axisLine={{ stroke: '#2A2A2A' }} tickLine={false} tickFormatter={v => `${v}%`} />
              <Tooltip contentStyle={{ backgroundColor: '#1A1A1A', border: '1px solid #2A2A2A', borderRadius: '8px', color: '#fff' }} formatter={(v) => [`${v}%`, 'Share']} />
              <Bar dataKey="pct" name="% of Homeowners" fill="#D4AF37" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
