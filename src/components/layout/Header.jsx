import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MdMenu, MdLogout, MdDarkMode, MdLightMode, MdLanguage } from 'react-icons/md';
import { Select } from '../forms';
import { useAuth } from '../../context/AuthContext';
import { useSettings } from '../../context/SettingsContext';
import { useLabels } from '../../hooks/useLabels';
import LogoutConfirm from './LogoutConfirm';
import { t } from '../../utils/i18n';

export default function Header({ onMenu }) {
  const { user, logout } = useAuth();
  const { theme, toggleTheme, lang, setLang, langs } = useSettings();
  const { ROLE_LABELS } = useLabels();
  const navigate = useNavigate();
  const [asking, setAsking] = useState(false);

  return (
    <header className="glass-bar sticky top-3 z-20 mx-3 lg:mx-8 rounded-[28px]">
      <div className="h-[60px] flex items-center px-2.5 lg:pl-5 gap-3">
        <button className="icon-btn lg:!hidden" aria-label="Menu" onClick={onMenu}><MdMenu size={22} /></button>
        <div className="min-w-0">
          <div className="text-[15px] font-semibold text-stone-900 dark:text-stone-100 tracking-tight truncate">{t(lang, 'panel')}</div>
          <div className="text-xs text-stone-500 dark:text-stone-400 truncate">{t(lang, 'appName')}</div>
        </div>
        <div className="flex-1" />
        <div className="hidden sm:flex items-center gap-2">
          <Select pill icon={MdLanguage} label="Til / Язык" value={lang} onChange={(e) => setLang(e.target.value)} options={langs.map((l) => ({ value: l.code, label: l.label }))} />
          <button className="btn-ghost h-10 !px-3" title={theme === 'dark' ? t(lang, 'light') : t(lang, 'dark')} aria-label={theme === 'dark' ? t(lang, 'light') : t(lang, 'dark')} onClick={toggleTheme}>
            {theme === 'dark' ? <MdLightMode size={20} /> : <MdDarkMode size={20} />}
            <span className="hidden xl:inline text-xs font-medium">{theme === 'dark' ? t(lang, 'light') : t(lang, 'dark')}</span>
          </button>
        </div>
        <div className="hidden md:flex items-center gap-2 mr-1">
          <span className="px-3 py-1.5 rounded-full fill text-xs text-stone-500 dark:text-stone-300">{ROLE_LABELS[user.role]}</span>
        </div>
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="text-right hidden sm:block">
            <div className="text-sm font-semibold text-stone-800 dark:text-stone-100">{user.firstName}</div>
            <div className="text-xs text-stone-500 dark:text-stone-400 md:hidden">{ROLE_LABELS[user.role]}</div>
          </div>
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-brand-600 to-brand-800 text-white grid place-items-center font-semibold shadow-sm">
            {user.firstName?.[0]?.toUpperCase()}
          </div>
          <button className="icon-btn" title={t(lang, 'logout')} aria-label={t(lang, 'logout')} onClick={() => setAsking(true)}><MdLogout size={20} /></button>
        </div>
      </div>
      <LogoutConfirm open={asking} onClose={() => setAsking(false)} />
    </header>
  );
}
