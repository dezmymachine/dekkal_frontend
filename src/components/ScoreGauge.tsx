import type { RiskLevel } from '../types';
import { RISK_COLORS, RISK_LABELS } from '../types';

interface Props {
  score: number;
  riskLevel: RiskLevel;
}

function arcPoint(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = (angleDeg * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

export default function ScoreGauge({ score, riskLevel }: Props) {
  const color = RISK_COLORS[riskLevel];

  const cx = 100;
  const cy = 110;
  const r = 78;

  const circumference = Math.PI * r;
  const progress = (score / 100) * circumference;

  const thresholds = [
    { value: 30, color: '#22c55e' },
    { value: 55, color: '#eab308' },
    { value: 75, color: '#f97316' },
  ];

  const scoreToAngle = (v: number) => 180 - (v / 100) * 180;

  const leftEnd = arcPoint(cx, cy, r + 14, 180);
  const rightEnd = arcPoint(cx, cy, r + 14, 0);

  return (
    <div className="flex flex-col items-center py-1">
      <svg
        width="200"
        height="130"
        viewBox="0 0 200 130"
        role="img"
        aria-label={`Score de risque : ${score} sur 100, niveau ${RISK_LABELS[riskLevel]}`}
      >
        <defs>
          <filter id="gauge-glow">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <path
          d={`M ${arcPoint(cx, cy, r, 180).x} ${arcPoint(cx, cy, r, 180).y} A ${r} ${r} 0 0 1 ${arcPoint(cx, cy, r, 0).x} ${arcPoint(cx, cy, r, 0).y}`}
          fill="none"
          stroke="var(--bg-muted, #e5e7eb)"
          strokeWidth="12"
          strokeLinecap="round"
        />

        <path
          d={`M ${arcPoint(cx, cy, r, 180).x} ${arcPoint(cx, cy, r, 180).y} A ${r} ${r} 0 0 1 ${arcPoint(cx, cy, r, 0).x} ${arcPoint(cx, cy, r, 0).y}`}
          fill="none"
          stroke={color}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={`${progress} ${circumference}`}
          opacity="0.25"
          filter="url(#gauge-glow)"
        />

        <path
          d={`M ${arcPoint(cx, cy, r, 180).x} ${arcPoint(cx, cy, r, 180).y} A ${r} ${r} 0 0 1 ${arcPoint(cx, cy, r, 0).x} ${arcPoint(cx, cy, r, 0).y}`}
          fill="none"
          stroke={color}
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray={`${progress} ${circumference}`}
          className="transition-all duration-700"
        />

        {thresholds.map(({ value, color: tc }) => {
          const angle = scoreToAngle(value);
          const inner = arcPoint(cx, cy, r - 9, angle);
          const outer = arcPoint(cx, cy, r + 9, angle);
          return (
            <line
              key={value}
              x1={inner.x}
              y1={inner.y}
              x2={outer.x}
              y2={outer.y}
              stroke={tc}
              strokeWidth="1.5"
              opacity="0.6"
            />
          );
        })}

        <text
          x={leftEnd.x - 2}
          y={leftEnd.y}
          textAnchor="middle"
          fill="var(--text-tertiary, #9ca3af)"
          fontSize="9"
        >
          0
        </text>
        <text
          x={rightEnd.x + 2}
          y={rightEnd.y}
          textAnchor="middle"
          fill="var(--text-tertiary, #9ca3af)"
          fontSize="9"
        >
          100
        </text>

        <text
          x={cx}
          y={cy - 10}
          textAnchor="middle"
          fill={color}
          fontSize="38"
          fontWeight="700"
          fontFamily="Inter, system-ui, sans-serif"
        >
          {score}
        </text>

        <text
          x={cx}
          y={cy + 8}
          textAnchor="middle"
          fill="var(--text-tertiary, #9ca3af)"
          fontSize="11"
        >
          / 100
        </text>

        <text
          x={cx}
          y={cy + 24}
          textAnchor="middle"
          fill={color}
          fontSize="11"
          fontWeight="600"
          fontFamily="Inter, system-ui, sans-serif"
        >
          {RISK_LABELS[riskLevel]}
        </text>
      </svg>
    </div>
  );
}
