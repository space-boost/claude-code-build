import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CheckCircle, ChevronRight, ChevronLeft, Zap, Upload, Link2,
  Target, DollarSign, Building2, Search, Users
} from 'lucide-react';

type Step = 1 | 2 | 3 | 4 | 5;

interface ClientForm {
  // Step 1 – Meta
  metaAccountId: string;
  metaPageName: string;
  // Step 2 – Profile
  companyName: string;
  serviceTypes: string[];
  city: string;
  state: string;
  zipCodes: string;
  brandColorPrimary: string;
  brandColorSecondary: string;
  targetCPL: string;
  monthlyBudget: string;
  // Step 3 – GHL
  ghlApiKey: string;
  ghlPipelineName: string;
  utmSource: string;
  // Steps 4 & 5 are automated
}

const STEPS: { id: Step; label: string; description: string }[] = [
  { id: 1, label: 'Connect Meta', description: 'Link Meta Business account' },
  { id: 2, label: 'Client Profile', description: 'Brand and targeting setup' },
  { id: 3, label: 'CRM (Optional)', description: 'GoHighLevel integration' },
  { id: 4, label: 'Market Research', description: 'Automated competitor scan' },
  { id: 5, label: 'Go Live', description: 'Account activated' },
];

const SERVICE_OPTIONS = ['Windows', 'Doors', 'Sliding Doors', 'Patio Doors', 'Siding', 'Gutters'];

export default function Onboarding() {
  const navigate = useNavigate();
  const [step, setStep] = useState<Step>(1);
  const [form, setForm] = useState<ClientForm>({
    metaAccountId: '', metaPageName: '',
    companyName: '', serviceTypes: [], city: '', state: '', zipCodes: '',
    brandColorPrimary: '#1D4ED8', brandColorSecondary: '#FFFFFF',
    targetCPL: '50', monthlyBudget: '5000',
    ghlApiKey: '', ghlPipelineName: '', utmSource: 'meta',
  });
  const [researchRunning, setResearchRunning] = useState(false);
  const [researchDone, setResearchDone] = useState(false);
  const [oauthLoading, setOauthLoading] = useState(false);
  const [oauthConnected, setOauthConnected] = useState(false);

  const set = (key: keyof ClientForm, val: string | string[]) =>
    setForm(prev => ({ ...prev, [key]: val }));

  const toggleService = (svc: string) => {
    set('serviceTypes', form.serviceTypes.includes(svc)
      ? form.serviceTypes.filter(s => s !== svc)
      : [...form.serviceTypes, svc]);
  };

  const handleOAuth = () => {
    setOauthLoading(true);
    setTimeout(() => { setOauthLoading(false); setOauthConnected(true); set('metaAccountId', 'act_' + Math.floor(Math.random() * 90000000000 + 10000000000)); set('metaPageName', 'Connected Business Page'); }, 1800);
  };

  const startResearch = () => {
    setResearchRunning(true);
    setTimeout(() => { setResearchRunning(false); setResearchDone(true); }, 4000);
  };

  const inputClass = "w-full px-4 py-2.5 rounded-lg text-sm text-white outline-none transition-colors";
  const inputStyle = { backgroundColor: '#111111', border: '1px solid #2A2A2A' };

  return (
    <div className="min-h-full p-6 animate-fade-in">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-white">Add New Client</h1>
          <p className="text-sm mt-1" style={{ color: '#737373' }}>5-step setup to go live in minutes</p>
        </div>

        {/* Stepper */}
        <div className="flex items-center mb-10">
          {STEPS.map((s, i) => (
            <div key={s.id} className="flex items-center flex-1 last:flex-none">
              <div className="flex flex-col items-center">
                <div
                  className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold transition-all"
                  style={{
                    backgroundColor: step > s.id ? '#D4AF37' : step === s.id ? '#D4AF37' : '#1A1A1A',
                    color: step >= s.id ? '#000' : '#737373',
                    border: step === s.id ? '2px solid #F0C040' : '2px solid #2A2A2A',
                    boxShadow: step === s.id ? '0 0 12px rgba(212,175,55,0.4)' : 'none',
                  }}
                >
                  {step > s.id ? <CheckCircle size={16} /> : s.id}
                </div>
                <div className="mt-1 text-center">
                  <div className="text-xs font-semibold whitespace-nowrap" style={{ color: step >= s.id ? '#D4AF37' : '#737373' }}>{s.label}</div>
                </div>
              </div>
              {i < STEPS.length - 1 && (
                <div className="flex-1 h-px mx-2 mb-5 transition-all" style={{ backgroundColor: step > s.id ? '#D4AF37' : '#2A2A2A' }} />
              )}
            </div>
          ))}
        </div>

        {/* Step Cards */}
        <div className="rounded-2xl p-8" style={{ backgroundColor: '#111111', border: '1px solid #2A2A2A' }}>

          {/* STEP 1 — Connect Meta */}
          {step === 1 && (
            <div className="space-y-6 animate-fade-in">
              <div className="flex items-center gap-3 mb-2">
                <div className="rounded-lg p-2" style={{ backgroundColor: '#1A1507' }}>
                  <Link2 size={20} style={{ color: '#D4AF37' }} />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-white">Connect Meta Business Account</h2>
                  <p className="text-xs" style={{ color: '#737373' }}>Authorize access to ad accounts, pages, and pixel data</p>
                </div>
              </div>

              <div className="rounded-xl p-5" style={{ backgroundColor: '#0A0A0A', border: '1px solid #2A2A2A' }}>
                <p className="text-sm font-semibold text-white mb-1">Option A — OAuth (Recommended)</p>
                <p className="text-xs mb-4" style={{ color: '#737373' }}>Connect directly via Facebook's secure OAuth flow. No manual ID entry required.</p>
                <button
                  onClick={handleOAuth}
                  disabled={oauthLoading || oauthConnected}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold transition-all"
                  style={{
                    backgroundColor: oauthConnected ? '#14532D' : '#1877F2',
                    color: '#fff',
                    opacity: oauthLoading ? 0.7 : 1,
                  }}
                >
                  {oauthLoading && <div className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />}
                  {oauthConnected ? <><CheckCircle size={15} /> Connected to Facebook</> : oauthLoading ? 'Connecting...' : 'Connect with Facebook'}
                </button>
                {oauthConnected && (
                  <div className="mt-3 text-xs" style={{ color: '#22C55E' }}>
                    ✓ Account ID: {form.metaAccountId} · Page: {form.metaPageName}
                  </div>
                )}
              </div>

              <div className="rounded-xl p-5" style={{ backgroundColor: '#0A0A0A', border: '1px solid #2A2A2A' }}>
                <p className="text-sm font-semibold text-white mb-1">Option B — Manual Entry</p>
                <p className="text-xs mb-4" style={{ color: '#737373' }}>Enter your Meta Business Account ID directly.</p>
                <label className="text-xs font-medium block mb-1.5" style={{ color: '#A3A3A3' }}>Meta Business Account ID</label>
                <input
                  className={inputClass}
                  style={inputStyle}
                  placeholder="e.g. act_123456789"
                  value={form.metaAccountId}
                  onChange={e => set('metaAccountId', e.target.value)}
                />
              </div>
            </div>
          )}

          {/* STEP 2 — Client Profile */}
          {step === 2 && (
            <div className="space-y-5 animate-fade-in">
              <div className="flex items-center gap-3 mb-2">
                <div className="rounded-lg p-2" style={{ backgroundColor: '#1A1507' }}>
                  <Building2 size={20} style={{ color: '#D4AF37' }} />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-white">Client Profile Setup</h2>
                  <p className="text-xs" style={{ color: '#737373' }}>Brand assets, service area, and performance targets</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="text-xs font-medium block mb-1.5" style={{ color: '#A3A3A3' }}>Company Name *</label>
                  <input className={inputClass} style={inputStyle} placeholder="e.g. ProWindow Co" value={form.companyName} onChange={e => set('companyName', e.target.value)} />
                </div>
                <div>
                  <label className="text-xs font-medium block mb-1.5" style={{ color: '#A3A3A3' }}>City *</label>
                  <input className={inputClass} style={inputStyle} placeholder="Dallas" value={form.city} onChange={e => set('city', e.target.value)} />
                </div>
                <div>
                  <label className="text-xs font-medium block mb-1.5" style={{ color: '#A3A3A3' }}>State *</label>
                  <input className={inputClass} style={inputStyle} placeholder="TX" value={form.state} onChange={e => set('state', e.target.value)} />
                </div>
                <div className="col-span-2">
                  <label className="text-xs font-medium block mb-1.5" style={{ color: '#A3A3A3' }}>ZIP Codes Served</label>
                  <input className={inputClass} style={inputStyle} placeholder="75001, 75002, 75006..." value={form.zipCodes} onChange={e => set('zipCodes', e.target.value)} />
                </div>
              </div>

              <div>
                <label className="text-xs font-medium block mb-2" style={{ color: '#A3A3A3' }}>Services Offered *</label>
                <div className="flex flex-wrap gap-2">
                  {SERVICE_OPTIONS.map(svc => (
                    <button
                      key={svc}
                      onClick={() => toggleService(svc)}
                      className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all"
                      style={{
                        backgroundColor: form.serviceTypes.includes(svc) ? '#D4AF37' : '#1A1A1A',
                        color: form.serviceTypes.includes(svc) ? '#000' : '#A3A3A3',
                        border: `1px solid ${form.serviceTypes.includes(svc) ? '#D4AF37' : '#2A2A2A'}`,
                      }}
                    >
                      {svc}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-medium block mb-1.5" style={{ color: '#A3A3A3' }}>Primary Brand Color</label>
                  <div className="flex items-center gap-2">
                    <input type="color" value={form.brandColorPrimary} onChange={e => set('brandColorPrimary', e.target.value)} className="h-10 w-14 rounded cursor-pointer" style={{ backgroundColor: '#111111', border: '1px solid #2A2A2A', padding: '2px' }} />
                    <input className={inputClass} style={inputStyle} value={form.brandColorPrimary} onChange={e => set('brandColorPrimary', e.target.value)} placeholder="#1D4ED8" />
                  </div>
                </div>
                <div>
                  <label className="text-xs font-medium block mb-1.5" style={{ color: '#A3A3A3' }}>Secondary Brand Color</label>
                  <div className="flex items-center gap-2">
                    <input type="color" value={form.brandColorSecondary} onChange={e => set('brandColorSecondary', e.target.value)} className="h-10 w-14 rounded cursor-pointer" style={{ backgroundColor: '#111111', border: '1px solid #2A2A2A', padding: '2px' }} />
                    <input className={inputClass} style={inputStyle} value={form.brandColorSecondary} onChange={e => set('brandColorSecondary', e.target.value)} placeholder="#FFFFFF" />
                  </div>
                </div>
              </div>

              <div>
                <label className="text-xs font-medium block mb-2" style={{ color: '#A3A3A3' }}>Upload Brand Assets (Logo, Existing Creatives)</label>
                <div
                  className="rounded-xl p-6 flex flex-col items-center justify-center gap-2 cursor-pointer transition-colors"
                  style={{ border: '2px dashed #2A2A2A', backgroundColor: '#0A0A0A' }}
                >
                  <Upload size={24} style={{ color: '#737373' }} />
                  <p className="text-sm" style={{ color: '#737373' }}>Drag & drop files or click to browse</p>
                  <p className="text-xs" style={{ color: '#4B5563' }}>PNG, JPG, SVG, MP4 up to 50MB each</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-medium block mb-1.5 flex items-center gap-1" style={{ color: '#A3A3A3' }}>
                    <Target size={12} style={{ color: '#D4AF37' }} /> Target CPL Goal ($)
                  </label>
                  <input className={inputClass} style={inputStyle} type="number" placeholder="50" value={form.targetCPL} onChange={e => set('targetCPL', e.target.value)} />
                  <p className="text-xs mt-1" style={{ color: '#4B5563' }}>Industry default: $50</p>
                </div>
                <div>
                  <label className="text-xs font-medium block mb-1.5 flex items-center gap-1" style={{ color: '#A3A3A3' }}>
                    <DollarSign size={12} style={{ color: '#D4AF37' }} /> Monthly Ad Budget ($)
                  </label>
                  <input className={inputClass} style={inputStyle} type="number" placeholder="5000" value={form.monthlyBudget} onChange={e => set('monthlyBudget', e.target.value)} />
                </div>
              </div>
            </div>
          )}

          {/* STEP 3 — GHL */}
          {step === 3 && (
            <div className="space-y-6 animate-fade-in">
              <div className="flex items-center gap-3 mb-2">
                <div className="rounded-lg p-2" style={{ backgroundColor: '#1A1507' }}>
                  <Users size={20} style={{ color: '#D4AF37' }} />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-white">GoHighLevel CRM Integration</h2>
                  <p className="text-xs" style={{ color: '#737373' }}>Optional — enables true CPA tracking beyond cost per lead</p>
                </div>
              </div>

              <div className="rounded-xl p-4" style={{ backgroundColor: '#0A1A0A', border: '1px solid #14532D' }}>
                <p className="text-xs font-semibold mb-1" style={{ color: '#22C55E' }}>Why connect GHL?</p>
                <p className="text-xs" style={{ color: '#A3A3A3' }}>
                  Connecting your CRM allows ADFORGE to track the full funnel — Lead → Appointment → Closed Deal — and calculate true Cost Per Acquisition (CPA), not just Cost Per Lead. You'll know which campaigns are actually generating revenue.
                </p>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-xs font-medium block mb-1.5" style={{ color: '#A3A3A3' }}>GoHighLevel API Key</label>
                  <input className={inputClass} style={inputStyle} type="password" placeholder="eyJhbGci..." value={form.ghlApiKey} onChange={e => set('ghlApiKey', e.target.value)} />
                  <p className="text-xs mt-1" style={{ color: '#4B5563' }}>Find this in GHL → Settings → API Keys</p>
                </div>
                <div>
                  <label className="text-xs font-medium block mb-1.5" style={{ color: '#A3A3A3' }}>Pipeline Name</label>
                  <input className={inputClass} style={inputStyle} placeholder="e.g. Window Replacement Sales" value={form.ghlPipelineName} onChange={e => set('ghlPipelineName', e.target.value)} />
                </div>
                <div>
                  <label className="text-xs font-medium block mb-1.5" style={{ color: '#A3A3A3' }}>UTM Source Value</label>
                  <input className={inputClass} style={inputStyle} placeholder="meta" value={form.utmSource} onChange={e => set('utmSource', e.target.value)} />
                  <p className="text-xs mt-1" style={{ color: '#4B5563' }}>Used to match GHL contacts back to Meta campaigns</p>
                </div>
              </div>

              <p className="text-xs" style={{ color: '#737373' }}>
                You can skip this step and connect GHL later from Settings → Integrations.
              </p>
            </div>
          )}

          {/* STEP 4 — Market Research */}
          {step === 4 && (
            <div className="space-y-6 animate-fade-in">
              <div className="flex items-center gap-3 mb-2">
                <div className="rounded-lg p-2" style={{ backgroundColor: '#1A1507' }}>
                  <Search size={20} style={{ color: '#D4AF37' }} />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-white">Automated Market Research</h2>
                  <p className="text-xs" style={{ color: '#737373' }}>AI scans competitors, trends, and local demand for {form.city || 'your market'}</p>
                </div>
              </div>

              {!researchRunning && !researchDone && (
                <div className="text-center py-8">
                  <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4" style={{ backgroundColor: '#1A1507' }}>
                    <Search size={28} style={{ color: '#D4AF37' }} />
                  </div>
                  <h3 className="text-base font-semibold text-white mb-2">Ready to scan {form.city || 'your'} market</h3>
                  <p className="text-sm mb-6" style={{ color: '#737373' }}>
                    ADFORGE will scan Google Maps, Meta Ad Library, Google Trends, and review platforms to build your competitive intelligence report. Takes 5–10 minutes.
                  </p>
                  <ul className="text-xs space-y-1.5 mb-8 text-left max-w-sm mx-auto" style={{ color: '#A3A3A3' }}>
                    {['Local window & door competitors (Google Maps)', 'Competitor ad creative themes (Meta Ad Library)', 'Search volume trends (Google Trends)', 'Customer review sentiment (Google Reviews)', 'Seasonal demand patterns for your region'].map(item => (
                      <li key={item} className="flex items-start gap-2">
                        <span style={{ color: '#D4AF37' }}>→</span> {item}
                      </li>
                    ))}
                  </ul>
                  <button
                    onClick={startResearch}
                    className="px-8 py-3 rounded-xl font-semibold text-sm transition-all hover:opacity-90"
                    style={{ backgroundColor: '#D4AF37', color: '#000' }}
                  >
                    Run Market Research
                  </button>
                </div>
              )}

              {researchRunning && (
                <div className="text-center py-8">
                  <div className="w-16 h-16 rounded-full border-4 border-t-gold animate-spin mx-auto mb-6" style={{ borderColor: '#2A2A2A', borderTopColor: '#D4AF37' }} />
                  <h3 className="text-base font-semibold text-white mb-4">Scanning {form.city || 'your'} market…</h3>
                  <div className="space-y-2 max-w-xs mx-auto">
                    {['Scanning Google Maps for competitors…', 'Analyzing Meta Ad Library…', 'Pulling Google Trends data…', 'Aggregating review sentiment…'].map((msg, i) => (
                      <div key={i} className="flex items-center gap-2 text-sm" style={{ color: '#A3A3A3' }}>
                        <div className="w-2 h-2 rounded-full animate-pulse" style={{ backgroundColor: '#D4AF37' }} />
                        {msg}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {researchDone && (
                <div className="space-y-4">
                  <div className="flex items-center gap-2 mb-4">
                    <CheckCircle size={20} style={{ color: '#22C55E' }} />
                    <span className="text-base font-semibold text-white">Market Intelligence Brief Ready</span>
                  </div>

                  {[
                    { label: 'Competitors Found', value: '4 local companies', icon: <Users size={16} style={{ color: '#D4AF37' }} /> },
                    { label: 'Top Competitor', value: 'ClearView Solutions (41 active ads)', icon: <Target size={16} style={{ color: '#EF4444' }} /> },
                    { label: 'Search Volume', value: 'High (Apr–Jun is peak season)', icon: <Search size={16} style={{ color: '#22C55E' }} /> },
                    { label: 'Opportunity Gap', value: 'No competitor running financing offer', icon: <Zap size={16} style={{ color: '#F59E0B' }} /> },
                  ].map(item => (
                    <div key={item.label} className="flex items-center gap-4 p-3 rounded-xl" style={{ backgroundColor: '#1A1A1A' }}>
                      <div className="rounded-lg p-1.5" style={{ backgroundColor: '#111111' }}>{item.icon}</div>
                      <div>
                        <div className="text-xs" style={{ color: '#737373' }}>{item.label}</div>
                        <div className="text-sm font-semibold text-white">{item.value}</div>
                      </div>
                    </div>
                  ))}

                  <div className="rounded-xl p-4" style={{ backgroundColor: '#0A1A0A', border: '1px solid #14532D' }}>
                    <p className="text-xs font-semibold mb-2" style={{ color: '#22C55E' }}>Recommended First Campaign Angle</p>
                    <p className="text-sm text-white">"Free Estimate + 0% Financing for 24 Months" — No competitor is running this angle. High perceived value, strong urgency hook.</p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* STEP 5 — Go Live */}
          {step === 5 && (
            <div className="text-center py-8 animate-fade-in">
              <div
                className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6"
                style={{ backgroundColor: '#1A1507', border: '2px solid #D4AF37', boxShadow: '0 0 30px rgba(212,175,55,0.3)' }}
              >
                <CheckCircle size={36} style={{ color: '#D4AF37' }} />
              </div>
              <h2 className="text-2xl font-bold text-white mb-2">
                {form.companyName || 'Your client'} is live!
              </h2>
              <p className="text-sm mb-8" style={{ color: '#737373' }}>
                Account created. Meta data is syncing (last 90 days). First AI recommendations will be ready within 24 hours.
              </p>

              <div className="grid grid-cols-3 gap-4 mb-8 text-left">
                {[
                  { label: 'Meta Account', value: 'Connected', color: '#22C55E' },
                  { label: 'Market Research', value: researchDone ? 'Complete' : 'Pending', color: researchDone ? '#22C55E' : '#F59E0B' },
                  { label: 'GHL CRM', value: form.ghlApiKey ? 'Connected' : 'Skipped', color: form.ghlApiKey ? '#22C55E' : '#737373' },
                ].map(item => (
                  <div key={item.label} className="rounded-xl p-4" style={{ backgroundColor: '#1A1A1A' }}>
                    <div className="text-xs mb-1" style={{ color: '#737373' }}>{item.label}</div>
                    <div className="text-sm font-bold" style={{ color: item.color }}>{item.value}</div>
                  </div>
                ))}
              </div>

              <div className="flex gap-3 justify-center">
                <button
                  onClick={() => navigate('/clients')}
                  className="px-6 py-2.5 rounded-xl font-semibold text-sm transition-all hover:opacity-90"
                  style={{ backgroundColor: '#D4AF37', color: '#000' }}
                >
                  View All Clients
                </button>
                <button
                  onClick={() => navigate('/')}
                  className="px-6 py-2.5 rounded-xl font-semibold text-sm transition-all"
                  style={{ border: '1px solid #2A2A2A', color: '#A3A3A3', backgroundColor: 'transparent' }}
                >
                  Go to Dashboard
                </button>
              </div>
            </div>
          )}

          {/* Navigation Buttons */}
          {step < 5 && (
            <div className="flex items-center justify-between mt-8 pt-6" style={{ borderTop: '1px solid #2A2A2A' }}>
              <button
                onClick={() => step > 1 && setStep((step - 1) as Step)}
                disabled={step === 1}
                className="flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all"
                style={{
                  border: '1px solid #2A2A2A',
                  color: step === 1 ? '#4B5563' : '#A3A3A3',
                  backgroundColor: 'transparent',
                  cursor: step === 1 ? 'not-allowed' : 'pointer',
                }}
              >
                <ChevronLeft size={16} /> Back
              </button>

              <button
                onClick={() => {
                  if (step === 4 && !researchDone) { startResearch(); return; }
                  setStep((step + 1) as Step);
                }}
                className="flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-semibold transition-all hover:opacity-90"
                style={{ backgroundColor: '#D4AF37', color: '#000' }}
              >
                {step === 3 ? 'Skip & Continue' : step === 4 && !researchDone ? 'Run Research First' : 'Continue'}
                <ChevronRight size={16} />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
