import { useState } from 'react';
import { Check, Link, Zap } from 'lucide-react';

interface Integration {
  id: string;
  name: string;
  description: string;
  category: string;
  connected: boolean;
  accountInfo?: string;
  iconColor: string;
  iconBg: string;
  icon: string;
}

const initialIntegrations: Integration[] = [
  {
    id: 'meta', name: 'Meta Business Manager', description: 'Connect your Meta ad accounts to sync campaigns, creatives, and performance data in real-time.',
    category: 'Advertising', connected: true, accountInfo: 'act_12345678901 · 6 ad accounts',
    iconColor: '#1877F2', iconBg: '#172554', icon: 'M'
  },
  {
    id: 'gohighlevel', name: 'GoHighLevel', description: 'Sync leads directly to your CRM, trigger automations, and track conversion events from ad campaigns.',
    category: 'CRM', connected: false,
    iconColor: '#22C55E', iconBg: '#052E16', icon: 'G'
  },
  {
    id: 'google', name: 'Google APIs', description: 'Access Google Trends data, Google Maps for service area analysis, and Google My Business for reviews.',
    category: 'Research', connected: true, accountInfo: 'Trends + Maps + GMB connected',
    iconColor: '#EA4335', iconBg: '#450A0A', icon: 'G'
  },
  {
    id: 'openweather', name: 'OpenWeatherMap', description: 'Trigger seasonal and weather-based ad campaigns based on local weather conditions in service areas.',
    category: 'Data', connected: false,
    iconColor: '#F59E0B', iconBg: '#451A03', icon: '☁'
  },
  {
    id: 'elevenlabs', name: 'ElevenLabs', description: 'Generate AI voiceovers for video ads. Access professional-quality voices in seconds.',
    category: 'AI / Creative', connected: false,
    iconColor: '#D4AF37', iconBg: '#1A1507', icon: 'E'
  },
  {
    id: 'runway', name: 'Runway ML', description: 'Generate AI video content, background removals, and creative video effects for ad creatives.',
    category: 'AI / Creative', connected: false,
    iconColor: '#A855F7', iconBg: '#2E1065', icon: 'R'
  },
  {
    id: 'aws', name: 'AWS S3', description: 'Store and manage all your creative assets, video files, and generated content in secure cloud storage.',
    category: 'Infrastructure', connected: false,
    iconColor: '#F97316', iconBg: '#431407', icon: 'S'
  },
  {
    id: 'slack', name: 'Slack', description: 'Receive real-time alerts, performance notifications, and weekly reports directly in your Slack workspace.',
    category: 'Notifications', connected: false,
    iconColor: '#611F69', iconBg: '#1A0A1A', icon: 'S'
  },
  {
    id: 'twilio', name: 'Twilio SMS', description: 'Send SMS alerts to team members when critical performance issues or budget overruns are detected.',
    category: 'Notifications', connected: false,
    iconColor: '#E63946', iconBg: '#450A0A', icon: 'T'
  },
];

export default function Integrations() {
  const [integrations, setIntegrations] = useState(initialIntegrations);
  const [connecting, setConnecting] = useState<string | null>(null);

  const toggleConnect = (id: string) => {
    setConnecting(id);
    setTimeout(() => {
      setIntegrations(prev => prev.map(i => i.id === id ? { ...i, connected: !i.connected } : i));
      setConnecting(null);
    }, 1000);
  };

  const categories = [...new Set(integrations.map(i => i.category))];

  return (
    <div className="p-6 min-h-full animate-fade-in">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Integrations</h1>
        <p className="text-sm mt-1" style={{ color: '#737373' }}>Connect third-party services to unlock full platform capabilities</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        {[
          { label: 'Connected', value: integrations.filter(i => i.connected).length, color: '#22C55E', bg: '#052E16' },
          { label: 'Available', value: integrations.filter(i => !i.connected).length, color: '#D4AF37', bg: '#1A1507' },
          { label: 'Total Services', value: integrations.length, color: '#A3A3A3', bg: '#1A1A1A' },
        ].map(stat => (
          <div key={stat.label} className="rounded-xl p-4" style={{ backgroundColor: '#111111', border: '1px solid #2A2A2A' }}>
            <div className="text-xs uppercase tracking-wider mb-1" style={{ color: '#737373' }}>{stat.label}</div>
            <div className="text-3xl font-bold" style={{ color: stat.color }}>{stat.value}</div>
          </div>
        ))}
      </div>

      {/* Integrations by Category */}
      {categories.map(cat => (
        <div key={cat} className="mb-8">
          <h2 className="text-sm font-semibold uppercase tracking-wider mb-4" style={{ color: '#737373' }}>{cat}</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {integrations.filter(i => i.category === cat).map(integration => (
              <div key={integration.id}
                className="card-hover rounded-xl p-5"
                style={{
                  backgroundColor: '#111111',
                  border: `1px solid ${integration.connected ? integration.iconColor + '40' : '#2A2A2A'}`
                }}>
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center font-bold text-base"
                      style={{ backgroundColor: integration.iconBg, color: integration.iconColor }}
                    >
                      {integration.icon}
                    </div>
                    <div>
                      <div className="font-semibold text-white text-sm">{integration.name}</div>
                      <div className="text-xs" style={{ color: '#737373' }}>{integration.category}</div>
                    </div>
                  </div>
                  {integration.connected && (
                    <div className="flex items-center gap-1 px-2 py-1 rounded-full" style={{ backgroundColor: '#052E16' }}>
                      <Check size={10} style={{ color: '#22C55E' }} />
                      <span className="text-xs font-semibold" style={{ color: '#22C55E' }}>Connected</span>
                    </div>
                  )}
                </div>

                <p className="text-xs mb-4" style={{ color: '#A3A3A3' }}>{integration.description}</p>

                {integration.connected && integration.accountInfo && (
                  <div className="rounded-lg px-3 py-2 mb-3 text-xs font-medium" style={{ backgroundColor: '#1A1A1A', color: '#22C55E' }}>
                    <Link size={10} className="inline mr-1" />
                    {integration.accountInfo}
                  </div>
                )}

                <button
                  onClick={() => toggleConnect(integration.id)}
                  disabled={connecting === integration.id}
                  className="w-full py-2 rounded-lg text-sm font-semibold transition-all hover:opacity-90 disabled:opacity-50"
                  style={{
                    backgroundColor: integration.connected ? '#1C1C1C' : '#D4AF37',
                    color: integration.connected ? '#EF4444' : '#000',
                    border: integration.connected ? '1px solid #EF4444' : 'none'
                  }}
                >
                  {connecting === integration.id ? (
                    <span className="flex items-center justify-center gap-2">
                      <Zap size={14} className="animate-pulse" />
                      {integration.connected ? 'Disconnecting...' : 'Connecting...'}
                    </span>
                  ) : integration.connected ? 'Disconnect' : 'Connect'}
                </button>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
