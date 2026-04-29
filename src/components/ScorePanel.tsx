import { useEffect, useState } from 'react';
import {
  X, MapPin, Navigation, AlertCircle, WifiOff,
  TrendingUp, ChevronDown, Clock, Calendar, BarChart2,
  Shield, Info,
} from 'lucide-react';
import { useStore } from '../store';
import { RISK_COLORS, SCORE_RANGES, Z } from '../types';
import ScoreGauge from './ScoreGauge';
import ForecastChart from './ForecastChart';
import AnnualForecastChart from './AnnualForecastChart';
import ExportActions from './ExportActions';
import { ScoreSkeleton } from './SkeletonPulse';
import {
  fetchScore,
  fetchForecast,
  generateAnnualForecast,
  type AnnualForecastPoint,
} from '../services/api';
import { useTranslation } from '../hooks/useTranslation';

type PanelTab = 'score' | 'forecast';

export default function ScorePanel() {
  const { t } = useTranslation();
  const selectedLocation = useStore((s) => s.selectedLocation);
  const setSelectedLocation = useStore((s) => s.setSelectedLocation);
  const score = useStore((s) => s.score);
  const setScore = useStore((s) => s.setScore);
  const forecasts = useStore((s) => s.forecasts);
  const setForecasts = useStore((s) => s.setForecasts);
  const isLoading = useStore((s) => s.isLoading);
  const setIsLoading = useStore((s) => s.setIsLoading);
  const isMockData = useStore((s) => s.isMockData);
  const error = useStore((s) => s.error);
  const locale = useStore((s) => s.locale);

  const [activeTab, setActiveTab] = useState<PanelTab>('score');
  const [breakdownOpen, setBreakdownOpen] = useState(true);
  const [annualForecast, setAnnualForecast] = useState<AnnualForecastPoint[]>([]);

  useEffect(() => { setActiveTab('score'); }, [selectedLocation]);

  useEffect(() => {
    if (!selectedLocation) return;
    let cancelled = false;
    setIsLoading(true);
    const { setIsMockData, setError } = useStore.getState();
    setError(null);

    Promise.all([
      fetchScore(selectedLocation.lat, selectedLocation.lon),
      fetchForecast(selectedLocation.lat, selectedLocation.lon),
    ]).then(([scoreResult, forecastResult]) => {
      if (cancelled) return;
      setScore(scoreResult.data);
      setForecasts(forecastResult.data);
      setIsMockData(scoreResult.isMock || forecastResult.isMock);
      setIsLoading(false);
    }).catch((err) => {
      if (cancelled) return;
      useStore.getState().setError(err instanceof Error ? err.message : 'Erreur inconnue');
      setIsLoading(false);
    });

    return () => { cancelled = true; };
  }, [selectedLocation, setScore, setForecasts, setIsLoading]);

  useEffect(() => {
    if (selectedLocation) {
      setAnnualForecast(generateAnnualForecast(selectedLocation.lat, selectedLocation.lon));
    } else {
      setAnnualForecast([]);
    }
  }, [selectedLocation]);

  const handleClose = () => {
    setSelectedLocation(null);
    setScore(null);
    setForecasts([]);
  };

  const riskLabel = score
    ? score.risk_level === 'low' ? t('risk.low')
    : score.risk_level === 'moderate' ? t('risk.moderate')
    : score.risk_level === 'high' ? t('risk.high')
    : t('risk.extreme')
    : '';

  const impactColor = (impact: string) => {
    if (impact === 'High') return '#dc2626';
    if (impact === 'Medium') return '#eab308';
    return '#3b82f6';
  };

  const confidenceLabel = score
    ? score.confidence >= 0.75 ? (locale === 'fr' ? 'Haute' : 'High')
    : score.confidence >= 0.50 ? (locale === 'fr' ? 'Moyenne' : 'Medium')
    : (locale === 'fr' ? 'Basse' : 'Low')
    : '';

  return (
    <div
      className="absolute left-4 top-4 bottom-4 w-[280px] flex flex-col rounded-2xl overflow-hidden"
      style={{
        zIndex: Z.panel,
        animation: 'panel-in 0.3s cubic-bezier(0.32, 0.72, 0, 1)',
      }}
    >
      {/* Header */}
      <div className="px-5 pt-5 pb-3" style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5 mb-1.5 flex-wrap">
              <span
                className="font-semibold uppercase tracking-widest"
                style={{ fontSize: '9px', color: 'rgba(255,255,255,0.3)', letterSpacing: '0.15em' }}
              >
                {locale === 'fr' ? 'Score de risque global' : 'Global Risk Score'}
              </span>
              {score && (
                <span
                  className="font-bold uppercase tracking-wide rounded"
                  style={{
                    fontSize: '8px',
                    padding: '2px 6px',
                    backgroundColor: `${RISK_COLORS[score.risk_level]}25`,
                    color: RISK_COLORS[score.risk_level],
                    border: `1px solid ${RISK_COLORS[score.risk_level]}40`,
                  }}
                >
                  {riskLabel}
                </span>
              )}
            </div>

            {selectedLocation ? (
              <>
                <h2
                  className="font-medium truncate"
                  style={{ fontSize: '14px', color: '#fff', letterSpacing: '-0.01em' }}
                >
                  {score?.address_normalized
                    || selectedLocation.quartier
                    || selectedLocation.name.split(',')[0]}
                </h2>
                <div className="flex items-center gap-1 mt-0.5" style={{ fontSize: '11px', color: 'rgba(255,255,255,0.3)' }}>
                  {selectedLocation.commune && <span>{selectedLocation.commune}</span>}
                  {selectedLocation.commune && selectedLocation.region && <span>·</span>}
                  {selectedLocation.region && (
                    <span style={{ color: 'rgba(255,255,255,0.5)' }}>{selectedLocation.region}</span>
                  )}
                </div>
                <div className="flex items-center gap-2 mt-1.5" style={{ fontSize: '10px', color: 'rgba(255,255,255,0.2)', fontFamily: 'monospace' }}>
                  <span className="flex items-center gap-0.5">
                    <MapPin className="w-2.5 h-2.5" />
                    {selectedLocation.lat.toFixed(4)}°N
                  </span>
                  <span className="flex items-center gap-0.5">
                    <Navigation className="w-2.5 h-2.5" />
                    {Math.abs(selectedLocation.lon).toFixed(4)}°W
                  </span>
                </div>
              </>
            ) : (
              <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.35)', marginTop: '6px', lineHeight: 1.5 }}>
                {locale === 'fr'
                  ? 'Selectionnez un lieu sur la carte'
                  : 'Select a location on the map'}
              </p>
            )}
          </div>

          {selectedLocation && (
            <button
              onClick={handleClose}
              aria-label={t('aria.closePanel')}
              className="p-1 rounded-lg transition-colors shrink-0 mt-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/20"
              style={{ color: 'rgba(255,255,255,0.3)' }}
              onMouseEnter={(e) => (e.currentTarget.style.color = 'rgba(255,255,255,0.7)')}
              onMouseLeave={(e) => (e.currentTarget.style.color = 'rgba(255,255,255,0.3)')}
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Tabs */}
        {(score || isLoading) && (
          <div
            className="flex mt-3 rounded-lg p-0.5 gap-0.5"
            style={{ background: 'rgba(255,255,255,0.04)' }}
          >
            <PanelTabButton
              active={activeTab === 'score'}
              onClick={() => setActiveTab('score')}
              label={locale === 'fr' ? 'Score' : 'Score'}
            />
            <PanelTabButton
              active={activeTab === 'forecast'}
              onClick={() => setActiveTab('forecast')}
              label={locale === 'fr' ? 'Prévisions' : 'Forecasts'}
              disabled={forecasts.length === 0 && !isLoading}
            />
          </div>
        )}
      </div>

      {/* Banners */}
      {isMockData && !isLoading && (
        <div
          className="flex items-center gap-2 px-4 py-2"
          style={{
            background: 'rgba(234,179,8,0.06)',
            borderBottom: '1px solid rgba(234,179,8,0.1)',
            color: '#ca8a04',
          }}
        >
          <WifiOff className="w-3 h-3 shrink-0" />
          <p style={{ fontSize: '10px', fontWeight: 500 }}>{t('sidebar.mockWarning')}</p>
        </div>
      )}
      {score?.warning && !isLoading && (
        <div
          className="flex items-center gap-2 px-4 py-2"
          style={{
            background: 'rgba(234,179,8,0.06)',
            borderBottom: '1px solid rgba(234,179,8,0.1)',
            color: '#ca8a04',
          }}
        >
          <Info className="w-3 h-3 shrink-0" />
          <p style={{ fontSize: '10px', fontWeight: 500 }}>{score.warning}</p>
        </div>
      )}
      {error && !isLoading && (
        <div
          className="flex items-center gap-2 px-4 py-2"
          style={{
            background: 'rgba(220,38,38,0.06)',
            borderBottom: '1px solid rgba(220,38,38,0.1)',
            color: '#ef4444',
          }}
        >
          <AlertCircle className="w-3 h-3 shrink-0" />
          <p style={{ fontSize: '10px', fontWeight: 500 }}>{error}</p>
        </div>
      )}

      {/* Main content */}
      <div className="flex-1 overflow-y-auto">
        {isLoading ? (
          <ScoreSkeleton />
        ) : score ? (
          <>
            {/* Score tab */}
            {activeTab === 'score' && (
              <div className="p-3 space-y-3">
                <ScoreGauge score={score.score} riskLevel={score.risk_level} />

                {/* Breakdown collapsible */}
                <div
                  className="rounded-xl overflow-hidden"
                  style={{
                    border: '1px solid rgba(255,255,255,0.04)',
                    background: 'rgba(255,255,255,0.02)',
                  }}
                >
                  <button
                    onClick={() => setBreakdownOpen((v) => !v)}
                    className="w-full flex items-center justify-between px-4 py-2.5 transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white/20"
                    style={{ color: 'rgba(255,255,255,0.3)' }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,0.03)')}
                    onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                    aria-expanded={breakdownOpen}
                  >
                    <span
                      className="font-semibold uppercase tracking-widest"
                      style={{ fontSize: '9px', letterSpacing: '0.15em' }}
                    >
                      {t('sidebar.scoreBreakdown')}
                    </span>
                    <ChevronDown
                      className="w-3.5 h-3.5 transition-transform"
                      style={{ transform: breakdownOpen ? 'rotate(180deg)' : 'rotate(0deg)' }}
                    />
                  </button>

                  {breakdownOpen && (
                    <div
                      className="px-3 pb-3 space-y-2.5"
                      style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}
                    >
                      <ScoreBar label={t('sidebar.historicalRisk')} value={score.historical_risk} weight="25%" index={0} />
                      <ScoreBar label={t('sidebar.structuralVuln')} value={score.structural_vulnerability} weight="35%" index={1} />
                      <ScoreBar label={t('sidebar.extremeScenario')} value={score.extreme_scenario_risk} weight="40%" index={2} />
                      <div
                        className="flex items-center gap-1.5 pt-1"
                        style={{ fontSize: '10px', color: '#475569' }}
                      >
                        <Shield className="w-3 h-3" />
                        <span>
                          {t('sidebar.confidence')} : {Math.round(score.confidence * 100)}% ({confidenceLabel})
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Explanations */}
                {score.explanations.length > 0 && (
                  <div
                    className="rounded-xl overflow-hidden"
                    style={{
                      border: '1px solid rgba(255,255,255,0.06)',
                      background: 'rgba(255,255,255,0.02)',
                    }}
                  >
                    <div
                      className="flex items-center gap-1.5 px-3 py-2"
                      style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}
                    >
                      <TrendingUp className="w-3 h-3" style={{ color: 'rgba(255,255,255,0.4)' }} />
                      <span
                        className="font-semibold uppercase tracking-widest"
                        style={{ fontSize: '9px', color: 'rgba(255,255,255,0.3)', letterSpacing: '0.15em' }}
                      >
                        {t('sidebar.explanations')}
                      </span>
                    </div>
                    <div className="px-3 py-2 space-y-2">
                      {score.explanations.map((exp, i) => (
                        <div key={i} className="flex items-start gap-2">
                          <div
                            className="w-1.5 h-1.5 rounded-full shrink-0 mt-1"
                            style={{ backgroundColor: impactColor(exp.impact) }}
                          />
                          <div className="flex-1 min-w-0">
                            <p style={{ fontSize: '10px', color: '#94a3b8', lineHeight: 1.4 }}>
                              {exp.factor}
                            </p>
                          </div>
                          <span
                            className="font-bold uppercase shrink-0"
                            style={{ fontSize: '8px', color: impactColor(exp.impact), padding: '1px 4px', border: `1px solid ${impactColor(exp.impact)}40`, borderRadius: '3px' }}
                          >
                            {exp.impact}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Decision support */}
                {score.decision_support && (
                  <div
                    className="rounded-xl overflow-hidden"
                    style={{
                      border: `1px solid ${RISK_COLORS[score.risk_level]}30`,
                      background: `${RISK_COLORS[score.risk_level]}08`,
                    }}
                  >
                    <div
                      className="flex items-center gap-1.5 px-3 py-2"
                      style={{ borderBottom: `1px solid ${RISK_COLORS[score.risk_level]}15` }}
                    >
                      <Shield className="w-3 h-3" style={{ color: RISK_COLORS[score.risk_level] }} />
                      <span
                        className="font-semibold uppercase tracking-widest"
                        style={{ fontSize: '9px', color: 'rgba(255,255,255,0.3)', letterSpacing: '0.15em' }}
                      >
                        {t('sidebar.decisionSupport')}
                      </span>
                    </div>
                    <div className="px-3 py-2.5">
                      <p style={{ fontSize: '11px', color: '#e2e8f0', fontWeight: 600, lineHeight: 1.4 }}>
                        {score.decision_support.label}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Forecast tab */}
            {activeTab === 'forecast' && (
              <div className="p-3 space-y-3">
                {forecasts.length > 0 ? (
                  <>
                    <div className="flex items-center justify-between">
                      <h3
                        className="font-bold uppercase tracking-widest"
                        style={{ fontSize: '9px', color: '#475569', letterSpacing: '0.12em' }}
                      >
                        {t('sidebar.forecast')}
                      </h3>
                      <span style={{ fontSize: '10px', color: '#475569' }}>{forecasts.length}h</span>
                    </div>
                    <ForecastChart forecasts={forecasts} currentScore={score.score} />
                    <div
                      className="pt-2 flex items-center gap-1"
                      style={{
                        borderTop: '1px solid rgba(255,255,255,0.05)',
                        fontSize: '10px',
                        color: '#475569',
                      }}
                    >
                      <Clock className="w-2.5 h-2.5" />
                      <span>
                        {new Date(score.updated_at).toLocaleString(locale === 'fr' ? 'fr-FR' : 'en-US')}
                      </span>
                    </div>
                  </>
                ) : (
                  <div className="flex flex-col items-center py-8" style={{ color: '#334155' }}>
                    <BarChart2 className="w-7 h-7 mb-2 opacity-30" />
                    <p style={{ fontSize: '12px' }}>{t('sidebar.noForecast')}</p>
                  </div>
                )}

                {/* Annual forecast */}
                {annualForecast.length > 0 && (
                  <div
                    className="rounded-xl overflow-hidden"
                    style={{
                      border: '1px solid rgba(255,255,255,0.06)',
                      background: 'rgba(255,255,255,0.02)',
                    }}
                  >
                    <div
                      className="flex items-center gap-2 px-3 py-2"
                      style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}
                    >
                      <Calendar className="w-3 h-3" style={{ color: 'rgba(255,255,255,0.4)' }} />
                      <span
                        className="font-semibold uppercase tracking-widest"
                        style={{ fontSize: '9px', color: 'rgba(255,255,255,0.3)', letterSpacing: '0.15em' }}
                      >
                        {t('forecast.annual.title')}
                      </span>
                    </div>
                    <div className="px-3 py-2">
                      <p style={{ fontSize: '9px', color: '#475569', marginBottom: '8px' }}>
                        {t('forecast.annual.subtitle')}
                      </p>
                      <AnnualForecastChart data={annualForecast} locale={locale} />
                    </div>
                  </div>
                )}
              </div>
            )}
          </>
        ) : !selectedLocation ? (
          <div className="p-3 space-y-2.5">
            <p
              className="font-semibold uppercase tracking-widest"
              style={{ fontSize: '9px', color: 'rgba(255,255,255,0.3)', letterSpacing: '0.15em', marginBottom: '14px' }}
            >
              {t('sidebar.riskLevels')}
            </p>
            {SCORE_RANGES.slice().reverse().map((range) => (
              <div key={range.level} className="flex items-center gap-2.5">
                <div
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: range.color }}
                />
                <div className="flex items-center justify-between flex-1">
                  <span style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)' }}>{range.label}</span>
                  <span style={{ fontSize: '10px', color: 'rgba(255,255,255,0.2)', fontVariantNumeric: 'tabular-nums' }}>
                    {range.min}–{range.max}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : null}
      </div>

      {/* Footer with export actions */}
      {score && (
        <div
          className="px-3 py-2 flex items-center justify-between gap-2"
          style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}
        >
          <p style={{ fontSize: '9px', color: 'rgba(255,255,255,0.2)', flex: 1, lineHeight: 1.4 }}>
            {t('sidebar.disclaimer')}
          </p>
          <ExportActions />
        </div>
      )}
    </div>
  );
}

function PanelTabButton({
  active,
  onClick,
  label,
  disabled = false,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  disabled?: boolean;
}) {
    return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="flex-1 py-1.5 rounded-md transition-all focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white/20"
      style={{
        fontSize: '10px',
        fontWeight: 600,
        letterSpacing: '0.03em',
        color: active ? '#fff' : disabled ? 'rgba(255,255,255,0.15)' : 'rgba(255,255,255,0.3)',
        background: active ? 'rgba(255,255,255,0.08)' : 'transparent',
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.4 : 1,
      }}
    >
      {label}
    </button>
  );
}

function ScoreBar({
  label,
  value,
  weight,
  index = 0,
}: {
  label: string;
  value: number;
  weight: string;
  disabled?: boolean;
  index?: number;
}) {
  const barColor = value <= 30 ? '#3b82f6'
    : value <= 55 ? '#eab308'
    : value <= 75 ? '#f97316'
    : '#dc2626';

  return (
    <div className="mt-2">
      <div className="flex items-center justify-between mb-1">
        <span style={{ fontSize: '10px', color: 'rgba(255,255,255,0.4)' }}>{label}</span>
        <div className="flex items-center gap-1.5">
          <span style={{ fontSize: '9px', color: 'rgba(255,255,255,0.2)' }}>{weight}</span>
          <span style={{ fontSize: '10px', fontWeight: 600, color: 'rgba(255,255,255,0.6)' }}>
            {Math.round(value)}
          </span>
        </div>
      </div>
      <div
        className="h-1.5 rounded-full overflow-hidden"
        style={{ background: 'rgba(255,255,255,0.06)' }}
        role="progressbar"
        aria-valuenow={Math.round(value)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label}
      >
        <div
          className="h-full rounded-full"
          style={{
            width: `${value}%`,
            backgroundColor: barColor,
            transformOrigin: 'left',
            animation: 'bar-grow 0.5s ease-out both',
            animationDelay: `${index * 120}ms`,
          }}
        />
      </div>
    </div>
  );
}
