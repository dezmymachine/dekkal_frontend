import { useStore } from '../store';
import { RISK_COLORS } from '../types';
import type { RiskLevel } from '../types';
import {
  Bell, CheckCircle, Clock,
  AlertTriangle, Settings, TrendingUp,
} from 'lucide-react';

// ─── Card style ─────────────────────────────────────────────────────────────
const CARD = {
  background: 'rgba(255,255,255,0.03)',
  border: '1px solid rgba(255,255,255,0.06)',
  borderRadius: 12,
  padding: 20,
};

// ─── Risk labels ─────────────────────────────────────────────────────────────
const RISK_LABELS_FR: Record<RiskLevel, string> = {
  low: 'Faible', moderate: 'Modéré', high: 'Élevé', extreme: 'Extrême',
};
const RISK_LABELS_EN: Record<RiskLevel, string> = {
  low: 'Low', moderate: 'Moderate', high: 'High', extreme: 'Extreme',
};

// ─── Static data ─────────────────────────────────────────────────────────────
interface ZoneCard {
  name: string;
  score: number;
  risk: RiskLevel;
  lastUpdatedFr: string;
  lastUpdatedEn: string;
  trend: number[];   // last 7 readings
}

const MONITORED_ZONES: ZoneCard[] = [
  {
    name: 'Pikine',
    score: 74,
    risk: 'high',
    lastUpdatedFr: 'Il y a 2h',
    lastUpdatedEn: '2h ago',
    trend: [68, 70, 69, 71, 73, 72, 74],
  },
  {
    name: 'Guédiawaye',
    score: 71,
    risk: 'high',
    lastUpdatedFr: 'Il y a 2h',
    lastUpdatedEn: '2h ago',
    trend: [67, 69, 68, 70, 70, 71, 71],
  },
  {
    name: 'Keur Massar',
    score: 65,
    risk: 'high',
    lastUpdatedFr: 'Il y a 3h',
    lastUpdatedEn: '3h ago',
    trend: [60, 62, 61, 63, 64, 64, 65],
  },
];

type AlertSeverity = 'high' | 'moderate';
type AlertStatus   = 'resolved' | 'active';

interface AlertHistory {
  typeFr: string;
  typeEn: string;
  zone: string;
  date: string;
  severity: AlertSeverity;
  status: AlertStatus;
}

const ALERT_HISTORY: AlertHistory[] = [
  { typeFr: 'Inondation urbaine',        typeEn: 'Urban flooding',          zone: 'Pikine',              date: '14 Jan 2025', severity: 'high',     status: 'resolved' },
  { typeFr: 'Précipitations extrêmes',   typeEn: 'Extreme precipitation',   zone: 'Guédiawaye',          date: '14 Jan 2025', severity: 'high',     status: 'resolved' },
  { typeFr: 'Alerte préventive',         typeEn: 'Preventive alert',        zone: 'Keur Massar',         date: '10 Jan 2025', severity: 'moderate', status: 'resolved' },
  { typeFr: 'Débordement de drainage',   typeEn: 'Drainage overflow',       zone: 'Pikine',              date: '8 Jan 2025',  severity: 'high',     status: 'resolved' },
  { typeFr: 'Surveillance renforcée',    typeEn: 'Enhanced monitoring',     zone: 'Parcelles Assainies', date: '5 Jan 2025',  severity: 'moderate', status: 'resolved' },
];

// ─── Mini sparkline SVG ───────────────────────────────────────────────────────
function MiniSparkline({ data, color }: { data: number[]; color: string }) {
  const W = 80, H = 28;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const pts = data.map((v, i) => ({
    x: (i / (data.length - 1)) * (W - 4) + 2,
    y: H - 2 - ((v - min) / range) * (H - 8),
  }));
  const d = pts
    .map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`)
    .join(' ');
  const last = pts[pts.length - 1];

  return (
    <svg
      width={W}
      height={H}
      viewBox={`0 0 ${W} ${H}`}
      style={{ display: 'block', overflow: 'visible' }}
    >
      {/* Gradient fill */}
      <defs>
        <linearGradient id={`spark-fill-${color.replace('#', '')}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.15" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path
        d={`${d} L${last.x.toFixed(1)},${H} L2,${H} Z`}
        fill={`url(#spark-fill-${color.replace('#', '')})`}
      />
      <path
        d={d}
        stroke={color}
        strokeWidth={1.5}
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx={last.x} cy={last.y} r={2.5} fill={color} />
    </svg>
  );
}

// ─── Zone monitoring card ─────────────────────────────────────────────────────
function ZoneMonitorCard({ zone, locale }: { zone: ZoneCard; locale: 'fr' | 'en' }) {
  const fr = locale === 'fr';
  const color = RISK_COLORS[zone.risk];

  return (
    <div
      className="flex flex-col gap-3 rounded-[12px] p-4"
      style={{
        background: 'rgba(255,255,255,0.03)',
        border: `1px solid ${color}20`,
      }}
    >
      {/* Top row: zone name + last updated */}
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-[13px] font-semibold text-white">{zone.name}</p>
          <div
            className="flex items-center gap-1 mt-0.5"
            style={{ color: 'rgba(255,255,255,0.28)' }}
          >
            <Clock style={{ width: 10, height: 10 }} />
            <span className="text-[10px]">
              {fr ? zone.lastUpdatedFr : zone.lastUpdatedEn}
            </span>
          </div>
        </div>
        {/* Score + badge */}
        <div className="flex items-center gap-2 shrink-0">
          <span
            className="inline-flex items-center px-1.5 py-0.5 rounded text-[9px] font-semibold uppercase tracking-wide"
            style={{
              background: `${color}16`,
              color,
              border: `1px solid ${color}28`,
            }}
          >
            {fr ? RISK_LABELS_FR[zone.risk] : RISK_LABELS_EN[zone.risk]}
          </span>
          <span
            className="text-[18px] font-bold tabular-nums leading-none"
            style={{ color }}
          >
            {zone.score}
          </span>
        </div>
      </div>

      {/* Score progress bar */}
      <div
        className="h-[4px] rounded-full overflow-hidden"
        style={{ background: 'rgba(255,255,255,0.05)' }}
      >
        <div
          className="h-full rounded-full"
          style={{
            width: `${zone.score}%`,
            background: `linear-gradient(90deg, ${color}aa, ${color})`,
          }}
        />
      </div>

      {/* Sparkline + label */}
      <div className="flex items-center justify-between gap-2">
        <span className="text-[10px]" style={{ color: 'rgba(255,255,255,0.25)' }}>
          {fr ? '7 derniers jours' : 'Last 7 days'}
        </span>
        <MiniSparkline data={zone.trend} color={color} />
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// Main page
// ═══════════════════════════════════════════════════════════════════════════
export default function AlertsPage() {
  const locale = useStore(s => s.locale);
  const fr = locale === 'fr';

  return (
    <div className="flex flex-col gap-5 p-5 md:p-6 overflow-y-auto h-full">

      {/* ── Page header ── */}
      <div className="flex items-start gap-3 flex-wrap">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2.5">
            <h1
              className="font-semibold text-white"
              style={{ fontSize: 22, letterSpacing: '-0.025em' }}
            >
              {fr ? 'Alertes' : 'Alerts'}
            </h1>
            <span
              className="inline-flex items-center px-2 py-0.5 rounded text-[9px] font-semibold uppercase tracking-wide"
              style={{
                background: 'rgba(45,212,191,0.12)',
                color: '#2dd4bf',
                border: '1px solid rgba(45,212,191,0.25)',
              }}
            >
              Alpha
            </span>
          </div>
          <p className="text-[13px] mt-1" style={{ color: 'rgba(255,255,255,0.35)' }}>
            {fr
              ? 'Surveillance en temps réel · 3 zones actives · Dakar'
              : 'Real-time monitoring · 3 active zones · Dakar'}
          </p>
        </div>

        {/* Bell icon */}
        <div
          className="flex items-center gap-2 px-3 py-2 rounded-[9px] shrink-0"
          style={{
            background: 'rgba(255,255,255,0.04)',
            border: '1px solid rgba(255,255,255,0.07)',
          }}
        >
          <Bell style={{ width: 14, height: 14, color: 'rgba(255,255,255,0.40)' }} />
          <span className="text-[11px]" style={{ color: 'rgba(255,255,255,0.35)' }}>
            {fr ? '0 alertes actives' : '0 active alerts'}
          </span>
        </div>
      </div>

      {/* ── Status banner ── */}
      <div
        className="flex items-center gap-3 px-4 py-3 rounded-[10px]"
        style={{
          background: 'rgba(34,197,94,0.07)',
          border: '1px solid rgba(34,197,94,0.18)',
        }}
      >
        <CheckCircle style={{ width: 15, height: 15, color: '#22c55e', flexShrink: 0 }} />
        <div>
          <p className="text-[12px] font-semibold" style={{ color: '#22c55e' }}>
            {fr ? 'Aucune alerte critique active' : 'No critical alerts active'}
          </p>
          <p className="text-[10px] mt-0.5" style={{ color: 'rgba(34,197,94,0.65)' }}>
            {fr
              ? 'Toutes les zones surveillées sont sous contrôle · Dernière vérification il y a 2 min'
              : 'All monitored zones are under control · Last checked 2 min ago'}
          </p>
        </div>
        <div className="ml-auto shrink-0 flex items-center gap-1.5">
          <span
            className="inline-block w-1.5 h-1.5 rounded-full"
            style={{ background: '#22c55e', boxShadow: '0 0 5px #22c55e' }}
          />
          <span className="text-[10px] font-medium" style={{ color: '#22c55e' }}>
            {fr ? 'En ligne' : 'Online'}
          </span>
        </div>
      </div>

      {/* ── Section label: monitored zones ── */}
      <div className="flex items-center gap-3">
        <p
          className="text-[11px] font-semibold uppercase"
          style={{ color: 'rgba(255,255,255,0.28)', letterSpacing: '0.12em' }}
        >
          {fr ? 'Zones surveillées' : 'Monitored zones'}
        </p>
        <div className="flex-1 h-px" style={{ background: 'rgba(255,255,255,0.05)' }} />
        <div className="flex items-center gap-1.5">
          <TrendingUp style={{ width: 11, height: 11, color: 'rgba(255,255,255,0.22)' }} />
          <span className="text-[10px]" style={{ color: 'rgba(255,255,255,0.22)' }}>
            {fr ? 'Mise à jour toutes les heures' : 'Updated every hour'}
          </span>
        </div>
      </div>

      {/* ── Zone monitoring cards ── */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {MONITORED_ZONES.map(z => (
          <ZoneMonitorCard key={z.name} zone={z} locale={locale} />
        ))}
      </div>

      {/* ── Section label: alert history ── */}
      <div className="flex items-center gap-3 mt-1">
        <p
          className="text-[11px] font-semibold uppercase"
          style={{ color: 'rgba(255,255,255,0.28)', letterSpacing: '0.12em' }}
        >
          {fr ? 'Historique des alertes' : 'Alert history'}
        </p>
        <div className="flex-1 h-px" style={{ background: 'rgba(255,255,255,0.05)' }} />
        <span className="text-[10px]" style={{ color: 'rgba(255,255,255,0.20)' }}>
          {fr ? '5 dernières alertes' : 'Last 5 alerts'}
        </span>
      </div>

      {/* ── Alert history table ── */}
      <div style={CARD}>
        <div className="overflow-x-auto">
          <table style={{ borderCollapse: 'collapse', width: '100%', minWidth: 500 }}>
            <thead>
              <tr>
                {[
                  fr ? 'Type'       : 'Type',
                  fr ? 'Zone'       : 'Zone',
                  fr ? 'Date'       : 'Date',
                  fr ? 'Sévérité'   : 'Severity',
                  fr ? 'Statut'     : 'Status',
                ].map((h, i) => (
                  <th
                    key={i}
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
              {ALERT_HISTORY.map((alert, i) => {
                const sevColor = alert.severity === 'high' ? '#f97316' : '#eab308';
                const sevLabelFr = alert.severity === 'high' ? 'Élevé' : 'Modéré';
                const sevLabelEn = alert.severity === 'high' ? 'High'  : 'Moderate';
                return (
                  <tr
                    key={i}
                    style={{
                      borderBottom: i < ALERT_HISTORY.length - 1
                        ? '1px solid rgba(255,255,255,0.03)'
                        : 'none',
                    }}
                  >
                    {/* Type */}
                    <td className="py-2.5 pr-4">
                      <div className="flex items-center gap-2">
                        <AlertTriangle
                          style={{
                            width: 12,
                            height: 12,
                            color: sevColor,
                            flexShrink: 0,
                          }}
                        />
                        <span
                          className="text-[11px]"
                          style={{ color: 'rgba(255,255,255,0.70)' }}
                        >
                          {fr ? alert.typeFr : alert.typeEn}
                        </span>
                      </div>
                    </td>

                    {/* Zone */}
                    <td
                      className="py-2.5 pr-4 text-[11px] whitespace-nowrap"
                      style={{ color: 'rgba(255,255,255,0.45)' }}
                    >
                      {alert.zone}
                    </td>

                    {/* Date */}
                    <td
                      className="py-2.5 pr-4 text-[11px] tabular-nums whitespace-nowrap"
                      style={{ color: 'rgba(255,255,255,0.30)' }}
                    >
                      {alert.date}
                    </td>

                    {/* Severity */}
                    <td className="py-2.5 pr-4">
                      <span
                        className="inline-flex items-center px-1.5 py-0.5 rounded text-[9px] font-semibold uppercase tracking-wide whitespace-nowrap"
                        style={{
                          background: `${sevColor}16`,
                          color: sevColor,
                          border: `1px solid ${sevColor}28`,
                        }}
                      >
                        {fr ? sevLabelFr : sevLabelEn}
                      </span>
                    </td>

                    {/* Status */}
                    <td className="py-2.5">
                      <span
                        className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-semibold"
                        style={{
                          background: alert.status === 'resolved'
                            ? 'rgba(34,197,94,0.10)'
                            : 'rgba(239,68,68,0.10)',
                          color: alert.status === 'resolved' ? '#22c55e' : '#ef4444',
                          border: `1px solid ${alert.status === 'resolved' ? 'rgba(34,197,94,0.22)' : 'rgba(239,68,68,0.22)'}`,
                        }}
                      >
                        <span
                          className="inline-block w-1 h-1 rounded-full"
                          style={{
                            background: alert.status === 'resolved' ? '#22c55e' : '#ef4444',
                          }}
                        />
                        {alert.status === 'resolved'
                          ? (fr ? 'Résolu' : 'Resolved')
                          : (fr ? 'Actif'  : 'Active')}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── Configure alerts CTA ── */}
      <div
        className="flex items-center gap-4 px-5 py-4 rounded-[12px] flex-wrap"
        style={{
          background: 'rgba(255,255,255,0.02)',
          border: '1px solid rgba(255,255,255,0.05)',
        }}
      >
        <div className="flex-1 min-w-0">
          <p
            className="text-[13px] font-semibold"
            style={{ color: 'rgba(255,255,255,0.55)' }}
          >
            {fr ? 'Configuration des seuils d\'alerte' : 'Alert threshold configuration'}
          </p>
          <p className="text-[11px] mt-0.5" style={{ color: 'rgba(255,255,255,0.22)' }}>
            {fr
              ? 'Définissez des seuils personnalisés par zone et recevez des notifications en temps réel.'
              : 'Set custom thresholds per zone and receive real-time notifications.'}
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            disabled
            className="flex items-center gap-2 px-4 py-2 rounded-[8px] text-[11px] font-semibold"
            style={{
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(255,255,255,0.07)',
              color: 'rgba(255,255,255,0.25)',
              cursor: 'not-allowed',
            }}
          >
            <Settings style={{ width: 13, height: 13 }} />
            {fr ? 'Configurer les seuils' : 'Configure thresholds'}
          </button>
          <span
            className="inline-flex items-center px-2 py-1 rounded text-[9px] font-bold uppercase tracking-wide"
            style={{
              background: 'rgba(45,212,191,0.10)',
              color: '#2dd4bf',
              border: '1px solid rgba(45,212,191,0.22)',
            }}
          >
            Phase 2
          </span>
        </div>
      </div>

    </div>
  );
}
