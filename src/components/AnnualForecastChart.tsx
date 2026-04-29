import { useState } from 'react';
import type { AnnualForecastPoint } from '../services/api';

const MONTH_LABELS_FR = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Jun', 'Jul', 'Aoû', 'Sep', 'Oct', 'Nov', 'Déc'];
const MONTH_LABELS_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// Hivernage: Jun (5) → Oct (9) ; Saison sèche: Nov (10) → May (4)
const HIVERNAGE_START = 5;
const HIVERNAGE_END = 9;

function getRiskColor(score: number): string {
  if (score <= 30) return '#22c55e';
  if (score <= 55) return '#eab308';
  if (score <= 75) return '#f97316';
  return '#dc2626';
}

function getRiskLabel(score: number, locale: string): string {
  if (score <= 30) return locale === 'fr' ? 'Normal' : 'Low';
  if (score <= 55) return locale === 'fr' ? 'Warning' : 'Moderate';
  if (score <= 75) return locale === 'fr' ? 'Danger' : 'High';
  return locale === 'fr' ? 'Extrême' : 'Extreme';
}

interface Props {
  data: AnnualForecastPoint[];
  locale?: string;
}

export default function AnnualForecastChart({ data, locale = 'fr' }: Props) {
  const [hovered, setHovered] = useState<number | null>(null);

  const labels = locale === 'fr' ? MONTH_LABELS_FR : MONTH_LABELS_EN;
  const currentMonth = new Date().getMonth(); // 0–11

  const width = 340;
  const height = 140;
  const barAreaTop = 20;
  const barAreaBottom = 110;
  const barAreaHeight = barAreaBottom - barAreaTop;
  const labelY = 125;
  const barGap = 4;
  const totalBars = 12;
  const barWidth = (width - barGap * (totalBars - 1)) / totalBars;

  const getBarX = (i: number) => i * (barWidth + barGap);
  const getBarHeight = (score: number) => Math.max(3, (score / 100) * barAreaHeight);
  const getBarY = (score: number) => barAreaBottom - getBarHeight(score);

  // Season band positions
  const hivStart = getBarX(HIVERNAGE_START);
  const hivEnd = getBarX(HIVERNAGE_END) + barWidth;

  return (
    <div className="space-y-2">
      {/* Season legend */}
      <div className="flex items-center gap-4 text-[10px] text-[var(--text-tertiary)]">
        <span className="flex items-center gap-1">
          <span className="inline-block w-3 h-2 rounded-sm" style={{ background: 'rgba(59,130,246,0.15)', border: '1px solid rgba(59,130,246,0.3)' }} />
          {locale === 'fr' ? 'Hivernage (Juin–Oct)' : 'Rainy season (Jun–Oct)'}
        </span>
        <span className="flex items-center gap-1">
          <span className="inline-block w-3 h-2 rounded-sm" style={{ background: 'rgba(251,191,36,0.12)', border: '1px solid rgba(251,191,36,0.25)' }} />
          {locale === 'fr' ? 'Saison sèche' : 'Dry season'}
        </span>
      </div>

      <svg
        width="100%"
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={locale === 'fr'
          ? `Prévision annuelle du risque d'inondation sur 12 mois`
          : 'Annual flood risk forecast over 12 months'}
      >
        {/* Saison sèche background (full width, then cut out hivernage) */}
        <rect x={0} y={barAreaTop - 4} width={width} height={barAreaHeight + 4} rx={4}
          fill="rgba(251,191,36,0.07)" />

        {/* Hivernage band */}
        <rect x={hivStart} y={barAreaTop - 4} width={hivEnd - hivStart} height={barAreaHeight + 4} rx={4}
          fill="rgba(59,130,246,0.12)" stroke="rgba(59,130,246,0.25)" strokeWidth={0.5} />

        {/* Risk threshold lines */}
        {[30, 55, 75].map((threshold) => {
          const y = barAreaBottom - (threshold / 100) * barAreaHeight;
          return (
            <line key={threshold} x1={0} y1={y} x2={width} y2={y}
              stroke="var(--border-light)" strokeWidth={0.5} strokeDasharray="3,3" />
          );
        })}

        {/* Bars */}
        {data.map((point) => {
          const x = getBarX(point.month);
          const bh = getBarHeight(point.score);
          const by = getBarY(point.score);
          const color = getRiskColor(point.score);
          const isHovered = hovered === point.month;
          const isCurrent = point.month === currentMonth;

          return (
            <g key={point.month}
              onMouseEnter={() => setHovered(point.month)}
              onMouseLeave={() => setHovered(null)}
              style={{ cursor: 'default' }}
            >
              {/* Bar */}
              <rect
                x={x}
                y={by}
                width={barWidth}
                height={bh}
                rx={2}
                fill={color}
                opacity={isHovered ? 1 : isCurrent ? 0.95 : 0.75}
              />

              {/* Current month indicator */}
              {isCurrent && (
                <rect x={x} y={barAreaBottom + 2} width={barWidth} height={2} rx={1} fill={color} />
              )}

              {/* Hover tooltip */}
              {isHovered && (
                <g>
                  <rect
                    x={Math.min(x - 10, width - 70)}
                    y={by - 32}
                    width={64}
                    height={26}
                    rx={4}
                    fill="var(--bg-surface)"
                    stroke="var(--border-light)"
                    strokeWidth={1}
                    filter="drop-shadow(0 1px 4px rgba(0,0,0,0.15))"
                  />
                  <text
                    x={Math.min(x - 10, width - 70) + 32}
                    y={by - 23}
                    textAnchor="middle"
                    fill="var(--text-primary)"
                    fontSize={10}
                    fontWeight={600}
                  >
                    {labels[point.month]} — {point.score}/100
                  </text>
                  <text
                    x={Math.min(x - 10, width - 70) + 32}
                    y={by - 12}
                    textAnchor="middle"
                    fill={color}
                    fontSize={9}
                    fontWeight={500}
                  >
                    {getRiskLabel(point.score, locale)}
                  </text>
                </g>
              )}
            </g>
          );
        })}

        {/* Month labels */}
        {data.map((point) => {
          const x = getBarX(point.month) + barWidth / 2;
          const isCurrent = point.month === currentMonth;
          return (
            <text
              key={`lbl-${point.month}`}
              x={x}
              y={labelY}
              textAnchor="middle"
              fill={isCurrent ? getRiskColor(point.score) : 'var(--text-tertiary)'}
              fontSize={8.5}
              fontWeight={isCurrent ? 700 : 400}
            >
              {labels[point.month]}
            </text>
          );
        })}

        {/* "Aujourd'hui" arrow for current month */}
        {(() => {
          const cx = getBarX(currentMonth) + barWidth / 2;
          return (
            <text x={cx} y={labelY + 10} textAnchor="middle" fill="var(--text-tertiary)" fontSize={7}>
              {locale === 'fr' ? '▲ Auj.' : '▲ Now'}
            </text>
          );
        })()}

        {/* Hidden accessible table */}
        <title>{locale === 'fr' ? 'Prévision annuelle du risque inondation' : 'Annual flood risk forecast'}</title>
      </svg>

      {/* Screen-reader table */}
      <table className="sr-only">
        <caption>{locale === 'fr' ? 'Scores de risque mensuels' : 'Monthly risk scores'}</caption>
        <thead>
          <tr>
            <th>{locale === 'fr' ? 'Mois' : 'Month'}</th>
            <th>{locale === 'fr' ? 'Score' : 'Score'}</th>
            <th>{locale === 'fr' ? 'Niveau' : 'Level'}</th>
          </tr>
        </thead>
        <tbody>
          {data.map((point) => (
            <tr key={point.month}>
              <td>{labels[point.month]}</td>
              <td>{point.score}/100</td>
              <td>{getRiskLabel(point.score, locale)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
