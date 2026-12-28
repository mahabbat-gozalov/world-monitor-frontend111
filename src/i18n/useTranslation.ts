import { useMonitorStore } from '../store/useMonitorStore';
import { translations } from './translations';

export function useTranslation() {
  const language = useMonitorStore((s) => s.language);
  const setLanguage = useMonitorStore((s) => s.setLanguage);
  return {
    t: translations[language],
    language,
    setLanguage,
  };
}
