import { useState } from 'react';
import { Search, ThumbsUp, ThumbsDown, Copy, Star } from 'lucide-react';
import { templates } from '../../data/mockData';
import type { Template } from '../../data/mockData';

type CategoryFilter = 'All' | 'Free Quote' | '% Discount' | 'Seasonal' | 'Financing' | 'Warranty';
type FormatFilter = 'All' | 'Single Image' | 'Carousel' | 'Video 15s' | 'Video 30s' | 'Story';
type PerfFilter = 'All' | 'Hall of Fame' | 'Proven' | 'Experimental';

const scoreColor = (s: number) =>
  s >= 8 ? '#22C55E' : s >= 6 ? '#3B82F6' : s >= 4 ? '#F59E0B' : '#EF4444';

const perfBadgeStyle = (perf: Template['performance']) => {
  if (perf === 'Hall of Fame') return { bg: '#1A1507', color: '#D4AF37' };
  if (perf === 'Proven') return { bg: '#14532D', color: '#22C55E' };
  return { bg: '#1C1C1C', color: '#737373' };
};

export default function TemplateLibrary() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<CategoryFilter>('All');
  const [format, setFormat] = useState<FormatFilter>('All');
  const [perf, setPerf] = useState<PerfFilter>('All');

  const filtered = templates.filter(t => {
    const matchSearch = t.name.toLowerCase().includes(search.toLowerCase()) ||
      t.tags.some(tag => tag.toLowerCase().includes(search.toLowerCase()));
    const matchCat = category === 'All' || t.category === category;
    const matchFmt = format === 'All' || t.format === format;
    const matchPerf = perf === 'All' || t.performance === perf;
    return matchSearch && matchCat && matchFmt && matchPerf;
  });

  return (
    <div className="p-6 min-h-full animate-fade-in">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Template Library</h1>
        <p className="text-sm mt-1" style={{ color: '#737373' }}>Proven ad templates sorted by performance</p>
      </div>

      {/* Search */}
      <div className="relative max-w-sm mb-4">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: '#737373' }} />
        <input
          type="text"
          placeholder="Search templates..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full pl-9 pr-4 py-2 rounded-lg text-sm"
          style={{ backgroundColor: '#111111', border: '1px solid #2A2A2A', color: '#fff' }}
        />
      </div>

      {/* Filters */}
      <div className="space-y-3 mb-6">
        {/* Category */}
        <div className="flex flex-wrap gap-1">
          {(['All', 'Free Quote', '% Discount', 'Seasonal', 'Financing', 'Warranty'] as CategoryFilter[]).map(c => (
            <button key={c} onClick={() => setCategory(c)}
              className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all"
              style={{
                backgroundColor: category === c ? '#D4AF37' : '#111111',
                color: category === c ? '#000' : '#A3A3A3',
                border: `1px solid ${category === c ? '#D4AF37' : '#2A2A2A'}`
              }}>{c}</button>
          ))}
        </div>

        {/* Format + Perf */}
        <div className="flex flex-wrap gap-3">
          <div className="flex flex-wrap gap-1">
            {(['All', 'Single Image', 'Carousel', 'Video 15s', 'Video 30s', 'Story'] as FormatFilter[]).map(f => (
              <button key={f} onClick={() => setFormat(f)}
                className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all"
                style={{
                  backgroundColor: format === f ? '#1A1507' : '#111111',
                  color: format === f ? '#D4AF37' : '#A3A3A3',
                  border: `1px solid ${format === f ? '#D4AF37' : '#2A2A2A'}`
                }}>{f}</button>
            ))}
          </div>
          <div className="flex flex-wrap gap-1">
            {(['All', 'Hall of Fame', 'Proven', 'Experimental'] as PerfFilter[]).map(p => (
              <button key={p} onClick={() => setPerf(p)}
                className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all"
                style={{
                  backgroundColor: perf === p ? perfBadgeStyle(p === 'All' ? 'Experimental' : p as Template['performance']).bg : '#111111',
                  color: perf === p ? perfBadgeStyle(p === 'All' ? 'Experimental' : p as Template['performance']).color : '#A3A3A3',
                  border: `1px solid ${perf === p ? perfBadgeStyle(p === 'All' ? 'Experimental' : p as Template['performance']).color : '#2A2A2A'}`
                }}>{p}</button>
            ))}
          </div>
        </div>
      </div>

      {/* Template Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filtered.map(template => {
          const ps = perfBadgeStyle(template.performance);
          return (
            <div key={template.id} className="card-hover rounded-xl overflow-hidden"
              style={{ backgroundColor: '#111111', border: '1px solid #2A2A2A' }}>
              {/* Thumbnail */}
              <div className="h-36 flex items-center justify-center relative" style={{ backgroundColor: '#0A0A0A' }}>
                <div className="text-4xl opacity-20">
                  {template.format.includes('Video') ? '▶' : template.format === 'Carousel' ? '◼◼◼' : template.format === 'Story' ? '▮' : '▪'}
                </div>
                <div className="absolute top-2 right-2">
                  <span className="text-xs font-bold px-2 py-1 rounded"
                    style={{ backgroundColor: `${scoreColor(template.score)}20`, color: scoreColor(template.score) }}>
                    {template.score}
                  </span>
                </div>
                {template.performance === 'Hall of Fame' && (
                  <div className="absolute top-2 left-2">
                    <Star size={16} fill="#D4AF37" style={{ color: '#D4AF37' }} />
                  </div>
                )}
              </div>

              {/* Content */}
              <div className="p-4">
                <div className="text-sm font-semibold text-white mb-2">{template.name}</div>
                <div className="flex flex-wrap gap-1 mb-3">
                  <span className="text-xs px-2 py-0.5 rounded-full font-semibold"
                    style={{ backgroundColor: '#1A1507', color: '#D4AF37' }}>{template.category}</span>
                  <span className="text-xs px-2 py-0.5 rounded-full"
                    style={{ backgroundColor: ps.bg, color: ps.color }}>{template.performance}</span>
                  <span className="text-xs px-2 py-0.5 rounded-full"
                    style={{ backgroundColor: '#1C1C1C', color: '#A3A3A3' }}>{template.format}</span>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-2 gap-2 mb-3">
                  <div className="rounded-lg p-2 text-center" style={{ backgroundColor: '#1A1A1A' }}>
                    <div className="text-xs" style={{ color: '#737373' }}>CPL Achieved</div>
                    <div className="text-sm font-bold" style={{ color: '#22C55E' }}>${template.cplAchieved}</div>
                  </div>
                  <div className="rounded-lg p-2 text-center" style={{ backgroundColor: '#1A1A1A' }}>
                    <div className="text-xs" style={{ color: '#737373' }}>Times Used</div>
                    <div className="text-sm font-bold text-white">{template.timesUsed}×</div>
                  </div>
                </div>

                {/* Tags */}
                <div className="flex flex-wrap gap-1 mb-3">
                  {template.tags.slice(0, 3).map(tag => (
                    <span key={tag} className="text-xs px-1.5 py-0.5 rounded" style={{ backgroundColor: '#1A1A1A', color: '#737373' }}>{tag}</span>
                  ))}
                </div>

                {/* Buttons */}
                <div className="flex gap-2 mb-2">
                  <button className="flex-1 py-2 rounded-lg text-xs font-bold transition-all hover:opacity-90"
                    style={{ backgroundColor: '#D4AF37', color: '#000' }}>
                    Use Template
                  </button>
                  <button className="flex items-center gap-1 px-3 py-2 rounded-lg text-xs font-medium transition-all hover:bg-zinc-800"
                    style={{ border: '1px solid #2A2A2A', color: '#A3A3A3' }}>
                    <Copy size={12} /> Clone
                  </button>
                </div>

                {/* Rating */}
                <div className="flex gap-2">
                  <button className="flex-1 flex items-center justify-center gap-1 py-1.5 rounded text-xs hover:bg-zinc-900 transition-colors"
                    style={{ color: '#22C55E' }}>
                    <ThumbsUp size={12} /> Good
                  </button>
                  <button className="flex-1 flex items-center justify-center gap-1 py-1.5 rounded text-xs hover:bg-zinc-900 transition-colors"
                    style={{ color: '#EF4444' }}>
                    <ThumbsDown size={12} /> Poor
                  </button>
                </div>
              </div>
            </div>
          );
        })}
        {filtered.length === 0 && (
          <div className="col-span-4 flex flex-col items-center justify-center py-16 rounded-xl"
            style={{ backgroundColor: '#111111', border: '1px solid #2A2A2A' }}>
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4" style={{ backgroundColor: '#1A1A1A' }}>
              <span style={{ fontSize: 24, opacity: 0.15 }}>▪</span>
            </div>
            <p className="text-base font-semibold text-white mb-1">No templates found</p>
            <p className="text-sm" style={{ color: '#737373' }}>Try a different category, format, or search term</p>
          </div>
        )}
      </div>
    </div>
  );
}
