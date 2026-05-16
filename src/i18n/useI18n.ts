import { useSettingsStore } from '@/stores/useSettingsStore';
import { translations } from './translations';

export function useI18n() {
  const language = useSettingsStore((s) => s.language);

  const t = (key: string): string => {
    return translations[key]?.[language] ?? key;
  };

  return { t, language };
}
