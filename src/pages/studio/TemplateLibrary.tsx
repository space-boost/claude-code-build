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
  if (perf === 'Hall of Fame') return { bg: 'rgba(212,175,55,0.1)', color: '#D4AF37', border: 'rgba(212,175,55,0.25)' };
  if (perf === 'Proven') return { bg: 'rgba(34,197,94,0.1)', color: '#22C55E', border: 'rgba(34,197,94,0.25)' };
  return { bg: 'rgba(115,115,115,0.08)', color: '#666', border: 'rgba(255,255,255,0.06)' };
};

const formatIcon = (format: string) => {
  if (format.includes('Video')) return '▶';
  if (format === 'Carousel') return '◼◼◼';
  if (format === 'Story') return '▮';
  return '▪';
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
      <div className="mb-7">
        <p className="text-xs font-semibold uppercase tracking-[0.15em] mb-1.5" style={{ color: '#D4AF37' }}>Creative Studio</p>
        <h1 className="text-2xl font-bold text-white">Template Library</h1>
        <p className="text-sm mt-1" style={{ color: '#555' }}>Proven ad templates sorted by performance</p>
      </div>

      {/* Search */}
      <div className="relative max-w-sm mb-5">
        <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: '#555' }} />
        <input
          type="text"
          placeholder="Search templates..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full pl-9 pr-4 py-2.5 text-sm"
          style={{ backgroundColor: '#0D0D0D', border: '1px solid rgba(255,255,255,0.07)', color: '#fff' }}
        />
      </div>

      {/* Filters */}
      <div className="space-y-3 mb-6">
        <div className="flex flex-wrap gap-1.5">
          {(['All', 'Free Quote', '% Discount', 'Seasonal', 'Financing', 'Warranty'] as CategoryFilter[]).map(c => (
            <button key={c} onClick={() => setCategory(c)}
              className="filter-pill"
              style={category === c ? {
                background: 'linear-gradient(135deg, #D4AF37, #C9A227)',
                color: '#000',
                borderColor: '#D4AF37',
                fontWeight: 600,
                boxShadow: '0 2px 8px rgba(212,175,55,0.2)',
              } : {}}>
              {c}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-3">
          <div className="flex flex-wrap gap-1.5">
            {(['All', 'Single Image', 'Carousel', 'Video 15s', 'Video 30s', 'Story'] as FormatFilter[]).map(f => (
              <button key={f} onClick={() => setFormat(f)}
                className="filter-pill"
                style={format === f ? {
                  background: 'rgba(212,175,55,0.1)',
                  color: '#D4AF37',
                  borderColor: 'rgba(212,175,55,0.3)',
                  fontWeight: 600,
                } : {}}>
                {f}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(['All', 'Hall of Fame', 'Proven', 'Experimental'] as PerfFilter[]).map(p => {
              const ps = perfBadgeStyle(p === 'All' ? 'Experimental' : p as Template['performance']);
              const isActive = perf === p;
              return (
                <button key={p} onClick={() => setPerf(p)}
                  className="filter-pill"
                  style={isActive ? {
                    backgroundColor: ps.bg,
                    color: ps.color,
                    borderColor: ps.border,
                    fontWeight: 600,
                  } : {}}>
                  {p}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Template Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filtered.map(template => {
          const ps = perfBadgeStyle(template.performance);
          const sc = scoreColor(template.score);
          return (
            <div key={template.id} className="card-hover rounded-2xl overflow-hidden flex flex-col"
              style={{ background: 'linear-gradient(145deg, #111111, #0D0D0D)', border: '1px solid rgba(255,255,255,0.06)' }}>
              {/* Thumbnail */}
              <div className="h-36 flex items-center justify-center relative" style={{ backgroundColor: '#080808' }}>
                <div className="text-4xl" style={{ opacity: 0.12 }}>
                  {formatIcon(template.format)}
                </div>
                <div className="absolute top-2.5 right-2.5">
                  <span className="text-xs font-bold px-2 py-1 rounded-lg tabular-nums"
                    style={{ background: `${sc}18`, color: sc, border: `1px solid ${sc}30` }}>
                    {template.score}
                  </span>
                </div>
                {template.performance === 'Hall of Fame' && (
                  <div className="absolute top-2.5 left-2.5">
                    <div className="w-7 h-7 rounded-lg flex items-center justify-center"
                      style={{ background: 'rgba(212,175,55,0.15)', border: '1px solid rgba(212,175,55,0.3)' }}>
                      <Star size={13} fill="#D4AF37" style={{ color: '#D4AF37' }} />
                    </div>
                  </div>
                )}
                <div className="absolute inset-x-0 bottom-0 h-8"
                  style={{ background: 'linear-gradient(to top, #0D0D0D, transparent)' }} />
              </div>

              {/* Content */}
              <div className="p-4 flex flex-col flex-1">
                <div className="text-[13px] font-semibold text-white mb-2 leading-snug">{template.name}</div>
                <div className="flex flex-wrap gap-1 mb-3">
                  <span className="text-[10px] px-2 py-0.5 rounded-lg font-semibold"
                    style={{ background: 'rgba(212,175,55,0.1)', color: '#D4AF37', border: '1px solid rgba(212,175,55,0.2)' }}>
                    {template.category}
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded-lg font-medium"
                    style={{ background: ps.bg, color: ps.color, border: `1px solid ${ps.border}` }}>
                    {template.performance}
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded-lg"
                    style={{ background: 'rgba(255,255,255,0.04)', color: '#666' }}>
                    {template.format}
                  </span>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-2 gap-2 mb-3">
                  <div className="rounded-xl p-2 text-center"
                    style={{ background: 'rgba(34,197,94,0.05)', border: '1px solid rgba(34,197,94,0.1)' }}>
                    <div className="text-[10px] mb-0.5" style={{ color: '#555' }}>CPL Achieved</div>
                    <div className="text-sm font-bold" style={{ color: '#22C55E' }}>${template.cplAchieved}</div>
                  </div>
                  <div className="rounded-xl p-2 text-center"
                    style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
                    <div className="text-[10px] mb-0.5" style={{ color: '#555' }}>Times Used</div>
                    <div className="text-sm font-bold text-white">{template.timesUsed}×</div>
                  </div>
                </div>

                {/* Tags */}
                <div className="flex flex-wrap gap-1 mb-3">
                  {template.tags.slice(0, 3).map(tag => (
                    <span key={tag} className="text-[10px] px-1.5 py-0.5 rounded-md"
                      style={{ background: 'rgba(255,255,255,0.03)', color: '#555', border: '1px solid rgba(255,255,255,0.05)' }}>
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="mt-auto">
                  <div className="flex gap-2 mb-2">
                    <button className="btn-gold flex-1 py-2 text-xs">Use Template</button>
                    <button className="btn-gold-outline flex items-center gap-1 px-3 py-2 text-xs">
                      <Copy size={11} /> Clone
                    </button>
                  </div>
                  <div className="flex gap-1.5">
                    <button className="flex-1 flex items-center justify-center gap-1 py-1.5 rounded-xl text-xs transition-all hover:bg-white/[0.04]"
                      style={{ color: '#22C55E', border: '1px solid rgba(34,197,94,0.15)' }}>
                      <ThumbsUp size={11} /> Good
                    </button>
                    <button className="flex-1 flex items-center justify-center gap-1 py-1.5 rounded-xl text-xs transition-all hover:bg-white/[0.04]"
                      style={{ color: '#EF4444', border: '1px solid rgba(239,68,68,0.15)' }}>
                      <ThumbsDown size={11} /> Poor
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
        {filtered.length === 0 && (
          <div className="col-span-4 flex flex-col items-center justify-center py-20 rounded-2xl"
            style={{ background: 'linear-gradient(145deg, #0D0D0D, #080808)', border: '1px solid rgba(255,255,255,0.05)' }}>
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4"
              style={{ backgroundColor: '#111', border: '1px solid rgba(255,255,255,0.05)', fontSize: 24, opacity: 0.2 }}>
              ▪
            </div>
            <p className="text-base font-semibold text-white mb-1">No templates found</p>
            <p className="text-sm mb-5" style={{ color: '#555' }}>Try a different category, format, or search term</p>
            <button onClick={() => { setSearch(''); setCategory('All'); setFormat('All'); setPerf('All'); }}
              className="btn-gold-outline px-5 py-2 text-sm">
              Clear filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
