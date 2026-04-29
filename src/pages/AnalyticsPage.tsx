import { useStore } from '../store';
import { RISK_COLORS } from '../types';
import type { RiskLevel } from '../types';
import { ZONE_DATA, ANNUAL_DATA } from '../data/mockData';
import { TrendingUp, AlertTriangle, BarChart2 } from 'lucide-react';

// ─── Shared card style ─────────────────────────────────────────────────────
const CARD = {
  background: 'rgba(255,255,255,0.03)',
  border: '1px solid rgba(255,255,255,0.06)',
  borderRadius: 12,
  padding: 20,
};

// ─── Local risk labels ─────────────────────────────────────────────────────
const RISK_LABELS_FR: Record<RiskLevel, string> = {
  low: 'Faible', moderate: 'Modéré', high: 'Élevé', extreme: 'Extrême',
};
const RISK_LABELS_EN: Record<RiskLevel, string> = {
  low: 'Low', moderate: 'Moderate', high: 'High', extreme: 'Extreme',
};

// ─── Feature importance data ───────────────────────────────────────────────
const RISK_FEATURES = [
  { fr: 'Élévation (m)',         en: 'Elevation (m)',       pct: 31 },
  { fr: 'Précip. P99 (mm/j)',    en: 'Precip. P99 (mm/d)', pct: 28 },
  { fr: 'Sol argileux (%)',       en: 'Clay soil (%)',       pct: 18 },
  { fr: 'Humidité sol ERA5',     en: 'ERA5 soil moisture',  pct: 14 },
  { fr: 'Distance drain (m)',    en: 'Drain distance (m)',  pct:  9 },
];

// ─── Annual SVG bar chart ──────────────────────────────────────────────────
function AnnualBarChart({ fr }: { fr: boolean }) {
  const vW = 640, vH = 200;
  const padL = 44, padR = 16, padT = 26, padB = 36;
  const cW = vW - padL - padR;   // 580
  const cH = vH - padT - padB;   // 138
  const n   = ANNUAL_DATA.length; // 10
  const slotW = cW / n;           // 58
  const barW  = 28;

  const bx = (i: number) => padL + i * slotW + (slotW - barW) / 2;
  const by = (s: number) => padT + cH - (s / 100) * cH;
  const bh = (s: number) => (s / 100) * cH;

  const gridVals = [25, 50, 75, 100];

  return (
    <svg
      viewBox={`0 0 ${vW} ${vH}`}
      className="w-full"
      style={{ display: 'block', overflow: 'visible' }}
      aria-label={fr ? 'Tendance annuelle des scores de risque' : 'Annual risk score trend'}
    >
      <defs>
        <linearGradient id="ag-flood" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%"   stopColor="#fb923c" stopOpacity="1"   />
          <stop offset="100%" stopColor="#ef4444" stopOpacity="0.75" />
        </linearGradient>
        <linearGradient id="ag-normal" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%"   stopColor="#2dd4bf" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#1d4ed8" stopOpacity="0.5"  />
        </linearGradient>
      </defs>

      {/* Baseline */}
      <line
        x1={padL - 4} y1={padT + cH}
        x2={vW - padR} y2={padT + cH}
        stroke="rgba(255,255,255,0.10)" strokeWidth={1}
      />

      {/* Y-axis grid lines */}
      {gridVals.map(v => {
        const y = padT + cH - (v / 100) * cH;
        return (
          <g key={v}>
            <line
              x1={padL - 4} y1={y} x2={vW - padR} y2={y}
              stroke="rgba(255,255,255,0.04)" strokeWidth={0.75}
            />
            <text
              x={padL - 7} y={y + 3.5}
              textAnchor="end" fontSize={8}
              fill="rgba(255,255,255,0.22)"
              fontFamily="Inter, system-ui, sans-serif"
            >
              {v}
            </text>
          </g>
        );
      })}

      {/* Bars */}
      {ANNUAL_DATA.map((d, i) => {
        const x  = bx(i);
        const y  = by(d.avgScore);
        const h  = bh(d.avgScore);
        const cx = x + barW / 2;
        const fill       = d.floodEvent ? 'url(#ag-flood)' : 'url(#ag-normal)';
        const scoreColor = d.floodEvent ? '#fb923c' : '#2dd4bf';
        const yearColor  = d.floodEvent
          ? 'rgba(251,146,60,0.80)'
          : 'rgba(255,255,255,0.32)';

        return (
          <g key={d.year}>
            {/* Bar body */}
            <rect x={x} y={y} width={barW} height={h} fill={fill} rx={3} />

            {/* Flood warning glyph */}
            {d.floodEvent && (
              <text
                x={cx} y={y - 4}
                textAnchor="middle" fontSize={8}
                fill="#ef4444"
                fontFamily="Inter, system-ui, sans-serif"
              >
                ⚠
              </text>
            )}

            {/* Score label */}
            <text
              x={cx}
              y={d.floodEvent ? y - 14 : y - 4}
              textAnchor="middle" fontSize={8.5}
              fontWeight="700"
              fill={scoreColor}
              fontFamily="Inter, system-ui, sans-serif"
            >
              {d.avgScore}
            </text>

            {/* Year label */}
            <text
              x={cx} y={padT + cH + 14}
              textAnchor="middle" fontSize={8.5}
              fontWeight={d.floodEvent ? '600' : '400'}
              fill={yearColor}
              fontFamily="Inter, system-ui, sans-serif"
            >
              {d.year}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// Main page
// ═══════════════════════════════════════════════════════════════════════════
export default function AnalyticsPage() {
  const locale = useStore(s => s.locale);
  const fr = locale === 'fr';

  return (
    <div className="flex flex-col gap-5 p-5 md:p-6 overflow-y-auto h-full">

      {/* ── Page header ── */}
      <div>
        <h1
          className="font-semibold text-white"
          style={{ fontSize: 22, letterSpacing: '-0.025em' }}
        >
          {fr ? 'Analytiques' : 'Analytics'}
        </h1>
        <p className="text-[13px] mt-1" style={{ color: 'rgba(255,255,255,0.35)' }}>
          {fr
            ? 'Analyse historique des inondations · Dakar 2015–2024'
            : 'Historical flood analysis · Dakar 2015–2024'}
        </p>
      </div>

      {/* ── Row 1: 3 stat cards ── */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">

        {/* Card: Total flood events */}
        <div style={CARD}>
          <div className="flex items-center gap-2 mb-3">
            <div
              className="w-6 h-6 rounded-md flex items-center justify-center shrink-0"
              style={{ background: 'rgba(249,115,22,0.12)' }}
            >
              <AlertTriangle style={{ width: 12, height: 12, color: '#f97316' }} />
            </div>
            <span
              className="text-[11px] font-semibold uppercase"
              style={{ color: 'rgba(255,255,255,0.28)', letterSpacing: '0.1em' }}
            >
              {fr ? 'Événements' : 'Events'}
            </span>
          </div>
          <p
            className="text-[30px] font-bold text-white tabular-nums"
            style={{ letterSpacing: '-0.02em', lineHeight: 1 }}
          >
            5
          </p>
          <p className="text-[12px] mt-2" style={{ color: 'rgba(255,255,255,0.40)' }}>
            {fr ? "événements d'inondation" : 'flood events'}{' '}
            <span style={{ color: 'rgba(255,255,255,0.22)' }}>2015–2024</span>
          </p>
          <p className="text-[10px] mt-1.5 tabular-nums" style={{ color: 'rgba(255,255,255,0.20)' }}>
            2016 · 2017 · 2018 · 2019 · 2020
          </p>
        </div>

        {/* Card: Peak year */}
        <div style={CARD}>
          <div className="flex items-center gap-2 mb-3">
            <div
              className="w-6 h-6 rounded-md flex items-center justify-center shrink-0"
              style={{ background: 'rgba(249,115,22,0.12)' }}
            >
              <TrendingUp style={{ width: 12, height: 12, color: '#f97316' }} />
            </div>
            <span
              className="text-[11px] font-semibold uppercase"
              style={{ color: 'rgba(255,255,255,0.28)', letterSpacing: '0.1em' }}
            >
              {fr ? 'Pic annuel' : 'Peak year'}
            </span>
          </div>
          <p
            className="text-[30px] font-bold tabular-nums"
            style={{ letterSpacing: '-0.02em', lineHeight: 1, color: '#f97316' }}
          >
            2019
          </p>
          <p className="text-[12px] mt-2" style={{ color: 'rgba(255,255,255,0.40)' }}>
            {fr ? 'Score moyen' : 'Avg. score'}{' '}
            <span className="font-bold" style={{ color: '#f97316' }}>61</span>
            {' / 100'}
          </p>
          <p className="text-[10px] mt-1.5" style={{ color: 'rgba(255,255,255,0.20)' }}>
            {fr ? 'Sinistres: XOF 9.1B' : 'Claims: XOF 9.1B'}
          </p>
        </div>

        {/* Card: Avg annual claims */}
        <div style={CARD}>
          <div className="flex items-center gap-2 mb-3">
            <div
              className="w-6 h-6 rounded-md flex items-center justify-center shrink-0"
              style={{ background: 'rgba(45,212,191,0.10)' }}
            >
              <BarChart2 style={{ width: 12, height: 12, color: '#2dd4bf' }} />
            </div>
            <span
              className="text-[11px] font-semibold uppercase"
              style={{ color: 'rgba(255,255,255,0.28)', letterSpacing: '0.1em' }}
            >
              {fr ? 'Sinistres moy.' : 'Avg. claims'}
            </span>
          </div>
          <p
            className="text-[30px] font-bold text-white tabular-nums"
            style={{ letterSpacing: '-0.02em', lineHeight: 1 }}
          >
            XOF 7.84B
          </p>
          <p className="text-[12px] mt-2" style={{ color: 'rgba(255,255,255,0.40)' }}>
            {fr ? "par année d'inondation" : 'per flood year'}
          </p>
          <p className="text-[10px] mt-1.5" style={{ color: 'rgba(255,255,255,0.20)' }}>
            {fr ? 'Moyenne 2016–2020' : 'Average 2016–2020'}
          </p>
        </div>
      </div>

      {/* ── Annual trend bar chart ── */}
      <div style={CARD}>
        <div className="flex items-start justify-between gap-4 mb-5 flex-wrap">
          <div>
            <p className="text-[13px] font-medium" style={{ color: 'rgba(255,255,255,0.80)' }}>
              {fr ? 'Tendance Annuelle des Scores de Risque' : 'Annual Risk Score Trend'}
            </p>
            <p className="text-[11px] mt-0.5" style={{ color: 'rgba(255,255,255,0.28)' }}>
              {fr
                ? 'Score moyen IA par année · Dakar 2015–2024'
                : 'Average AI risk score per year · Dakar 2015–2024'}
            </p>
          </div>
          {/* Legend */}
          <div className="flex items-center gap-5 shrink-0">
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-sm" style={{ background: '#f97316' }} />
              <span className="text-[10px]" style={{ color: 'rgba(255,255,255,0.38)' }}>
                {fr ? "Année d'inondation" : 'Flood year'}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-sm" style={{ background: '#2dd4bf' }} />
              <span className="text-[10px]" style={{ color: 'rgba(255,255,255,0.38)' }}>
                {fr ? 'Année normale' : 'Normal year'}
              </span>
            </div>
          </div>
        </div>
        <AnnualBarChart fr={fr} />
      </div>

      {/* ── Row 2: Zone table + Risk drivers ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">

        {/* Zone risk table */}
        <div style={CARD}>
          <div className="mb-4">
            <p className="text-[13px] font-medium" style={{ color: 'rgba(255,255,255,0.80)' }}>
              {fr ? 'Tableau des Zones à Risque' : 'Zone Risk Table'}
            </p>
            <p className="text-[11px] mt-0.5" style={{ color: 'rgba(255,255,255,0.28)' }}>
              {fr ? '8 zones · Dakar · Jan 2025' : '8 zones · Dakar · Jan 2025'}
            </p>
          </div>
          <div className="overflow-x-auto">
            <table style={{ borderCollapse: 'collapse', width: '100%', minWidth: 360 }}>
              <thead>
                <tr>
                  {[
                    fr ? 'Zone'    : 'Zone',
                    fr ? 'Score'   : 'Score',
                    fr ? 'Niveau'  : 'Level',
                    fr ? 'Polices' : 'Policies',
                    fr ? 'Tend.'   : 'Trend',
                  ].map(h => (
                    <th
                      key={h}
                      className="pb-2.5 text-left text-[9px] font-semibold uppercase pr-3 last:pr-0 whitespace-nowrap"
                      style={{
                        color: 'rgba(255,255,255,0.22)',
                        borderBottom: '1px solid rgba(255,255,255,0.05)',
                        letterSpacing: '0.1em',
                      }}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {ZONE_DATA.map((zone, i) => {
                  const color = RISK_COLORS[zone.risk];
                  return (
                    <tr
                      key={zone.name}
                      style={{
                        borderBottom: i < ZONE_DATA.length - 1
                          ? '1px solid rgba(255,255,255,0.03)'
                          : 'none',
                      }}
                    >
                      <td
                        className="py-2.5 pr-3 text-[11px] whitespace-nowrap"
                        style={{ color: 'rgba(255,255,255,0.72)' }}
                      >
                        {zone.name}
                      </td>
                      <td className="py-2.5 pr-3">
                        <span
                          className="text-[12px] font-bold tabular-nums"
                          style={{ color }}
                        >
                          {zone.score}
                        </span>
                      </td>
                      <td className="py-2.5 pr-3">
                        <span
                          className="inline-flex items-center px-1.5 py-0.5 rounded text-[9px] font-semibold uppercase tracking-wide whitespace-nowrap"
                          style={{
                            background: `${color}16`,
                            color,
                            border: `1px solid ${color}28`,
                          }}
                        >
                          {fr ? RISK_LABELS_FR[zone.risk] : RISK_LABELS_EN[zone.risk]}
                        </span>
                      </td>
                      <td
                        className="py-2.5 pr-3 text-[11px] tabular-nums"
                        style={{ color: 'rgba(255,255,255,0.40)' }}
                      >
                        {zone.policies}
                      </td>
                      <td className="py-2.5">
                        <span
                          className="text-[10px] font-medium tabular-nums"
                          style={{ color: zone.change >= 0 ? '#f97316' : '#22c55e' }}
                        >
                          {zone.change >= 0 ? '▲' : '▼'}{' '}
                          {Math.abs(zone.change).toFixed(1)}%
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Key risk drivers */}
        <div style={CARD}>
          <div className="mb-5">
            <p className="text-[13px] font-medium" style={{ color: 'rgba(255,255,255,0.80)' }}>
              {fr ? 'Facteurs de Risque Déterminants' : 'Key Risk Drivers'}
            </p>
            <p className="text-[11px] mt-0.5" style={{ color: 'rgba(255,255,255,0.28)' }}>
              {fr
                ? 'Importance des variables · XGBoost ML v1.0'
                : 'Feature importance · XGBoost ML v1.0'}
            </p>
          </div>

          <div className="flex flex-col gap-4">
            {RISK_FEATURES.map((f, idx) => (
              <div key={idx}>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[12px]" style={{ color: 'rgba(255,255,255,0.65)' }}>
                    {fr ? f.fr : f.en}
                  </span>
                  <span
                    className="text-[12px] font-bold tabular-nums"
                    style={{ color: '#2dd4bf' }}
                  >
                    {f.pct}%
                  </span>
                </div>
                <div
                  className="h-[6px] rounded-full overflow-hidden"
                  style={{ background: 'rgba(255,255,255,0.05)' }}
                >
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${f.pct}%`,
                      background: 'linear-gradient(90deg, #2dd4bf, #0d9488)',
                      boxShadow: '0 0 6px rgba(45,212,191,0.35)',
                    }}
                  />
                </div>
              </div>
            ))}
          </div>

          <p
            className="text-[10px] mt-5 leading-relaxed"
            style={{ color: 'rgba(255,255,255,0.18)' }}
          >
            {fr
              ? 'Valeurs SHAP moyennées sur 2 847 évaluations · Dakar 2024'
              : 'SHAP values averaged over 2,847 assessments · Dakar 2024'}
          </p>
        </div>
      </div>

    </div>
  );
}
