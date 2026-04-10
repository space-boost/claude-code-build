import { useState } from 'react';
import { Save, Edit2, Check, X } from 'lucide-react';
import { clients } from '../../data/mockData';

interface GlobalBenchmarks {
  cplMin: number;
  cplMax: number;
  cplAlert: number;
  frequencyAlert: number;
  ctrMin: number;
  ctrMax: number;
  cpmMin: number;
  cpmMax: number;
}

interface ClientBenchmark {
  clientId: string;
  clientName: string;
  cplTarget: number;
  cplAlert: number;
  frequencyAlert: number;
  ctrMin: number;
}

export default function Benchmarks() {
  const [globals, setGlobals] = useState<GlobalBenchmarks>({
    cplMin: 25, cplMax: 75, cplAlert: 100,
    frequencyAlert: 3.5,
    ctrMin: 1.5, ctrMax: 3.0,
    cpmMin: 8, cpmMax: 18,
  });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [editingClient, setEditingClient] = useState<string | null>(null);

  const [clientBenchmarks, setClientBenchmarks] = useState<ClientBenchmark[]>(
    clients.map(c => ({
      clientId: c.id,
      clientName: c.name,
      cplTarget: c.benchmarkCPL,
      cplAlert: 100,
      frequencyAlert: 3.5,
      ctrMin: 1.5,
    }))
  );

  const handleSave = () => {
    setSaving(true);
    setTimeout(() => { setSaving(false); setSaved(true); setTimeout(() => setSaved(false), 2000); }, 1000);
  };

  const updateClientBenchmark = (clientId: string, key: keyof ClientBenchmark, value: number) => {
    setClientBenchmarks(prev => prev.map(b => b.clientId === clientId ? { ...b, [key]: value } : b));
  };

  const InputField = ({ label, value, onChange, suffix }: { label: string; value: number; onChange: (v: number) => void; suffix?: string }) => (
    <div>
      <label className="block text-xs font-medium mb-1" style={{ color: '#737373' }}>{label}</label>
      <div className="flex items-center gap-1">
        <input
          type="number"
          value={value}
          onChange={e => onChange(parseFloat(e.target.value) || 0)}
          className="w-full px-3 py-2 rounded-lg text-sm"
          style={{ backgroundColor: '#1A1A1A', border: '1px solid #2A2A2A', color: '#fff' }}
        />
        {suffix && <span className="text-sm" style={{ color: '#737373' }}>{suffix}</span>}
      </div>
    </div>
  );

  return (
    <div className="p-6 min-h-full animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Benchmarks</h1>
          <p className="text-sm mt-1" style={{ color: '#737373' }}>Configure performance thresholds and alert triggers</p>
        </div>
        <button
          onClick={handleSave}
          disabled={saving}
          className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all hover:opacity-90"
          style={{ backgroundColor: saved ? '#22C55E' : '#D4AF37', color: '#000' }}
        >
          {saving ? 'Saving...' : saved ? <><Check size={15} /> Saved!</> : <><Save size={15} /> Save Changes</>}
        </button>
      </div>

      {/* Global Defaults */}
      <div className="rounded-xl p-6 mb-8" style={{ backgroundColor: '#111111', border: '1px solid #2A2A2A' }}>
        <h2 className="text-base font-semibold text-white mb-6">Global Default Benchmarks</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          <div className="md:col-span-2 rounded-xl p-4" style={{ backgroundColor: '#1A1A1A', border: '1px solid #2A2A2A' }}>
            <h3 className="text-sm font-semibold mb-4" style={{ color: '#D4AF37' }}>Cost Per Lead (CPL)</h3>
            <div className="grid grid-cols-3 gap-4">
              <InputField label="Min Target ($)" value={globals.cplMin} onChange={v => setGlobals(g => ({ ...g, cplMin: v }))} />
              <InputField label="Max Target ($)" value={globals.cplMax} onChange={v => setGlobals(g => ({ ...g, cplMax: v }))} />
              <InputField label="Alert Threshold ($)" value={globals.cplAlert} onChange={v => setGlobals(g => ({ ...g, cplAlert: v }))} />
            </div>
            <div className="mt-3 p-2 rounded text-xs" style={{ backgroundColor: '#0A0A0A', color: '#A3A3A3' }}>
              Alerts fire when CPL exceeds <span style={{ color: '#EF4444' }}>${globals.cplAlert}</span>. Target range: <span style={{ color: '#22C55E' }}>${globals.cplMin}–${globals.cplMax}</span>
            </div>
          </div>
          <div className="rounded-xl p-4" style={{ backgroundColor: '#1A1A1A', border: '1px solid #2A2A2A' }}>
            <h3 className="text-sm font-semibold mb-4" style={{ color: '#D4AF37' }}>Ad Frequency</h3>
            <InputField label="Alert Threshold" value={globals.frequencyAlert} onChange={v => setGlobals(g => ({ ...g, frequencyAlert: v }))} />
            <div className="mt-3 p-2 rounded text-xs" style={{ backgroundColor: '#0A0A0A', color: '#A3A3A3' }}>
              Alert when frequency exceeds <span style={{ color: '#F59E0B' }}>{globals.frequencyAlert}</span>
            </div>
          </div>
          <div className="rounded-xl p-4" style={{ backgroundColor: '#1A1A1A', border: '1px solid #2A2A2A' }}>
            <h3 className="text-sm font-semibold mb-4" style={{ color: '#D4AF37' }}>Click-Through Rate</h3>
            <div className="grid grid-cols-2 gap-3">
              <InputField label="Min %" value={globals.ctrMin} onChange={v => setGlobals(g => ({ ...g, ctrMin: v }))} suffix="%" />
              <InputField label="Max %" value={globals.ctrMax} onChange={v => setGlobals(g => ({ ...g, ctrMax: v }))} suffix="%" />
            </div>
          </div>
          <div className="rounded-xl p-4" style={{ backgroundColor: '#1A1A1A', border: '1px solid #2A2A2A' }}>
            <h3 className="text-sm font-semibold mb-4" style={{ color: '#D4AF37' }}>Cost Per Mille (CPM)</h3>
            <div className="grid grid-cols-2 gap-3">
              <InputField label="Min ($)" value={globals.cpmMin} onChange={v => setGlobals(g => ({ ...g, cpmMin: v }))} />
              <InputField label="Max ($)" value={globals.cpmMax} onChange={v => setGlobals(g => ({ ...g, cpmMax: v }))} />
            </div>
          </div>
        </div>
      </div>

      {/* Per-Client Overrides */}
      <div className="rounded-xl overflow-hidden" style={{ backgroundColor: '#111111', border: '1px solid #2A2A2A' }}>
        <div className="px-5 py-4 border-b flex items-center justify-between" style={{ borderColor: '#2A2A2A' }}>
          <div>
            <h2 className="text-base font-semibold text-white">Per-Client Benchmark Overrides</h2>
            <p className="text-xs mt-0.5" style={{ color: '#737373' }}>Override global defaults for specific accounts</p>
          </div>
        </div>
        <table className="w-full">
          <thead>
            <tr style={{ backgroundColor: '#0A0A0A', borderBottom: '1px solid #2A2A2A' }}>
              {['Client', 'CPL Target ($)', 'CPL Alert ($)', 'Frequency Alert', 'Min CTR (%)', 'Actions'].map(h => (
                <th key={h} className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider" style={{ color: '#737373' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {clientBenchmarks.map((b, i) => (
              <tr key={b.clientId}
                style={{ backgroundColor: i % 2 === 0 ? '#111111' : '#0A0A0A', borderBottom: '1px solid #1A1A1A' }}
                className="hover:bg-zinc-800 transition-colors">
                <td className="px-4 py-3 text-sm font-medium text-white">{b.clientName}</td>
                {editingClient === b.clientId ? (
                  <>
                    {(['cplTarget', 'cplAlert', 'frequencyAlert', 'ctrMin'] as const).map(field => (
                      <td key={field} className="px-4 py-3">
                        <input
                          type="number"
                          value={b[field]}
                          onChange={e => updateClientBenchmark(b.clientId, field, parseFloat(e.target.value) || 0)}
                          className="w-20 px-2 py-1 rounded text-sm"
                          style={{ backgroundColor: '#1A1A1A', border: '1px solid #D4AF37', color: '#fff' }}
                        />
                      </td>
                    ))}
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <button onClick={() => setEditingClient(null)}
                          className="p-1.5 rounded" style={{ backgroundColor: '#14532D', color: '#22C55E' }}>
                          <Check size={14} />
                        </button>
                        <button onClick={() => setEditingClient(null)}
                          className="p-1.5 rounded" style={{ backgroundColor: '#450A0A', color: '#EF4444' }}>
                          <X size={14} />
                        </button>
                      </div>
                    </td>
                  </>
                ) : (
                  <>
                    <td className="px-4 py-3 text-sm" style={{ color: '#A3A3A3' }}>${b.cplTarget}</td>
                    <td className="px-4 py-3 text-sm" style={{ color: '#A3A3A3' }}>${b.cplAlert}</td>
                    <td className="px-4 py-3 text-sm" style={{ color: '#A3A3A3' }}>{b.frequencyAlert}</td>
                    <td className="px-4 py-3 text-sm" style={{ color: '#A3A3A3' }}>{b.ctrMin}%</td>
                    <td className="px-4 py-3">
                      <button onClick={() => setEditingClient(b.clientId)}
                        className="flex items-center gap-1 px-3 py-1.5 rounded text-xs font-medium transition-all hover:opacity-80"
                        style={{ backgroundColor: '#1A1507', border: '1px solid #D4AF37', color: '#D4AF37' }}>
                        <Edit2 size={12} /> Edit
                      </button>
                    </td>
                  </>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
