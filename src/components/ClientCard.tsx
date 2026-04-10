import { useNavigate } from 'react-router-dom';
import { TrendingDown, TrendingUp, BarChart2, PlusSquare, Search, MapPin } from 'lucide-react';
import type { Client } from '../data/mockData';

interface ClientCardProps {
  client: Client;
}

const statusConfig = {
  Active: { label: 'Active', bg: 'rgba(34,197,94,0.1)', text: '#22C55E', dot: '#22C55E', pulse: false },
  Paused: { label: 'Paused', bg: 'rgba(115,115,115,0.1)', text: '#737373', dot: '#737373', pulse: false },
  Alert: { label: 'Alert', bg: 'rgba(239,68,68,0.1)', text: '#EF4444', dot: '#EF4444', pulse: true },
};

export default function ClientCard({ client }: ClientCardProps) {
  const navigate = useNavigate();
  const status = statusConfig[client.status];

  return (
    <div
      className="card-hover rounded-2xl p-5 cursor-pointer flex flex-col gap-4 animate-fade-in"
      style={{
        background: client.status === 'Alert'
          ? 'linear-gradient(145deg, rgba(239,68,68,0.04) 0%, #0D0D0D 100%)'
          : 'linear-gradient(145deg, #111111 0%, #0D0D0D 100%)',
        border: `1px solid ${client.status === 'Alert' ? 'rgba(239,68,68,0.25)' : 'rgba(255,255,255,0.06)'}`,
        boxShadow: client.status === 'Alert' ? '0 0 24px rgba(239,68,68,0.06)' : 'none',
      }}
      onClick={() => navigate(`/clients/${client.id}`)}
    >
      {/* Header Row */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div
            className="rounded-xl flex items-center justify-center font-bold text-sm flex-shrink-0"
            style={{
              background: `linear-gradient(135deg, ${client.avatarColor}, ${client.avatarColor}cc)`,
              color: '#fff',
              width: '42px',
              height: '42px',
              boxShadow: `0 4px 12px ${client.avatarColor}33`,
              textShadow: '0 1px 3px rgba(0,0,0,0.3)',
            }}
          >
            {client.initials}
          </div>
          <div>
            <h3 className="font-semibold text-white text-[15px] leading-tight">{client.name}</h3>
            <div className="flex items-center gap-1 mt-0.5" style={{ color: '#555' }}>
              <MapPin size={10} />
              <span className="text-[11px]">{client.location}</span>
            </div>
          </div>
        </div>
        <span
          className={`text-[11px] font-semibold px-2.5 py-1 rounded-lg flex items-center gap-1.5 flex-shrink-0 ${client.status === 'Alert' ? 'animate-pulse-red' : ''}`}
          style={{ backgroundColor: status.bg, color: status.text }}
        >
          <span
            className={`rounded-full inline-block flex-shrink-0 ${client.status === 'Active' ? 'status-dot-active' : client.status === 'Alert' ? 'status-dot-alert' : ''}`}
            style={{ backgroundColor: status.dot, width: '6px', height: '6px' }}
          />
          {status.label}
        </span>
      </div>

      {/* Metrics Row */}
      {client.status !== 'Paused' ? (
        <div className="grid grid-cols-3 gap-2">
          {[
            { label: 'Spend', value: `$${(client.monthlySpend / 1000).toFixed(1)}k`, color: '#D4AF37' },
            { label: 'Leads', value: `${client.leads}`, color: '#fff' },
            {
              label: 'CPL',
              value: `$${client.cpl}`,
              color: client.cpl > client.benchmarkCPL ? '#EF4444' : '#22C55E',
            },
          ].map(m => (
            <div key={m.label} className="metric-cell px-3 py-2.5 text-center">
              <div className="text-[10px] font-medium mb-1.5" style={{ color: '#555' }}>{m.label}</div>
              <div className="text-sm font-bold" style={{ color: m.color }}>
                {m.value}
              </div>
              {m.label === 'CPL' && client.cplTrend !== 0 && (
                <div className="flex items-center justify-center gap-0.5 mt-0.5"
                  style={{ color: client.cplTrend < 0 ? '#22C55E' : '#EF4444' }}>
                  {client.cplTrend < 0 ? <TrendingDown size={10} /> : <TrendingUp size={10} />}
                  <span className="text-[10px]">{Math.abs(client.cplTrend).toFixed(1)}%</span>
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-xl p-3 text-center" style={{ backgroundColor: 'rgba(26,26,26,0.6)', border: '1px solid rgba(255,255,255,0.03)' }}>
          <span className="text-[11px]" style={{ color: '#555' }}>Campaigns paused — no active spend</span>
        </div>
      )}

      {/* Divider */}
      <div className="h-px" style={{ background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.06), transparent)' }} />

      {/* Action Buttons */}
      <div className="grid grid-cols-3 gap-2">
        <button
          onClick={e => { e.stopPropagation(); navigate(`/clients/${client.id}?tab=campaigns`); }}
          className="btn-gold flex items-center justify-center gap-1.5 py-2 text-xs"
        >
          <BarChart2 size={12} />
          Analytics
        </button>
        <button
          onClick={e => { e.stopPropagation(); navigate(`/studio/images?client=${client.id}`); }}
          className="btn-gold-outline flex items-center justify-center gap-1.5 py-2 text-xs font-semibold"
        >
          <PlusSquare size={12} />
          Create Ad
        </button>
        <button
          onClick={e => { e.stopPropagation(); navigate(`/research/competitors?client=${client.id}`); }}
          className="flex items-center justify-center gap-1.5 py-2 text-xs font-medium rounded-xl transition-all hover:bg-white/[0.04]"
          style={{ border: '1px solid rgba(255,255,255,0.08)', color: '#666' }}
        >
          <Search size={12} />
          Research
        </button>
      </div>
    </div>
  );
}
