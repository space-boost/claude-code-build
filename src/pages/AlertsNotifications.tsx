import { useState } from 'react';
import { X, ChevronDown, ChevronUp, AlertCircle, TrendingUp, Zap, Users } from 'lucide-react';
import { alerts as allAlerts } from '../data/mockData';

type SeverityFilter = 'All' | 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';

const severityColors: Record<string, { bar: string; bg: string; text: string; badge: string }> = {
  CRITICAL: { bar: '#EF4444', bg: '#450A0A', text: '#EF4444', badge: '#450A0A' },
  HIGH: { bar: '#F97316', bg: '#431407', text: '#F97316', badge: '#431407' },
  MEDIUM: { bar: '#F59E0B', bg: '#451A03', text: '#F59E0B', badge: '#451A03' },
  LOW: { bar: '#3B82F6', bg: '#172554', text: '#3B82F6', badge: '#172554' },
};

const typeIcons: Record<string, React.ReactNode> = {
  'CPL Spike': <TrendingUp size={16} />,
  'Budget Overspend': <AlertCircle size={16} />,
  'Creative Fatigue': <Zap size={16} />,
  'Audience Saturation': <Users size={16} />,
  'CTR Drop': <TrendingUp size={16} />,
  'Budget Utilization': <AlertCircle size={16} />,
  'New Competitor': <Users size={16} />,
  'Seasonal Opportunity': <Zap size={16} />,
};

const timeAgo = (timestamp: string) => {
  const now = new Date();
  const then = new Date(timestamp);
  const diff = Math.floor((now.getTime() - then.getTime()) / 1000 / 60 / 60);
  if (diff < 1) return 'Just now';
  if (diff < 24) return `${diff}h ago`;
  return `${Math.floor(diff / 24)}d ago`;
};

export default function AlertsNotifications() {
  const [filter, setFilter] = useState<SeverityFilter>('All');
  const [dismissed, setDismissed] = useState<string[]>([]);
  const [historyOpen, setHistoryOpen] = useState(false);

  const activeAlerts = allAlerts.filter(a => !dismissed.includes(a.id) && !a.dismissed);
  const filtered = filter === 'All' ? activeAlerts : activeAlerts.filter(a => a.severity === filter);

  const counts = {
    CRITICAL: activeAlerts.filter(a => a.severity === 'CRITICAL').length,
    HIGH: activeAlerts.filter(a => a.severity === 'HIGH').length,
    MEDIUM: activeAlerts.filter(a => a.severity === 'MEDIUM').length,
    LOW: activeAlerts.filter(a => a.severity === 'LOW').length,
  };

  return (
    <div className="p-6 min-h-full animate-fade-in">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Alerts & Notifications</h1>
        <p className="text-sm mt-1" style={{ color: '#737373' }}>Performance issues and optimization opportunities</p>
      </div>

      {/* Summary Row */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        {(['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'] as const).map(s => (
          <div key={s}
            className="rounded-xl p-4 flex items-center gap-3 cursor-pointer transition-all hover:border-opacity-80"
            style={{
              backgroundColor: '#111111',
              border: `1px solid ${filter === s ? severityColors[s].bar : '#2A2A2A'}`
            }}
            onClick={() => setFilter(filter === s ? 'All' : s)}
          >
            <div className="rounded-lg p-2" style={{ backgroundColor: severityColors[s].bg }}>
              <AlertCircle size={18} style={{ color: severityColors[s].bar }} />
            </div>
            <div>
              <div className="text-2xl font-bold" style={{ color: severityColors[s].bar }}>{counts[s]}</div>
              <div className="text-xs font-semibold capitalize" style={{ color: severityColors[s].text }}>{s}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-1 mb-6 border-b" style={{ borderColor: '#2A2A2A' }}>
        {(['All', 'CRITICAL', 'HIGH', 'MEDIUM', 'LOW'] as SeverityFilter[]).map(s => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className="px-4 py-2.5 text-sm font-medium transition-all border-b-2 -mb-px"
            style={{
              color: filter === s ? (s === 'All' ? '#D4AF37' : severityColors[s].bar) : '#737373',
              borderBottomColor: filter === s ? (s === 'All' ? '#D4AF37' : severityColors[s].bar) : 'transparent',
            }}
          >
            {s} {s !== 'All' && <span className="ml-1 text-xs">({counts[s]})</span>}
          </button>
        ))}
      </div>

      {/* Alert List */}
      <div className="space-y-3 mb-8">
        {filtered.length === 0 && (
          <div className="flex flex-col items-center justify-center py-14 rounded-xl"
            style={{ backgroundColor: '#111111', border: '1px solid #2A2A2A' }}>
            <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-3" style={{ backgroundColor: '#1A1A1A' }}>
              <span style={{ fontSize: 22 }}>✓</span>
            </div>
            <p className="text-base font-semibold text-white mb-1">All clear</p>
            <p className="text-sm" style={{ color: '#737373' }}>
              {filter === 'All' ? 'No active alerts right now.' : `No ${filter} alerts.`}
            </p>
          </div>
        )}
        {filtered.map(alert => {
          const sc = severityColors[alert.severity];
          return (
            <div key={alert.id}
              className="rounded-xl overflow-hidden flex animate-fade-in"
              style={{ backgroundColor: '#111111', border: '1px solid #2A2A2A' }}>
              {/* Left Color Bar */}
              <div style={{ width: '4px', backgroundColor: sc.bar, flexShrink: 0 }} />

              <div className="flex-1 p-5">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-xs font-bold px-2 py-1 rounded-full"
                      style={{ backgroundColor: sc.badge, color: sc.text }}>
                      {alert.severity}
                    </span>
                    <span className="flex items-center gap-1 text-sm font-semibold text-white">
                      <span style={{ color: sc.text }}>{typeIcons[alert.type] || <AlertCircle size={16} />}</span>
                      {alert.type}
                    </span>
                    <span className="text-xs px-2 py-1 rounded-full" style={{ backgroundColor: '#1A1A1A', color: '#A3A3A3' }}>
                      {alert.clientName}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs" style={{ color: '#737373' }}>{timeAgo(alert.timestamp)}</span>
                    <button onClick={() => setDismissed(prev => [...prev, alert.id])}
                      className="text-gray-600 hover:text-gray-400 transition-colors">
                      <X size={16} />
                    </button>
                  </div>
                </div>

                <h3 className="text-base font-semibold text-white mb-1">{alert.title}</h3>
                <p className="text-sm mb-3" style={{ color: '#A3A3A3' }}>{alert.description}</p>

                <div className="flex items-start gap-2 mb-4">
                  <span className="text-xs font-semibold" style={{ color: '#737373' }}>Recommended:</span>
                  <span className="text-xs" style={{ color: '#A3A3A3' }}>{alert.recommendedAction}</span>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => setDismissed(prev => [...prev, alert.id])}
                    className="px-4 py-2 rounded-lg text-xs font-medium transition-all hover:bg-zinc-800"
                    style={{ border: '1px solid #2A2A2A', color: '#737373' }}>
                    Dismiss
                  </button>
                  <button
                    className="px-4 py-2 rounded-lg text-xs font-bold transition-all hover:opacity-90"
                    style={{ backgroundColor: sc.text, color: '#000' }}>
                    Take Action
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Alert History */}
      <div className="rounded-xl overflow-hidden" style={{ backgroundColor: '#111111', border: '1px solid #2A2A2A' }}>
        <button
          onClick={() => setHistoryOpen(!historyOpen)}
          className="w-full px-5 py-4 flex items-center justify-between hover:bg-zinc-900 transition-colors"
        >
          <span className="text-sm font-semibold text-white">Alert History ({dismissed.length} dismissed)</span>
          {historyOpen ? <ChevronUp size={16} style={{ color: '#737373' }} /> : <ChevronDown size={16} style={{ color: '#737373' }} />}
        </button>
        {historyOpen && (
          <div className="px-5 pb-4 space-y-2">
            {dismissed.length === 0 && (
              <p className="text-sm py-3" style={{ color: '#737373' }}>No dismissed alerts yet</p>
            )}
            {allAlerts.filter(a => dismissed.includes(a.id)).map(alert => (
              <div key={alert.id} className="flex items-center justify-between py-2 border-b last:border-0"
                style={{ borderColor: '#1A1A1A' }}>
                <div className="flex items-center gap-2">
                  <span className="text-xs px-2 py-0.5 rounded"
                    style={{ backgroundColor: severityColors[alert.severity].badge, color: severityColors[alert.severity].text }}>
                    {alert.severity}
                  </span>
                  <span className="text-sm text-white">{alert.title}</span>
                  <span className="text-xs" style={{ color: '#737373' }}>— {alert.clientName}</span>
                </div>
                <button onClick={() => setDismissed(prev => prev.filter(id => id !== alert.id))}
                  className="text-xs px-2 py-1 rounded transition-colors hover:bg-zinc-800"
                  style={{ color: '#D4AF37', border: '1px solid #D4AF37' }}>
                  Restore
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
