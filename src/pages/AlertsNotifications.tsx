import { useState } from 'react';
import { X, ChevronDown, ChevronUp, AlertCircle, TrendingUp, Zap, Users } from 'lucide-react';
import { alerts as allAlerts } from '../data/mockData';

type SeverityFilter = 'All' | 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';

const severityColors: Record<string, { bar: string; bg: string; text: string; badge: string }> = {
  CRITICAL: { bar: '#EF4444', bg: 'rgba(239,68,68,0.08)', text: '#EF4444', badge: 'rgba(239,68,68,0.12)' },
  HIGH: { bar: '#F97316', bg: 'rgba(249,115,22,0.08)', text: '#F97316', badge: 'rgba(249,115,22,0.12)' },
  MEDIUM: { bar: '#F59E0B', bg: 'rgba(245,158,11,0.08)', text: '#F59E0B', badge: 'rgba(245,158,11,0.12)' },
  LOW: { bar: '#3B82F6', bg: 'rgba(59,130,246,0.08)', text: '#3B82F6', badge: 'rgba(59,130,246,0.12)' },
};

const typeIcons: Record<string, React.ReactNode> = {
  'CPL Spike': <TrendingUp size={15} />,
  'Budget Overspend': <AlertCircle size={15} />,
  'Creative Fatigue': <Zap size={15} />,
  'Audience Saturation': <Users size={15} />,
  'CTR Drop': <TrendingUp size={15} />,
  'Budget Utilization': <AlertCircle size={15} />,
  'New Competitor': <Users size={15} />,
  'Seasonal Opportunity': <Zap size={15} />,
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
      <div className="mb-7">
        <p className="text-xs font-semibold uppercase tracking-[0.15em] mb-1.5" style={{ color: '#D4AF37' }}>Monitoring</p>
        <h1 className="text-2xl font-bold text-white">Alerts & Notifications</h1>
        <p className="text-sm mt-1" style={{ color: '#555' }}>Performance issues and optimization opportunities</p>
      </div>

      {/* Summary Row */}
      <div className="grid grid-cols-4 gap-3 mb-6">
        {(['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'] as const).map(s => {
          const sc = severityColors[s];
          const isActive = filter === s;
          return (
            <div key={s}
              className="rounded-2xl p-4 flex items-center gap-3 cursor-pointer transition-all"
              style={{
                background: isActive
                  ? `linear-gradient(135deg, ${sc.bg}, rgba(13,13,13,0.9))`
                  : 'linear-gradient(145deg, #111111, #0D0D0D)',
                border: `1px solid ${isActive ? sc.bar + '40' : 'rgba(255,255,255,0.06)'}`,
                boxShadow: isActive ? `0 4px 20px ${sc.bar}12` : 'none',
              }}
              onClick={() => setFilter(filter === s ? 'All' : s)}
            >
              <div className="rounded-xl p-2.5" style={{ background: sc.bg, border: `1px solid ${sc.bar}25` }}>
                <AlertCircle size={17} style={{ color: sc.bar }} />
              </div>
              <div>
                <div className="text-2xl font-bold tabular-nums" style={{ color: sc.bar }}>{counts[s]}</div>
                <div className="text-[11px] font-semibold mt-0.5" style={{ color: isActive ? sc.text : '#555' }}>{s}</div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-0 mb-6" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
        {(['All', 'CRITICAL', 'HIGH', 'MEDIUM', 'LOW'] as SeverityFilter[]).map(s => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className="px-4 py-2.5 text-sm font-medium transition-all relative -mb-px"
            style={{
              color: filter === s ? (s === 'All' ? '#D4AF37' : severityColors[s].bar) : '#555',
            }}
          >
            {s} {s !== 'All' && <span className="ml-1 text-[11px]">({counts[s]})</span>}
            {filter === s && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 rounded-t"
                style={{ background: s === 'All' ? '#D4AF37' : severityColors[s].bar }} />
            )}
          </button>
        ))}
      </div>

      {/* Alert List */}
      <div className="space-y-3 mb-8">
        {filtered.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 rounded-2xl"
            style={{ background: 'linear-gradient(145deg, #0D0D0D, #080808)', border: '1px solid rgba(255,255,255,0.05)' }}>
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4"
              style={{ backgroundColor: '#111', border: '1px solid rgba(255,255,255,0.06)', fontSize: 24 }}>
              ✓
            </div>
            <p className="text-base font-semibold text-white mb-1">All clear</p>
            <p className="text-sm" style={{ color: '#555' }}>
              {filter === 'All' ? 'No active alerts right now.' : `No ${filter} alerts.`}
            </p>
          </div>
        )}
        {filtered.map(alert => {
          const sc = severityColors[alert.severity];
          return (
            <div key={alert.id}
              className="rounded-2xl overflow-hidden flex animate-fade-in group"
              style={{
                background: `linear-gradient(135deg, ${sc.bg} 0%, rgba(13,13,13,0.95) 100%)`,
                border: `1px solid rgba(255,255,255,0.06)`,
                borderLeft: `3px solid ${sc.bar}`,
              }}>
              <div className="flex-1 p-5">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <span className="text-[11px] font-bold px-2.5 py-1 rounded-lg"
                      style={{ backgroundColor: sc.badge, color: sc.text }}>
                      {alert.severity}
                    </span>
                    <span className="flex items-center gap-1.5 text-sm font-semibold text-white">
                      <span style={{ color: sc.text }}>{typeIcons[alert.type] || <AlertCircle size={15} />}</span>
                      {alert.type}
                    </span>
                    <span className="text-[11px] px-2.5 py-1 rounded-lg"
                      style={{ backgroundColor: 'rgba(255,255,255,0.05)', color: '#888' }}>
                      {alert.clientName}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0 ml-3">
                    <span className="text-[11px]" style={{ color: '#555' }}>{timeAgo(alert.timestamp)}</span>
                    <button onClick={() => setDismissed(prev => [...prev, alert.id])}
                      className="opacity-40 group-hover:opacity-100 transition-opacity hover:text-white"
                      style={{ color: '#666' }}>
                      <X size={14} />
                    </button>
                  </div>
                </div>

                <h3 className="text-[15px] font-semibold text-white mb-1.5">{alert.title}</h3>
                <p className="text-sm mb-3 leading-relaxed" style={{ color: '#777' }}>{alert.description}</p>

                <div className="flex items-start gap-2 mb-4 p-3 rounded-xl"
                  style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.04)' }}>
                  <span className="text-[11px] font-semibold flex-shrink-0 mt-0.5" style={{ color: '#555' }}>Recommended:</span>
                  <span className="text-[12px] leading-relaxed" style={{ color: '#888' }}>{alert.recommendedAction}</span>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => setDismissed(prev => [...prev, alert.id])}
                    className="px-4 py-2 rounded-xl text-xs font-medium transition-all"
                    style={{ border: '1px solid rgba(255,255,255,0.08)', color: '#666', background: 'transparent' }}>
                    Dismiss
                  </button>
                  <button
                    className="px-5 py-2 rounded-xl text-xs font-bold transition-all hover:opacity-90"
                    style={{ background: `linear-gradient(135deg, ${sc.bar}, ${sc.bar}cc)`, color: sc.bar === '#F59E0B' || sc.bar === '#D4AF37' ? '#000' : '#fff' }}>
                    Take Action
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Alert History */}
      <div className="rounded-2xl overflow-hidden"
        style={{ background: 'linear-gradient(145deg, #111111, #0D0D0D)', border: '1px solid rgba(255,255,255,0.06)' }}>
        <button
          onClick={() => setHistoryOpen(!historyOpen)}
          className="w-full px-5 py-4 flex items-center justify-between transition-colors hover:bg-white/[0.02]"
        >
          <span className="text-sm font-semibold text-white">Alert History
            <span className="ml-2 text-[11px] font-normal" style={{ color: '#555' }}>({dismissed.length} dismissed)</span>
          </span>
          {historyOpen
            ? <ChevronUp size={15} style={{ color: '#555' }} />
            : <ChevronDown size={15} style={{ color: '#555' }} />}
        </button>
        {historyOpen && (
          <div className="px-5 pb-4 space-y-1.5" style={{ borderTop: '1px solid rgba(255,255,255,0.04)' }}>
            {dismissed.length === 0 && (
              <p className="text-sm py-4" style={{ color: '#555' }}>No dismissed alerts yet</p>
            )}
            {allAlerts.filter(a => dismissed.includes(a.id)).map(alert => (
              <div key={alert.id} className="flex items-center justify-between py-2.5"
                style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] px-2 py-0.5 rounded-lg font-semibold"
                    style={{ backgroundColor: severityColors[alert.severity].badge, color: severityColors[alert.severity].text }}>
                    {alert.severity}
                  </span>
                  <span className="text-sm text-white">{alert.title}</span>
                  <span className="text-xs" style={{ color: '#555' }}>— {alert.clientName}</span>
                </div>
                <button onClick={() => setDismissed(prev => prev.filter(id => id !== alert.id))}
                  className="btn-gold-outline text-xs px-3 py-1">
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
