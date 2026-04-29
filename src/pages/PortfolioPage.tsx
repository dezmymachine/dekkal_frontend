import { useState } from 'react';
import { useStore } from '../store';
import { RISK_COLORS } from '../types';
import type { RiskLevel } from '../types';
import { RECENT_ASSESSMENTS } from '../data/mockData';
import { Shield, BarChart2, MapPin, Users } from 'lucide-react';

// ─── Types ─────────────────────────────────────────────────────────────────
type FilterKey = 'all' | RiskLevel;

// ─── Constants ─────────────────────────────────────────────────────────────
const CARD = {
  background: 'rgba(255,255,255,0.03)',
  border: '1px solid rgba(255,255,255,0.06)',
  borderRadius: 12,
  padding: 20,
};

const RISK_LABELS_FR: Record<RiskLevel, string> = {
  low: 'Faible', moderate: 'Modéré', high: 'Élevé', extreme: 'Extrême',
};
const RISK_LABELS_EN: Record<RiskLevel, string> = {
  low: 'Low', moderate: 'Moderate', high: 'High', extreme: 'Extreme',
};

const FILTERS: Array<{ key: FilterKey; fr: string; en: string }> = [
  { key: 'all',      fr: 'Tous',     en: 'All'      },
  { key: 'extreme',  fr: 'Extrême',  en: 'Extreme'  },
  { key: 'high',     fr: 'Élevé',    en: 'High'     },
  { key: 'moderate', fr: 'Modéré',   en: 'Moderate' },
  { key: 'low',      fr: 'Faible',   en: 'Low'      },
];

// ─── Helpers ────────────────────────────────────────────────────────────────
function scoreColor(score: number): string {
  if (score > 75) return '#dc2626';
  if (score > 55) return '#f97316';
  if (score > 30) return '#eab308';
  return '#3b82f6';
}

function premiumColor(value: string): string {
  if (value === 'Std') return '#22c55e';
  const n = parseInt(value.replace('+', '').replace('%', ''), 10);
  if (n >= 30) return '#ef4444';
  if (n >= 15) return '#f97316';
  return '#eab308';
}

// ─── Sub-components ─────────────────────────────────────────────────────────
function ScorePill({ score }: { score: number }) {
  const color = scoreColor(score);
  return (
    <span
      className="inline-flex items-center justify-center rounded text-[10px] font-bold tabular-nums"
      style={{
        minWidth: 30,
        height: 20,
        paddingInline: 6,
        background: `${color}18`,
        color,
        border: `1px solid ${color}30`,
      }}
    >
      {score}
    </span>
  );
}

function RiskBadge({ risk, locale }: { risk: RiskLevel; locale: 'fr' | 'en' }) {
  const color = RISK_COLORS[risk];
  const label = locale === 'fr' ? RISK_LABELS_FR[risk] : RISK_LABELS_EN[risk];
  return (
    <span
      className="inline-flex items-center px-1.5 py-0.5 rounded text-[9px] font-semibold uppercase tracking-wide whitespace-nowrap"
      style={{
        background: `${color}16`,
        color,
        border: `1px solid ${color}28`,
      }}
    >
      {label}
    </span>
  );
}

const ACTION_COLORS: Record<RiskLevel, [string, string]> = {
  extreme:  ['rgba(220,38,38,0.12)',  '#f87171'],
  high:     ['rgba(249,115,22,0.11)', '#fb923c'],
  moderate: ['rgba(234,179,8,0.10)',  '#ca8a04'],
  low:      ['rgba(59,130,246,0.10)', '#60a5fa'],
};

function ActionCell({
  risk, fr, actionFr, actionEn,
}: { risk: RiskLevel; fr: boolean; actionFr: string; actionEn: string }) {
  const [bg, textColor] = ACTION_COLORS[risk];
  const text = fr ? actionFr : actionEn;
  return (
    <span
      className="inline-flex items-center px-2 py-0.5 rounded text-[9px] font-medium"
      style={{
        background: bg,
        color: textColor,
        maxWidth: 140,
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        whiteSpace: 'nowrap',
        display: 'inline-block',
      }}
      title={text}
    >
      {text}
    </span>
  );
}

// ─── Stat pill ──────────────────────────────────────────────────────────────
function StatPill({
  icon, label, value, sub,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  sub?: string;
}) {
  return (
    <div
      className="flex items-center gap-3 px-4 py-3 rounded-[10px] min-w-0"
      style={{
        background: 'rgba(255,255,255,0.03)',
        border: '1px solid rgba(255,255,255,0.06)',
      }}
    >
      <div
        className="w-7 h-7 rounded-md flex items-center justify-center shrink-0"
        style={{ background: 'rgba(255,255,255,0.05)' }}
      >
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-[11px]" style={{ color: 'rgba(255,255,255,0.35)' }}>{label}</p>
        <p className="text-[15px] font-bold text-white tabular-nums leading-tight">{value}</p>
        {sub && (
          <p className="text-[10px] tabular-nums" style={{ color: 'rgba(255,255,255,0.22)' }}>{sub}</p>
        )}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// Main page
// ═══════════════════════════════════════════════════════════════════════════
export default function PortfolioPage() {
  const locale = useStore(s => s.locale);
  const fr = locale === 'fr';
  const [filter, setFilter] = useState<FilterKey>('all');

  const filteredRows = filter === 'all'
    ? RECENT_ASSESSMENTS
    : RECENT_ASSESSMENTS.filter(a => a.risk === filter);

  const COL_HEADERS = [
    fr ? 'Réf.'              : 'Ref.',
    fr ? 'Adresse'           : 'Address',
    fr ? 'Zone'              : 'Zone',
    fr ? 'Score'             : 'Score',
    fr ? 'Niveau de Risque'  : 'Risk Level',
    fr ? 'Confiance IA'      : 'AI Conf.',
    fr ? 'Ajust. Prime'      : 'Prem. Adj.',
    fr ? 'Action Rec.'       : 'Rec. Action',
    fr ? 'Date'              : 'Date',
  ];

  return (
    <div className="flex flex-col gap-5 p-5 md:p-6 overflow-y-auto h-full">

      {/* ── Page header ── */}
      <div>
        <h1
          className="font-semibold text-white"
          style={{ fontSize: 22, letterSpacing: '-0.025em' }}
        >
          {fr ? 'Portefeuille' : 'Portfolio'}
        </h1>
        <p className="text-[13px] mt-1" style={{ color: 'rgba(255,255,255,0.35)' }}>
          {fr
            ? 'Évaluations du portefeuille · Dakar, Sénégal · Jan 2025'
            : 'Portfolio assessments · Dakar, Senegal · Jan 2025'}
        </p>
      </div>

      {/* ── Stats row ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatPill
          icon={<Shield style={{ width: 14, height: 14, color: '#2dd4bf' }} />}
          label={fr ? 'Total évaluations' : 'Total assessments'}
          value="2,847"
          sub="Jan 2025"
        />
        <StatPill
          icon={<BarChart2 style={{ width: 14, height: 14, color: '#f97316' }} />}
          label={fr ? 'Élevé / Extrême' : 'High / Extreme'}
          value="661"
          sub="23.2%"
        />
        <StatPill
          icon={<Users style={{ width: 14, height: 14, color: '#818cf8' }} />}
          label={fr ? 'Score moyen' : 'Avg. score'}
          value="47.3"
          sub="/ 100"
        />
        <StatPill
          icon={<MapPin style={{ width: 14, height: 14, color: '#34d399' }} />}
          label={fr ? 'Couverture' : 'Coverage'}
          value="Dakar"
          sub={fr ? 'Sénégal' : 'Senegal'}
        />
      </div>

      {/* ── Filter row ── */}
      <div className="flex items-center gap-2 flex-wrap">
        {FILTERS.map(f => {
          const active = filter === f.key;
          const riskColor = f.key !== 'all' ? RISK_COLORS[f.key as RiskLevel] : undefined;
          return (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className="px-3 py-1.5 rounded-[8px] text-[11px] font-medium transition-all duration-150 focus-visible:outline-none"
              style={{
                background: active
                  ? 'rgba(255,255,255,0.10)'
                  : 'rgba(255,255,255,0.03)',
                border: active
                  ? '1px solid rgba(255,255,255,0.18)'
                  : '1px solid rgba(255,255,255,0.06)',
                color: active
                  ? '#fff'
                  : riskColor ?? 'rgba(255,255,255,0.45)',
              }}
            >
              {fr ? f.fr : f.en}
              {f.key !== 'all' && (
                <span
                  className="ml-1.5 tabular-nums text-[10px]"
                  style={{ color: active ? 'rgba(255,255,255,0.55)' : 'rgba(255,255,255,0.25)' }}
                >
                  {RECENT_ASSESSMENTS.filter(a => a.risk === f.key).length}
                </span>
              )}
            </button>
          );
        })}
        <span
          className="ml-auto text-[11px] tabular-nums"
          style={{ color: 'rgba(255,255,255,0.25)' }}
        >
          {filteredRows.length}{' '}
          {fr ? (filteredRows.length === 1 ? 'résultat' : 'résultats') : (filteredRows.length === 1 ? 'result' : 'results')}
        </span>
      </div>

      {/* ── Full assessment table ── */}
      <div style={CARD}>
        <div className="overflow-x-auto">
          <table style={{ borderCollapse: 'collapse', width: '100%', minWidth: 820 }}>
            <thead>
              <tr>
                {COL_HEADERS.map(h => (
                  <th
                    key={h}
                    className="pb-2.5 text-left text-[9px] font-semibold uppercase pr-4 last:pr-0 whitespace-nowrap"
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
              {filteredRows.length === 0 ? (
                <tr>
                  <td
                    colSpan={9}
                    className="py-10 text-center text-[12px]"
                    style={{ color: 'rgba(255,255,255,0.22)' }}
                  >
                    {fr ? 'Aucun résultat pour ce filtre.' : 'No results for this filter.'}
                  </td>
                </tr>
              ) : (
                filteredRows.map((a, i) => (
                  <tr
                    key={a.id}
                    className="group transition-colors duration-100"
                    style={{
                      borderBottom: i < filteredRows.length - 1
                        ? '1px solid rgba(255,255,255,0.03)'
                        : 'none',
                    }}
                  >
                    {/* Ref */}
                    <td className="py-2.5 pr-4">
                      <span
                        className="text-[10px] font-mono font-medium"
                        style={{ color: 'rgba(255,255,255,0.35)' }}
                      >
                        {a.id}
                      </span>
                    </td>

                    {/* Address */}
                    <td
                      className="py-2.5 pr-4 text-[11px] max-w-[160px] truncate"
                      style={{ color: 'rgba(255,255,255,0.70)', maxWidth: 160 }}
                    >
                      <span title={a.address}>{a.address}</span>
                    </td>

                    {/* Zone */}
                    <td
                      className="py-2.5 pr-4 text-[11px] whitespace-nowrap"
                      style={{ color: 'rgba(255,255,255,0.45)' }}
                    >
                      {a.zone}
                    </td>

                    {/* Score */}
                    <td className="py-2.5 pr-4">
                      <ScorePill score={a.score} />
                    </td>

                    {/* Risk level */}
                    <td className="py-2.5 pr-4">
                      <RiskBadge risk={a.risk} locale={locale} />
                    </td>

                    {/* AI confidence */}
                    <td className="py-2.5 pr-4">
                      <span
                        className="text-[11px] tabular-nums"
                        style={{ color: 'rgba(255,255,255,0.40)' }}
                      >
                        {(a.confidence * 100).toFixed(0)}%
                      </span>
                    </td>

                    {/* Premium adj */}
                    <td className="py-2.5 pr-4">
                      <span
                        className="text-[11px] font-semibold tabular-nums"
                        style={{ color: premiumColor(a.premium_adj) }}
                      >
                        {a.premium_adj}
                      </span>
                    </td>

                    {/* Action */}
                    <td className="py-2.5 pr-4">
                      <ActionCell
                        risk={a.risk}
                        fr={fr}
                        actionFr={a.actionFr}
                        actionEn={a.actionEn}
                      />
                    </td>

                    {/* Date */}
                    <td
                      className="py-2.5 text-[10px] tabular-nums whitespace-nowrap"
                      style={{ color: 'rgba(255,255,255,0.28)' }}
                    >
                      {a.date}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Table footer */}
        <div
          className="flex items-center justify-between mt-4 pt-3"
          style={{ borderTop: '1px solid rgba(255,255,255,0.04)' }}
        >
          <p className="text-[10px]" style={{ color: 'rgba(255,255,255,0.20)' }}>
            {fr
              ? `Affichage de ${filteredRows.length} sur 2 847 évaluations totales`
              : `Showing ${filteredRows.length} of 2,847 total assessments`}
          </p>
          <p className="text-[10px]" style={{ color: 'rgba(255,255,255,0.18)' }}>
            {fr ? 'Modèle IA v1.0 · Dakar 2025' : 'AI model v1.0 · Dakar 2025'}
          </p>
        </div>
      </div>

    </div>
  );
}
