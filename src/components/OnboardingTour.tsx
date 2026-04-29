import { useEffect, useState, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X, ChevronRight, ChevronLeft } from 'lucide-react';
import { useStore } from '../store';
import { Z } from '../types';

const STORAGE_KEY = 'floodsense_onboarding_done';

interface Step {
  target: string; // CSS selector
  titleFr: string;
  titleEn: string;
  descFr: string;
  descEn: string;
  position: 'bottom' | 'right' | 'left' | 'top' | 'center';
}

const STEPS: Step[] = [
  {
    target: '#search-container input',
    titleFr: 'Rechercher un lieu',
    titleEn: 'Search a location',
    descFr: 'Tapez le nom d\'un quartier, d\'une commune ou d\'une ville au Sénégal pour voir son score de risque d\'inondation.',
    descEn: 'Type the name of a neighborhood, commune, or city in Senegal to view its flood risk score.',
    position: 'bottom',
  },
  {
    target: '.maplibregl-map',
    titleFr: 'Carte des risques',
    titleEn: 'Risk map',
    descFr: 'La carte affiche les zones à risque. Plus la couleur tend vers le rouge, plus le risque est élevé. Cliquez n\'importe où pour analyser une zone.',
    descEn: 'The map shows risk zones. The closer the color is to red, the higher the risk. Click anywhere to analyze an area.',
    position: 'center',
  },
  {
    target: '[class*="w-[380px]"]',
    titleFr: 'Score de risque',
    titleEn: 'Risk score',
    descFr: 'Le panneau latéral affiche le score de risque composite (0–100) avec ses composantes : susceptibilité terrain, risque dynamique et facteurs locaux.',
    descEn: 'The side panel shows the composite risk score (0–100) with its components: terrain susceptibility, dynamic risk, and local factors.',
    position: 'center',
  },
  {
    target: 'button:has(.lucide-layers)',
    titleFr: 'Options d\'affichage',
    titleEn: 'Display options',
    descFr: 'Activez ou désactivez les couches : risque d\'inondation, inondations urbaines, événements significatifs.',
    descEn: 'Toggle layers: flood risk, urban flash floods, significant events.',
    position: 'left',
  },
  {
    target: 'button[aria-label*="theme"], button[aria-label*="Theme"]',
    titleFr: 'Mode sombre',
    titleEn: 'Dark mode',
    descFr: 'Basculez entre le mode clair et sombre. Raccourci clavier : D.',
    descEn: 'Switch between light and dark mode. Keyboard shortcut: D.',
    position: 'bottom',
  },
  {
    target: 'button[aria-label*="shortcut"], button[aria-label*="Shortcut"], button[aria-label*="Raccourci"], button[aria-label*="raccourci"]',
    titleFr: 'Raccourcis clavier',
    titleEn: 'Keyboard shortcuts',
    descFr: 'Appuyez sur ? pour voir tous les raccourcis : / pour la recherche, D pour le thème, L pour les couches, Echap pour fermer.',
    descEn: 'Press ? to see all shortcuts: / for search, D for theme, L for layers, Esc to close.',
    position: 'bottom',
  },
];

interface SpotlightRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

export default function OnboardingTour() {
  const locale = useStore((s) => s.locale);
  const [step, setStep] = useState(0);
  const [visible, setVisible] = useState(false);
  const [spotRect, setSpotRect] = useState<SpotlightRect | null>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!localStorage.getItem(STORAGE_KEY)) {
      // Small delay so map/UI has time to render
      const timer = setTimeout(() => setVisible(true), 1200);
      return () => clearTimeout(timer);
    }
  }, []);

  useEffect(() => {
    if (!visible) return;
    updateSpot();
  }, [visible, step]);

  function updateSpot() {
    const currentStep = STEPS[step];
    const el = document.querySelector(currentStep.target);
    if (!el) {
      setSpotRect(null);
      return;
    }
    const r = el.getBoundingClientRect();
    const PAD = 8;
    setSpotRect({
      top: r.top - PAD,
      left: r.left - PAD,
      width: r.width + PAD * 2,
      height: r.height + PAD * 2,
    });
  }

  function dismiss() {
    setVisible(false);
    localStorage.setItem(STORAGE_KEY, '1');
  }

  function next() {
    if (step < STEPS.length - 1) {
      setStep((s) => s + 1);
    } else {
      dismiss();
    }
  }

  function prev() {
    if (step > 0) setStep((s) => s - 1);
  }

  if (!visible) return null;

  const current = STEPS[step];
  const title = locale === 'fr' ? current.titleFr : current.titleEn;
  const desc = locale === 'fr' ? current.descFr : current.descEn;
  const isLast = step === STEPS.length - 1;

  // Tooltip position relative to spotlight
  const getTooltipStyle = (): React.CSSProperties => {
    const CENTERED: React.CSSProperties = { top: '50%', left: '50%', transform: 'translate(-50%, -50%)', minWidth: 280, maxWidth: 320 };
    if (!spotRect || current.position === 'center') return CENTERED;
    const GAP = 12;
    const W = 300; // approx tooltip width
    switch (current.position) {
      case 'bottom': {
        const left = Math.min(spotRect.left, window.innerWidth - W - 16);
        return { top: spotRect.top + spotRect.height + GAP, left: Math.max(8, left), minWidth: 280, maxWidth: 320 };
      }
      case 'right': {
        const left = spotRect.left + spotRect.width + GAP;
        if (left + W > window.innerWidth) return CENTERED;
        return { top: Math.max(8, spotRect.top), left, minWidth: 280, maxWidth: 320 };
      }
      case 'left': {
        const right = window.innerWidth - spotRect.left + GAP;
        if (right + W > window.innerWidth) return CENTERED;
        return { top: Math.max(8, spotRect.top), right, minWidth: 280, maxWidth: 320 };
      }
      case 'top': {
        const bottom = window.innerHeight - spotRect.top + GAP;
        const left = Math.min(spotRect.left, window.innerWidth - W - 16);
        return { bottom, left: Math.max(8, left), minWidth: 280, maxWidth: 320 };
      }
    }
  };

  return createPortal(
    <div style={{ position: 'fixed', inset: 0, zIndex: Z.modal + 10 }}>
      {/* Dark overlay with cutout */}
      <svg
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <mask id="tour-mask">
            <rect x="0" y="0" width="100%" height="100%" fill="white" />
            {spotRect && (
              <rect
                x={spotRect.left}
                y={spotRect.top}
                width={spotRect.width}
                height={spotRect.height}
                rx="8"
                fill="black"
              />
            )}
          </mask>
        </defs>
        <rect
          x="0" y="0" width="100%" height="100%"
          fill="rgba(0,0,0,0.55)"
          mask="url(#tour-mask)"
        />
      </svg>

      {/* Tooltip card */}
      <div
        ref={tooltipRef}
        style={{ position: 'fixed', ...getTooltipStyle(), zIndex: Z.modal + 20, animation: 'panel-in 0.2s ease-out' }}
        className="bg-[var(--bg-base)] rounded-xl shadow-2xl border border-[var(--border)] overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 pt-3 pb-2 border-b border-[var(--border-light)]">
          <div className="flex items-center gap-2">
            {/* Step dots */}
            <div className="flex gap-1">
              {STEPS.map((_, i) => (
                <div
                  key={i}
                  className="h-1.5 rounded-full transition-all"
                  style={{ width: i === step ? 16 : 6, backgroundColor: i === step ? '#2563eb' : '#d1d5db' }}
                />
              ))}
            </div>
            <span className="text-[10px] text-[var(--text-tertiary)]">{step + 1}/{STEPS.length}</span>
          </div>
          <button
            onClick={dismiss}
            aria-label={locale === 'fr' ? 'Fermer la visite guidée' : 'Close tour'}
            className="p-1 rounded-full hover:bg-[var(--bg-muted)] text-[var(--text-tertiary)] transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Content */}
        <div className="px-4 py-3">
          <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-1">{title}</h3>
          <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{desc}</p>
        </div>

        {/* Footer nav */}
        <div className="flex items-center justify-between px-4 pb-3">
          <button
            onClick={dismiss}
            className="text-xs text-[var(--text-tertiary)] hover:text-[var(--text-primary)] transition-colors"
          >
            {locale === 'fr' ? 'Passer' : 'Skip'}
          </button>
          <div className="flex gap-2">
            {step > 0 && (
              <button
                onClick={prev}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-muted)] transition-colors border border-[var(--border)]"
              >
                <ChevronLeft className="w-3 h-3" />
                {locale === 'fr' ? 'Préc.' : 'Prev'}
              </button>
            )}
            <button
              onClick={next}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium bg-blue-600 text-white hover:bg-blue-700 transition-colors"
            >
              {isLast ? (locale === 'fr' ? 'Terminer' : 'Done') : (locale === 'fr' ? 'Suivant' : 'Next')}
              {!isLast && <ChevronRight className="w-3 h-3" />}
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}

// Allow re-triggering the tour from anywhere (e.g., Help button)
export function resetOnboardingTour() {
  localStorage.removeItem(STORAGE_KEY);
}
