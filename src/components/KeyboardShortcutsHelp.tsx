import { X, Keyboard } from 'lucide-react';
import { useStore } from '../store';
import { Z } from '../types';
import { useTranslation } from '../hooks/useTranslation';

const SHORTCUTS = [
  { keys: ['/', 'Ctrl K'], description: { fr: 'Focuser la recherche', en: 'Focus search' } },
  { keys: ['D'],           description: { fr: 'Basculer mode sombre', en: 'Toggle dark mode' } },
  { keys: ['L'],           description: { fr: 'Afficher/masquer les risques', en: 'Toggle flood risk layer' } },
  { keys: ['X'],           description: { fr: 'Effacer la selection', en: 'Clear selection' } },
  { keys: ['Esc'],         description: { fr: 'Fermer les panneaux', en: 'Close panels' } },
  { keys: ['?'],           description: { fr: 'Cette aide', en: 'This help' } },
];

export default function KeyboardShortcutsHelp() {
  const open = useStore((s) => s.shortcutsHelpOpen);
  const setOpen = useStore((s) => s.setShortcutsHelpOpen);
  const { locale } = useTranslation();

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4"
      style={{ zIndex: Z.modal }}
      onClick={() => setOpen(false)}
    >
      <div
        className="bg-[var(--bg-base)] rounded-xl shadow-2xl w-full max-w-sm overflow-hidden"
        style={{ animation: 'panel-in 0.15s ease-out' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--border-light)]">
          <div className="flex items-center gap-2">
            <Keyboard className="w-4 h-4 text-[var(--text-secondary)]" />
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">
              {locale === 'fr' ? 'Raccourcis clavier' : 'Keyboard shortcuts'}
            </h2>
          </div>
          <button
            onClick={() => setOpen(false)}
            aria-label="Fermer"
            className="p-1 rounded-full hover:bg-[var(--bg-muted)] text-[var(--text-tertiary)] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Shortcuts list */}
        <div className="p-4 space-y-2">
          {SHORTCUTS.map((s, i) => (
            <div key={i} className="flex items-center justify-between py-1.5">
              <span className="text-sm text-[var(--text-secondary)]">
                {s.description[locale]}
              </span>
              <div className="flex items-center gap-1">
                {s.keys.map((key) => (
                  <kbd
                    key={key}
                    className="px-2 py-0.5 text-[11px] font-mono font-medium rounded border border-[var(--border)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
                  >
                    {key}
                  </kbd>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="px-5 py-3 bg-[var(--bg-surface)] border-t border-[var(--border-light)]">
          <p className="text-[11px] text-[var(--text-tertiary)]">
            {locale === 'fr' ? 'Appuyez sur ? pour afficher/masquer' : 'Press ? to show/hide'}
          </p>
        </div>
      </div>
    </div>
  );
}
