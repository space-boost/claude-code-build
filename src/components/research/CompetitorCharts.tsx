// Shared competitor visualization components used in both CompetitorIntel and ClientDetail

export interface MessagingPoint {
  company: string;
  x: number; // -1 to 1: Price-focused → Value-focused
  y: number; // -1 to 1: Urgency-driven → Trust-driven
  color: string;
}

export interface SentimentEntry {
  company: string;
  rating: number;
  reviewCount: number;
  color: string;
  keywords: string[];
}

/** 2×2 SVG Offer Messaging Matrix */
export function MessagingMatrix({ data }: { data: MessagingPoint[] }) {
  const W = 400, H = 320;
  const cx = W / 2, cy = H / 2;
  const scale = 130;
  const toSvgX = (x: number) => cx + x * scale;
  const toSvgY = (y: number) => cy - y * scale;

  return (
    <svg width="100%" viewBox={`0 0 ${W} ${H}`} style={{ maxHeight: 320 }}>
      <rect width={W} height={H} fill="#111111" />
      {/* Quadrant fills */}
      <rect x={cx} y={0} width={cx} height={cy} fill="#1A1507" opacity={0.5} />
      <rect x={0} y={0} width={cx} height={cy} fill="#0A0A0A" />
      <rect x={cx} y={cy} width={cx} height={cy} fill="#0A0A0A" />
      <rect x={0} y={cy} width={cx} height={cy} fill="#0A0A0A" />
      {/* Opportunity zone highlight */}
      <rect x={cx + 4} y={cy - scale / 2} width={scale - 8} height={scale / 2 - 4} fill="#D4AF37" opacity={0.06} rx={4} />
      {/* Axes */}
      <line x1={0} y1={cy} x2={W} y2={cy} stroke="#2A2A2A" strokeWidth={1} />
      <line x1={cx} y1={0} x2={cx} y2={H} stroke="#2A2A2A" strokeWidth={1} />
      {/* Axis labels */}
      <text x={8}     y={cy - 6} fill="#737373" fontSize={9}>← Price-Focused</text>
      <text x={W - 88} y={cy - 6} fill="#737373" fontSize={9}>Value-Focused →</text>
      <text x={cx + 4} y={13}    fill="#737373" fontSize={9}>Trust-Driven</text>
      <text x={cx + 4} y={H - 4} fill="#737373" fontSize={9}>Urgency-Driven</text>
      {/* Opportunity label */}
      <text x={W - 120} y={cy - 16} fill="#D4AF37" fontSize={9} fontStyle="italic">Opportunity Zone</text>
      {/* Data points */}
      {data.map((d, i) => (
        <g key={i}>
          <circle cx={toSvgX(d.x)} cy={toSvgY(d.y)} r={10} fill={d.color} opacity={0.9} />
          <text
            x={toSvgX(d.x) + 13}
            y={toSvgY(d.y) + 4}
            fill={d.color}
            fontSize={10}
            fontWeight="600"
          >
            {d.company.length > 13 ? d.company.slice(0, 12) + '…' : d.company}
          </text>
        </g>
      ))}
    </svg>
  );
}

/** Horizontal sentiment bars with star rating and keyword tags */
export function SentimentBars({ data }: { data: SentimentEntry[] }) {
  return (
    <div className="space-y-4">
      {data.map((d, i) => (
        <div key={i}>
          <div className="flex items-center justify-between mb-1">
            <span className="text-sm font-medium text-white">{d.company}</span>
            <div className="flex items-center gap-2">
              <span className="text-xs" style={{ color: '#737373' }}>{d.reviewCount} reviews</span>
              <span className="text-sm font-bold" style={{ color: d.color }}>★ {d.rating}</span>
            </div>
          </div>
          <div className="relative h-2.5 rounded-full overflow-hidden" style={{ backgroundColor: '#2A2A2A' }}>
            <div
              className="h-2.5 rounded-full transition-all duration-700"
              style={{ width: `${(d.rating / 5) * 100}%`, backgroundColor: d.color }}
            />
          </div>
          <div className="flex flex-wrap gap-1 mt-2">
            {d.keywords.map(kw => (
              <span
                key={kw}
                className="text-xs px-2 py-0.5 rounded-full"
                style={{ backgroundColor: '#1A1A1A', color: '#A3A3A3' }}
              >
                {kw}
              </span>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
