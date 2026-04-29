import { useRef, useEffect, useState } from 'react';
import {
  TrendingUp,
  TrendingDown,
  Calendar,
  ChevronDown,
  ArrowRight,
  ShieldCheck,
  AlertTriangle,
  Wallet,
  BrainCircuit,
} from 'lucide-react';
import { useStore } from '../store';
import type { RiskLevel } from '../types';
import {
  KPI_SPARKLINES,
  ZONE_DATA,
  MONTHLY_DATA,
  PORTFOLIO_DATA,
  RECENT_ASSESSMENTS,
} from '../data/mockData';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import Sparkline from '../components/charts/Sparkline';
import ZoneRiskBar from '../components/charts/ZoneRiskBar';
import SeasonalArea from '../components/charts/SeasonalArea';
import PortfolioDonut from '../components/charts/PortfolioDonut';

// ─── Responsive Sparkline wrapper (ResizeObserver) ─────────────────────────
function SparklineWrapper({
  data,
  color,
  height = 44,
}: {
  data: number[];
  color: string;
  height?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(280);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new ResizeObserver(([entry]) => {
      const w = Math.floor(entry.contentRect.width);
      if (w > 0) setWidth(w);
    });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <div ref={ref} style={{ width: '100%', overflow: 'hidden', lineHeight: 0 }}>
      <Sparkline data={data} color={color} width={width} height={height} strokeWidth={1.5} />
    </div>
  );
}

// ─── Reusable card shell with hover glow ───────────────────────────────────
function DashCard({
  children,
  className = '',
  style = {},
}: {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <Card className={className} style={style}>
      {children}
    </Card>
  );
}

// ─── KPI Card ──────────────────────────────────────────────────────────────
interface KpiCardProps {
  icon: React.ReactNode;
  title: string;
  value: string;
  badge: string;
  badgeGood: boolean;
  sublabel: string;
  sublabelRight: string;
  data: number[];
  color: string;
}

function KpiCard({
  icon,
  title,
  value,
  badge,
  badgeGood,
  sublabel,
  sublabelRight,
  data,
  color,
}: KpiCardProps) {
  const [hov, setHov] = useState(false);
  const isPositive = badge.startsWith('+');

  return (
    <div
      className="rounded-[12px] p-4 flex flex-col gap-3 min-w-0"
      style={{
        background: hov ? 'rgba(255,255,255,0.045)' : 'rgba(255,255,255,0.03)',
        border: `1px solid ${hov ? 'rgba(255,255,255,0.10)' : 'rgba(255,255,255,0.06)'}`,
        transition: 'background 0.2s ease, border-color 0.2s ease',
      }}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
    >
      {/* ── Header row ── */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div
            className="shrink-0 w-6 h-6 rounded-md flex items-center justify-center"
            style={{ background: `${color}18` }}
          >
            <span style={{ color, width: 12, height: 12, display: 'flex' }}>{icon}</span>
          </div>
          <span
            className="text-[12px] font-medium leading-tight truncate"
            style={{ color: 'rgba(255,255,255,0.55)' }}
          >
            {title}
          </span>
        </div>
        {/* Trend badge */}
        <span
          className="shrink-0 inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[10px] font-semibold tabular-nums"
          style={{
            background: badgeGood ? 'rgba(52,211,153,0.12)' : 'rgba(249,115,22,0.12)',
            color: badgeGood ? '#34d399' : '#fb923c',
            border: `1px solid ${badgeGood ? 'rgba(52,211,153,0.22)' : 'rgba(249,115,22,0.22)'}`,
          }}
        >
          {isPositive ? (
            <TrendingUp style={{ width: 10, height: 10 }} />
          ) : (
            <TrendingDown style={{ width: 10, height: 10 }} />
          )}
          {badge}
        </span>
      </div>

      {/* ── Big value ── */}
      <div
        className="text-[30px] font-bold text-white tabular-nums leading-none tracking-tight"
        style={{ letterSpacing: '-0.025em' }}
      >
        {value}
      </div>

      {/* ── Full-width sparkline ── */}
      <div style={{ margin: '0 -2px' }}>
        <SparklineWrapper data={data} color={color} height={46} />
      </div>

      {/* ── Footer row ── */}
      <div className="flex items-center justify-between gap-2">
        <span
          className="text-[11px] leading-tight truncate"
          style={{ color: 'rgba(255,255,255,0.28)' }}
        >
          {sublabel}
        </span>
        <span
          className="text-[10px] tabular-nums shrink-0"
          style={{ color: 'rgba(255,255,255,0.18)' }}
        >
          {sublabelRight}
        </span>
      </div>
    </div>
  );
}

// ─── Score badge ───────────────────────────────────────────────────────────
function ScoreBadge({ score }: { score: number }) {
  return (
    <Badge variant="default" className="w-7 h-4.5 tabular-nums font-bold !py-0 !px-1">
      {score}
    </Badge>
  );
}

// ─── Risk level badge ──────────────────────────────────────────────────────
const RISK_LABELS_FR: Record<RiskLevel, string> = {
  low: 'Faible',
  moderate: 'Modéré',
  high: 'Élevé',
  extreme: 'Extrême',
};
const RISK_LABELS_EN: Record<RiskLevel, string> = {
  low: 'Low',
  moderate: 'Moderate',
  high: 'High',
  extreme: 'Extreme',
};

function RiskBadge({ risk, locale }: { risk: RiskLevel; locale: 'fr' | 'en' }) {
  const label = locale === 'fr' ? RISK_LABELS_FR[risk] : RISK_LABELS_EN[risk];
  const variantMap: Record<RiskLevel, 'low' | 'moderate' | 'high' | 'extreme'> = {
    low: 'low',
    moderate: 'moderate',
    high: 'high',
    extreme: 'extreme',
  };

  return <Badge variant={variantMap[risk]}>{label}</Badge>;
}

// ─── Premium adjustment cell ───────────────────────────────────────────────
function PremiumCell({ value }: { value: string }) {
  if (value === 'Std') {
    return (
      <span
        className="text-[11px] font-medium tabular-nums"
        style={{ color: 'rgba(255,255,255,0.22)' }}
      >
        Std
      </span>
    );
  }
  const num = parseInt(value.replace('+', '').replace('%', ''), 10);
  const color = num >= 20 ? '#ef4444' : num >= 5 ? '#f97316' : '#eab308';
  return (
    <span className="text-[11px] font-semibold tabular-nums" style={{ color }}>
      {value}
    </span>
  );
}

// ─── Action badge ──────────────────────────────────────────────────────────
const ACTION_COLORS: Record<RiskLevel, [string, string]> = {
  extreme: ['rgba(220,38,38,0.13)', '#f87171'],
  high: ['rgba(249,115,22,0.11)', '#fb923c'],
  moderate: ['rgba(234,179,8,0.10)', '#ca8a04'],
  low: ['rgba(59,130,246,0.10)', '#60a5fa'],
};

function ActionBadge({
  risk,
  fr,
  actionFr,
  actionEn,
}: {
  risk: RiskLevel;
  fr: boolean;
  actionFr: string;
  actionEn: string;
}) {
  const [bg, textColor] = ACTION_COLORS[risk];
  const text = fr ? actionFr : actionEn;
  return (
    <span
      className="inline-flex items-center px-2 py-0.5 rounded text-[9px] font-medium"
      style={{
        background: bg,
        color: textColor,
        maxWidth: 130,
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

// ─── Section label ──────────────────────────────────────────────────────────
function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p
      className="text-[11px] font-semibold uppercase tracking-widest"
      style={{ color: 'rgba(255,255,255,0.5)', letterSpacing: '0.12em' }}
    >
      {children}
    </p>
  );
}

// ─── Column header ──────────────────────────────────────────────────────────
function TH({ children }: { children: React.ReactNode }) {
  return (
    <th
      className="pb-2.5 text-left text-[9px] font-semibold uppercase tracking-widest whitespace-nowrap pr-4 last:pr-0"
      style={{
        color: 'rgba(255,255,255,0.22)',
        borderBottom: '1px solid #362d59',
        letterSpacing: '0.1em',
      }}
    >
      {children}
    </th>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// Main page
// ═══════════════════════════════════════════════════════════════════════════
export default function DashboardOverview() {
  const locale = useStore((s) => s.locale);
  const setActiveView = useStore((s) => s.setActiveView);
  const fr = locale === 'fr';

  const rows = RECENT_ASSESSMENTS.slice(0, 6);

  return (
    <div className="flex flex-col gap-5 p-5 md:p-6 lg:p-8 overflow-y-auto h-full bg-[#1f1633]">

      {/* ────────────────────────────────────────────────────────────
          PAGE HEADER
      ──────────────────────────────────────────────────────────── */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1
            className="font-semibold text-white"
            style={{ fontSize: 22, letterSpacing: '-0.025em' }}
          >
            {fr ? "Vue d'ensemble" : 'Overview'}
          </h1>
          <p
            className="text-[13px] mt-1 leading-tight"
            style={{ color: 'rgba(255,255,255,0.35)' }}
          >
            {fr
              ? "Tableau de bord · Risque inondation · Dakar, Sénégal"
              : 'Flood risk intelligence dashboard · Dakar, Senegal'}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          {/* Date badge */}
          <div
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] text-[12px] select-none"
            style={{
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(255,255,255,0.08)',
              color: 'rgba(255,255,255,0.48)',
            }}
          >
            <Calendar style={{ width: 13, height: 13, flexShrink: 0 }} />
            <span className="tabular-nums font-medium">Jan 2025</span>
          </div>
          {/* Grouped by zone dropdown */}
          <div
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] text-[12px] cursor-pointer select-none"
            style={{
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(255,255,255,0.08)',
              color: 'rgba(255,255,255,0.48)',
            }}
          >
            <span className="font-medium">
              {fr ? 'Groupé par Zone' : 'Grouped by Zone'}
            </span>
            <ChevronDown style={{ width: 13, height: 13, flexShrink: 0 }} />
          </div>
        </div>
      </div>

      {/* ────────────────────────────────────────────────────────────
          KPI CARDS  (4-col grid)
      ──────────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">

        {/* Card 1 – Properties Assessed */}
        <KpiCard
          icon={<ShieldCheck style={{ width: 12, height: 12 }} />}
          title={fr ? 'Évaluations effectuées' : 'Properties Assessed'}
          value="2,847"
          badge="+12.3%"
          badgeGood={true}
          sublabel={fr ? 'vs. 2 538 le mois dernier' : 'vs. 2,538 last month'}
          sublabelRight="Jan–Dec 2024"
          data={KPI_SPARKLINES.assessments}
          color="#2dd4bf"
        />

        {/* Card 2 – High Risk Zones */}
        <KpiCard
          icon={<AlertTriangle style={{ width: 12, height: 12 }} />}
          title={fr ? 'Zones à Risque Élevé' : 'High Risk Zones'}
          value="23.2%"
          badge="+1.1pp"
          badgeGood={false}
          sublabel={fr ? '661 biens identifiés' : '661 properties flagged'}
          sublabelRight="Jan–Dec 2024"
          data={KPI_SPARKLINES.highRisk}
          color="#f97316"
        />

        {/* Card 3 – Portfolio Exposure */}
        <KpiCard
          icon={<Wallet style={{ width: 12, height: 12 }} />}
          title={fr ? 'Exposition Portefeuille' : 'Portfolio Exposure'}
          value="XOF 2.47B"
          badge="+8.3%"
          badgeGood={false}
          sublabel={fr ? 'Équiv. 4,1 M USD' : '$4.1M USD equivalent'}
          sublabelRight="Jan–Dec 2024"
          data={KPI_SPARKLINES.exposure}
          color="#818cf8"
        />

        {/* Card 4 – AI Confidence */}
        <KpiCard
          icon={<BrainCircuit style={{ width: 12, height: 12 }} />}
          title={fr ? 'Confiance IA Moyenne' : 'Avg. AI Confidence'}
          value="87.3%"
          badge="+0.3pp"
          badgeGood={true}
          sublabel={fr ? 'Modèle v1.0 · Dakar' : 'Model v1.0 · Dakar'}
          sublabelRight="Jan–Dec 2024"
          data={KPI_SPARKLINES.confidence}
          color="#34d399"
        />
      </div>

      {/* ────────────────────────────────────────────────────────────
          ANALYSIS SECTION HEADER
      ──────────────────────────────────────────────────────────── */}
      <div className="flex items-center gap-3 mt-1">
        <SectionLabel>{fr ? 'Analyse du Risque' : 'Risk Analysis'}</SectionLabel>
        <div
          className="flex-1 h-px"
          style={{ background: 'rgba(255,255,255,0.05)' }}
        />
      </div>

      {/* ────────────────────────────────────────────────────────────
          ANALYSIS ROW  (2 equal columns)
      ──────────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 -mt-1">

        {/* Left – Zone Risk Distribution */}
        <DashCard className="p-4 md:p-5">
          <div className="mb-4">
            <p className="text-[13px] font-medium" style={{ color: 'rgba(255,255,255,0.80)' }}>
              {fr ? 'Distribution du Risque par Zone' : 'Risk Distribution by Zone'}
            </p>
            <p className="text-[11px] mt-0.5" style={{ color: 'rgba(255,255,255,0.28)' }}>
              {fr
                ? 'Score de risque IA (0–100) · 8 zones · Jan 2025'
                : 'AI risk score (0–100) · 8 zones · Jan 2025'}
            </p>
          </div>
          <ZoneRiskBar data={ZONE_DATA} locale={locale} />
        </DashCard>

        {/* Right – Flood Seasonality */}
        <DashCard className="p-4 md:p-5">
          <div className="mb-4">
            <p className="text-[13px] font-medium" style={{ color: 'rgba(255,255,255,0.80)' }}>
              {fr ? 'Saisonnalité des Inondations' : 'Flood Seasonality'}
            </p>
            <p className="text-[11px] mt-0.5" style={{ color: 'rgba(255,255,255,0.28)' }}>
              {fr
                ? 'Probabilité mensuelle de crue · Dakar 2015–2024'
                : 'Monthly flood probability · Dakar 2015–2024'}
            </p>
          </div>
          <SeasonalArea data={MONTHLY_DATA} locale={locale} height={120} />
        </DashCard>
      </div>

      {/* ────────────────────────────────────────────────────────────
          BOTTOM ROW  (2/5 donut  +  3/5 table)
      ──────────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">

        {/* Portfolio Donut  ─ 2/5 */}
        <DashCard className="lg:col-span-2 p-4 md:p-5">
          <div className="mb-5">
            <p className="text-[13px] font-medium" style={{ color: 'rgba(255,255,255,0.80)' }}>
              {fr ? 'Composition du Portefeuille' : 'Portfolio Composition'}
            </p>
            <p className="text-[11px] mt-0.5" style={{ color: 'rgba(255,255,255,0.28)' }}>
              {fr
                ? '2 847 biens assurés · Dakar'
                : '2,847 insured properties · Dakar'}
            </p>
          </div>

          <PortfolioDonut data={PORTFOLIO_DATA} locale={locale} />

          {/* Exposure hint */}
          <div
            className="mt-5 rounded-[8px] px-3 py-2.5 flex items-center justify-between"
            style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}
          >
            <span className="text-[10px]" style={{ color: 'rgba(255,255,255,0.30)' }}>
              {fr ? 'Exposition totale' : 'Total exposure'}
            </span>
            <span
              className="text-[12px] font-bold tabular-nums"
              style={{ color: '#818cf8' }}
            >
              XOF 2.47 B
            </span>
          </div>
        </DashCard>

        {/* Recent Assessments  ─ 3/5 */}
        <DashCard className="lg:col-span-3 p-4 md:p-5">
          <div className="mb-4">
            <p className="text-[13px] font-medium" style={{ color: 'rgba(255,255,255,0.80)' }}>
              {fr ? 'Évaluations Récentes' : 'Recent Assessments'}
            </p>
            <p className="text-[11px] mt-0.5" style={{ color: 'rgba(255,255,255,0.28)' }}>
              {fr
                ? 'Dernières soumissions · classées par score décroissant'
                : 'Latest submissions · sorted by descending score'}
            </p>
          </div>

          {/* Table */}
          <div className="overflow-x-auto -mx-1 px-1">
            <table
              className="w-full"
              style={{ borderCollapse: 'separate', borderSpacing: 0, minWidth: 520 }}
            >
              <thead>
                <tr>
                  <TH>ID</TH>
                  <TH>{fr ? 'Adresse' : 'Address'}</TH>
                  <TH>Score</TH>
                  <TH>{fr ? 'Niveau' : 'Level'}</TH>
                  <TH>{fr ? 'Prime' : 'Premium'}</TH>
                  <TH>{fr ? 'Action' : 'Action'}</TH>
                </tr>
              </thead>
              <tbody>
                {rows.map((item, idx) => (
                  <tr
                    key={item.id}
                    className="group"
                    style={{
                      borderBottom:
                        idx < rows.length - 1
                          ? '1px solid rgba(255,255,255,0.035)'
                          : 'none',
                    }}
                  >
                    {/* ID */}
                    <td className="py-2 pr-4">
                      <span
                        className="text-[10px] font-mono"
                        style={{ color: 'rgba(255,255,255,0.30)' }}
                      >
                        {item.id}
                      </span>
                    </td>

                    {/* Address */}
                    <td className="py-2 pr-4" style={{ maxWidth: 150 }}>
                      <div
                        className="text-[11px] truncate transition-colors duration-150 group-hover:text-white/75"
                        style={{ color: 'rgba(255,255,255,0.55)' }}
                        title={item.address}
                      >
                        {item.address}
                      </div>
                    </td>

                    {/* Score */}
                    <td className="py-2 pr-4">
                      <ScoreBadge score={item.score} />
                    </td>

                    {/* Risk level */}
                    <td className="py-2 pr-4">
                      <RiskBadge risk={item.risk} locale={locale} />
                    </td>

                    {/* Premium adj */}
                    <td className="py-2 pr-4">
                      <PremiumCell value={item.premium_adj} />
                    </td>

                    {/* Action */}
                    <td className="py-2">
                      <ActionBadge
                        risk={item.risk}
                        fr={fr}
                        actionFr={item.actionFr}
                        actionEn={item.actionEn}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Footer – view all */}
          <div className="flex items-center justify-between mt-3 pt-3 border-t border-white/5">
            <span className="text-xs tabular-nums text-white/20">
              {fr
                ? `Affichage de 6 sur ${RECENT_ASSESSMENTS.length}`
                : `Showing 6 of ${RECENT_ASSESSMENTS.length}`}
            </span>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setActiveView('portfolio')}
              className="text-white/32 hover:text-white/80"
            >
              {fr ? 'Voir tout' : 'View all'}
              <ArrowRight className="w-3.5 h-3.5 ml-1" />
            </Button>
          </div>
        </DashCard>
      </div>

      {/* Bottom breathing room */}
      <div className="h-4" />
    </div>
  );
}
