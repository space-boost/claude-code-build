import { useState } from 'react';
import { Image, Play, Trash2, Copy, Pause, Check } from 'lucide-react';
import { clients } from '../../data/mockData';

type FilterStatus = 'All' | 'In Draft' | 'Active' | 'Paused' | 'Retired';
type FilterFormat = 'All' | 'Image' | 'Video' | 'Carousel' | 'Story';
type SortBy = 'Date' | 'Score' | 'CPL' | 'CTR';

const scoreColor = (s: number) =>
  s >= 8 ? '#22C55E' : s >= 6 ? '#3B82F6' : s >= 4 ? '#F59E0B' : '#EF4444';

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
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Asset Library</h1>
          <p className="text-sm mt-1" style={{ color: '#737373' }}>{allAssets.length} creative assets across all accounts</p>
        </div>
        {selected.length > 0 && (
          <div className="flex items-center gap-2">
            <span className="text-sm" style={{ color: '#D4AF37' }}>{selected.length} selected</span>
            <button className="px-3 py-1.5 rounded-lg text-xs font-medium" style={{ backgroundColor: '#450A0A', color: '#EF4444' }}>
              Delete Selected
            </button>
          </div>
        )}
      </div>

      {/* Filters */}
      <div className="flex gap-4 mb-6 flex-wrap items-center">
        {/* Status Filter */}
        <div className="flex gap-1">
          {(['All', 'In Draft', 'Active', 'Paused', 'Retired'] as FilterStatus[]).map(s => (
            <button key={s} onClick={() => setStatusFilter(s)}
              className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all"
              style={{
                backgroundColor: statusFilter === s ? '#D4AF37' : '#111111',
                color: statusFilter === s ? '#000' : '#A3A3A3',
                border: `1px solid ${statusFilter === s ? '#D4AF37' : '#2A2A2A'}`
              }}>{s}</button>
          ))}
        </div>

        {/* Format Filter */}
        <div className="flex gap-1">
          {(['All', 'Image', 'Video', 'Carousel', 'Story'] as FilterFormat[]).map(f => (
            <button key={f} onClick={() => setFormatFilter(f)}
              className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all"
              style={{
                backgroundColor: formatFilter === f ? '#1A1507' : '#111111',
                color: formatFilter === f ? '#D4AF37' : '#A3A3A3',
                border: `1px solid ${formatFilter === f ? '#D4AF37' : '#2A2A2A'}`
              }}>{f}</button>
          ))}
        </div>

        {/* Sort */}
        <div className="ml-auto flex items-center gap-2">
          <span className="text-xs" style={{ color: '#737373' }}>Sort:</span>
          <select value={sortBy} onChange={e => setSortBy(e.target.value as SortBy)}
            className="px-3 py-1.5 rounded-lg text-xs"
            style={{ backgroundColor: '#111111', border: '1px solid #2A2A2A', color: '#fff' }}>
            {(['Date', 'Score', 'CPL', 'CTR'] as SortBy[]).map(s => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Asset Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {filtered.map(asset => (
          <div
            key={asset.id}
            className="card-hover rounded-xl overflow-hidden relative"
            style={{ backgroundColor: '#111111', border: `1px solid ${selected.includes(asset.id) ? '#D4AF37' : '#2A2A2A'}` }}
          >
            {/* Selection Checkbox */}
            <button
              onClick={() => toggleSelect(asset.id)}
              className="absolute top-2 left-2 z-10 w-5 h-5 rounded flex items-center justify-center transition-all"
              style={{
                backgroundColor: selected.includes(asset.id) ? '#D4AF37' : '#00000080',
                border: `2px solid ${selected.includes(asset.id) ? '#D4AF37' : '#ffffff40'}`
              }}
            >
              {selected.includes(asset.id) && <Check size={10} color="#000" />}
            </button>

            {/* Thumbnail */}
            <div className="h-40 flex items-center justify-center relative" style={{ backgroundColor: '#000' }}>
              {asset.format === 'Video' ? <Play size={24} style={{ color: '#2A2A2A' }} /> : <Image size={24} style={{ color: '#2A2A2A' }} />}

              {/* Score Badge */}
              <div className="absolute top-2 right-2">
                <span className="text-xs font-bold px-2 py-1 rounded"
                  style={{ backgroundColor: `${scoreColor(asset.performanceScore)}20`, color: scoreColor(asset.performanceScore) }}>
                  {asset.performanceScore}
                </span>
              </div>

              {/* Status Badge */}
              <div className="absolute bottom-2 left-2">
                <span className="text-xs px-2 py-0.5 rounded-full"
                  style={{
                    backgroundColor: asset.status === 'Active' ? '#14532D' : '#1C1C1C',
                    color: asset.status === 'Active' ? '#22C55E' : '#737373'
                  }}>
                  {asset.status}
                </span>
              </div>

              {/* Format Badge */}
              <div className="absolute bottom-2 right-2">
                <span className="text-xs px-1.5 py-0.5 rounded" style={{ backgroundColor: '#1A1A1A', color: '#A3A3A3' }}>
                  {asset.format === 'Single Image' ? 'IMG' : asset.format === 'Video' ? 'VID' : asset.format === 'Carousel' ? 'CAR' : 'STR'}
                </span>
              </div>
            </div>

            {/* Info */}
            <div className="p-3">
              <div className="text-sm font-medium text-white truncate mb-1">{asset.name}</div>
              <div className="text-xs mb-2" style={{ color: '#737373' }}>{asset.clientName}</div>
              <div className="flex gap-3 text-xs mb-3">
                <span style={{ color: '#A3A3A3' }}>CTR: <span className="text-white">{asset.ctr}%</span></span>
                <span style={{ color: '#A3A3A3' }}>CPL: <span className="text-white">${asset.cpl}</span></span>
              </div>

              {/* Action Icons */}
              <div className="flex gap-2">
                <button
                  className="flex-1 flex items-center justify-center py-1.5 rounded text-xs transition-all hover:opacity-80"
                  style={{ backgroundColor: asset.status === 'Active' ? '#1C1C1C' : '#14532D', color: asset.status === 'Active' ? '#737373' : '#22C55E', border: '1px solid #2A2A2A' }}
                  title={asset.status === 'Active' ? 'Pause' : 'Activate'}
                >
                  {asset.status === 'Active' ? <Pause size={12} /> : <Play size={12} />}
                </button>
                <button
                  className="flex-1 flex items-center justify-center py-1.5 rounded text-xs transition-all hover:opacity-80"
                  style={{ backgroundColor: '#1A1507', color: '#D4AF37', border: '1px solid #D4AF37' }}
                  title="Duplicate"
                >
                  <Copy size={12} />
                </button>
                <button
                  className="flex-1 flex items-center justify-center py-1.5 rounded text-xs transition-all hover:opacity-80"
                  style={{ backgroundColor: '#1C1C1C', color: '#EF4444', border: '1px solid #2A2A2A' }}
                  title="Delete"
                >
                  <Trash2 size={12} />
                </button>
              </div>
            </div>
          </div>
        ))}

        {filtered.length === 0 && (
          <div className="col-span-4 flex flex-col items-center justify-center py-16 rounded-xl"
            style={{ backgroundColor: '#111111', border: '1px solid #2A2A2A' }}>
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4" style={{ backgroundColor: '#1A1A1A' }}>
              <Image size={24} style={{ color: '#2A2A2A' }} />
            </div>
            <p className="text-base font-semibold text-white mb-1">No assets found</p>
            <p className="text-sm mb-4" style={{ color: '#737373' }}>Try adjusting your status or format filters</p>
            <button
              className="px-4 py-2 rounded-lg text-sm font-medium transition-all"
              style={{ border: '1px solid #D4AF37', color: '#D4AF37', backgroundColor: 'transparent' }}
              onClick={() => window.location.reload()}
            >
              Clear filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
