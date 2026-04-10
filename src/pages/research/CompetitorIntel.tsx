import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis, Legend, Tooltip, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid
} from 'recharts';
import { RefreshCw, ChevronDown, ChevronUp } from 'lucide-react';
import { clients } from '../../data/mockData';
import { MessagingMatrix, SentimentBars } from '../../components/research/CompetitorCharts';

export default function CompetitorIntel() {
  const [searchParams] = useSearchParams();
  const clientFromUrl = searchParams.get('client');
  const defaultClient = clientFromUrl && clients.find(c => c.id === clientFromUrl)
    ? clientFromUrl
    : clients[0].id;
  const [selectedClient, setSelectedClient] = useState(defaultClient);
  const [briefOpen, setBriefOpen] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const client = clients.find(c => c.id === selectedClient) || clients[0];
  const research = client.marketResearch;

  const handleRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1500);
  };

  const adVolumeColors: Record<string, string> = {
    [client.name]: '#D4AF37',
    'HomeStars Windows': '#6B7280',
    'ClearView Solutions': '#9CA3AF',
    'Budget Window Pros': '#4B5563',
  };

  return (
    <div className="p-6 min-h-full animate-fade-in">
      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Competitor Intelligence</h1>
          <p className="text-sm mt-1" style={{ color: '#737373' }}>Real-time competitive analysis and market positioning</p>
        </div>
        <button
          onClick={handleRefresh}
          disabled={refreshing}
          className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all"
          style={{ border: '1px solid #D4AF37', color: '#D4AF37', backgroundColor: 'transparent' }}
        >
          <RefreshCw size={15} className={refreshing ? 'animate-spin' : ''} />
          {refreshing ? 'Refreshing...' : 'Refresh Data'}
        </button>
      </div>

      {/* Account Selector */}
      <div className="flex gap-3 mb-6">
        <select
          value={selectedClient}
          onChange={e => setSelectedClient(e.target.value)}
          className="px-4 py-2 rounded-lg text-sm"
          style={{ backgroundColor: '#111111', border: '1px solid #2A2A2A', color: '#fff' }}
        >
          {clients.map(c => <option key={c.id} value={c.id}>{c.name} — {c.location}</option>)}
        </select>
      </div>

      {/* Competitor Table */}
      <div className="rounded-xl overflow-hidden mb-6" style={{ backgroundColor: '#111111', border: '1px solid #2A2A2A' }}>
        <div className="px-5 py-4 border-b" style={{ borderColor: '#2A2A2A' }}>
          <h3 className="text-base font-semibold text-white">Active Competitors in Market</h3>
        </div>
        <table className="w-full">
          <thead>
            <tr style={{ backgroundColor: '#0A0A0A', borderBottom: '1px solid #2A2A2A' }}>
              {['Competitor', 'Est. Ad Spend', 'Active Ads', 'Top Offer', 'Review Score', 'Sentiment'].map(h => (
                <th key={h} className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider" style={{ color: '#737373' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {research.competitors.map((comp, i) => (
              <tr key={comp.id} style={{ backgroundColor: i % 2 === 0 ? '#111111' : '#0A0A0A', borderBottom: '1px solid #1A1A1A' }}
                className="hover:bg-zinc-800 transition-colors">
                <td className="px-4 py-3 text-sm font-medium text-white">{comp.name}</td>
                <td className="px-4 py-3 text-sm" style={{ color: '#A3A3A3' }}>{comp.estimatedSpendRange}</td>
                <td className="px-4 py-3 text-sm text-white">{comp.activeAds}</td>
                <td className="px-4 py-3 text-sm" style={{ color: '#A3A3A3' }}>{comp.topOffer}</td>
                <td className="px-4 py-3">
                  <span style={{ color: comp.reviewScore >= 4 ? '#22C55E' : comp.reviewScore >= 3.5 ? '#F59E0B' : '#EF4444', fontWeight: 600 }}>
                    ★ {comp.reviewScore}
                  </span>
                  <span className="text-xs ml-1" style={{ color: '#737373' }}>({comp.reviewCount})</span>
                </td>
                <td className="px-4 py-3">
                  <span className="text-xs px-2 py-1 rounded-full font-semibold"
                    style={{
                      backgroundColor: comp.sentiment === 'positive' ? '#14532D' : comp.sentiment === 'neutral' ? '#1C1C1C' : '#450A0A',
                      color: comp.sentiment === 'positive' ? '#22C55E' : comp.sentiment === 'neutral' ? '#A3A3A3' : '#EF4444'
                    }}>
                    {comp.sentiment}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* 4 Visualizations Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

        {/* Visual 1 - Radar Chart */}
        <div className="rounded-xl p-5" style={{ backgroundColor: '#111111', border: '1px solid #2A2A2A' }}>
          <h3 className="text-base font-semibold text-white mb-1">Ad Messaging Strategy Radar</h3>
          <p className="text-xs mb-4" style={{ color: '#737373' }}>Competitive positioning across key messaging dimensions</p>
          <ResponsiveContainer width="100%" height={280}>
            <RadarChart data={research.radarData}>
              <PolarGrid stroke="#2A2A2A" />
              <PolarAngleAxis dataKey="subject" tick={{ fill: '#737373', fontSize: 10 }} />
              <Radar name={client.name} dataKey={client.name} stroke="#D4AF37" fill="#D4AF37" fillOpacity={0.2} strokeWidth={2} />
              <Radar name="HomeStars Windows" dataKey="HomeStars Windows" stroke="#6B7280" fill="#6B7280" fillOpacity={0.1} strokeWidth={1} />
              <Radar name="ClearView Solutions" dataKey="ClearView Solutions" stroke="#9CA3AF" fill="#9CA3AF" fillOpacity={0.05} strokeWidth={1} />
              <Legend wrapperStyle={{ fontSize: '11px', color: '#A3A3A3' }} />
              <Tooltip contentStyle={{ backgroundColor: '#1A1A1A', border: '1px solid #2A2A2A', color: '#fff' }} />
            </RadarChart>
          </ResponsiveContainer>
          <p className="text-xs italic mt-2" style={{ color: '#D4AF37' }}>
            AI Insight: {client.name} leads in Guarantee Messaging and Social Proof. Consider boosting Financing Offers to counter ClearView's strength.
          </p>
        </div>

        {/* Visual 2 - Ad Volume Timeline */}
        <div className="rounded-xl p-5" style={{ backgroundColor: '#111111', border: '1px solid #2A2A2A' }}>
          <h3 className="text-base font-semibold text-white mb-1">Ad Volume Over Past 30 Days</h3>
          <p className="text-xs mb-4" style={{ color: '#737373' }}>Weekly active ad count by competitor</p>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={research.adVolumeData} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1A1A1A" />
              <XAxis dataKey="week" tick={{ fill: '#737373', fontSize: 11 }} axisLine={{ stroke: '#2A2A2A' }} tickLine={false} />
              <YAxis tick={{ fill: '#737373', fontSize: 11 }} axisLine={{ stroke: '#2A2A2A' }} tickLine={false} />
              <Tooltip contentStyle={{ backgroundColor: '#1A1A1A', border: '1px solid #2A2A2A', borderRadius: '8px', color: '#fff' }} />
              <Legend wrapperStyle={{ fontSize: '11px', color: '#A3A3A3' }} />
              {Object.keys(adVolumeColors).map(key => (
                <Bar key={key} dataKey={key} fill={adVolumeColors[key]} radius={[2, 2, 0, 0]} />
              ))}
            </BarChart>
          </ResponsiveContainer>
          <p className="text-xs italic mt-2" style={{ color: '#D4AF37' }}>
            AI Insight: ClearView Solutions runs 60-70% more ads than average. They may be testing aggressively — monitor for new offer angles.
          </p>
        </div>

        {/* Visual 3 - Messaging Matrix */}
        <div className="rounded-xl p-5" style={{ backgroundColor: '#111111', border: '1px solid #2A2A2A' }}>
          <h3 className="text-base font-semibold text-white mb-1">Offer Messaging Matrix</h3>
          <p className="text-xs mb-4" style={{ color: '#737373' }}>Positioning by price/value focus and urgency/trust approach</p>
          <MessagingMatrix data={research.messagingMatrix} />
          <p className="text-xs italic mt-2" style={{ color: '#D4AF37' }}>
            AI Insight: Opportunity exists in the Value-Focused + Trust-Driven quadrant. {client.name} is closest — lean further into trust signals like warranties and reviews.
          </p>
        </div>

        {/* Visual 4 - Review Sentiment */}
        <div className="rounded-xl p-5" style={{ backgroundColor: '#111111', border: '1px solid #2A2A2A' }}>
          <h3 className="text-base font-semibold text-white mb-1">Review Sentiment Analysis</h3>
          <p className="text-xs mb-4" style={{ color: '#737373' }}>Star ratings and keyword themes from customer reviews</p>
          <SentimentBars data={research.sentimentData} />
          <p className="text-xs italic mt-2" style={{ color: '#D4AF37' }}>
            AI Insight: {client.name} has the 2nd highest rating. Highlight "professional" and "on time" in ad copy — these are your strongest review keywords.
          </p>
        </div>
      </div>

      {/* Market Intelligence Brief */}
      <div className="mt-6 rounded-xl overflow-hidden" style={{ backgroundColor: '#111111', border: '1px solid #2A2A2A' }}>
        <button
          onClick={() => setBriefOpen(!briefOpen)}
          className="w-full px-5 py-4 flex items-center justify-between hover:bg-zinc-900 transition-colors"
        >
          <h3 className="text-base font-semibold text-white">Market Intelligence Brief</h3>
          {briefOpen ? <ChevronUp size={16} style={{ color: '#D4AF37' }} /> : <ChevronDown size={16} style={{ color: '#D4AF37' }} />}
        </button>
        {briefOpen && (
          <div className="px-5 pb-5 space-y-4">
            <div className="rounded-lg p-4" style={{ backgroundColor: '#1A1A1A' }}>
              <h4 className="text-sm font-semibold mb-2" style={{ color: '#D4AF37' }}>Key Findings</h4>
              <ul className="space-y-2 text-sm" style={{ color: '#A3A3A3' }}>
                <li>• ClearView Solutions dominates ad volume (41 active ads) — likely in an aggressive testing phase</li>
                <li>• Budget Window Pros has lowest review score (3.2) — position against price-only competitors by emphasizing quality and warranty</li>
                <li>• Elite Glass & Doors commands highest review score (4.6) — focus on value differentiation rather than competing on price</li>
                <li>• No competitor is strongly positioned in the Trust + Value quadrant — opportunity to own this space</li>
              </ul>
            </div>
            <div className="rounded-lg p-4" style={{ backgroundColor: '#1A1A1A' }}>
              <h4 className="text-sm font-semibold mb-2" style={{ color: '#D4AF37' }}>Recommended Actions</h4>
              <ul className="space-y-2 text-sm" style={{ color: '#A3A3A3' }}>
                <li>• Launch a "Best Value + Lifetime Warranty" campaign to capture the underserved trust quadrant</li>
                <li>• Increase review generation efforts to compete with Elite Glass's 412-review base</li>
                <li>• Counter ClearView's financing offer with a more compelling financing angle (e.g., 24-month vs 18-month)</li>
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
