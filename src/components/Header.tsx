import { Bell, HelpCircle, Keyboard } from 'lucide-react';
import { useStore } from '../store';
import { Z } from '../types';
import { useTranslation } from '../hooks/useTranslation';
import { resetOnboardingTour } from './OnboardingTour';

export default function Header() {
  const locale = useStore((s) => s.locale);
  const setLocale = useStore((s) => s.setLocale);
  const { t } = useTranslation();
  const setShortcutsHelpOpen = useStore((s) => s.setShortcutsHelpOpen);

  return (
    <header
      className=" flex items-center p-5 shrink-0"
      style={{
        zIndex: Z.header,
      }}
    >
      <div className="flex items-center justify-between w-full">
        <div className="flex items-center gap-3">
          <a href="/" className="flex items-center gap-2.5 no-underline">
            <img src="/logo_white.png" alt="dëkkal" className="h-7 w-auto" />
          </a>
        </div>

        <div id="search-container" className="w-full max-w-md mx-8" />

        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setLocale(locale === 'fr' ? 'en' : 'fr')}
            aria-label={t('aria.language')}
            className="flex items-center rounded-full px-3 py-1.5 text-[11px] font-semibold tracking-wide transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/20"
            style={{
              background: 'rgba(255,255,255,0.06)',
              color: 'rgba(255,255,255,0.5)',
            }}
          >
            <span style={{ color: locale === 'fr' ? '#fff' : 'rgba(255,255,255,0.3)' }}>FR</span>
            <span style={{ color: 'rgba(255,255,255,0.15)', margin: '0 3px' }}>/</span>
            <span style={{ color: locale === 'en' ? '#fff' : 'rgba(255,255,255,0.3)' }}>EN</span>
          </button>

          <div style={{ width: '1px', height: '16px', background: 'rgba(255,255,255,0.06)', margin: '0 4px' }} />

          <button
            className="p-2 rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/20"
            style={{ color: 'rgba(255,255,255,0.35)' }}
            onMouseEnter={(e) => (e.currentTarget.style.color = 'rgba(255,255,255,0.7)')}
            onMouseLeave={(e) => (e.currentTarget.style.color = 'rgba(255,255,255,0.35)')}
            aria-label="Notifications"
          >
            <Bell className="w-4 h-4" />
          </button>

          <button
            onClick={() => setShortcutsHelpOpen(true)}
            className="p-2 rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/20"
            style={{ color: 'rgba(255,255,255,0.35)' }}
            onMouseEnter={(e) => (e.currentTarget.style.color = 'rgba(255,255,255,0.7)')}
            onMouseLeave={(e) => (e.currentTarget.style.color = 'rgba(255,255,255,0.35)')}
            aria-label={t('aria.help')}
          >
            <Keyboard className="w-4 h-4" />
          </button>

          <button
            onClick={() => { resetOnboardingTour(); window.location.reload(); }}
            className="p-2 rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/20"
            style={{ color: 'rgba(255,255,255,0.35)' }}
            onMouseEnter={(e) => (e.currentTarget.style.color = 'rgba(255,255,255,0.7)')}
            onMouseLeave={(e) => (e.currentTarget.style.color = 'rgba(255,255,255,0.35)')}
            aria-label={t('aria.help')}
          >
            <HelpCircle className="w-4 h-4" />
          </button>

          <div
            className="w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold ml-1 cursor-pointer select-none"
            style={{
              background: 'rgba(255,255,255,0.1)',
              color: 'rgba(255,255,255,0.6)',
            }}
            role="button"
            tabIndex={0}
            aria-label="User profile"
          >
            S
          </div>
        </div>
      </div>
    </header>
  );
}
