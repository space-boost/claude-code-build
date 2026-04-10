import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import { TrendingUp, Calendar } from 'lucide-react';
import { seasonalTrendsData } from '../../data/mockData';

const heatColors: Record<string, string> = {
  peak: '#D4AF37',
  high: '#F59E0B',
  medium: '#6B7280',
  low: '#2A2A2A',
};
const heatTextColors: Record<string, string> = {
  peak: '#000',
  high: '#000',
  medium: '#E5E5E5',
  low: '#737373',
};

const opportunities = [
  {
    month: 'April',
    title: 'Spring Peak Approaching',
    description: 'Window replacement searches hit near-peak in April. Increase budget 20-30% starting April 1st.',
    impact: 'Estimated +25 additional leads/month',
    urgency: 'HIGH',
  },
  {
    month: 'May',
    title: 'Peak Season — All In',
    description: 'May is the #1 month for window/door searches. Max budget utilization recommended.',
    impact: 'Estimated +40 additional leads/month',
    urgency: 'HIGH',
  },
  {
    month: 'October',
    title: 'Fall Rush — Pre-Winter',
    description: 'Second peak season as homeowners rush to upgrade before winter. Shift messaging to energy savings.',
    impact: 'Estimated +30 additional leads/month',
    urgency: 'MEDIUM',
  },
  {
    month: 'January-February',
    title: 'Off-Season Opportunity',
    description: 'Reduce CPL expectations. Competitor volume drops — good time to grab cheaper leads.',
    impact: 'Estimated 30% lower CPL',
    urgency: 'LOW',
  },
];

export default function SeasonalTrends() {
  return (
    <div className="p-6 min-h-full animate-fade-in">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Seasonal Trends</h1>
        <p className="text-sm mt-1" style={{ color: '#737373' }}>Google Trends data and seasonal demand patterns for windows & doors</p>
      </div>

      {/* Search Volume Chart */}
      <div className="rounded-xl p-5 mb-6" style={{ backgroundColor: '#111111', border: '1px solid #2A2A2A' }}>
        <h3 className="text-base font-semibold text-white mb-4 flex items-center gap-2">
          <TrendingUp size={16} style={{ color: '#D4AF37' }} />
          Google Trends Search Volume (Annual)
        </h3>
        <ResponsiveContainer width="100%" height={280}>
          <LineChart data={seasonalTrendsData} margin={{ top: 5, right: 20, left: -20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1A1A1A" />
            <XAxis dataKey="month" tick={{ fill: '#737373', fontSize: 11 }} axisLine={{ stroke: '#2A2A2A' }} tickLine={false} />
            <YAxis tick={{ fill: '#737373', fontSize: 11 }} axisLine={{ stroke: '#2A2A2A' }} tickLine={false} domain={[0, 100]} label={{ value: 'Relative Volume', angle: -90, position: 'insideLeft', fill: '#737373', fontSize: 10, dx: 20 }} />
            <Tooltip contentStyle={{ backgroundColor: '#1A1A1A', border: '1px solid #2A2A2A', borderRadius: '8px', color: '#fff' }} />
            <Legend wrapperStyle={{ fontSize: '12px', color: '#A3A3A3' }} />
            <Line type="monotone" dataKey="windowReplacement" name="Window Replacement" stroke="#D4AF37" strokeWidth={2.5} dot={{ fill: '#D4AF37', r: 4 }} />
            <Line type="monotone" dataKey="doorInstallation" name="Door Installation" stroke="#22C55E" strokeWidth={2} dot={{ fill: '#22C55E', r: 3 }} strokeDasharray="5 3" />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Seasonal Calendar */}
      <div className="rounded-xl p-5 mb-6" style={{ backgroundColor: '#111111', border: '1px solid #2A2A2A' }}>
        <h3 className="text-base font-semibold text-white mb-4 flex items-center gap-2">
          <Calendar size={16} style={{ color: '#D4AF37' }} />
          Demand Calendar — Color Coded by Intensity
        </h3>
        <div className="grid grid-cols-6 md:grid-cols-12 gap-3 mb-4">
          {seasonalTrendsData.map(month => (
            <div
              key={month.month}
              className="rounded-xl p-3 text-center transition-all hover:scale-105 cursor-default"
              style={{
                backgroundColor: heatColors[month.heat],
                border: `1px solid ${month.heat === 'peak' ? '#B8860B' : '#2A2A2A'}`,
              }}
            >
              <div className="text-xs font-bold" style={{ color: heatTextColors[month.heat] }}>{month.month}</div>
              <div className="text-lg font-black mt-1" style={{ color: heatTextColors[month.heat] }}>
                {month.windowReplacement}
              </div>
              <div className="text-xs mt-0.5 capitalize" style={{ color: heatTextColors[month.heat], opacity: 0.8 }}>{month.heat}</div>
            </div>
          ))}
        </div>
        <div className="flex gap-4 mt-2">
          {[['peak', '#D4AF37', 'Peak Season'], ['high', '#F59E0B', 'High Demand'], ['medium', '#6B7280', 'Medium'], ['low', '#2A2A2A', 'Low Season']].map(([heat, color, label]) => (
            <div key={heat} className="flex items-center gap-1.5">
              <span className="rounded w-3 h-3 inline-block" style={{ backgroundColor: color as string }} />
              <span className="text-xs" style={{ color: '#737373' }}>{label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Upcoming Opportunities */}
      <div>
        <h2 className="text-lg font-semibold text-white mb-4">Upcoming Opportunities</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {opportunities.map((opp, i) => (
            <div key={i} className="rounded-xl p-5" style={{ backgroundColor: '#111111', border: '1px solid #2A2A2A' }}>
              <div className="flex items-start justify-between mb-2">
                <div>
                  <span className="text-xs font-semibold px-2 py-1 rounded-full mr-2"
                    style={{
                      backgroundColor: opp.urgency === 'HIGH' ? '#1A0A00' : opp.urgency === 'MEDIUM' ? '#1A1A00' : '#0A1A0A',
                      color: opp.urgency === 'HIGH' ? '#F97316' : opp.urgency === 'MEDIUM' ? '#F59E0B' : '#22C55E'
                    }}>
                    {opp.urgency}
                  </span>
                  <span className="text-xs px-2 py-1 rounded-full" style={{ backgroundColor: '#1A1A1A', color: '#D4AF37' }}>{opp.month}</span>
                </div>
              </div>
              <h4 className="text-base font-semibold text-white mb-1">{opp.title}</h4>
              <p className="text-sm mb-3" style={{ color: '#A3A3A3' }}>{opp.description}</p>
              <div className="text-xs font-medium" style={{ color: '#22C55E' }}>↑ {opp.impact}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
