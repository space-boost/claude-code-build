import { useState } from 'react';
import { Upload, Play, Mic, Music, Video, Sparkles, Loader2, Check } from 'lucide-react';

const voiceOptions = [
  { id: 'prof_m', label: 'Professional Male', desc: 'Calm, authoritative' },
  { id: 'prof_f', label: 'Professional Female', desc: 'Warm, trustworthy' },
  { id: 'enrg_m', label: 'Energetic Male', desc: 'High-energy, urgent' },
  { id: 'enrg_f', label: 'Energetic Female', desc: 'Enthusiastic, upbeat' },
];

const musicOptions = [
  { id: 'corporate', label: 'Corporate Uplifting', desc: 'Professional, motivational' },
  { id: 'acoustic', label: 'Acoustic Warm', desc: 'Home-feeling, trustworthy' },
  { id: 'energetic', label: 'Energetic Beat', desc: 'Fast-paced, urgent' },
];

const videoStyles = [
  { id: 'before_after', label: 'Before/After Reveal', icon: '🔄', desc: 'Show dramatic transformation' },
  { id: 'testimonial', label: 'Testimonial Style', icon: '👤', desc: 'Customer story format' },
  { id: 'urgency', label: 'Urgency Offer', icon: '⚡', desc: 'Limited time, act now' },
  { id: 'educational', label: 'Educational', icon: '📚', desc: 'Explain value, build trust' },
];

const aiSuggestions = [
  '"See how Dallas homeowners saved $400/year by upgrading to energy-efficient windows"',
  '"Limited spots left this month — get a free in-home estimate before prices go up"',
  '"5 signs your windows are costing you money — and how to fix it in just one day"',
];

const sampleScript = `[0-3s] Opening shot of old drafty windows.
[3-8s] Homeowner looks concerned at energy bill.
[8-15s] BEFORE: Old windows, discomfort, high bills.
[15-22s] ProWindow Co team arrives and installs quickly.
[22-27s] AFTER: Beautiful new windows, family smiling.
[27-30s] Logo + CTA: "Get your free estimate today!"`;

export default function VideoAdCreator() {
  const [mode, setMode] = useState<'broll' | 'ai'>('broll');
  const [selectedVoice, setSelectedVoice] = useState('');
  const [selectedMusic, setSelectedMusic] = useState('');
  const [selectedStyle, setSelectedStyle] = useState('');
  const [duration, setDuration] = useState<string[]>(['30s']);
  const [aiDuration, setAiDuration] = useState('30s');
  const [scriptVisible, setScriptVisible] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [generated, setGenerated] = useState(false);
  const [suggestion, setSuggestion] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);

  const toggleDuration = (d: string) => {
    setDuration(prev => prev.includes(d) ? prev.filter(x => x !== d) : [...prev, d]);
  };

  const handleGenerate = () => {
    setGenerating(true);
    setTimeout(() => { setGenerating(false); setGenerated(true); }, 2500);
  };

  return (
    <div className="p-6 min-h-full animate-fade-in">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Video Ad Creator</h1>
        <p className="text-sm mt-1" style={{ color: '#737373' }}>Create compelling video ads using B-roll footage or AI generation</p>
      </div>

      {/* Mode Tabs */}
      <div className="flex gap-1 p-1 rounded-xl mb-6 w-fit" style={{ backgroundColor: '#111111', border: '1px solid #2A2A2A' }}>
        {[
          { id: 'broll', label: 'B-Roll Compilation', icon: <Video size={15} /> },
          { id: 'ai', label: 'AI-Generated Video', icon: <Sparkles size={15} /> },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => { setMode(tab.id as 'broll' | 'ai'); setGenerated(false); }}
            className="flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium transition-all"
            style={{
              backgroundColor: mode === tab.id ? '#D4AF37' : 'transparent',
              color: mode === tab.id ? '#000' : '#A3A3A3',
            }}
          >
            {tab.icon} {tab.label}
          </button>
        ))}
      </div>

      <div className="max-w-2xl space-y-5">
        {mode === 'broll' ? (
          <>
            {/* Upload Zone */}
            <div
              className="rounded-xl p-8 text-center border-2 border-dashed transition-all hover:border-opacity-80 cursor-pointer"
              style={{ borderColor: '#D4AF37', backgroundColor: '#0A0A0A' }}
            >
              <Upload size={32} className="mx-auto mb-3" style={{ color: '#D4AF37' }} />
              <p className="text-base font-semibold text-white">Drop B-Roll clips here</p>
              <p className="text-sm mt-1" style={{ color: '#737373' }}>Supports MP4, MOV, AVI up to 500MB each</p>
              <button className="mt-4 px-6 py-2 rounded-lg text-sm font-medium"
                style={{ backgroundColor: '#1A1507', border: '1px solid #D4AF37', color: '#D4AF37' }}>
                Browse Files
              </button>
            </div>

            {/* Clips List (simulated) */}
            <div className="rounded-xl p-5" style={{ backgroundColor: '#111111', border: '1px solid #2A2A2A' }}>
              <h3 className="text-sm font-semibold text-white mb-3">Uploaded Clips</h3>
              {[
                { name: 'window-install-exterior.mp4', duration: '0:12' },
                { name: 'before-old-windows.mp4', duration: '0:08' },
                { name: 'happy-homeowner-final.mp4', duration: '0:15' },
              ].map((clip, i) => (
                <div key={i} className="flex items-center justify-between py-2 border-b last:border-0"
                  style={{ borderColor: '#2A2A2A' }}>
                  <div className="flex items-center gap-3">
                    <Video size={14} style={{ color: '#D4AF37' }} />
                    <span className="text-sm text-white">{clip.name}</span>
                  </div>
                  <span className="text-xs" style={{ color: '#737373' }}>{clip.duration}</span>
                </div>
              ))}
            </div>

            {/* Script */}
            <div className="rounded-xl p-5" style={{ backgroundColor: '#111111', border: '1px solid #2A2A2A' }}>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold text-white">Script</h3>
                <button
                  onClick={() => setScriptVisible(true)}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium"
                  style={{ backgroundColor: '#1A1507', border: '1px solid #D4AF37', color: '#D4AF37' }}
                >
                  <Sparkles size={12} /> Generate Script
                </button>
              </div>
              {scriptVisible ? (
                <textarea
                  defaultValue={sampleScript}
                  rows={8}
                  className="w-full px-3 py-2.5 rounded-lg text-sm resize-none"
                  style={{ backgroundColor: '#1A1A1A', border: '1px solid #2A2A2A', color: '#E5E5E5', fontFamily: 'monospace' }}
                />
              ) : (
                <div className="rounded-lg p-3 text-sm" style={{ backgroundColor: '#1A1A1A', color: '#737373' }}>
                  Click "Generate Script" to create an AI-generated voiceover script
                </div>
              )}
            </div>

            {/* Voice + Music */}
            <div className="rounded-xl p-5" style={{ backgroundColor: '#111111', border: '1px solid #2A2A2A' }}>
              <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2"><Mic size={14} style={{ color: '#D4AF37' }} /> Voiceover</h3>
              <div className="grid grid-cols-2 gap-2 mb-4">
                {voiceOptions.map(v => (
                  <button key={v.id} onClick={() => setSelectedVoice(v.id)}
                    className="p-3 rounded-lg text-left transition-all"
                    style={{
                      backgroundColor: selectedVoice === v.id ? '#1A1507' : '#1A1A1A',
                      border: `1px solid ${selectedVoice === v.id ? '#D4AF37' : '#2A2A2A'}`
                    }}>
                    <div className="text-sm font-medium text-white">{v.label}</div>
                    <div className="text-xs mt-0.5" style={{ color: '#737373' }}>{v.desc}</div>
                  </button>
                ))}
              </div>
              <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2"><Music size={14} style={{ color: '#D4AF37' }} /> Background Music</h3>
              <div className="grid grid-cols-3 gap-2 mb-4">
                {musicOptions.map(m => (
                  <button key={m.id} onClick={() => setSelectedMusic(m.id)}
                    className="p-3 rounded-lg text-left transition-all"
                    style={{
                      backgroundColor: selectedMusic === m.id ? '#1A1507' : '#1A1A1A',
                      border: `1px solid ${selectedMusic === m.id ? '#D4AF37' : '#2A2A2A'}`
                    }}>
                    <div className="text-sm font-medium text-white">{m.label}</div>
                    <div className="text-xs mt-0.5" style={{ color: '#737373' }}>{m.desc}</div>
                  </button>
                ))}
              </div>
              <h3 className="text-sm font-semibold text-white mb-3">Export Format</h3>
              <div className="flex gap-3">
                {['15s', '30s', '60s'].map(d => (
                  <label key={d} className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={duration.includes(d)} onChange={() => toggleDuration(d)}
                      className="w-4 h-4 rounded accent-yellow-500" />
                    <span className="text-sm text-white">{d}</span>
                  </label>
                ))}
              </div>
            </div>

            <button onClick={handleGenerate} disabled={generating}
              className="flex items-center justify-center gap-2 w-full py-3 rounded-xl text-base font-bold transition-all hover:opacity-90 disabled:opacity-60"
              style={{ backgroundColor: '#D4AF37', color: '#000' }}>
              {generating ? <><Loader2 size={18} className="animate-spin" /> Compiling Video...</> : <><Play size={18} /> Compile Video</>}
            </button>
          </>
        ) : (
          <>
            {/* Style Selector */}
            <div className="rounded-xl p-5" style={{ backgroundColor: '#111111', border: '1px solid #2A2A2A' }}>
              <h3 className="text-sm font-semibold text-white mb-4">Video Style</h3>
              <div className="grid grid-cols-2 gap-3">
                {videoStyles.map(style => (
                  <button key={style.id} onClick={() => setSelectedStyle(style.id)}
                    className="p-4 rounded-xl text-left transition-all"
                    style={{
                      backgroundColor: selectedStyle === style.id ? '#1A1507' : '#1A1A1A',
                      border: `1px solid ${selectedStyle === style.id ? '#D4AF37' : '#2A2A2A'}`
                    }}>
                    <div className="text-2xl mb-1">{style.icon}</div>
                    <div className="text-sm font-semibold text-white">{style.label}</div>
                    <div className="text-xs mt-0.5" style={{ color: '#737373' }}>{style.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Offer/Angle */}
            <div className="rounded-xl p-5" style={{ backgroundColor: '#111111', border: '1px solid #2A2A2A' }}>
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-semibold text-white">Offer / Message Angle</h3>
                <button onClick={() => setShowSuggestions(!showSuggestions)}
                  className="flex items-center gap-1 px-2 py-1 rounded text-xs"
                  style={{ backgroundColor: '#1A1507', border: '1px solid #D4AF37', color: '#D4AF37' }}>
                  <Sparkles size={11} /> Suggest
                </button>
              </div>
              <textarea
                value={suggestion}
                onChange={e => setSuggestion(e.target.value)}
                placeholder="Describe your offer or message angle..."
                rows={3}
                className="w-full px-3 py-2.5 rounded-lg text-sm resize-none"
                style={{ backgroundColor: '#1A1A1A', border: '1px solid #2A2A2A', color: '#fff' }}
              />
              {showSuggestions && (
                <div className="mt-2 space-y-2">
                  {aiSuggestions.map((s, i) => (
                    <button key={i} onClick={() => { setSuggestion(s); setShowSuggestions(false); }}
                      className="w-full text-left px-3 py-2 rounded-lg text-xs transition-colors hover:bg-zinc-800"
                      style={{ backgroundColor: '#1A1A1A', color: '#A3A3A3', border: '1px solid #2A2A2A' }}>
                      {s}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Duration + Voice */}
            <div className="rounded-xl p-5" style={{ backgroundColor: '#111111', border: '1px solid #2A2A2A' }}>
              <h3 className="text-sm font-semibold text-white mb-3">Duration</h3>
              <div className="flex gap-3 mb-4">
                {['15s', '30s'].map(d => (
                  <button key={d} onClick={() => setAiDuration(d)}
                    className="px-6 py-2 rounded-lg text-sm font-medium transition-all"
                    style={{
                      backgroundColor: aiDuration === d ? '#D4AF37' : '#1A1A1A',
                      color: aiDuration === d ? '#000' : '#A3A3A3',
                      border: `1px solid ${aiDuration === d ? '#D4AF37' : '#2A2A2A'}`
                    }}>{d}</button>
                ))}
              </div>
              <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2"><Mic size={14} style={{ color: '#D4AF37' }} /> Voiceover</h3>
              <div className="grid grid-cols-2 gap-2">
                {voiceOptions.map(v => (
                  <button key={v.id} onClick={() => setSelectedVoice(v.id)}
                    className="p-3 rounded-lg text-left transition-all"
                    style={{
                      backgroundColor: selectedVoice === v.id ? '#1A1507' : '#1A1A1A',
                      border: `1px solid ${selectedVoice === v.id ? '#D4AF37' : '#2A2A2A'}`
                    }}>
                    <div className="text-sm font-medium text-white">{v.label}</div>
                    <div className="text-xs mt-0.5" style={{ color: '#737373' }}>{v.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            <button onClick={handleGenerate} disabled={generating}
              className="flex items-center justify-center gap-2 w-full py-3 rounded-xl text-base font-bold transition-all hover:opacity-90 disabled:opacity-60"
              style={{ backgroundColor: '#D4AF37', color: '#000' }}>
              {generating ? <><Loader2 size={18} className="animate-spin" /> Generating Video...</> : <><Sparkles size={18} /> Generate Video</>}
            </button>

            {generated && (
              <div className="rounded-xl p-6 text-center" style={{ backgroundColor: '#111111', border: '1px solid #22C55E' }}>
                <Check size={32} className="mx-auto mb-3" style={{ color: '#22C55E' }} />
                <p className="text-base font-semibold text-white mb-1">Video Generated Successfully!</p>
                <p className="text-sm mb-4" style={{ color: '#737373' }}>Your {aiDuration} {selectedStyle ? videoStyles.find(s => s.id === selectedStyle)?.label : ''} video is ready</p>
                <div className="h-32 rounded-lg flex items-center justify-center mb-4" style={{ backgroundColor: '#0A0A0A', border: '1px solid #2A2A2A' }}>
                  <Play size={32} style={{ color: '#D4AF37' }} />
                </div>
                <button className="px-6 py-2.5 rounded-lg text-sm font-bold" style={{ backgroundColor: '#D4AF37', color: '#000' }}>
                  Push to Meta Ads Manager
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
