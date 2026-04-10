import { useState, useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { AlertTriangle } from 'lucide-react';
import { clients } from '../../data/mockData';

export default function AdSetAnalysis() {
  const [selectedClient, setSelectedClient] = useState('all');
  const [sortKey, setSortKey] = useState('spend');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');

  const allAdSets = useMemo(() => {
    const base = selectedClient === 'all'
      ? clients.flatMap(c => c.adSets.map(as => ({ ...as, clientName: c.name })))
      : clients.find(c => c.id === selectedClient)?.adSets.map(as => ({
          ...as, clientName: clients.find(c => c.id === selectedClient)?.name || ''
        })) || [];
    return [...base].sort((a, b) => {
      const av = (a as Record<string, unknown>)[sortKey];
      const bv = (b as Record<string, unknown>)[sortKey];
      if (typeof av === 'number' && typeof bv === 'number') return sortDir === 'asc' ? av - bv : bv - av;
      return sortDir === 'asc' ? String(av).localeCompare(String(bv)) : String(bv).localeCompare(String(av));
    });
  }, [selectedClient, sortKey, sortDir]);

  const frequencyData = allAdSets.map(as => ({
    name: as.name.substring(0, 20),
    frequency: as.frequency,
    fill: as.frequency > 3.5 ? '#EF4444' : as.frequency > 2.5 ? '#F59E0B' : '#22C55E'
  }));

  const budgetUtilData = allAdSets.slice(0, 8).map(as => ({
    name: as.name.substring(0, 18) + '...',
    utilized: as.budgetUtilization,
    remaining: 100 - as.budgetUtilization
  }));

  const overlapWarnings = allAdSets.filter(as => as.frequency > 3.5);

  const handleSort = (key: string) => {
    if (sortKey === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortKey(key); setSortDir('desc'); }
  };

  return (
    <div className="p-6 min-h-full animate-fade-in">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Ad Set Analysis</h1>
        <p className="text-sm mt-1" style={{ color: '#737373' }}>Audience performance, frequency, and budget utilization</p>
      </div>

      <div className="flex gap-3 mb-6">
        <select
          value={selectedClient}
          onChange={e => setSelectedClient(e.target.value)}
          className="px-4 py-2 rounded-lg text-sm"
          style={{ backgroundColor: '#111111', border: '1px solid #2A2A2A', color: '#fff' }}
        >
          <option value="all">All Accounts</option>
          {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>

      {/* Overlap Warnings */}
      {overlapWarnings.length > 0 && (
        <div className="rounded-xl p-4 mb-6 flex items-start gap-3" style={{ backgroundColor: '#1A0A00', border: '1px solid #F59E0B' }}>
          <AlertTriangle size={18} style={{ color: '#F59E0B', marginTop: '1px' }} />
          <div>
            <div className="text-sm font-semibold" style={{ color: '#F59E0B' }}>Audience Overlap / Frequency Warning</div>
            <div className="text-xs mt-1" style={{ color: '#A3A3A3' }}>
              {overlapWarnings.length} ad set(s) have frequency above 3.5: {overlapWarnings.map(w => w.name).join(', ')}
            </div>
          </div>
        </div>
      )}

      {/* Charts Row */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 mb-6">
        <div className="rounded-xl p-5" style={{ backgroundColor: '#111111', border: '1px solid #2A2A2A' }}>
          <h3 className="text-base font-semibold text-white mb-4">Frequency Heatmap</h3>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={frequencyData} margin={{ top: 5, right: 5, left: -20, bottom: 60 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1A1A1A" />
              <XAxis dataKey="name" tick={{ fill: '#737373', fontSize: 10 }} angle={-35} textAnchor="end" axisLine={{ stroke: '#2A2A2A' }} tickLine={false} />
              <YAxis tick={{ fill: '#737373', fontSize: 11 }} axisLine={{ stroke: '#2A2A2A' }} tickLine={false} />
              <Tooltip contentStyle={{ backgroundColor: '#1A1A1A', border: '1px solid #2A2A2A', borderRadius: '8px', color: '#fff' }} />
              <Bar dataKey="frequency" name="Frequency" fill="#D4AF37" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
          <div className="flex gap-3 mt-2 text-xs" style={{ color: '#737373' }}>
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-green-500 inline-block" /> Under 2.5 (Good)</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-amber-500 inline-block" /> 2.5-3.5 (Watch)</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-red-500 inline-block" /> Over 3.5 (Alert)</span>
          </div>
        </div>

        <div className="rounded-xl p-5" style={{ backgroundColor: '#111111', border: '1px solid #2A2A2A' }}>
          <h3 className="text-base font-semibold text-white mb-4">Budget Utilization</h3>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={budgetUtilData} margin={{ top: 5, right: 5, left: -20, bottom: 60 }} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#1A1A1A" />
              <XAxis type="number" domain={[0, 100]} tick={{ fill: '#737373', fontSize: 11 }} axisLine={{ stroke: '#2A2A2A' }} tickLine={false} />
              <YAxis type="category" dataKey="name" tick={{ fill: '#737373', fontSize: 10 }} width={110} axisLine={{ stroke: '#2A2A2A' }} tickLine={false} />
              <Tooltip contentStyle={{ backgroundColor: '#1A1A1A', border: '1px solid #2A2A2A', borderRadius: '8px', color: '#fff' }} />
              <Legend wrapperStyle={{ fontSize: '12px', color: '#A3A3A3' }} />
              <Bar dataKey="utilized" name="Utilized %" fill="#D4AF37" stackId="a" radius={[0, 0, 0, 0]} />
              <Bar dataKey="remaining" name="Remaining %" fill="#2A2A2A" stackId="a" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-xl overflow-hidden" style={{ backgroundColor: '#111111', border: '1px solid #2A2A2A' }}>
        <div className="px-5 py-4 border-b" style={{ borderColor: '#2A2A2A' }}>
          <h3 className="text-base font-semibold text-white">All Ad Sets</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr style={{ backgroundColor: '#0A0A0A', borderBottom: '1px solid #2A2A2A' }}>
                {[['Ad Set', 'name'], ['Account', ''], ['Audience', ''], ['Budget', 'budget'], ['Spend', 'spend'], ['Reach', 'reach'], ['Frequency', 'frequency'], ['CPL', 'cpl'], ['Budget Use', 'budgetUtilization']].map(([label, field]) => (
                  field ? (
                    <th key={label}
                      className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider cursor-pointer hover:text-white"
                      style={{ color: sortKey === field ? '#D4AF37' : '#737373' }}
                      onClick={() => handleSort(field)}
                    >{label} {sortKey === field ? (sortDir === 'asc' ? '↑' : '↓') : ''}</th>
                  ) : (
                    <th key={label} className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider" style={{ color: '#737373' }}>{label}</th>
                  )
                ))}
              </tr>
            </thead>
            <tbody>
              {allAdSets.map((as, i) => (
                <tr key={as.id} style={{ backgroundColor: i % 2 === 0 ? '#111111' : '#0A0A0A', borderBottom: '1px solid #1A1A1A' }}
                  className="hover:bg-zinc-800 transition-colors">
                  <td className="px-4 py-3 text-sm font-medium text-white">{as.name}</td>
                  <td className="px-4 py-3 text-xs" style={{ color: '#A3A3A3' }}>{(as as typeof as & { clientName: string }).clientName}</td>
                  <td className="px-4 py-3 text-xs" style={{ color: '#A3A3A3', maxWidth: '160px' }}>{as.audience}</td>
                  <td className="px-4 py-3 text-sm" style={{ color: '#A3A3A3' }}>${as.budget.toLocaleString()}</td>
                  <td className="px-4 py-3 text-sm text-white">${as.spend.toLocaleString()}</td>
                  <td className="px-4 py-3 text-sm" style={{ color: '#A3A3A3' }}>{as.reach.toLocaleString()}</td>
                  <td className="px-4 py-3 text-sm">
                    <span style={{ color: as.frequency > 3.5 ? '#EF4444' : as.frequency > 2.5 ? '#F59E0B' : '#22C55E' }}>
                      {as.frequency} {as.frequency > 3.5 && '⚠'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm" style={{ color: as.cpl > 75 ? '#EF4444' : '#22C55E' }}>${as.cpl}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-16 rounded-full h-1.5" style={{ backgroundColor: '#2A2A2A' }}>
                        <div className="h-1.5 rounded-full" style={{ width: `${as.budgetUtilization}%`, backgroundColor: as.budgetUtilization > 95 ? '#EF4444' : '#D4AF37' }} />
                      </div>
                      <span className="text-xs" style={{ color: '#A3A3A3' }}>{as.budgetUtilization}%</span>
                    </div>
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
