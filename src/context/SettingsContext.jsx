import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { setFormatLang } from '../utils/format';

const Ctx = createContext(null);
const store = {
  get: (k, d) => { try { return localStorage.getItem(k) || d; } catch { return d; } },
  set: (k, v) => { try { localStorage.setItem(k, v); } catch {} },
};

const LANGS = [
  { code: 'uz', label: "O'zbekcha" },
  { code: 'uzc', label: 'Ўзбекча' },
  { code: 'ru', label: 'Русский' },
];

export function SettingsProvider({ children }) {
  const [theme, setTheme] = useState(() => store.get('mc_theme', 'light'));
  const [lang, setLang] = useState(() => store.get('mc_lang', 'uz'));

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', theme === 'dark');
    store.set('mc_theme', theme);
  }, [theme]);

  useEffect(() => {
    store.set('mc_lang', lang);
    document.documentElement.lang = lang === 'uzc' ? 'uz' : lang;
    setFormatLang(lang);
  }, [lang]);

  const value = useMemo(() => ({
    theme,
    lang,
    langs: LANGS,
    setTheme,
    toggleTheme: () => setTheme((t) => (t === 'dark' ? 'light' : 'dark')),
    setLang,
  }), [theme, lang]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useSettings = () => useContext(Ctx);
