import type { MonthlyData } from '../../data/mockData';

interface SeasonalAreaProps {
  data: MonthlyData[];
  locale: 'fr' | 'en';
  height?: number;
}

export default function SeasonalArea({ data, locale, height = 120 }: SeasonalAreaProps) {
  const W = 560;
  const H = height;
  const padX = 2;
  const padY = 10;
  const chartH = H - padY * 2;

  const max = Math.max(...data.map(d => d.risk));
  const pts = data.map((d, i) => {
    const x = padX + (i / (data.length - 1)) * (W - padX * 2);
    const y = padY + (1 - d.risk / max) * chartH;
    return { x, y, ...d };
  });

  const linePath = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  const fillPath = `${linePath} L${pts[pts.length - 1].x.toFixed(1)},${H} L${pts[0].x.toFixed(1)},${H} Z`;

  // Rainy season band: months 6,7,8 (Jul, Aug, Sep) → indices 6,7,8
  const rainStart = pts[6].x;
  const rainEnd = pts[8].x;

  return (
    <div className="relative w-full overflow-hidden">
      <svg
        viewBox={`0 0 ${W} ${H + 20}`}
        className="w-full"
        preserveAspectRatio="none"
        style={{ height: `${H + 20}px` }}
      >
        <defs>
          <linearGradient id="seasonal-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f97316" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#f97316" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Rainy season band */}
        <rect
          x={rainStart}
          y={0}
          width={rainEnd - rainStart}
          height={H}
          fill="rgba(249,115,22,0.05)"
          rx="2"
        />

        {/* Grid lines */}
        {[25, 50, 75, 100].map(v => {
          const y = padY + (1 - v / max) * chartH;
          return (
            <line
              key={v}
              x1={padX}
              y1={y}
              x2={W - padX}
              y2={y}
              stroke="rgba(255,255,255,0.04)"
              strokeWidth={1}
            />
          );
        })}

        {/* Fill */}
        <path d={fillPath} fill="url(#seasonal-fill)" />

        {/* Line */}
        <path
          d={linePath}
          stroke="#f97316"
          strokeWidth={1.5}
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Peak dot (August) */}
        <circle cx={pts[7].x} cy={pts[7].y} r={3} fill="#f97316" />
        <circle cx={pts[7].x} cy={pts[7].y} r={5} fill="rgba(249,115,22,0.2)" />

        {/* Month labels */}
        {pts.map((p, i) => (
          <text
            key={i}
            x={p.x}
            y={H + 14}
            textAnchor="middle"
            fontSize="8"
            fill="rgba(255,255,255,0.3)"
            fontFamily="Inter, sans-serif"
          >
            {p.short}
          </text>
        ))}

        {/* Peak label */}
        <text
          x={pts[7].x}
          y={pts[7].y - 9}
          textAnchor="middle"
          fontSize="8"
          fontWeight="700"
          fill="#f97316"
          fontFamily="Inter, sans-serif"
        >
          85%
        </text>

        {/* Rainy season label */}
        <text
          x={(rainStart + rainEnd) / 2}
          y={10}
          textAnchor="middle"
          fontSize="7.5"
          fill="rgba(249,115,22,0.5)"
          fontFamily="Inter, sans-serif"
        >
          {locale === 'fr' ? '▲ Saison des pluies' : '▲ Rainy season'}
        </text>
      </svg>
    </div>
  );
}
