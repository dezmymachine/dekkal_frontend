import { Download, Printer, Copy, Check, FileText } from 'lucide-react';
import { useState } from 'react';
import { useStore } from '../store';
import { RISK_LABELS } from '../types';
import { useTranslation } from '../hooks/useTranslation';
import ReportModal from './ReportModal';

export default function ExportActions() {
  const { t, locale } = useTranslation();
  const selectedLocation = useStore((s) => s.selectedLocation);
  const score = useStore((s) => s.score);
  const forecasts = useStore((s) => s.forecasts);
  const addToast = useStore((s) => s.addToast);
  const [copied, setCopied] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);

  if (!score || !selectedLocation) return null;

  const exportCSV = () => {
    const headers = ['Lieu', 'Latitude', 'Longitude', 'Score', 'Niveau', 'Risque historique', 'Vulnerabilite struct.', 'Scenario extreme', 'Confiance', 'Mis a jour'];
    const row = [
      selectedLocation.name,
      selectedLocation.lat.toFixed(6),
      selectedLocation.lon.toFixed(6),
      score.score,
      RISK_LABELS[score.risk_level],
      score.historical_risk.toFixed(1),
      score.structural_vulnerability.toFixed(1),
      score.extreme_scenario_risk.toFixed(1),
      `${Math.round(score.confidence * 100)}%`,
      new Date(score.updated_at).toISOString(),
    ];

    let csv = headers.join(',') + '\n' + row.join(',');

    if (score.explanations.length > 0) {
      csv += '\n\n' + (locale === 'fr' ? 'Facteurs' : 'Factors') + '\n';
      csv += 'Facteur,Impact\n';
      score.explanations.forEach((exp) => {
        csv += `"${exp.factor}",${exp.impact}\n`;
      });
    }

    if (forecasts.length > 0) {
      csv += '\n\n' + locale === 'fr' ? 'Previsions' : 'Forecasts' + '\n';
      csv += 'Horizon,Score,Timestamp\n';
      forecasts.forEach((f) => {
        csv += `${f.horizon},${f.score},${f.timestamp}\n`;
      });
    }

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dekkal_${selectedLocation.name.replace(/[^a-z0-9]/gi, '_')}_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    addToast({ type: 'success', message: locale === 'fr' ? 'Export CSV téléchargé' : 'CSV export downloaded' });
  };

  const exportPDF = () => {
    window.print();
  };

  const copyToClipboard = () => {
    const text = [
      `Dekkal — ${selectedLocation.name}`,
      `${locale === 'fr' ? 'Score de risque' : 'Risk score'}: ${score.score}/100 (${RISK_LABELS[score.risk_level]})`,
      `${locale === 'fr' ? 'Risque historique' : 'Historical risk'}: ${score.historical_risk.toFixed(1)}`,
      `${locale === 'fr' ? 'Vulnérabilité structurelle' : 'Structural vulnerability'}: ${score.structural_vulnerability.toFixed(1)}`,
      `${locale === 'fr' ? 'Scénario extrême' : 'Extreme scenario'}: ${score.extreme_scenario_risk.toFixed(1)}`,
      `${locale === 'fr' ? 'Confiance' : 'Confidence'}: ${Math.round(score.confidence * 100)}%`,
      `${locale === 'fr' ? 'Recommandation' : 'Recommendation'}: ${score.decision_support.label}`,
      `${locale === 'fr' ? 'Coordonnées' : 'Coordinates'}: ${selectedLocation.lat.toFixed(4)}°N, ${Math.abs(selectedLocation.lon).toFixed(4)}°W`,
    ].filter(Boolean).join('\n');

    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      addToast({ type: 'success', message: locale === 'fr' ? 'Copié dans le presse-papiers' : 'Copied to clipboard' });
      setTimeout(() => setCopied(false), 2000);
    }).catch(() => {
      addToast({ type: 'error', message: locale === 'fr' ? 'Impossible de copier' : 'Could not copy' });
    });
  };

  return (
    <>
      <div className="flex items-center gap-1">
        <ActionButton
          onClick={() => setReportOpen(true)}
          icon={<FileText className="w-3.5 h-3.5" />}
          label={t('export.report')}
          tooltip={locale === 'fr' ? 'Rapport complet' : 'Full report'}
          aria-label={locale === 'fr' ? 'Ouvrir le rapport détaillé' : 'Open detailed report'}
        />
        <ActionButton
          onClick={exportCSV}
          icon={<Download className="w-3.5 h-3.5" />}
          label="CSV"
          tooltip={locale === 'fr' ? 'Exporter en CSV' : 'Export as CSV'}
          aria-label={locale === 'fr' ? 'Télécharger rapport CSV' : 'Download CSV report'}
        />
        <ActionButton
          onClick={exportPDF}
          icon={<Printer className="w-3.5 h-3.5" />}
          label="PDF"
          tooltip={locale === 'fr' ? 'Imprimer / PDF' : 'Print / PDF'}
          aria-label={locale === 'fr' ? 'Imprimer ou exporter en PDF' : 'Print or export as PDF'}
        />
        <ActionButton
          onClick={copyToClipboard}
          icon={copied ? <Check className="w-3.5 h-3.5 text-green-500" /> : <Copy className="w-3.5 h-3.5" />}
          label={t('export.copy')}
          tooltip={locale === 'fr' ? 'Copier le résumé' : 'Copy summary'}
          aria-label={locale === 'fr' ? 'Copier le résumé dans le presse-papiers' : 'Copy summary to clipboard'}
        />
      </div>
      {reportOpen && <ReportModal onClose={() => setReportOpen(false)} />}
    </>
  );
}

function ActionButton({
  onClick,
  icon,
  label,
  tooltip,
  'aria-label': ariaLabel,
}: {
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
  tooltip: string;
  'aria-label'?: string;
}) {
  return (
    <button
      onClick={onClick}
      data-tooltip={tooltip}
      aria-label={ariaLabel || label}
      className="flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-muted)] transition-colors focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none"
    >
      {icon}
      {label}
    </button>
  );
}
