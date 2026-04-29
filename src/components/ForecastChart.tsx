import { useState } from 'react';
import type { ForecastPoint } from '../types';

interface Props {
  forecasts: ForecastPoint[];
  currentScore: number;
}

const RISK_BANDS = [
  { min: 0,  max: 30,  color: '#22c55e', label: 'Normal' },
  { min: 30, max: 55,  color: '#eab308', label: 'Warning' },
  { min: 55, max: 75,  color: '#f97316', label: 'Danger' },
  { min: 75, max: 100, color: '#dc2626', label: 'Extreme' },
];

function getColor(score: number) {
  if (score <= 30) return '#22c55e';
  if (score <= 55) return '#eab308';
  if (score <= 75) return '#f97316';
  return '#dc2626';
}

function getRiskLabel(score: number) {
  if (score <= 30) return 'Normal';
  if (score <= 55) return 'Warning';
  if (score <= 75) return 'Danger';
  return 'Extreme';
}

export default function ForecastChart({ forecasts, currentScore }: Props) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const allScores = [currentScore, ...forecasts.map((f) => f.score)];
  const maxScore = Math.max(...allScores, 50);
  const minScore = Math.min(...allScores, 0);
  const range = maxScore - minScore || 1;

  const chartW = 300;
  const chartH = 90;
  const padX = 30;
  const padY = 12;

  const points = [
    { label: 'Now', score: currentScore, timestamp: new Date().toISOString() },
    ...forecasts.map((f) => ({ label: f.horizon, score: f.score, timestamp: f.timestamp })),
  ];

  const getX = (i: number) => padX + (i / (points.length - 1)) * (chartW - 2 * padX);
  const getY = (score: number) => padY + ((maxScore - score) / range) * (chartH - 2 * padY);

  // Polyline
  const polyline = points.map((p, i) => `${getX(i)},${getY(p.score)}`).join(' ');

  // Area fill
  const areaPath = [
    `M ${getX(0)},${chartH - padY}`,
    ...points.map((p, i) => `L ${getX(i)},${getY(p.score)}`),
    `L ${getX(points.length - 1)},${chartH - padY}`,
    'Z',
  ].join(' ');

  // Trend: compare last vs first
  const lastScore = points[points.length - 1].score;
  const delta = lastScore - currentScore;
  const trendArrow = delta > 3 ? '↑' : delta < -3 ? '↓' : '→';
  const trendColor = delta > 3 ? '#dc2626' : delta < -3 ? '#22c55e' : '#6b7280';

  // Tooltip data
  const hovered = hoveredIndex !== null ? points[hoveredIndex] : null;

  return (
    <div className="bg-[var(--bg-surface)] rounded-lg p-3 relative">
      <svg
        width="100%"
        viewBox={`0 0 ${chartW} ${chartH + 20}`}
        role="img"
        aria-label={`Prevision : score actuel ${currentScore}, ${forecasts.map((f) => `${f.horizon}: ${f.score}`).join(', ')}`}
        style={{ overflow: 'visible' }}
        onMouseLeave={() => setHoveredIndex(null)}
      >
        <defs>
          <linearGradient id="areaGrad2" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.01" />
          </linearGradient>
          <clipPath id="chart-clip">
            <rect x={padX} y={0} width={chartW - 2 * padX} height={chartH} />
          </clipPath>
        </defs>

        {/* Colored risk band backgrounds */}
        {RISK_BANDS.map((band) => {
          const yTop = getY(Math.min(band.max, maxScore));
          const yBot = getY(Math.max(band.min, minScore));
          if (yTop >= chartH - padY || yBot <= padY) return null;
          const clampedTop = Math.max(padY, yTop);
          const clampedBot = Math.min(chartH - padY, yBot);
          return (
            <rect
              key={band.label}
              x={padX}
              y={clampedTop}
              width={chartW - 2 * padX}
              height={Math.max(0, clampedBot - clampedTop)}
              fill={band.color}
              opacity="0.07"
              clipPath="url(#chart-clip)"
            />
          );
        })}

        {/* Grid lines at thresholds */}
        {[30, 55, 75].map((threshold) => {
          const y = getY(threshold);
          if (y < padY || y > chartH - padY) return null;
          return (
            <line
              key={threshold}
              x1={padX}
              y1={y}
              x2={chartW - padX}
              y2={y}
              stroke="var(--border, #e5e7eb)"
              strokeDasharray="3,3"
              strokeWidth="0.5"
            />
          );
        })}

        {/* Area fill */}
        <path d={areaPath} fill="url(#areaGrad2)" />

        {/* Line */}
        <polyline
          points={polyline}
          fill="none"
          stroke="#3b82f6"
          strokeWidth="2"
          strokeLinejoin="round"
        />

        {/* Trend arrow after last point */}
        <text
          x={getX(points.length - 1) + 8}
          y={getY(lastScore) + 4}
          fill={trendColor}
          fontSize="12"
          fontWeight="700"
        >
          {trendArrow}
        </text>

        {/* Data points + hover targets */}
        {points.map((p, i) => (
          <g key={i}>
            {/* Invisible hover area */}
            <rect
              x={getX(i) - 16}
              y={padY}
              width={32}
              height={chartH - padY}
              fill="transparent"
              onMouseEnter={() => setHoveredIndex(i)}
            />
            <circle
              cx={getX(i)}
              cy={getY(p.score)}
              r={hoveredIndex === i ? 5 : 4}
              fill={getColor(p.score)}
              stroke="white"
              strokeWidth="2"
              className="transition-all duration-100"
            />
            {/* Score label (only show when not hovered) */}
            {hoveredIndex !== i && (
              <text
                x={getX(i)}
                y={getY(p.score) - 9}
                textAnchor="middle"
                fill={getColor(p.score)}
                fontSize="9"
                fontWeight="600"
              >
                {p.score}
              </text>
            )}
            {/* Time label */}
            <text
              x={getX(i)}
              y={chartH + 14}
              textAnchor="middle"
              fill="var(--text-tertiary, #9ca3af)"
              fontSize="9"
            >
              {p.label}
            </text>
          </g>
        ))}

        {/* Hover tooltip */}
        {hovered !== null && hoveredIndex !== null && (() => {
          const tx = getX(hoveredIndex);
          const ty = getY(hovered.score);
          const boxW = 80;
          const boxH = 36;
          const boxX = Math.min(Math.max(tx - boxW / 2, padX), chartW - padX - boxW);
          const boxY = ty - boxH - 10;

          return (
            <g>
              <rect
                x={boxX}
                y={boxY}
                width={boxW}
                height={boxH}
                rx="5"
                fill="var(--bg-base, #111827)"
                opacity="0.88"
              />
              <text
                x={boxX + boxW / 2}
                y={boxY + 13}
                textAnchor="middle"
                fill="white"
                fontSize="11"
                fontWeight="700"
              >
                {hovered.score} — {hovered.label}
              </text>
              <text
                x={boxX + boxW / 2}
                y={boxY + 27}
                textAnchor="middle"
                fill={getColor(hovered.score)}
                fontSize="9"
                fontWeight="600"
              >
                {getRiskLabel(hovered.score)}
              </text>
            </g>
          );
        })()}
      </svg>
    </div>
  );
}
