import { useStore } from '../store';
import {
  FileText, BarChart2, Calendar, Shield,
  Download, ArrowRight, Lock,
} from 'lucide-react';

// ─── Card style ─────────────────────────────────────────────────────────────
const CARD = {
  background: 'rgba(255,255,255,0.03)',
  border: '1px solid rgba(255,255,255,0.06)',
  borderRadius: 12,
  padding: 20,
};

// ─── Static data ─────────────────────────────────────────────────────────────
interface ReportTemplate {
  id: string;
  iconColor: string;
  iconBg: string;
  titleFr: string;
  titleEn: string;
  descFr: string;
  descEn: string;
  badge: string;
  disabled?: boolean;
}

const TEMPLATES: ReportTemplate[] = [
  {
    id: 'individual',
    iconColor: '#2dd4bf',
    iconBg: 'rgba(45,212,191,0.10)',
    titleFr: "Rapport d'Évaluation Individuelle",
    titleEn: 'Individual Assessment Report',
    descFr: "Rapport détaillé pour une adresse spécifique avec score, facteurs de risque, et recommandations de souscription.",
    descEn: "Detailed report for a specific address with risk score, risk factors, and underwriting recommendations.",
    badge: 'PDF',
  },
  {
    id: 'portfolio',
    iconColor: '#818cf8',
    iconBg: 'rgba(129,140,248,0.10)',
    titleFr: 'Rapport Portefeuille',
    titleEn: 'Portfolio Report',
    descFr: "Vue consolidée du portefeuille avec distribution des risques, exposition estimée, et alertes prioritaires.",
    descEn: "Consolidated portfolio view with risk distribution, estimated exposure, and priority alerts.",
    badge: 'PDF + CSV',
  },
  {
    id: 'seasonal',
    iconColor: '#f97316',
    iconBg: 'rgba(249,115,22,0.10)',
    titleFr: 'Prévisions Saisonnières',
    titleEn: 'Seasonal Forecast',
    descFr: "Analyse prédictive de la saison des pluies à venir avec recommandations de couverture et zones à surveiller.",
    descEn: "Predictive analysis of the upcoming rainy season with coverage recommendations and zones to monitor.",
    badge: 'PDF',
  },
  {
    id: 'regulatory',
    iconColor: 'rgba(255,255,255,0.28)',
    iconBg: 'rgba(255,255,255,0.05)',
    titleFr: 'Rapport Réglementaire',
    titleEn: 'Regulatory Report',
    descFr: "Rapport conforme aux exigences CRCA Sénégal pour la communication aux autorités de supervision.",
    descEn: "Report compliant with CRCA Senegal requirements for communication to supervisory authorities.",
    badge: 'Bientôt',
    disabled: true,
  },
];

interface RecentReport {
  nameFr: string;
  nameEn: string;
  date: string;
  size: string;
  type: string;
}

const RECENT_REPORTS: RecentReport[] = [
  {
    nameFr: 'Évaluation DK-2847 — Av. Bourguiba, Pikine',
    nameEn: 'Assessment DK-2847 — Av. Bourguiba, Pikine',
    date: '15 Jan 2025', size: '2.3 MB', type: 'PDF',
  },
  {
    nameFr: 'Rapport Portefeuille — Janvier 2025',
    nameEn: 'Portfolio Report — January 2025',
    date: '15 Jan 2025', size: '4.7 MB', type: 'PDF',
  },
  {
    nameFr: 'Prévisions Saisonnières — Hivernage 2025',
    nameEn: 'Seasonal Forecast — Rainy Season 2025',
    date: '14 Jan 2025', size: '1.8 MB', type: 'PDF',
  },
  {
    nameFr: 'Évaluation DK-2840 — Yoff Village, Dakar',
    nameEn: 'Assessment DK-2840 — Yoff Village, Dakar',
    date: '12 Jan 2025', size: '2.1 MB', type: 'PDF',
  },
  {
    nameFr: 'Rapport Portefeuille — Décembre 2024',
    nameEn: 'Portfolio Report — December 2024',
    date: '31 Déc 2024', size: '4.2 MB', type: 'PDF',
  },
];

// ─── Template card ───────────────────────────────────────────────────────────
function TemplateCard({
  tpl, fr,
}: { tpl: ReportTemplate; fr: boolean }) {
  const dim = tpl.disabled === true;

  const IconComponent =
    tpl.id === 'individual' ? FileText
    : tpl.id === 'portfolio' ? BarChart2
    : tpl.id === 'seasonal'  ? Calendar
    : Shield;

  return (
    <div
      className="flex flex-col gap-4 rounded-[12px] p-5"
      style={{
        background: 'rgba(255,255,255,0.03)',
        border: '1px solid rgba(255,255,255,0.06)',
        opacity: dim ? 0.5 : 1,
        transition: 'border-color 0.15s ease, background 0.15s ease',
      }}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div
          className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
          style={{ background: tpl.iconBg }}
        >
          <IconComponent
            style={{ width: 17, height: 17, color: tpl.iconColor }}
            strokeWidth={1.75}
          />
        </div>
        {/* Badge */}
        <span
          className="shrink-0 inline-flex items-center px-2 py-0.5 rounded text-[9px] font-semibold uppercase tracking-wide"
          style={{
            background: dim
              ? 'rgba(255,255,255,0.06)'
              : `${tpl.iconColor}18`,
            color: dim ? 'rgba(255,255,255,0.35)' : tpl.iconColor,
            border: `1px solid ${dim ? 'rgba(255,255,255,0.08)' : `${tpl.iconColor}28`}`,
          }}
        >
          {tpl.badge}
        </span>
      </div>

      {/* Title + description */}
      <div className="flex-1">
        <p
          className="text-[13px] font-semibold leading-snug"
          style={{ color: dim ? 'rgba(255,255,255,0.40)' : 'rgba(255,255,255,0.88)' }}
        >
          {fr ? tpl.titleFr : tpl.titleEn}
        </p>
        <p
          className="text-[11px] mt-2 leading-relaxed"
          style={{ color: 'rgba(255,255,255,0.32)' }}
        >
          {fr ? tpl.descFr : tpl.descEn}
        </p>
      </div>

      {/* Generate button */}
      <button
        disabled={dim}
        className="flex items-center justify-center gap-1.5 w-full py-2 rounded-[8px] text-[11px] font-semibold transition-all duration-150 focus-visible:outline-none"
        style={{
          background: dim
            ? 'rgba(255,255,255,0.04)'
            : `${tpl.iconColor}14`,
          border: `1px solid ${dim ? 'rgba(255,255,255,0.06)' : `${tpl.iconColor}25`}`,
          color: dim ? 'rgba(255,255,255,0.22)' : tpl.iconColor,
          cursor: dim ? 'not-allowed' : 'pointer',
        }}
      >
        {dim ? (
          <>
            <Lock style={{ width: 11, height: 11 }} />
            {fr ? 'Bientôt disponible' : 'Coming soon'}
          </>
        ) : (
          <>
            {fr ? 'Générer' : 'Generate'}
            <ArrowRight style={{ width: 11, height: 11 }} />
          </>
        )}
      </button>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// Main page
// ═══════════════════════════════════════════════════════════════════════════
export default function ReportsPage() {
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
          {fr ? 'Rapports' : 'Reports'}
        </h1>
        <p className="text-[13px] mt-1" style={{ color: 'rgba(255,255,255,0.35)' }}>
          {fr
            ? 'Générez et téléchargez vos rapports d\'évaluation et de portefeuille'
            : 'Generate and download your assessment and portfolio reports'}
        </p>
      </div>

      {/* ── Section label ── */}
      <div className="flex items-center gap-3 -mb-1">
        <p
          className="text-[11px] font-semibold uppercase"
          style={{ color: 'rgba(255,255,255,0.28)', letterSpacing: '0.12em' }}
        >
          {fr ? 'Modèles de rapports' : 'Report templates'}
        </p>
        <div className="flex-1 h-px" style={{ background: 'rgba(255,255,255,0.05)' }} />
      </div>

      {/* ── 2×2 template card grid ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {TEMPLATES.map(tpl => (
          <TemplateCard key={tpl.id} tpl={tpl} fr={fr} />
        ))}
      </div>

      {/* ── Section label ── */}
      <div className="flex items-center gap-3 mt-1">
        <p
          className="text-[11px] font-semibold uppercase"
          style={{ color: 'rgba(255,255,255,0.28)', letterSpacing: '0.12em' }}
        >
          {fr ? 'Rapports récents' : 'Recent reports'}
        </p>
        <div className="flex-1 h-px" style={{ background: 'rgba(255,255,255,0.05)' }} />
      </div>

      {/* ── Recent reports table ── */}
      <div style={CARD}>
        <div className="overflow-x-auto">
          <table style={{ borderCollapse: 'collapse', width: '100%', minWidth: 520 }}>
            <thead>
              <tr>
                {[
                  fr ? 'Rapport' : 'Report',
                  fr ? 'Date'    : 'Date',
                  fr ? 'Taille'  : 'Size',
                  fr ? 'Format'  : 'Format',
                  '',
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
              {RECENT_REPORTS.map((r, i) => (
                <tr
                  key={i}
                  style={{
                    borderBottom: i < RECENT_REPORTS.length - 1
                      ? '1px solid rgba(255,255,255,0.03)'
                      : 'none',
                  }}
                >
                  {/* Report name */}
                  <td className="py-3 pr-4">
                    <div className="flex items-center gap-2.5">
                      <div
                        className="w-7 h-7 rounded-md flex items-center justify-center shrink-0"
                        style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}
                      >
                        <FileText style={{ width: 13, height: 13, color: 'rgba(255,255,255,0.35)' }} />
                      </div>
                      <span
                        className="text-[11px] font-medium"
                        style={{ color: 'rgba(255,255,255,0.72)' }}
                      >
                        {fr ? r.nameFr : r.nameEn}
                      </span>
                    </div>
                  </td>

                  {/* Date */}
                  <td
                    className="py-3 pr-4 text-[11px] tabular-nums whitespace-nowrap"
                    style={{ color: 'rgba(255,255,255,0.35)' }}
                  >
                    {r.date}
                  </td>

                  {/* Size */}
                  <td
                    className="py-3 pr-4 text-[11px] tabular-nums whitespace-nowrap"
                    style={{ color: 'rgba(255,255,255,0.30)' }}
                  >
                    {r.size}
                  </td>

                  {/* Format */}
                  <td className="py-3 pr-4">
                    <span
                      className="inline-flex items-center px-1.5 py-0.5 rounded text-[9px] font-semibold uppercase"
                      style={{
                        background: 'rgba(45,212,191,0.08)',
                        color: '#2dd4bf',
                        border: '1px solid rgba(45,212,191,0.18)',
                        letterSpacing: '0.05em',
                      }}
                    >
                      {r.type}
                    </span>
                  </td>

                  {/* Download */}
                  <td className="py-3 text-right">
                    <button
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-[7px] text-[10px] font-medium transition-all duration-150 focus-visible:outline-none"
                      style={{
                        background: 'rgba(255,255,255,0.05)',
                        border: '1px solid rgba(255,255,255,0.08)',
                        color: 'rgba(255,255,255,0.50)',
                        cursor: 'pointer',
                      }}
                      onMouseEnter={e => {
                        e.currentTarget.style.background = 'rgba(255,255,255,0.08)';
                        e.currentTarget.style.color = '#fff';
                      }}
                      onMouseLeave={e => {
                        e.currentTarget.style.background = 'rgba(255,255,255,0.05)';
                        e.currentTarget.style.color = 'rgba(255,255,255,0.50)';
                      }}
                    >
                      <Download style={{ width: 11, height: 11 }} />
                      {fr ? 'Télécharger' : 'Download'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Footer note */}
        <p
          className="text-[10px] mt-4 pt-3"
          style={{
            color: 'rgba(255,255,255,0.18)',
            borderTop: '1px solid rgba(255,255,255,0.04)',
          }}
        >
          {fr
            ? 'Les rapports sont conservés 90 jours · Stockage chiffré AES-256'
            : 'Reports are retained for 90 days · AES-256 encrypted storage'}
        </p>
      </div>

    </div>
  );
}
