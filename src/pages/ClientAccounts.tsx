import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Plus, DollarSign, Target, TrendingDown } from 'lucide-react';
import { clients } from '../data/mockData';
import ClientCard from '../components/ClientCard';

export default function ClientAccounts() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Active' | 'Alert' | 'Paused'>('All');

  const filtered = clients.filter(c => {
    const matchesSearch = c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.location.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'All' || c.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const totalSpend = clients.reduce((s, c) => s + c.monthlySpend, 0);
  const totalLeads = clients.reduce((s, c) => s + c.leads, 0);
  const avgCPL = totalLeads > 0 ? Math.round(totalSpend / totalLeads) : 0;

  return (
    <div className="p-6 min-h-full animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between mb-7">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.15em] mb-1.5" style={{ color: '#D4AF37' }}>Management</p>
          <h1 className="text-2xl font-bold text-white">Client Accounts</h1>
          <p className="text-sm mt-1" style={{ color: '#555' }}>{clients.length} accounts managed</p>
        </div>
        <button
          onClick={() => navigate('/onboarding')}
          className="btn-gold flex items-center gap-2 px-4 py-2.5 text-sm"
        >
          <Plus size={15} />
          Add Client
        </button>
      </div>

      {/* Stats Summary Bar */}
      <div className="grid grid-cols-3 gap-4 p-5 rounded-2xl mb-6"
        style={{ background: 'linear-gradient(145deg, #111111 0%, #0D0D0D 100%)', border: '1px solid rgba(255,255,255,0.06)' }}>
        {[
          { icon: <DollarSign size={18} style={{ color: '#D4AF37' }} />, iconBg: 'rgba(212,175,55,0.1)', border: 'rgba(212,175,55,0.15)', label: 'Total Monthly Spend', value: `$${(totalSpend / 1000).toFixed(1)}k`, color: '#fff' },
          { icon: <Target size={18} style={{ color: '#22C55E' }} />, iconBg: 'rgba(34,197,94,0.1)', border: 'rgba(34,197,94,0.15)', label: 'Total Leads MTD', value: totalLeads.toLocaleString(), color: '#fff' },
          { icon: <TrendingDown size={18} style={{ color: '#22C55E' }} />, iconBg: 'rgba(34,197,94,0.1)', border: 'rgba(34,197,94,0.15)', label: 'Average CPL', value: `$${avgCPL}`, color: '#22C55E' },
        ].map(stat => (
          <div key={stat.label} className="flex items-center gap-4">
            <div className="rounded-xl p-2.5 flex-shrink-0" style={{ background: stat.iconBg, border: `1px solid ${stat.border}` }}>
              {stat.icon}
            </div>
            <div>
              <div className="text-[10px] font-semibold uppercase tracking-[0.1em] mb-1" style={{ color: '#555' }}>{stat.label}</div>
              <div className="text-xl font-bold" style={{ color: stat.color }}>{stat.value}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Search + Filter */}
      <div className="flex gap-3 mb-6">
        <div className="relative flex-1 max-w-sm">
          <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: '#555' }} />
          <input
            type="text"
            placeholder="Search clients..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 text-sm"
            style={{ backgroundColor: '#0D0D0D', border: '1px solid rgba(255,255,255,0.07)', color: '#fff' }}
          />
        </div>
        <div className="flex gap-1.5 p-1 rounded-xl" style={{ backgroundColor: '#0D0D0D', border: '1px solid rgba(255,255,255,0.06)' }}>
          {(['All', 'Active', 'Alert', 'Paused'] as const).map(s => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className="px-4 py-1.5 rounded-lg text-xs font-semibold transition-all"
              style={{
                backgroundColor: statusFilter === s ? '#D4AF37' : 'transparent',
                color: statusFilter === s ? '#000' : '#666',
              }}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map(client => (
          <ClientCard key={client.id} client={client} />
        ))}
        {filtered.length === 0 && (
          <div className="col-span-3 flex flex-col items-center justify-center py-20 rounded-2xl"
            style={{ background: 'linear-gradient(145deg, #0D0D0D, #080808)', border: '1px solid rgba(255,255,255,0.05)' }}>
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4 empty-state-icon"
              style={{ backgroundColor: '#111', border: '1px solid rgba(255,255,255,0.05)' }}>
              <Search size={24} style={{ color: '#333' }} />
            </div>
            <p className="text-base font-semibold text-white mb-1">No clients found</p>
            <p className="text-sm mb-5" style={{ color: '#555' }}>No accounts match "{searchQuery || statusFilter}"</p>
            <button
              onClick={() => { setSearchQuery(''); setStatusFilter('All'); }}
              className="btn-gold-outline px-5 py-2 text-sm"
            >
              Clear filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
