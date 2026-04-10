import { useState } from 'react';
import { Image, Play, Trash2, Copy, Pause, Check } from 'lucide-react';
import { clients } from '../../data/mockData';

type FilterStatus = 'All' | 'In Draft' | 'Active' | 'Paused' | 'Retired';
type FilterFormat = 'All' | 'Image' | 'Video' | 'Carousel' | 'Story';
type SortBy = 'Date' | 'Score' | 'CPL' | 'CTR';

const scoreColor = (s: number) =>
  s >= 8 ? '#22C55E' : s >= 6 ? '#3B82F6' : s >= 4 ? '#F59E0B' : '#EF4444';

const statusStyle = (status: string) => {
  if (status === 'Active') return { bg: 'rgba(34,197,94,0.1)', color: '#22C55E', border: 'rgba(34,197,94,0.2)' };
  if (status === 'In Draft') return { bg: 'rgba(212,175,55,0.1)', color: '#D4AF37', border: 'rgba(212,175,55,0.2)' };
  if (status === 'Paused') return { bg: 'rgba(115,115,115,0.1)', color: '#666', border: 'rgba(255,255,255,0.06)' };
  return { bg: 'rgba(80,80,80,0.08)', color: '#555', border: 'rgba(255,255,255,0.04)' };
};

export default function AssetLibrary() {
  const [statusFilter, setStatusFilter] = useState<FilterStatus>('All');
  const [formatFilter, setFormatFilter] = useState<FilterFormat>('All');
  const [sortBy, setSortBy] = useState<SortBy>('Score');
  const [selected, setSelected] = useState<string[]>([]);

  const allAssets = clients.flatMap(c => c.ads.map(ad => ({
    ...ad,
    clientName: c.name,
    clientColor: c.avatarColor,
  })));

  const filtered = allAssets.filter(a => {
    const statusOk = statusFilter === 'All' || a.status === statusFilter;
    const formatOk = formatFilter === 'All' || a.format === (formatFilter === 'Image' ? 'Single Image' : formatFilter);
    return statusOk && formatOk;
  }).sort((a, b) => {
    if (sortBy === 'Score') return b.performanceScore - a.performanceScore;
    if (sortBy === 'CPL') return a.cpl - b.cpl;
    if (sortBy === 'CTR') return b.ctr - a.ctr;
    return 0;
  });

  const toggleSelect = (id: string) => {
    setSelected(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  };

  return (
    <div className="p-6 min-h-full animate-fade-in">
      <div className="flex items-center justify-between mb-7">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.15em] mb-1.5" style={{ color: '#D4AF37' }}>Creative Studio</p>
          <h1 className="text-2xl font-bold text-white">Asset Library</h1>
          <p className="text-sm mt-1" style={{ color: '#555' }}>{allAssets.length} creative assets across all accounts</p>
        </div>
        {selected.length > 0 && (
          <div className="flex items-center gap-3">
            <span className="text-sm font-semibold" style={{ color: '#D4AF37' }}>{selected.length} selected</span>
            <button className="px-3 py-1.5 rounded-xl text-xs font-semibold"
              style={{ background: 'rgba(239,68,68,0.1)', color: '#EF4444', border: '1px solid rgba(239,68,68,0.2)' }}>
              Delete Selected
            </button>
          </div>
        )}
      </div>

      {/* Filters */}
      <div className="flex gap-4 mb-6 flex-wrap items-center">
        {/* Status Filter */}
        <div className="flex gap-1.5 p-1 rounded-xl" style={{ backgroundColor: '#0D0D0D', border: '1px solid rgba(255,255,255,0.06)' }}>
          {(['All', 'In Draft', 'Active', 'Paused', 'Retired'] as FilterStatus[]).map(s => (
            <button key={s} onClick={() => setStatusFilter(s)}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold transition-all"
              style={{
                backgroundColor: statusFilter === s ? '#D4AF37' : 'transparent',
                color: statusFilter === s ? '#000' : '#666',
              }}>{s}</button>
          ))}
        </div>

        {/* Format Filter */}
        <div className="flex gap-1.5 p-1 rounded-xl" style={{ backgroundColor: '#0D0D0D', border: '1px solid rgba(255,255,255,0.06)' }}>
          {(['All', 'Image', 'Video', 'Carousel', 'Story'] as FilterFormat[]).map(f => (
            <button key={f} onClick={() => setFormatFilter(f)}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold transition-all"
              style={{
                background: formatFilter === f ? 'rgba(212,175,55,0.1)' : 'transparent',
                color: formatFilter === f ? '#D4AF37' : '#666',
              }}>{f}</button>
          ))}
        </div>

        {/* Sort */}
        <div className="ml-auto flex items-center gap-2">
          <span className="text-xs" style={{ color: '#555' }}>Sort by</span>
          <select value={sortBy} onChange={e => setSortBy(e.target.value as SortBy)}
            className="px-3 py-1.5 text-xs"
            style={{ backgroundColor: '#0D0D0D', border: '1px solid rgba(255,255,255,0.07)', color: '#fff' }}>
            {(['Date', 'Score', 'CPL', 'CTR'] as SortBy[]).map(s => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Asset Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {filtered.map(asset => {
          const sc = scoreColor(asset.performanceScore);
          const ss = statusStyle(asset.status);
          const isSelected = selected.includes(asset.id);
          return (
            <div
              key={asset.id}
              className="card-hover rounded-2xl overflow-hidden relative flex flex-col"
              style={{
                background: 'linear-gradient(145deg, #111111, #0D0D0D)',
                border: `1px solid ${isSelected ? 'rgba(212,175,55,0.4)' : 'rgba(255,255,255,0.06)'}`,
                boxShadow: isSelected ? '0 0 0 1px rgba(212,175,55,0.2)' : 'none',
              }}
            >
              {/* Selection Checkbox */}
              <button
                onClick={() => toggleSelect(asset.id)}
                className="absolute top-2.5 left-2.5 z-10 w-5 h-5 rounded-lg flex items-center justify-center transition-all"
                style={{
                  background: isSelected ? '#D4AF37' : 'rgba(0,0,0,0.6)',
                  border: `1.5px solid ${isSelected ? '#D4AF37' : 'rgba(255,255,255,0.25)'}`,
                  backdropFilter: 'blur(4px)',
                }}
              >
                {isSelected && <Check size={10} color="#000" strokeWidth={3} />}
              </button>

              {/* Thumbnail */}
              <div className="h-40 flex items-center justify-center relative" style={{ backgroundColor: '#080808' }}>
                {asset.format === 'Video'
                  ? <Play size={22} style={{ color: '#2A2A2A' }} />
                  : <Image size={22} style={{ color: '#2A2A2A' }} />}

                {/* Score Badge */}
                <div className="absolute top-2.5 right-2.5">
                  <span className="text-xs font-bold px-2 py-1 rounded-lg tabular-nums"
                    style={{ background: `${sc}18`, color: sc, border: `1px solid ${sc}30` }}>
                    {asset.performanceScore}
                  </span>
                </div>

                {/* Status Badge */}
                <div className="absolute bottom-2.5 left-2.5">
                  <span className="text-[10px] px-2 py-0.5 rounded-lg font-semibold"
                    style={{ background: ss.bg, color: ss.color, border: `1px solid ${ss.border}` }}>
                    {asset.status}
                  </span>
                </div>

                {/* Format Badge */}
                <div className="absolute bottom-2.5 right-2.5">
                  <span className="text-[10px] px-1.5 py-0.5 rounded-md font-medium"
                    style={{ background: 'rgba(255,255,255,0.06)', color: '#888' }}>
                    {asset.format === 'Single Image' ? 'IMG' : asset.format === 'Video' ? 'VID' : asset.format === 'Carousel' ? 'CAR' : 'STR'}
                  </span>
                </div>

                {/* Bottom gradient */}
                <div className="absolute inset-x-0 bottom-0 h-10"
                  style={{ background: 'linear-gradient(to top, #0D0D0D, transparent)' }} />
              </div>

              {/* Info */}
              <div className="p-3.5 flex flex-col flex-1">
                <div className="text-[13px] font-semibold text-white truncate mb-0.5">{asset.name}</div>
                <div className="flex items-center gap-1.5 mb-2.5">
                  <span className="w-2 h-2 rounded-sm flex-shrink-0" style={{ backgroundColor: asset.clientColor }} />
                  <span className="text-[11px] truncate" style={{ color: '#666' }}>{asset.clientName}</span>
                </div>
                <div className="flex gap-3 text-[11px] mb-3">
                  <span style={{ color: '#666' }}>CTR: <span className="text-white font-semibold">{asset.ctr}%</span></span>
                  <span style={{ color: '#666' }}>CPL: <span className="text-white font-semibold">${asset.cpl}</span></span>
                </div>

                {/* Action Icons */}
                <div className="flex gap-1.5 mt-auto">
                  <button
                    className="flex-1 flex items-center justify-center py-1.5 rounded-xl text-xs transition-all hover:opacity-80"
                    style={{
                      background: asset.status === 'Active' ? 'rgba(255,255,255,0.04)' : 'rgba(34,197,94,0.1)',
                      color: asset.status === 'Active' ? '#666' : '#22C55E',
                      border: `1px solid ${asset.status === 'Active' ? 'rgba(255,255,255,0.06)' : 'rgba(34,197,94,0.2)'}`,
                    }}
                    title={asset.status === 'Active' ? 'Pause' : 'Activate'}
                  >
                    {asset.status === 'Active' ? <Pause size={12} /> : <Play size={12} />}
                  </button>
                  <button
                    className="flex-1 flex items-center justify-center py-1.5 rounded-xl text-xs transition-all hover:opacity-80"
                    style={{ background: 'rgba(212,175,55,0.1)', color: '#D4AF37', border: '1px solid rgba(212,175,55,0.2)' }}
                    title="Duplicate"
                  >
                    <Copy size={12} />
                  </button>
                  <button
                    className="flex-1 flex items-center justify-center py-1.5 rounded-xl text-xs transition-all hover:opacity-80"
                    style={{ background: 'rgba(239,68,68,0.06)', color: '#EF4444', border: '1px solid rgba(239,68,68,0.15)' }}
                    title="Delete"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>
            </div>
          );
        })}

        {filtered.length === 0 && (
          <div className="col-span-4 flex flex-col items-center justify-center py-20 rounded-2xl"
            style={{ background: 'linear-gradient(145deg, #0D0D0D, #080808)', border: '1px solid rgba(255,255,255,0.05)' }}>
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4"
              style={{ backgroundColor: '#111', border: '1px solid rgba(255,255,255,0.05)' }}>
              <Image size={22} style={{ color: '#333' }} />
            </div>
            <p className="text-base font-semibold text-white mb-1">No assets found</p>
            <p className="text-sm mb-5" style={{ color: '#555' }}>Try adjusting your status or format filters</p>
            <button
              className="btn-gold-outline px-5 py-2 text-sm"
              onClick={() => { setStatusFilter('All'); setFormatFilter('All'); }}
            >
              Clear filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
