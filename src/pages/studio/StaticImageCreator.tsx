import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Check, Sparkles, ChevronRight, ChevronLeft, Download, Upload, Loader2 } from 'lucide-react';
import { clients } from '../../data/mockData';

const steps = ['Client Selection', 'Ad Setup', 'Content', 'Generate & Preview'];

const formats = [
  { id: 'feed_square', label: 'Facebook Feed', dim: '1080×1080 (1:1)', icon: '▪' },
  { id: 'stories', label: 'Stories', dim: '1080×1920 (9:16)', icon: '▮' },
  { id: 'carousel', label: 'Carousel', dim: '1080×1080 per card', icon: '▪▪▪' },
  { id: 'landscape', label: 'Landscape', dim: '1200×628 (16:9)', icon: '▬' },
];

const objectives = ['Lead Gen', 'Traffic', 'Awareness'];
const ctaOptions = ['Learn More', 'Get Quote', 'Contact Us', 'Book Now', 'See More', 'Apply Now'];

const anglesSuggestions = [
  'Energy savings — cut your bills by 30% with new windows',
  'Before/after transformation — see the difference in your home',
  'Limited-time offer — free installation this month only',
];

const adVariations = [
  { headline: 'Cut Energy Bills by 30%', cta: 'Get Free Quote', angle: 'Savings-focused', bg: '#1A1507' },
  { headline: 'New Windows in 1 Day', cta: 'Book Now', angle: 'Speed-focused', bg: '#0A1A0A' },
  { headline: 'Lifetime Warranty Included', cta: 'Learn More', angle: 'Trust-focused', bg: '#0A0A1A' },
];

export default function StaticImageCreator() {
  const [searchParams] = useSearchParams();
  const clientFromUrl = searchParams.get('client') ?? '';
  const validClientFromUrl = clients.find(c => c.id === clientFromUrl) ? clientFromUrl : '';
  const [step, setStep] = useState(validClientFromUrl ? 1 : 0);
  const [selectedClient, setSelectedClient] = useState(validClientFromUrl);
  const [objective, setObjective] = useState('');
  const [format, setFormat] = useState('');
  const [headline, setHeadline] = useState('');
  const [primaryText, setPrimaryText] = useState('');
  const [cta, setCta] = useState('Get Quote');
  const [angle, setAngle] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [generated, setGenerated] = useState(false);
  const [selectedVariation, setSelectedVariation] = useState<number | null>(null);

  const client = clients.find(c => c.id === selectedClient);

  const handleGenerate = () => {
    setGenerating(true);
    setTimeout(() => { setGenerating(false); setGenerated(true); }, 2000);
  };

  return (
    <div className="p-6 min-h-full animate-fade-in">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Static Image Creator</h1>
        <p className="text-sm mt-1" style={{ color: '#737373' }}>Build high-converting Facebook & Instagram ad creatives</p>
      </div>

      {/* Step Progress */}
      <div className="flex items-center mb-8">
        {steps.map((s, i) => (
          <div key={s} className="flex items-center">
            <button
              onClick={() => i <= step && setStep(i)}
              className={`flex items-center justify-center w-8 h-8 rounded-full text-sm font-bold transition-all ${i < step ? 'cursor-pointer' : i === step ? 'cursor-default' : 'cursor-not-allowed'}`}
              style={{
                backgroundColor: i < step ? '#22C55E' : i === step ? '#D4AF37' : '#1A1A1A',
                color: i <= step ? '#000' : '#737373',
                border: `2px solid ${i < step ? '#22C55E' : i === step ? '#D4AF37' : '#2A2A2A'}`
              }}
            >
              {i < step ? <Check size={14} /> : i + 1}
            </button>
            <div className="ml-2 mr-6">
              <div className="text-xs font-medium" style={{ color: i === step ? '#D4AF37' : i < step ? '#22C55E' : '#737373' }}>{s}</div>
            </div>
            {i < steps.length - 1 && <div className="w-8 h-px mr-6" style={{ backgroundColor: i < step ? '#22C55E' : '#2A2A2A' }} />}
          </div>
        ))}
      </div>

      <div className="max-w-2xl">
        {/* Step 1 - Client Selection */}
        {step === 0 && (
          <div className="rounded-xl p-6" style={{ backgroundColor: '#111111', border: '1px solid #2A2A2A' }}>
            <h3 className="text-base font-semibold text-white mb-4">Select Client Account</h3>
            <select
              value={selectedClient}
              onChange={e => setSelectedClient(e.target.value)}
              className="w-full px-4 py-3 rounded-lg text-sm mb-4"
              style={{ backgroundColor: '#1A1A1A', border: '1px solid #2A2A2A', color: '#fff' }}
            >
              <option value="">— Select a client —</option>
              {clients.map(c => <option key={c.id} value={c.id}>{c.name} — {c.location}</option>)}
            </select>
            {client && (
              <div className="rounded-lg p-4 mt-3" style={{ backgroundColor: '#1A1A1A' }}>
                <div className="flex items-center gap-3 mb-3">
                  <div className="rounded-full w-10 h-10 flex items-center justify-center font-bold text-white text-sm" style={{ backgroundColor: client.avatarColor }}>
                    {client.initials}
                  </div>
                  <div>
                    <div className="font-semibold text-white">{client.name}</div>
                    <div className="text-xs" style={{ color: '#737373' }}>{client.location} · {client.industry}</div>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-3 text-xs">
                  <div className="text-center rounded-lg p-2" style={{ backgroundColor: '#111111' }}>
                    <div style={{ color: '#737373' }}>Monthly Spend</div>
                    <div className="font-bold text-white">${(client.monthlySpend / 1000).toFixed(1)}k</div>
                  </div>
                  <div className="text-center rounded-lg p-2" style={{ backgroundColor: '#111111' }}>
                    <div style={{ color: '#737373' }}>CPL</div>
                    <div className="font-bold" style={{ color: '#22C55E' }}>${client.cpl}</div>
                  </div>
                  <div className="text-center rounded-lg p-2" style={{ backgroundColor: '#111111' }}>
                    <div style={{ color: '#737373' }}>Active Ads</div>
                    <div className="font-bold text-white">{client.ads.length}</div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Step 2 - Ad Setup */}
        {step === 1 && (
          <div className="space-y-5">
            <div className="rounded-xl p-6" style={{ backgroundColor: '#111111', border: '1px solid #2A2A2A' }}>
              <h3 className="text-base font-semibold text-white mb-4">Campaign Objective</h3>
              <div className="grid grid-cols-3 gap-3">
                {objectives.map(obj => (
                  <button key={obj} onClick={() => setObjective(obj)}
                    className="py-4 rounded-xl text-sm font-semibold transition-all"
                    style={{
                      backgroundColor: objective === obj ? '#D4AF37' : '#1A1A1A',
                      color: objective === obj ? '#000' : '#A3A3A3',
                      border: `1px solid ${objective === obj ? '#D4AF37' : '#2A2A2A'}`
                    }}>
                    {obj}
                  </button>
                ))}
              </div>
            </div>
            <div className="rounded-xl p-6" style={{ backgroundColor: '#111111', border: '1px solid #2A2A2A' }}>
              <h3 className="text-base font-semibold text-white mb-1">Creative Angle</h3>
              <p className="text-xs mb-3" style={{ color: '#737373' }}>What's the core message of this ad?</p>
              <div className="flex gap-2">
                <input type="text" placeholder="E.g. Energy savings, urgency offer, social proof..."
                  value={angle} onChange={e => setAngle(e.target.value)}
                  className="flex-1 px-4 py-2.5 rounded-lg text-sm"
                  style={{ backgroundColor: '#1A1A1A', border: '1px solid #2A2A2A', color: '#fff' }} />
                <button onClick={() => setShowSuggestions(!showSuggestions)}
                  className="flex items-center gap-1 px-3 py-2.5 rounded-lg text-sm font-medium"
                  style={{ backgroundColor: '#1A1507', border: '1px solid #D4AF37', color: '#D4AF37' }}>
                  <Sparkles size={14} /> AI
                </button>
              </div>
              {showSuggestions && (
                <div className="mt-3 space-y-2">
                  {anglesSuggestions.map((s, i) => (
                    <button key={i} onClick={() => { setAngle(s); setShowSuggestions(false); }}
                      className="w-full text-left px-3 py-2 rounded-lg text-sm transition-colors hover:bg-zinc-800"
                      style={{ backgroundColor: '#1A1A1A', color: '#A3A3A3', border: '1px solid #2A2A2A' }}>
                      {s}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div className="rounded-xl p-6" style={{ backgroundColor: '#111111', border: '1px solid #2A2A2A' }}>
              <h3 className="text-base font-semibold text-white mb-4">Ad Format</h3>
              <div className="grid grid-cols-2 gap-3">
                {formats.map(f => (
                  <button key={f.id} onClick={() => setFormat(f.id)}
                    className="p-4 rounded-xl text-left transition-all"
                    style={{
                      backgroundColor: format === f.id ? '#1A1507' : '#1A1A1A',
                      border: `1px solid ${format === f.id ? '#D4AF37' : '#2A2A2A'}`
                    }}>
                    <div className="text-lg mb-1" style={{ color: '#D4AF37' }}>{f.icon}</div>
                    <div className="text-sm font-semibold text-white">{f.label}</div>
                    <div className="text-xs" style={{ color: '#737373' }}>{f.dim}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Step 3 - Content */}
        {step === 2 && (
          <div className="space-y-5">
            <div className="rounded-xl p-6" style={{ backgroundColor: '#111111', border: '1px solid #2A2A2A' }}>
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-base font-semibold text-white">Headline</h3>
                <span className="text-xs" style={{ color: headline.length > 35 ? '#F59E0B' : '#737373' }}>{headline.length}/40</span>
              </div>
              <input type="text" placeholder="E.g. Cut Energy Bills by 30% This Month"
                value={headline} maxLength={40} onChange={e => setHeadline(e.target.value)}
                className="w-full px-4 py-3 rounded-lg text-sm"
                style={{ backgroundColor: '#1A1A1A', border: '1px solid #2A2A2A', color: '#fff' }} />
            </div>
            <div className="rounded-xl p-6" style={{ backgroundColor: '#111111', border: '1px solid #2A2A2A' }}>
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-base font-semibold text-white">Primary Text</h3>
                <span className="text-xs" style={{ color: primaryText.length > 115 ? '#F59E0B' : '#737373' }}>{primaryText.length}/125</span>
              </div>
              <textarea placeholder="Write your ad copy here. Focus on the key benefit, social proof, and a clear call to action."
                value={primaryText} maxLength={125} rows={4} onChange={e => setPrimaryText(e.target.value)}
                className="w-full px-4 py-3 rounded-lg text-sm resize-none"
                style={{ backgroundColor: '#1A1A1A', border: '1px solid #2A2A2A', color: '#fff' }} />
            </div>
            <div className="rounded-xl p-6" style={{ backgroundColor: '#111111', border: '1px solid #2A2A2A' }}>
              <h3 className="text-base font-semibold text-white mb-4">CTA Button</h3>
              <div className="flex flex-wrap gap-2">
                {ctaOptions.map(option => (
                  <button key={option} onClick={() => setCta(option)}
                    className="px-4 py-2 rounded-lg text-sm font-medium transition-all"
                    style={{
                      backgroundColor: cta === option ? '#D4AF37' : '#1A1A1A',
                      color: cta === option ? '#000' : '#A3A3A3',
                      border: `1px solid ${cta === option ? '#D4AF37' : '#2A2A2A'}`
                    }}>
                    {option}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Step 4 - Generate */}
        {step === 3 && (
          <div className="space-y-5">
            <div className="rounded-xl p-6 text-center" style={{ backgroundColor: '#111111', border: '1px solid #2A2A2A' }}>
              {!generated ? (
                <>
                  <h3 className="text-base font-semibold text-white mb-2">Ready to Generate</h3>
                  <p className="text-sm mb-6" style={{ color: '#737373' }}>AI will create 3 unique variations based on your inputs</p>
                  <button
                    onClick={handleGenerate}
                    disabled={generating}
                    className="flex items-center gap-2 px-8 py-3 rounded-xl text-base font-bold mx-auto transition-all hover:opacity-90 disabled:opacity-60"
                    style={{ backgroundColor: '#D4AF37', color: '#000' }}
                  >
                    {generating ? <><Loader2 size={18} className="animate-spin" /> AI is creating your ads...</> : <><Sparkles size={18} /> Generate Variations</>}
                  </button>
                </>
              ) : (
                <>
                  <Check size={24} className="mx-auto mb-2" style={{ color: '#22C55E' }} />
                  <p className="text-sm font-semibold" style={{ color: '#22C55E' }}>3 variations generated!</p>
                </>
              )}
            </div>

            {generated && (
              <>
                <div className="grid grid-cols-3 gap-4">
                  {adVariations.map((variation, i) => (
                    <div
                      key={i}
                      onClick={() => setSelectedVariation(i)}
                      className="rounded-xl overflow-hidden cursor-pointer transition-all"
                      style={{
                        border: `2px solid ${selectedVariation === i ? '#D4AF37' : '#2A2A2A'}`,
                        backgroundColor: '#111111'
                      }}
                    >
                      <div
                        className="h-40 flex flex-col items-center justify-center p-4 text-center"
                        style={{ backgroundColor: variation.bg }}
                      >
                        <div className="text-sm font-bold text-white mb-2">{variation.headline}</div>
                        <div className="px-3 py-1 rounded text-xs font-bold" style={{ backgroundColor: '#D4AF37', color: '#000' }}>
                          {variation.cta}
                        </div>
                      </div>
                      <div className="p-3">
                        <div className="text-xs font-medium text-white">{variation.angle}</div>
                        <div className="text-xs mt-1" style={{ color: '#737373' }}>Variation {i + 1}</div>
                        <button
                          className="mt-2 w-full py-1.5 rounded-lg text-xs font-semibold transition-all"
                          style={{
                            backgroundColor: selectedVariation === i ? '#D4AF37' : '#1A1A1A',
                            color: selectedVariation === i ? '#000' : '#A3A3A3',
                            border: `1px solid ${selectedVariation === i ? '#D4AF37' : '#2A2A2A'}`
                          }}
                        >
                          {selectedVariation === i ? '✓ Selected' : 'Use This'}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex gap-3">
                  <button
                    className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold transition-all hover:opacity-90"
                    style={{ backgroundColor: '#D4AF37', color: '#000' }}
                  >
                    <Upload size={16} /> Push to Meta Ads Manager
                  </button>
                  <button
                    className="flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-medium transition-all hover:bg-zinc-800"
                    style={{ border: '1px solid #D4AF37', color: '#D4AF37' }}
                  >
                    <Download size={16} /> Download
                  </button>
                </div>
              </>
            )}
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="flex justify-between mt-6">
          <button
            onClick={() => setStep(s => Math.max(0, s - 1))}
            disabled={step === 0}
            className="flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium disabled:opacity-30"
            style={{ border: '1px solid #2A2A2A', color: '#A3A3A3' }}
          >
            <ChevronLeft size={15} /> Back
          </button>
          {step < steps.length - 1 && (
            <button
              onClick={() => setStep(s => Math.min(steps.length - 1, s + 1))}
              className="flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium transition-all hover:opacity-90"
              style={{ backgroundColor: '#D4AF37', color: '#000' }}
            >
              Continue <ChevronRight size={15} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
