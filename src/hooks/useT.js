import { useSettings } from '../context/SettingsContext';
import { translate } from '../utils/translate';

export function useT() {
  const { lang } = useSettings();
  return (text) => translate(lang, text);
}
