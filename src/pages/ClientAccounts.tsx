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
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Client Accounts</h1>
          <p className="text-sm mt-1" style={{ color: '#737373' }}>{clients.length} accounts managed</p>
        </div>
        <button
          onClick={() => navigate('/onboarding')}
          className="flex items-center gap-2 px-4 py-2 rounded-lg font-semibold text-sm transition-all hover:opacity-90"
          style={{ backgroundColor: '#D4AF37', color: '#000' }}
        >
          <Plus size={16} />
          Add Client
        </button>
      </div>

      {/* Stats Summary Bar */}
      <div
        className="grid grid-cols-3 gap-4 p-4 rounded-xl mb-6"
        style={{ backgroundColor: '#111111', border: '1px solid #2A2A2A' }}
      >
        <div className="flex items-center gap-3">
          <div className="rounded-lg p-2" style={{ backgroundColor: '#1A1507' }}>
            <DollarSign size={18} style={{ color: '#D4AF37' }} />
          </div>
          <div>
            <div className="text-xs uppercase tracking-wider" style={{ color: '#737373' }}>Total Monthly Spend</div>
            <div className="text-xl font-bold text-white">${(totalSpend / 1000).toFixed(1)}k</div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="rounded-lg p-2" style={{ backgroundColor: '#052E16' }}>
            <Target size={18} style={{ color: '#22C55E' }} />
          </div>
          <div>
            <div className="text-xs uppercase tracking-wider" style={{ color: '#737373' }}>Total Leads MTD</div>
            <div className="text-xl font-bold text-white">{totalLeads.toLocaleString()}</div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="rounded-lg p-2" style={{ backgroundColor: '#052E16' }}>
            <TrendingDown size={18} style={{ color: '#22C55E' }} />
          </div>
          <div>
            <div className="text-xs uppercase tracking-wider" style={{ color: '#737373' }}>Average CPL</div>
            <div className="text-xl font-bold" style={{ color: '#22C55E' }}>${avgCPL}</div>
          </div>
        </div>
      </div>

      {/* Search + Filter */}
      <div className="flex gap-3 mb-6">
        <div className="relative flex-1 max-w-sm">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: '#737373' }} />
          <input
            type="text"
            placeholder="Search clients..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-lg text-sm"
            style={{ backgroundColor: '#111111', border: '1px solid #2A2A2A', color: '#fff' }}
          />
        </div>
        <div className="flex gap-1">
          {(['All', 'Active', 'Alert', 'Paused'] as const).map(s => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className="px-4 py-2 rounded-lg text-sm font-medium transition-all"
              style={{
                backgroundColor: statusFilter === s ? '#D4AF37' : '#111111',
                color: statusFilter === s ? '#000' : '#A3A3A3',
                border: `1px solid ${statusFilter === s ? '#D4AF37' : '#2A2A2A'}`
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
          <div className="col-span-3 flex flex-col items-center justify-center py-16 rounded-xl"
            style={{ backgroundColor: '#111111', border: '1px solid #2A2A2A' }}>
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4" style={{ backgroundColor: '#1A1A1A' }}>
              <Search size={24} style={{ color: '#2A2A2A' }} />
            </div>
            <p className="text-base font-semibold text-white mb-1">No clients found</p>
            <p className="text-sm mb-4" style={{ color: '#737373' }}>No accounts match "{searchQuery || statusFilter}"</p>
            <button
              onClick={() => { setSearchQuery(''); setStatusFilter('All'); }}
              className="px-4 py-2 rounded-lg text-sm font-medium transition-all"
              style={{ border: '1px solid #D4AF37', color: '#D4AF37', backgroundColor: 'transparent' }}
            >
              Clear filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
