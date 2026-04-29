import { useState, useRef } from "react";
import { createPortal } from "react-dom";
import {
  X,
  Printer,
  AlertTriangle,
  TrendingUp,
  MapPin,
  Calendar,
  FileText,
  Info,
} from "lucide-react";
import { useStore } from "../store";
import { Z } from "../types";
import AnnualForecastChart from "./AnnualForecastChart";
import { generateAnnualForecast } from "../services/api";
import { useTranslation } from "../hooks/useTranslation";

let reportCounter = 0;
function nextReportId() {
  reportCounter += 1;
  return `DK-${new Date().getFullYear()}-${String(reportCounter).padStart(5, "0")}`;
}

interface Props {
  onClose: () => void;
}

function ScoreBar({
  label,
  value,
  description,
  index,
}: {
  label: string;
  value: number;
  description: string;
  index: number;
}) {
  const color =
    value <= 30
      ? "#3b82f6"
      : value <= 55
        ? "#eab308"
        : value <= 75
          ? "#f97316"
          : "#dc2626";
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-[var(--text-primary)]">
          {label}
        </span>
        <span className="text-sm font-bold tabular-nums" style={{ color }}>
          {Math.round(value)}/100
        </span>
      </div>
      <div
        className="h-2 bg-[var(--bg-muted)] rounded-full overflow-hidden"
        role="progressbar"
        aria-valuenow={Math.round(value)}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className="h-full rounded-full transition-all"
          style={{
            width: `${value}%`,
            backgroundColor: color,
            animationDelay: `${index * 100}ms`,
          }}
        />
      </div>
      <p className="text-[11px] text-[var(--text-tertiary)] leading-relaxed">
        {description}
      </p>
    </div>
  );
}

export default function ReportModal({ onClose }: Props) {
  const { t, locale } = useTranslation();
  const selectedLocation = useStore((s) => s.selectedLocation);
  const score = useStore((s) => s.score);
  const isMockData = useStore((s) => s.isMockData);
  const dialogRef = useRef<HTMLDivElement>(null);

  const annualForecast = selectedLocation
    ? generateAnnualForecast(selectedLocation.lat, selectedLocation.lon)
    : [];

  const [reportId] = useState(nextReportId);
  const reportDate = new Date().toLocaleDateString(
    locale === "fr" ? "fr-FR" : "en-US",
    {
      year: "numeric",
      month: "long",
      day: "numeric",
    },
  );

  // Derived from score — guard against null
  const riskColor = score
    ? score.risk_level === "low"
      ? "#3b82f6"
      : score.risk_level === "moderate"
        ? "#eab308"
        : score.risk_level === "high"
          ? "#f97316"
          : "#dc2626"
    : "#3b82f6";

  const riskLabel = score
    ? score.risk_level === "low"
      ? locale === "fr"
        ? "Normal"
        : "Low"
      : score.risk_level === "moderate"
        ? locale === "fr"
          ? "Modéré"
          : "Moderate"
        : score.risk_level === "high"
          ? locale === "fr"
            ? "Élevé"
            : "High"
          : locale === "fr"
            ? "Extrême"
            : "Extreme"
    : "";

  const recommendation = score ? (score.decision_support?.label ?? "") : "";

  const currentMonth = new Date().getMonth();
  const isHivernage = currentMonth >= 5 && currentMonth <= 9;
  const seasonLabel = isHivernage
    ? t("report.season.rainy")
    : t("report.season.dry");
  const seasonIcon = isHivernage ? "🌧️" : "☀️";

  if (!score || !selectedLocation) return null;

  return createPortal(
    <>
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-sm"
        style={{ zIndex: Z.modal - 1 }}
        onClick={onClose}
        aria-hidden="true"
      />

      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="report-title"
        className="fixed inset-4 md:inset-8 lg:inset-12 bg-[var(--bg-base)] rounded-2xl shadow-2xl flex flex-col overflow-hidden"
        style={{ zIndex: Z.modal }}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--border-light)] bg-[var(--bg-surface)] print:bg-white shrink-0">
          <div className="flex items-center gap-3">
            <FileText className="w-5 h-5 text-blue-500 print:hidden" />
            <div>
              <h1
                id="report-title"
                className="text-base font-bold text-[var(--text-primary)]"
              >
                {t("report.title")}
              </h1>
              <p className="text-[11px] text-[var(--text-tertiary)] mt-0.5">
                {t("report.id")} : {reportId} — {reportDate}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 print:hidden">
            <button
              onClick={() => window.print()}
              aria-label={t("report.print")}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-[var(--border)] hover:bg-[var(--bg-muted)] transition-colors focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none"
            >
              <Printer className="w-3.5 h-3.5" />
              {t("report.print")}
            </button>
            <button
              onClick={onClose}
              aria-label={t("report.close")}
              className="p-1.5 rounded-lg hover:bg-[var(--bg-muted)] text-[var(--text-tertiary)] transition-colors focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div
          className="flex-1 overflow-y-auto p-6 space-y-6 print:overflow-visible"
          id="report-content"
        >
          {isMockData && (
            <div className="flex items-start gap-2 px-4 py-3 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700 rounded-lg text-amber-700 dark:text-amber-400 print:hidden">
              <Info className="w-4 h-4 shrink-0 mt-0.5" />
              <p className="text-xs">{t("report.mockNote")}</p>
            </div>
          )}

          <section aria-labelledby="section-summary">
            <h2
              id="section-summary"
              className="text-sm font-bold text-[var(--text-primary)] uppercase tracking-wider mb-3 flex items-center gap-2"
            >
              <AlertTriangle className="w-4 h-4" style={{ color: riskColor }} />
              {t("report.executiveSummary")}
            </h2>
            <div className="bg-[var(--bg-surface)] border border-[var(--border-light)] rounded-xl p-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="flex flex-col items-center justify-center py-2">
                <div
                  className="w-20 h-20 rounded-full flex items-center justify-center text-3xl font-black text-white shadow-lg mb-2"
                  style={{ backgroundColor: riskColor }}
                  role="img"
                  aria-label={`${locale === "fr" ? "Score de risque" : "Risk score"}: ${score.score} sur 100`}
                >
                  {score.score}
                </div>
                <span
                  className="text-xs font-bold uppercase tracking-wide"
                  style={{ color: riskColor }}
                >
                  {riskLabel}
                </span>
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-1.5 text-sm font-semibold text-[var(--text-primary)]">
                  <MapPin className="w-3.5 h-3.5 text-blue-500" />
                  {score.address_normalized ||
                    selectedLocation.quartier ||
                    selectedLocation.name.split(",")[0]}
                </div>
                {selectedLocation.commune && (
                  <p className="text-xs text-[var(--text-secondary)]">
                    {selectedLocation.commune}
                  </p>
                )}
                {selectedLocation.region && (
                  <p className="text-xs text-blue-500 font-medium">
                    {selectedLocation.region}
                  </p>
                )}
                <p className="text-[10px] text-[var(--text-tertiary)] font-mono">
                  {selectedLocation.lat.toFixed(4)}°N,{" "}
                  {Math.abs(selectedLocation.lon).toFixed(4)}°W
                </p>
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm text-[var(--text-secondary)]">
                  <span className="text-base">{seasonIcon}</span>
                  <span className="font-medium">{seasonLabel}</span>
                </div>
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                  {recommendation}
                </p>
                <div className="flex items-center gap-1 text-[10px] text-[var(--text-tertiary)]">
                  <span>{t("sidebar.confidence")}:</span>
                  <span
                    className="font-bold"
                    style={{
                      color:
                        score.confidence >= 0.75
                          ? "#22c55e"
                          : score.confidence >= 0.5
                            ? "#eab308"
                            : "#dc2626",
                    }}
                  >
                    {Math.round(score.confidence * 100)}%
                  </span>
                </div>
              </div>
            </div>
          </section>

          <section aria-labelledby="section-breakdown">
            <h2
              id="section-breakdown"
              className="text-sm font-bold text-[var(--text-primary)] uppercase tracking-wider mb-3 flex items-center gap-2"
            >
              <TrendingUp className="w-4 h-4 text-[var(--text-tertiary)]" />
              {t("report.breakdown")}
            </h2>
            <div className="bg-[var(--bg-surface)] border border-[var(--border-light)] rounded-xl p-4 space-y-5">
              <ScoreBar
                label={`${locale === "fr" ? "Risque historique" : "Historical Risk"} (25%)`}
                value={score.historical_risk}
                description={t("report.historical.desc")}
                index={0}
              />
              <ScoreBar
                label={`${locale === "fr" ? "Vulnérabilité structurelle" : "Structural Vulnerability"} (35%)`}
                value={score.structural_vulnerability}
                description={t("report.structural.desc")}
                index={1}
              />
              <ScoreBar
                label={`${locale === "fr" ? "Scénario extrême" : "Extreme Scenario"} (40%)`}
                value={score.extreme_scenario_risk}
                description={t("report.extreme.desc")}
                index={2}
              />
            </div>
          </section>

          {score.explanations.length > 0 && (
            <section aria-labelledby="section-factors">
              <h2
                id="section-factors"
                className="text-sm font-bold text-[var(--text-primary)] uppercase tracking-wider mb-3"
              >
                {t("sidebar.explanations")}
              </h2>
              <div className="bg-[var(--bg-surface)] border border-[var(--border-light)] rounded-xl p-4 space-y-3">
                {score.explanations.map((exp, i) => {
                  const impactColor =
                    exp.impact === "High"
                      ? "#dc2626"
                      : exp.impact === "Medium"
                        ? "#eab308"
                        : "#3b82f6";
                  return (
                    <div key={i} className="flex items-start gap-3">
                      <div
                        className="w-2 h-2 rounded-full shrink-0 mt-1.5"
                        style={{ backgroundColor: impactColor }}
                      />
                      <p className="text-sm text-[var(--text-secondary)] leading-relaxed flex-1">
                        {exp.factor}
                      </p>
                      <span
                        className="text-xs font-bold uppercase shrink-0 px-2 py-0.5 rounded"
                        style={{
                          color: impactColor,
                          border: `1px solid ${impactColor}40`,
                        }}
                      >
                        {exp.impact}
                      </span>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {annualForecast.length > 0 && (
            <section aria-labelledby="section-annual">
              <h2
                id="section-annual"
                className="text-sm font-bold text-[var(--text-primary)] uppercase tracking-wider mb-3 flex items-center gap-2"
              >
                <Calendar className="w-4 h-4 text-blue-500" />
                {t("forecast.annual.title")}
              </h2>
              <div className="bg-[var(--bg-surface)] border border-[var(--border-light)] rounded-xl p-4">
                <p className="text-[11px] text-[var(--text-tertiary)] mb-3">
                  {t("forecast.annual.subtitle")}
                </p>
                <AnnualForecastChart data={annualForecast} locale={locale} />
              </div>
            </section>
          )}

          <section aria-labelledby="section-history">
            <h2
              id="section-history"
              className="text-sm font-bold text-[var(--text-primary)] uppercase tracking-wider mb-3"
            >
              {t("report.history")}
            </h2>
            <div className="bg-[var(--bg-surface)] border border-[var(--border-light)] rounded-xl p-4">
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                {t("report.history.text")}
              </p>
            </div>
          </section>

          <section aria-labelledby="section-reco">
            <h2
              id="section-reco"
              className="text-sm font-bold text-[var(--text-primary)] uppercase tracking-wider mb-3"
            >
              {t("report.recommendations")}
            </h2>
            <div
              className="border-l-4 rounded-r-xl p-4 bg-[var(--bg-surface)]"
              style={{ borderColor: riskColor }}
            >
              <div className="flex items-center gap-2 mb-2">
                <span
                  className="px-2 py-0.5 rounded text-xs font-bold text-white"
                  style={{ backgroundColor: riskColor }}
                >
                  {riskLabel}
                </span>
              </div>
              <p className="text-sm text-[var(--text-primary)] leading-relaxed font-medium">
                {recommendation}
              </p>
            </div>
          </section>
        </div>
      </div>
    </>,
    document.body,
  );
}
