import { useEffect } from 'react';
import { useStore } from '../store';

export function useKeyboardShortcuts() {
  const theme = useStore((s) => s.theme);
  const setTheme = useStore((s) => s.setTheme);
  const toggleViewOption = useStore((s) => s.toggleViewOption);
  const setShortcutsHelpOpen = useStore((s) => s.setShortcutsHelpOpen);
  const setViewOptionsOpen = useStore((s) => s.setViewOptionsOpen);
  const setSelectedLocation = useStore((s) => s.setSelectedLocation);
  const setScore = useStore((s) => s.setScore);
  const setForecasts = useStore((s) => s.setForecasts);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const active = document.activeElement;
      const isInput =
        active instanceof HTMLInputElement ||
        active instanceof HTMLTextAreaElement ||
        (active as HTMLElement)?.isContentEditable;

      // Always handle Escape
      if (e.key === 'Escape') {
        setShortcutsHelpOpen(false);
        setViewOptionsOpen(false);
        if (active instanceof HTMLInputElement) active.blur();
        return;
      }

      // ? — show shortcut help (shift+/)
      if (e.key === '?' && !isInput) {
        e.preventDefault();
        setShortcutsHelpOpen(true);
        return;
      }

      if (isInput) return;

      // / or Ctrl+K — focus search
      if (e.key === '/' || (e.ctrlKey && e.key === 'k')) {
        e.preventDefault();
        document.querySelector<HTMLInputElement>('input[type="text"]')?.focus();
        return;
      }

      // D — toggle dark mode
      if (e.key === 'd' || e.key === 'D') {
        setTheme(theme === 'dark' ? 'light' : 'dark');
        return;
      }

      // L — toggle flood risk layer
      if (e.key === 'l' || e.key === 'L') {
        toggleViewOption('showFloodRisk');
        return;
      }

      // X or Backspace — clear selected location
      if (e.key === 'x' || e.key === 'X') {
        setSelectedLocation(null);
        setScore(null);
        setForecasts([]);
        return;
      }
    };

    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [
    theme,
    setTheme,
    toggleViewOption,
    setShortcutsHelpOpen,
    setViewOptionsOpen,
    setSelectedLocation,
    setScore,
    setForecasts,
  ]);
}
