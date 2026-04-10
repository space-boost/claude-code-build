import { useState } from 'react';
import {
  Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, AreaChart, Area
} from 'recharts';
import { Link } from 'react-router-dom';
import { TrendingUp, TrendingDown, Users, AlertCircle, DollarSign, Target, Bell, X } from 'lucide-react';
import { clients, alerts, dashboardStats, timeSeriesData30, timeSeriesData60, timeSeriesData90 } from '../data/mockData';
import ClientCard from '../components/ClientCard';

const KPICard = ({
  title, value, subtitle, trend, trendLabel, icon, iconBg, borderColor
}: {
  title: string; value: string; subtitle?: string; trend?: 'up' | 'down' | 'neutral';
  trendLabel?: string; icon: React.ReactNode; iconBg: string; borderColor?: string;
}) => (
  <div
    className="card-hover rounded-xl p-5 flex flex-col gap-3"
    style={{ backgroundColor: '#111111', border: `1px solid ${borderColor || '#2A2A2A'}` }}
  >
    <div className="flex items-start justify-between">
      <div>
        <div className="text-xs font-medium uppercase tracking-wider mb-1" style={{ color: '#737373' }}>{title}</div>
        <div className="text-3xl font-bold text-white">{value}</div>
        {subtitle && <div className="text-xs mt-1" style={{ color: '#A3A3A3' }}>{subtitle}</div>}
      </div>
      <div className="rounded-lg p-2.5" style={{ backgroundColor: iconBg }}>
        {icon}
      </div>
    </div>
    {trendLabel && (
      <div className="flex items-center gap-1">
        {trend === 'down' && <TrendingDown size={14} style={{ color: '#22C55E' }} />}
        {trend === 'up' && <TrendingUp size={14} style={{ color: '#EF4444' }} />}
        {trend === 'neutral' && <div style={{ width: 14, height: 14 }} />}
        <span className="text-xs" style={{ color: trend === 'down' ? '#22C55E' : trend === 'up' ? '#EF4444' : '#A3A3A3' }}>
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
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Dashboard</h1>
        <p style={{ color: '#737373' }} className="text-sm mt-1">Meta Ads Intelligence — All Accounts Overview</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 mb-6">
        <KPICard
          title="Total Spend MTD"
          value={`$${(dashboardStats.totalSpend / 1000).toFixed(0)}k`}
          subtitle="Across all active accounts"
          trend="up"
          trendLabel="+12% vs last month"
          icon={<DollarSign size={18} style={{ color: '#D4AF37' }} />}
          iconBg="#1A1507"
          borderColor="#2A2A2A"
        />
        <KPICard
          title="Total Leads MTD"
          value={`${dashboardStats.totalLeads}`}
          subtitle="From 5 active accounts"
          trend="down"
          trendLabel="+8% vs last month"
          icon={<Target size={18} style={{ color: '#22C55E' }} />}
          iconBg="#052E16"
          borderColor="#2A2A2A"
        />
        <KPICard
          title="Blended CPL"
          value={`$${dashboardStats.blendedCPL}`}
          subtitle="Benchmark: $75"
          trend="down"
          trendLabel="25% under benchmark"
          icon={<TrendingDown size={18} style={{ color: '#22C55E' }} />}
          iconBg="#052E16"
          borderColor="#22C55E"
        />
        <KPICard
          title="Avg CPL vs Benchmark"
          value="$56 / $75"
          subtitle="All accounts avg"
          trend="down"
          trendLabel="Performing well"
          icon={<BarChart2Icon size={18} />}
          iconBg="#0A0A0A"
          borderColor="#2A2A2A"
        />
        <KPICard
          title="Active Accounts"
          value={`${dashboardStats.activeAccounts}/${dashboardStats.totalAccounts}`}
          subtitle="1 paused, 1 in alert"
          trend="neutral"
          trendLabel="1 needs attention"
          icon={<Users size={18} style={{ color: '#D4AF37' }} />}
          iconBg="#1A1507"
          borderColor="#2A2A2A"
        />
        <KPICard
          title="Critical Alerts"
          value={`${dashboardStats.criticalAlerts}`}
          subtitle="Require immediate action"
          trend="up"
          trendLabel="2 new since yesterday"
          icon={<AlertCircle size={18} style={{ color: '#EF4444' }} />}
          iconBg="#450A0A"
          borderColor="#EF4444"
        />
      </div>

      {/* Chart + Alerts Row */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 mb-6">
        {/* Performance Chart */}
        <div
          className="xl:col-span-2 rounded-xl p-5"
          style={{ backgroundColor: '#111111', border: '1px solid #2A2A2A' }}
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-white">Performance Trends</h2>
            <div className="flex gap-1">
              {(['30', '60', '90'] as const).map(d => (
                <button
                  key={d}
                  onClick={() => setDateRange(d)}
                  className="px-3 py-1 rounded text-xs font-medium transition-all"
                  style={{
                    backgroundColor: dateRange === d ? '#D4AF37' : '#1A1A1A',
                    color: dateRange === d ? '#000' : '#A3A3A3',
                    border: `1px solid ${dateRange === d ? '#D4AF37' : '#2A2A2A'}`
                  }}
                >
                  {d}d
                </button>
              ))}
            </div>
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={chartData} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
              <defs>
                <linearGradient id="spendGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#D4AF37" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#D4AF37" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="leadsGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#22C55E" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#22C55E" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1A1A1A" />
              <XAxis
                dataKey="date"
                tick={{ fill: '#737373', fontSize: 11 }}
                interval={Math.floor(chartData.length / 8)}
                axisLine={{ stroke: '#2A2A2A' }}
                tickLine={false}
              />
              <YAxis
                yAxisId="left"
                tick={{ fill: '#737373', fontSize: 11 }}
                axisLine={{ stroke: '#2A2A2A' }}
                tickLine={false}
              />
              <YAxis
                yAxisId="right"
                orientation="right"
                tick={{ fill: '#737373', fontSize: 11 }}
                axisLine={{ stroke: '#2A2A2A' }}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{ backgroundColor: '#1A1A1A', border: '1px solid #2A2A2A', borderRadius: '8px', color: '#fff' }}
                labelStyle={{ color: '#D4AF37' }}
              />
              <Legend
                wrapperStyle={{ fontSize: '12px', color: '#A3A3A3' }}
              />
              <Area yAxisId="left" type="monotone" dataKey="spend" name="Spend ($)" stroke="#D4AF37" fill="url(#spendGradient)" strokeWidth={2} dot={false} />
              <Area yAxisId="right" type="monotone" dataKey="leads" name="Leads" stroke="#22C55E" fill="url(#leadsGradient)" strokeWidth={2} dot={false} />
              <Line yAxisId="left" type="monotone" dataKey="cpl" name="CPL ($)" stroke="#F59E0B" strokeWidth={1.5} dot={false} strokeDasharray="4 2" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Alerts Panel */}
        <div
          className="rounded-xl p-5 flex flex-col"
          style={{ backgroundColor: '#111111', border: '1px solid #2A2A2A' }}
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-white flex items-center gap-2">
              <Bell size={16} style={{ color: '#D4AF37' }} />
              Active Alerts
            </h2>
            <span className="text-xs font-semibold px-2 py-1 rounded-full bg-red-900 text-red-400">
              {visibleAlerts.length} active
            </span>
          </div>
          <div className="flex flex-col gap-3 flex-1">
            {visibleAlerts.map(alert => (
              <div
                key={alert.id}
                className="rounded-lg p-3 relative"
                style={{
                  backgroundColor: '#1A1A1A',
                  borderLeft: `3px solid ${severityColors[alert.severity]}`
                }}
              >
                <button
                  onClick={() => setDismissedAlerts(prev => [...prev, alert.id])}
                  className="absolute top-2 right-2 text-gray-600 hover:text-gray-400 transition-colors"
                >
                  <X size={12} />
                </button>
                <div className="flex items-center gap-2 mb-1">
                  <span
                    className="text-xs font-bold px-1.5 py-0.5 rounded"
                    style={{ backgroundColor: `${severityColors[alert.severity]}20`, color: severityColors[alert.severity] }}
                  >
                    {alert.severity}
                  </span>
                  <span className="text-xs font-medium text-white">{alert.clientName}</span>
                </div>
                <p className="text-xs pr-4" style={{ color: '#A3A3A3' }}>{alert.description}</p>
              </div>
            ))}
            {visibleAlerts.length === 0 && (
              <div className="flex-1 flex items-center justify-center text-sm" style={{ color: '#737373' }}>
                No active alerts
              </div>
            )}
          </div>
          <Link to="/alerts" className="mt-3 text-center text-xs font-medium hover:underline" style={{ color: '#D4AF37' }}>
            View All Alerts →
          </Link>
        </div>
      </div>

      {/* Client Cards */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-white">Client Accounts</h2>
          <Link to="/clients" className="text-xs font-medium hover:underline" style={{ color: '#D4AF37' }}>
            View All →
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

// Inline icon since recharts needs a named import
function BarChart2Icon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="#D4AF37" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="20" x2="18" y2="10" />
      <line x1="12" y1="20" x2="12" y2="4" />
      <line x1="6" y1="20" x2="6" y2="14" />
    </svg>
  );
}
