import { useStore } from '../store';
import { translations, type TranslationKey } from '../i18n';

export function useTranslation() {
  const locale = useStore((s) => s.locale);

  function t(key: TranslationKey): string {
    return (translations[locale] as Record<string, string>)[key]
      ?? (translations.fr as Record<string, string>)[key]
      ?? key;
  }

  return { t, locale };
}
