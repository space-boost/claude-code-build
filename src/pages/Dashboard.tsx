import { useState } from 'react';
import {
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, AreaChart, Area, Line
} from 'recharts';
import { Link } from 'react-router-dom';
import { TrendingUp, TrendingDown, Users, AlertCircle, DollarSign, Target, Bell, X, ArrowUpRight } from 'lucide-react';
import { clients, alerts, dashboardStats, timeSeriesData30, timeSeriesData60, timeSeriesData90 } from '../data/mockData';
import ClientCard from '../components/ClientCard';

const KPICard = ({
  title, value, subtitle, trend, trendLabel, icon, accentColor
}: {
  title: string; value: string; subtitle?: string; trend?: 'up' | 'down' | 'neutral';
  trendLabel?: string; icon: React.ReactNode; accentColor: string;
}) => (
  <div
    className="kpi-card p-5 flex flex-col gap-3"
    style={{ '--accent-color': accentColor } as React.CSSProperties}
  >
    <div className="flex items-start justify-between">
      <div className="flex-1 min-w-0">
        <div className="text-[10px] font-semibold uppercase tracking-[0.12em] mb-2" style={{ color: '#555' }}>{title}</div>
        <div className="text-2xl font-bold text-white tabular-nums">{value}</div>
        {subtitle && <div className="text-[11px] mt-1.5" style={{ color: '#555' }}>{subtitle}</div>}
      </div>
      <div
        className="rounded-xl p-2.5 flex-shrink-0"
        style={{ background: `linear-gradient(135deg, ${accentColor}18, ${accentColor}08)`, border: `1px solid ${accentColor}22` }}
      >
        {icon}
      </div>
    </div>
    {trendLabel && (
      <div className="flex items-center gap-1.5 pt-1" style={{ borderTop: '1px solid rgba(255,255,255,0.04)' }}>
        {trend === 'down' && <TrendingDown size={13} style={{ color: '#22C55E' }} />}
        {trend === 'up' && <TrendingUp size={13} style={{ color: '#EF4444' }} />}
        {trend === 'neutral' && <ArrowUpRight size={13} style={{ color: '#555' }} />}
        <span className="text-[11px]" style={{ color: trend === 'down' ? '#22C55E' : trend === 'up' ? '#EF4444' : '#555' }}>
          {trendLabel}
        </span>
      </div>
    )}
  </div>
);

const severityColors: Record<string, string> = {
  CRITICAL: '#EF4444',
  HIGH: '#F97316',
  MEDIUM: '#F59E0B',
  LOW: '#3B82F6',
};

const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: Array<{ name: string; value: number; color: string; }>; label?: string }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl p-3" style={{ backgroundColor: '#111', border: '1px solid rgba(212,175,55,0.2)', boxShadow: '0 8px 32px rgba(0,0,0,0.5)' }}>
      <div className="text-xs font-semibold mb-2" style={{ color: '#D4AF37' }}>{label}</div>
      {payload.map((p) => (
        <div key={p.name} className="flex items-center gap-2 text-xs mb-1">
          <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: p.color }} />
          <span style={{ color: '#888' }}>{p.name}:</span>
          <span className="font-semibold text-white">{p.name === 'Spend ($)' || p.name === 'CPL ($)' ? `$${p.value}` : p.value}</span>
        </div>
      ))}
    </div>
  );
};

export default function Dashboard() {
  const [dateRange, setDateRange] = useState<'30' | '60' | '90'>('30');
  const [dismissedAlerts, setDismissedAlerts] = useState<string[]>([]);

  const timeData = dateRange === '30' ? timeSeriesData30 : dateRange === '60' ? timeSeriesData60 : timeSeriesData90;
  const visibleAlerts = alerts.filter(a => !dismissedAlerts.includes(a.id) && !a.dismissed).slice(0, 4);

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return `${d.getMonth() + 1}/${d.getDate()}`;
  };

  const chartData = timeData.map(d => ({
    ...d,
    date: formatDate(d.date),
    spend: Math.round(d.spend),
    cpl: Math.round(d.cpl)
  }));

  return (
    <div className="p-6 min-h-full animate-fade-in">
      {/* Header */}
      <div className="mb-7 flex items-end justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.15em] mb-1.5" style={{ color: '#D4AF37' }}>Overview</p>
          <h1 className="text-2xl font-bold text-white">Dashboard</h1>
          <p className="text-sm mt-1" style={{ color: '#555' }}>Meta Ads Intelligence — All Accounts</p>
        </div>
        <div className="text-right">
          <div className="text-xs mb-1" style={{ color: '#555' }}>Last updated</div>
          <div className="text-sm font-medium text-white">Today, 9:41 AM</div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3 mb-6">
        <KPICard
          title="Total Spend MTD"
          value={`$${(dashboardStats.totalSpend / 1000).toFixed(0)}k`}
          subtitle="All active accounts"
          trend="up"
          trendLabel="+12% vs last month"
          icon={<DollarSign size={18} style={{ color: '#D4AF37' }} />}
          accentColor="#D4AF37"
        />
        <KPICard
          title="Total Leads MTD"
          value={`${dashboardStats.totalLeads}`}
          subtitle="5 active accounts"
          trend="down"
          trendLabel="+8% vs last month"
          icon={<Target size={18} style={{ color: '#22C55E' }} />}
          accentColor="#22C55E"
        />
        <KPICard
          title="Blended CPL"
          value={`$${dashboardStats.blendedCPL}`}
          subtitle="Benchmark: $75"
          trend="down"
          trendLabel="25% under benchmark"
          icon={<TrendingDown size={18} style={{ color: '#22C55E' }} />}
          accentColor="#22C55E"
        />
        <KPICard
          title="CPL vs Benchmark"
          value="$56 / $75"
          subtitle="All accounts avg"
          trend="down"
          trendLabel="Performing well"
          icon={<BarChart2Icon size={18} color="#3B82F6" />}
          accentColor="#3B82F6"
        />
        <KPICard
          title="Active Accounts"
          value={`${dashboardStats.activeAccounts}/${dashboardStats.totalAccounts}`}
          subtitle="1 paused, 1 alert"
          trend="neutral"
          trendLabel="1 needs attention"
          icon={<Users size={18} style={{ color: '#D4AF37' }} />}
          accentColor="#D4AF37"
        />
        <KPICard
          title="Critical Alerts"
          value={`${dashboardStats.criticalAlerts}`}
          subtitle="Immediate action"
          trend="up"
          trendLabel="2 new since yesterday"
          icon={<AlertCircle size={18} style={{ color: '#EF4444' }} />}
          accentColor="#EF4444"
        />
      </div>

      {/* Chart + Alerts Row */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 mb-6">
        {/* Performance Chart */}
        <div className="chart-container xl:col-span-2 p-5">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-base font-semibold text-white">Performance Trends</h2>
              <p className="text-[11px] mt-0.5" style={{ color: '#555' }}>Spend, Leads & CPL over time</p>
            </div>
            <div className="flex gap-1 p-1 rounded-xl" style={{ backgroundColor: '#111', border: '1px solid rgba(255,255,255,0.06)' }}>
              {(['30', '60', '90'] as const).map(d => (
                <button
                  key={d}
                  onClick={() => setDateRange(d)}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold transition-all"
                  style={{
                    backgroundColor: dateRange === d ? '#D4AF37' : 'transparent',
                    color: dateRange === d ? '#000' : '#666',
                  }}
                >
                  {d}d
                </button>
              ))}
            </div>
          </div>
          <ResponsiveContainer width="100%" height={270}>
            <AreaChart data={chartData} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
              <defs>
                <linearGradient id="spendGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#D4AF37" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#D4AF37" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="leadsGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#22C55E" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#22C55E" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
              <XAxis
                dataKey="date"
                tick={{ fill: '#555', fontSize: 11 }}
                interval={Math.floor(chartData.length / 7)}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                yAxisId="left"
                tick={{ fill: '#555', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                yAxisId="right"
                orientation="right"
                tick={{ fill: '#555', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend
                wrapperStyle={{ fontSize: '11px', color: '#666', paddingTop: '12px' }}
              />
              <Area yAxisId="left" type="monotone" dataKey="spend" name="Spend ($)" stroke="#D4AF37" fill="url(#spendGrad)" strokeWidth={2} dot={false} />
              <Area yAxisId="right" type="monotone" dataKey="leads" name="Leads" stroke="#22C55E" fill="url(#leadsGrad)" strokeWidth={2} dot={false} />
              <Line yAxisId="left" type="monotone" dataKey="cpl" name="CPL ($)" stroke="#F59E0B" strokeWidth={1.5} dot={false} strokeDasharray="4 2" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Alerts Panel */}
        <div className="chart-container p-5 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-white flex items-center gap-2">
              <Bell size={15} style={{ color: '#D4AF37' }} />
              Active Alerts
            </h2>
            <span className="text-[10px] font-bold px-2 py-1 rounded-md" style={{ backgroundColor: 'rgba(239,68,68,0.1)', color: '#EF4444' }}>
              {visibleAlerts.length} active
            </span>
          </div>
          <div className="flex flex-col gap-2.5 flex-1">
            {visibleAlerts.map(alert => (
              <div
                key={alert.id}
                className="rounded-xl p-3.5 relative group"
                style={{
                  background: `linear-gradient(135deg, rgba(${alert.severity === 'CRITICAL' ? '239,68,68' : alert.severity === 'HIGH' ? '249,115,22' : alert.severity === 'MEDIUM' ? '245,158,11' : '59,130,246'},0.06), rgba(17,17,17,0.8))`,
                  borderLeft: `3px solid ${severityColors[alert.severity]}`,
                  border: `1px solid rgba(255,255,255,0.05)`,
                  borderLeftWidth: '3px',
                  borderLeftColor: severityColors[alert.severity],
                }}
              >
                <button
                  onClick={() => setDismissedAlerts(prev => [...prev, alert.id])}
                  className="absolute top-2.5 right-2.5 opacity-0 group-hover:opacity-100 transition-opacity"
                  style={{ color: '#555' }}
                >
                  <X size={12} />
                </button>
                <div className="flex items-center gap-2 mb-1.5">
                  <span
                    className="text-[10px] font-bold px-1.5 py-0.5 rounded"
                    style={{ backgroundColor: `${severityColors[alert.severity]}18`, color: severityColors[alert.severity] }}
                  >
                    {alert.severity}
                  </span>
                  <span className="text-xs font-semibold text-white">{alert.clientName}</span>
                </div>
                <p className="text-[11px] leading-relaxed pr-4" style={{ color: '#777' }}>{alert.description}</p>
              </div>
            ))}
            {visibleAlerts.length === 0 && (
              <div className="flex-1 flex flex-col items-center justify-center" style={{ color: '#444' }}>
                <div className="w-10 h-10 rounded-full flex items-center justify-center mb-2" style={{ backgroundColor: '#111' }}>
                  <span style={{ fontSize: 18 }}>✓</span>
                </div>
                <span className="text-sm">No active alerts</span>
              </div>
            )}
          </div>
          <Link to="/alerts" className="mt-4 pt-3 text-center text-xs font-semibold hover:underline flex items-center justify-center gap-1"
            style={{ color: '#D4AF37', borderTop: '1px solid rgba(255,255,255,0.04)' }}>
            View All Alerts <ArrowUpRight size={12} />
          </Link>
        </div>
      </div>

      {/* Client Cards */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-base font-semibold text-white">Client Accounts</h2>
            <p className="text-xs mt-0.5" style={{ color: '#555' }}>{clients.length} accounts managed</p>
          </div>
          <Link to="/clients" className="text-xs font-semibold hover:underline flex items-center gap-1" style={{ color: '#D4AF37' }}>
            View All <ArrowUpRight size={12} />
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {clients.map(client => (
            <ClientCard key={client.id} client={client} />
          ))}
        </div>
      </div>
    </div>
  );
}

function BarChart2Icon({ size = 18, color = '#D4AF37' }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="20" x2="18" y2="10" />
      <line x1="12" y1="20" x2="12" y2="4" />
      <line x1="6" y1="20" x2="6" y2="14" />
    </svg>
  );
}
