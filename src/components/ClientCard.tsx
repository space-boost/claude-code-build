import { useNavigate } from 'react-router-dom';
import { TrendingDown, TrendingUp, BarChart2, PlusSquare, Search, MapPin } from 'lucide-react';
import type { Client } from '../data/mockData';

interface ClientCardProps {
  client: Client;
}

const statusConfig = {
  Active: { label: 'Active', bg: '#14532D', text: '#22C55E', pulse: false },
  Paused: { label: 'Paused', bg: '#1C1C1C', text: '#737373', pulse: false },
  Alert: { label: 'Alert', bg: '#450A0A', text: '#EF4444', pulse: true },
};

export default function ClientCard({ client }: ClientCardProps) {
  const navigate = useNavigate();
  const status = statusConfig[client.status];

  return (
    <div
      className="card-hover rounded-xl p-5 cursor-pointer flex flex-col gap-4 animate-fade-in"
      style={{
        backgroundColor: '#111111',
        border: `1px solid ${client.status === 'Alert' ? '#EF4444' : '#2A2A2A'}`,
        borderLeft: client.status === 'Alert' ? '3px solid #EF4444' : undefined,
      }}
      onClick={() => navigate(`/clients/${client.id}`)}
    >
      {/* Header Row */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div
            className="rounded-full flex items-center justify-center font-bold text-white text-sm"
            style={{ backgroundColor: client.avatarColor, width: '40px', height: '40px', minWidth: '40px' }}
          >
            {client.initials}
          </div>
          <div>
            <h3 className="font-semibold text-white text-base leading-tight">{client.name}</h3>
            <div className="flex items-center gap-1 mt-0.5" style={{ color: '#737373' }}>
              <MapPin size={11} />
              <span className="text-xs">{client.location}</span>
            </div>
          </div>
        </div>
        <span
          className={`text-xs font-semibold px-2.5 py-1 rounded-full flex items-center gap-1.5 ${client.status === 'Alert' ? 'animate-pulse-red' : ''}`}
          style={{ backgroundColor: status.bg, color: status.text }}
        >
          <span
            className="rounded-full inline-block"
            style={{ backgroundColor: status.text, width: '6px', height: '6px', minWidth: '6px' }}
          />
          {status.label}
        </span>
      </div>

      {/* Metrics Row */}
      {client.status !== 'Paused' ? (
        <div className="grid grid-cols-3 gap-2">
          <div className="rounded-lg px-3 py-2 text-center" style={{ backgroundColor: '#1A1A1A' }}>
            <div className="text-xs mb-1" style={{ color: '#737373' }}>Spend</div>
            <div className="text-sm font-semibold text-white">${(client.monthlySpend / 1000).toFixed(1)}k</div>
          </div>
          <div className="rounded-lg px-3 py-2 text-center" style={{ backgroundColor: '#1A1A1A' }}>
            <div className="text-xs mb-1" style={{ color: '#737373' }}>Leads</div>
            <div className="text-sm font-semibold text-white">{client.leads}</div>
          </div>
          <div className="rounded-lg px-3 py-2 text-center" style={{ backgroundColor: '#1A1A1A' }}>
            <div className="text-xs mb-1" style={{ color: '#737373' }}>CPL</div>
            <div className="flex items-center justify-center gap-1">
              <span
                className="text-sm font-semibold"
                style={{ color: client.cpl > client.benchmarkCPL ? '#EF4444' : '#22C55E' }}
              >
                ${client.cpl}
              </span>
              {client.cplTrend !== 0 && (
                <span className="flex items-center" style={{ color: client.cplTrend < 0 ? '#22C55E' : '#EF4444' }}>
                  {client.cplTrend < 0 ? <TrendingDown size={12} /> : <TrendingUp size={12} />}
                  <span className="text-xs">{Math.abs(client.cplTrend).toFixed(1)}%</span>
                </span>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-lg p-3 text-center" style={{ backgroundColor: '#1A1A1A' }}>
          <span className="text-sm" style={{ color: '#737373' }}>Campaigns paused — no active spend</span>
        </div>
      )}

      {/* Action Buttons */}
      <div className="grid grid-cols-3 gap-2">
        <button
          onClick={e => { e.stopPropagation(); navigate(`/clients/${client.id}?tab=campaigns`); }}
          className="flex items-center justify-center gap-1 py-2 px-2 rounded-lg text-xs font-medium transition-all hover:opacity-90"
          style={{ backgroundColor: '#D4AF37', color: '#000' }}
        >
          <BarChart2 size={12} />
          Analytics
        </button>
        <button
          onClick={e => { e.stopPropagation(); navigate(`/studio/images?client=${client.id}`); }}
          className="flex items-center justify-center gap-1 py-2 px-2 rounded-lg text-xs font-medium transition-all hover:bg-zinc-800"
          style={{ border: '1px solid #D4AF37', color: '#D4AF37', backgroundColor: 'transparent' }}
        >
          <PlusSquare size={12} />
          Create Ad
        </button>
        <button
          onClick={e => { e.stopPropagation(); navigate(`/research/competitors?client=${client.id}`); }}
          className="flex items-center justify-center gap-1 py-2 px-2 rounded-lg text-xs font-medium transition-all hover:bg-zinc-800"
          style={{ border: '1px solid #2A2A2A', color: '#A3A3A3', backgroundColor: 'transparent' }}
        >
          <Search size={12} />
          Research
        </button>
      </div>
    </div>
  );
}
