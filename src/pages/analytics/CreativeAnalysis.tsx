import { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Image, Video, AlertTriangle } from 'lucide-react';
import { clients } from '../../data/mockData';

const scoreColor = (s: number) =>
  s >= 8 ? '#22C55E' : s >= 6 ? '#3B82F6' : s >= 4 ? '#F59E0B' : s >= 2 ? '#F97316' : '#EF4444';

export default function CreativeAnalysis() {
  const allAds = useMemo(() =>
    clients.flatMap(c => c.ads.map(ad => ({
      ...ad,
      clientName: c.name
    }))).sort((a, b) => b.performanceScore - a.performanceScore),
    []
  );

  const topAds = allAds.filter(ad => ad.performanceScore >= 7);
  const bottomAds = allAds.filter(ad => ad.performanceScore < 4);
  const fatigueAlerts = allAds.filter(ad => ad.frequency > 3.5);

  const scoreDistribution = [
    { range: '9-10', count: allAds.filter(a => a.performanceScore >= 9).length, color: '#22C55E' },
    { range: '7-8', count: allAds.filter(a => a.performanceScore >= 7 && a.performanceScore < 9).length, color: '#3B82F6' },
    { range: '5-6', count: allAds.filter(a => a.performanceScore >= 5 && a.performanceScore < 7).length, color: '#F59E0B' },
    { range: '3-4', count: allAds.filter(a => a.performanceScore >= 3 && a.performanceScore < 5).length, color: '#F97316' },
    { range: '1-2', count: allAds.filter(a => a.performanceScore < 3).length, color: '#EF4444' },
  ];

  const byFormat = ['Single Image', 'Video', 'Carousel', 'Story'].map(fmt => ({
    format: fmt,
    avgScore: (() => {
      const ads = allAds.filter(a => a.format === fmt);
      return ads.length > 0 ? (ads.reduce((s, a) => s + a.performanceScore, 0) / ads.length).toFixed(1) : '0';
    })(),
    count: allAds.filter(a => a.format === fmt).length
  }));

  return (
    <div className="p-6 min-h-full animate-fade-in">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Creative Analysis</h1>
        <p className="text-sm mt-1" style={{ color: '#737373' }}>Performance insights across all creative assets</p>
      </div>

      {/* Fatigue Alerts */}
      {fatigueAlerts.length > 0 && (
        <div className="rounded-xl p-4 mb-6 flex items-start gap-3" style={{ backgroundColor: '#1A0A00', border: '1px solid #F59E0B' }}>
          <AlertTriangle size={18} style={{ color: '#F59E0B', marginTop: '1px' }} />
          <div>
            <div className="text-sm font-semibold" style={{ color: '#F59E0B' }}>Creative Fatigue Alerts</div>
            <div className="text-xs mt-1" style={{ color: '#A3A3A3' }}>
              {fatigueAlerts.length} ads have frequency above 3.5: {fatigueAlerts.map(a => a.name).join(', ')}
            </div>
          </div>
        </div>
      )}

      {/* Charts */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 mb-6">
        <div className="rounded-xl p-5" style={{ backgroundColor: '#111111', border: '1px solid #2A2A2A' }}>
          <h3 className="text-base font-semibold text-white mb-4">Score Distribution</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={scoreDistribution} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1A1A1A" />
              <XAxis dataKey="range" tick={{ fill: '#737373', fontSize: 11 }} axisLine={{ stroke: '#2A2A2A' }} tickLine={false} />
              <YAxis tick={{ fill: '#737373', fontSize: 11 }} axisLine={{ stroke: '#2A2A2A' }} tickLine={false} />
              <Tooltip contentStyle={{ backgroundColor: '#1A1A1A', border: '1px solid #2A2A2A', borderRadius: '8px', color: '#fff' }} />
              <Bar dataKey="count" name="# Creatives" radius={[4, 4, 0, 0]}>
                {scoreDistribution.map((entry, i) => <Cell key={i} fill={entry.color} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="rounded-xl p-5" style={{ backgroundColor: '#111111', border: '1px solid #2A2A2A' }}>
          <h3 className="text-base font-semibold text-white mb-4">Avg Score by Format</h3>
          <div className="space-y-3 mt-4">
            {byFormat.map(fmt => (
              <div key={fmt.format} className="flex items-center gap-4">
                <div className="flex items-center gap-2 w-32">
                  {fmt.format === 'Video' ? <Video size={14} style={{ color: '#D4AF37' }} /> : <Image size={14} style={{ color: '#D4AF37' }} />}
                  <span className="text-sm text-white">{fmt.format}</span>
                </div>
                <div className="flex-1 rounded-full h-2" style={{ backgroundColor: '#2A2A2A' }}>
                  <div
                    className="h-2 rounded-full"
                    style={{
                      width: `${(parseFloat(fmt.avgScore) / 10) * 100}%`,
                      backgroundColor: scoreColor(parseFloat(fmt.avgScore))
                    }}
                  />
                </div>
                <span className="text-sm font-bold w-12 text-right" style={{ color: scoreColor(parseFloat(fmt.avgScore)) }}>
                  {fmt.avgScore}
                </span>
                <span className="text-xs w-16 text-right" style={{ color: '#737373' }}>{fmt.count} ads</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Top Performers */}
      <div className="mb-6">
        <h2 className="text-lg font-semibold text-white mb-4">
          Top Performing Creatives <span className="text-sm font-normal" style={{ color: '#737373' }}>Score 7+</span>
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
          {topAds.slice(0, 6).map(ad => (
            <div key={ad.id} className="card-hover rounded-xl overflow-hidden" style={{ backgroundColor: '#111111', border: '1px solid #2A2A2A' }}>
              <div className="h-32 flex items-center justify-center relative" style={{ backgroundColor: '#000' }}>
                <Image size={24} style={{ color: '#2A2A2A' }} />
                <div className="absolute top-2 right-2">
                  <span className="text-xs font-bold px-2 py-1 rounded"
                    style={{ backgroundColor: `${scoreColor(ad.performanceScore)}20`, color: scoreColor(ad.performanceScore) }}>
                    {ad.performanceScore}
                  </span>
                </div>
              </div>
              <div className="p-3">
                <div className="text-xs font-medium text-white truncate">{ad.name}</div>
                <div className="text-xs mt-1" style={{ color: '#737373' }}>{ad.format}</div>
                <div className="flex gap-2 mt-2">
                  <span className="text-xs" style={{ color: '#A3A3A3' }}>CTR: <span className="text-white">{ad.ctr}%</span></span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Performers */}
      <div>
        <h2 className="text-lg font-semibold text-white mb-4">
          Underperforming Creatives <span className="text-sm font-normal" style={{ color: '#EF4444' }}>Score &lt; 4</span>
        </h2>
        {bottomAds.length === 0 ? (
          <div className="text-sm py-6 text-center" style={{ color: '#737373' }}>No creatives below threshold — great job!</div>
        ) : (
          <div className="rounded-xl overflow-hidden" style={{ backgroundColor: '#111111', border: '1px solid #EF444440' }}>
            <table className="w-full">
              <thead>
                <tr style={{ backgroundColor: '#0A0A0A', borderBottom: '1px solid #2A2A2A' }}>
                  {['Ad Name', 'Account', 'Format', 'Score', 'CTR', 'CPL', 'Frequency', 'Action'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider" style={{ color: '#737373' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {bottomAds.map((ad, i) => (
                  <tr key={ad.id} style={{ backgroundColor: i % 2 === 0 ? '#111111' : '#0A0A0A', borderBottom: '1px solid #1A1A1A' }}>
                    <td className="px-4 py-3 text-sm font-medium text-white">{ad.name}</td>
                    <td className="px-4 py-3 text-xs" style={{ color: '#A3A3A3' }}>{(ad as typeof ad & { clientName: string }).clientName}</td>
                    <td className="px-4 py-3 text-xs" style={{ color: '#A3A3A3' }}>{ad.format}</td>
                    <td className="px-4 py-3">
                      <span className="text-xs font-bold px-2 py-1 rounded"
                        style={{ backgroundColor: '#450A0A', color: '#EF4444' }}>{ad.performanceScore}/10</span>
                    </td>
                    <td className="px-4 py-3 text-sm" style={{ color: '#A3A3A3' }}>{ad.ctr}%</td>
                    <td className="px-4 py-3 text-sm" style={{ color: '#EF4444' }}>${ad.cpl}</td>
                    <td className="px-4 py-3 text-sm" style={{ color: ad.frequency > 3.5 ? '#EF4444' : '#A3A3A3' }}>{ad.frequency}</td>
                    <td className="px-4 py-3">
                      <button className="text-xs px-2 py-1 rounded font-medium"
                        style={{ backgroundColor: '#D4AF37', color: '#000' }}>Pause</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
