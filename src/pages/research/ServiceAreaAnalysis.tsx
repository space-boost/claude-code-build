import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Map, Home, Users, TrendingUp, Target } from 'lucide-react';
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

const zipLeadData: Record<string, { zip: string; leads: number; homeowners: number }[]> = {
  'client-1': [
    { zip: '75201', leads: 34, homeowners: 8400 }, { zip: '75206', leads: 28, homeowners: 11200 },
    { zip: '75214', leads: 22, homeowners: 9800 }, { zip: '75218', leads: 19, homeowners: 12100 },
    { zip: '75228', leads: 16, homeowners: 10400 }, { zip: '75243', leads: 13, homeowners: 8900 },
  ],
  'client-2': [
    { zip: '33101', leads: 21, homeowners: 4200 }, { zip: '33125', leads: 18, homeowners: 6100 },
    { zip: '33130', leads: 15, homeowners: 5800 }, { zip: '33136', leads: 12, homeowners: 4900 },
    { zip: '33142', leads: 10, homeowners: 5200 }, { zip: '33150', leads: 8, homeowners: 4700 },
  ],
  'client-3': [
    { zip: '60601', leads: 42, homeowners: 6100 }, { zip: '60614', leads: 38, homeowners: 14200 },
    { zip: '60618', leads: 31, homeowners: 15800 }, { zip: '60622', leads: 27, homeowners: 12400 },
    { zip: '60630', leads: 24, homeowners: 16900 }, { zip: '60640', leads: 19, homeowners: 13700 },
  ],
  'client-4': [
    { zip: '85001', leads: 48, homeowners: 9100 }, { zip: '85006', leads: 44, homeowners: 12400 },
    { zip: '85016', leads: 38, homeowners: 18200 }, { zip: '85028', leads: 32, homeowners: 21600 },
    { zip: '85044', leads: 28, homeowners: 19800 }, { zip: '85048', leads: 22, homeowners: 17200 },
  ],
  'client-5': [
    { zip: '02108', leads: 14, homeowners: 3200 }, { zip: '02116', leads: 12, homeowners: 5400 },
    { zip: '02118', leads: 10, homeowners: 7800 }, { zip: '02120', leads: 8, homeowners: 6100 },
    { zip: '02121', leads: 7, homeowners: 5900 }, { zip: '02124', leads: 6, homeowners: 8200 },
  ],
  'client-6': [
    { zip: '98101', leads: 31, homeowners: 7200 }, { zip: '98103', leads: 28, homeowners: 14800 },
    { zip: '98105', leads: 24, homeowners: 12100 }, { zip: '98115', leads: 21, homeowners: 16400 },
    { zip: '98117', leads: 18, homeowners: 15200 }, { zip: '98125', leads: 15, homeowners: 13900 },
  ],
};

// SVG market map showing city, radius, and competitor markers
function MarketMap({ stats, clientName, competitorCount }: {
  stats: { city: string; radius: string; competitorDensity: string };
  clientName: string;
  competitorCount: number;
}) {
  const W = 560, H = 300;
  const cx = W / 2, cy = H / 2 + 10;
  const radiusPx = 100;
  // Fake competitor positions spread around the radius
  const competitorAngles = [30, 80, 140, 200, 270, 320].slice(0, competitorCount);
  const compR = radiusPx * 0.75;

  return (
    <svg width="100%" viewBox={`0 0 ${W} ${H}`} style={{ maxHeight: 300, borderRadius: '12px' }}>
      {/* Background gradient */}
      <defs>
        <radialGradient id="mapGrad" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#1A1507" stopOpacity={0.6} />
          <stop offset="100%" stopColor="#0A0A0A" stopOpacity={1} />
        </radialGradient>
        <radialGradient id="radiusGrad" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#D4AF37" stopOpacity={0.08} />
          <stop offset="100%" stopColor="#D4AF37" stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect width={W} height={H} fill="url(#mapGrad)" />

      {/* Grid lines */}
      {[0.33, 0.66, 1].map(f => (
        <circle key={f} cx={cx} cy={cy} r={radiusPx * f}
          fill="none" stroke="#2A2A2A" strokeWidth={1} strokeDasharray="4 4" />
      ))}
      <line x1={cx - radiusPx - 20} y1={cy} x2={cx + radiusPx + 20} y2={cy} stroke="#2A2A2A" strokeWidth={1} strokeDasharray="3 5" />
      <line x1={cx} y1={cy - radiusPx - 20} x2={cx} y2={cy + radiusPx + 20} stroke="#2A2A2A" strokeWidth={1} strokeDasharray="3 5" />

      {/* Service radius fill */}
      <circle cx={cx} cy={cy} r={radiusPx} fill="url(#radiusGrad)" />
      {/* Service radius border */}
      <circle cx={cx} cy={cy} r={radiusPx} fill="none" stroke="#D4AF37" strokeWidth={1.5} strokeDasharray="6 3" opacity={0.6} />

      {/* Radius label */}
      <text x={cx + radiusPx * 0.72} y={cy - radiusPx * 0.72} fill="#D4AF37" fontSize={9} opacity={0.8}>{stats.radius}</text>

      {/* Competitor dots */}
      {competitorAngles.map((angle, i) => {
        const rad = (angle * Math.PI) / 180;
        const dx = cx + compR * Math.cos(rad);
        const dy = cy + compR * Math.sin(rad);
        return (
          <g key={i}>
            <circle cx={dx} cy={dy} r={5} fill="#EF4444" opacity={0.8} />
            <text x={dx + 7} y={dy + 4} fill="#EF4444" fontSize={8} opacity={0.7}>Competitor</text>
          </g>
        );
      })}

      {/* Client center marker */}
      <circle cx={cx} cy={cy} r={12} fill="#D4AF37" opacity={0.2} />
      <circle cx={cx} cy={cy} r={7} fill="#D4AF37" />
      <text x={cx + 12} y={cy - 10} fill="#D4AF37" fontSize={10} fontWeight="700">{clientName}</text>
      <text x={cx + 12} y={cy + 2}  fill="#D4AF37" fontSize={8} opacity={0.7}>{stats.city}</text>

      {/* Legend */}
      <circle cx={18} cy={H - 30} r={5} fill="#D4AF37" />
      <text x={28} y={H - 26} fill="#A3A3A3" fontSize={9}>Your location</text>
      <circle cx={18} cy={H - 14} r={5} fill="#EF4444" opacity={0.8} />
      <text x={28} y={H - 10} fill="#A3A3A3" fontSize={9}>Competitors ({competitorCount})</text>
    </svg>
  );
}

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
        {/* Market Map */}
        <div className="xl:col-span-2 rounded-xl overflow-hidden" style={{ backgroundColor: '#111111', border: '1px solid #2A2A2A' }}>
          <div className="px-5 py-3 border-b flex items-center justify-between" style={{ borderColor: '#2A2A2A' }}>
            <h3 className="text-sm font-semibold text-white flex items-center gap-2">
              <Map size={15} style={{ color: '#D4AF37' }} /> Service Area Map
            </h3>
            <span className="text-xs px-2 py-0.5 rounded-full" style={{ backgroundColor: '#1A1507', color: '#D4AF37' }}>
              {stats.radius} radius
            </span>
          </div>
          <div className="p-4">
            <MarketMap
              stats={stats}
              clientName={clients.find(c => c.id === selectedClient)?.name ?? 'Client'}
              competitorCount={stats.competitorDensity === 'High' ? 5 : stats.competitorDensity === 'Medium' ? 3 : 2}
            />
          </div>
          <div className="px-5 py-4 border-t grid grid-cols-4 gap-4" style={{ borderColor: '#2A2A2A' }}>
            {[
              { label: 'Service Radius', value: stats.radius, icon: <Map size={15} style={{ color: '#D4AF37' }} /> },
              { label: 'Market', value: stats.city, icon: <Home size={15} style={{ color: '#D4AF37' }} /> },
              { label: 'Competitor Density', value: stats.competitorDensity, icon: <TrendingUp size={15} style={{ color: '#F59E0B' }} /> },
              { label: 'Homeowner Rate', value: `${stats.homeownerPct}%`, icon: <Users size={15} style={{ color: '#22C55E' }} /> },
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

      {/* ZIP Code Lead Volume */}
      <div className="mt-6 grid grid-cols-1 xl:grid-cols-2 gap-6">
        <div className="rounded-xl overflow-hidden" style={{ backgroundColor: '#111111', border: '1px solid #2A2A2A' }}>
          <div className="px-5 py-4 border-b" style={{ borderColor: '#2A2A2A' }}>
            <h3 className="text-base font-semibold text-white flex items-center gap-2">
              <Target size={15} style={{ color: '#D4AF37' }} /> Top ZIP Codes by Lead Volume
            </h3>
          </div>
          <table className="w-full">
            <thead>
              <tr style={{ backgroundColor: '#0A0A0A', borderBottom: '1px solid #2A2A2A' }}>
                {['ZIP Code', 'Leads MTD', 'Homeowners', 'Lead Rate'].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider" style={{ color: '#737373' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {(zipLeadData[selectedClient] ?? zipLeadData['client-1']).map((row, i) => (
                <tr key={row.zip} style={{ backgroundColor: i % 2 === 0 ? '#111111' : '#0A0A0A', borderBottom: '1px solid #1A1A1A' }}>
                  <td className="px-4 py-2.5 text-sm font-mono font-semibold text-white">{row.zip}</td>
                  <td className="px-4 py-2.5 text-sm font-bold" style={{ color: '#D4AF37' }}>{row.leads}</td>
                  <td className="px-4 py-2.5 text-sm" style={{ color: '#A3A3A3' }}>{row.homeowners.toLocaleString()}</td>
                  <td className="px-4 py-2.5 text-sm" style={{ color: '#22C55E' }}>
                    {((row.leads / row.homeowners) * 1000).toFixed(1)}‰
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="rounded-xl p-5" style={{ backgroundColor: '#111111', border: '1px solid #2A2A2A' }}>
          <h3 className="text-base font-semibold text-white mb-4">Lead Volume by ZIP (Density)</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart
              data={(zipLeadData[selectedClient] ?? zipLeadData['client-1']).map(r => ({ name: r.zip, leads: r.leads }))}
              layout="vertical"
              margin={{ top: 5, right: 20, left: 10, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#1A1A1A" horizontal={false} />
              <XAxis type="number" tick={{ fill: '#737373', fontSize: 11 }} axisLine={{ stroke: '#2A2A2A' }} tickLine={false} />
              <YAxis type="category" dataKey="name" tick={{ fill: '#737373', fontSize: 11 }} width={55} axisLine={{ stroke: '#2A2A2A' }} tickLine={false} />
              <Tooltip contentStyle={{ backgroundColor: '#1A1A1A', border: '1px solid #2A2A2A', borderRadius: '8px', color: '#fff' }} />
              <Bar dataKey="leads" name="Leads MTD" fill="#D4AF37" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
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
