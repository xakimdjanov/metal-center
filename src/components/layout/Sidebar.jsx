import { NavLink } from 'react-router-dom';
import { MdDashboard, MdInventory2, MdCategory, MdMoveToInbox, MdPointOfSale, MdReceiptLong, MdAssessment, MdPeople, MdHistory, MdPayments, MdClose, MdDarkMode, MdLightMode, MdLanguage } from 'react-icons/md';
import { Select } from '../forms';
import { useAuth } from '../../context/AuthContext';
import { useSettings } from '../../context/SettingsContext';
import { ROLES } from '../../utils/constants';
import { t } from '../../utils/i18n';

const { ADMIN, WORKER, ACCOUNTANT } = ROLES;
const ALL = [ADMIN, WORKER, ACCOUNTANT];

export const NAV = [
  { to: '/', key: 'dashboard', icon: MdDashboard, roles: ALL, end: true },
  { to: '/inventory', key: 'inventory', icon: MdInventory2, roles: ALL },
  { to: '/purchases', key: 'purchases', icon: MdMoveToInbox, roles: ALL },
  { to: '/sales', key: 'sales', icon: MdPointOfSale, roles: ALL },
  { to: '/expenses', key: 'expenses', icon: MdReceiptLong, roles: ALL },
  { to: '/salaries', key: 'salaries', icon: MdPayments, roles: [ADMIN, ACCOUNTANT] },
  { to: '/metals', key: 'metals', icon: MdCategory, roles: [ADMIN, ACCOUNTANT] },
  { to: '/reports', key: 'reports', icon: MdAssessment, roles: [ADMIN, ACCOUNTANT] },
  { to: '/audit', key: 'audit', icon: MdHistory, roles: [ADMIN, ACCOUNTANT] },
  { to: '/users', key: 'users', icon: MdPeople, roles: [ADMIN] },
];

export default function Sidebar({ open, onClose }) {
  const { user } = useAuth();
  const { lang, theme, toggleTheme, setLang, langs } = useSettings();
  const items = NAV.filter((n) => n.roles.includes(user.role));
  return (
    <>
      {open && <div className="fixed inset-0 z-30 fade-in bg-black/25 lg:hidden" onClick={onClose} />}
      <aside className={`glass-bar fixed z-40 inset-y-3 left-3 w-[272px] rounded-[32px] overflow-hidden flex flex-col transition-transform duration-300 ease-out lg:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-[110%]'}`}>
        <div className="flex items-center gap-3 px-5 h-[72px]">
          <div className="w-10 h-10 rounded-2xl bg-brand-50 dark:bg-brand-900/30 border border-brand-100 dark:border-brand-800/40 grid place-items-center">
            <img src="/logo.svg" alt="" className="w-7 h-7" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="font-semibold text-stone-900 dark:text-stone-100 leading-tight tracking-tight">Metal Center</div>
            <div className="text-[11px] text-stone-500 dark:text-stone-400">{t(lang, 'subtitle')}</div>
          </div>
          <button className="lg:hidden icon-btn" aria-label="Close" onClick={onClose}><MdClose size={20} /></button>
        </div>
        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {items.map(({ to, key, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} onClick={onClose}
              className={({ isActive }) => `flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-[14px] transition-all ${isActive ? 'bg-white/80 dark:bg-white/15 text-brand-800 dark:text-brand-200 font-semibold shadow-sm' : 'text-stone-600 dark:text-stone-300 hover:bg-white/40 dark:hover:bg-white/5 hover:text-stone-900 dark:hover:text-white'}`}>
              {({ isActive }) => (
                <>
                  <span className={`w-8 h-8 rounded-xl grid place-items-center ${isActive ? 'bg-brand-700 text-white shadow-sm' : 'fill text-stone-500 dark:text-stone-400'}`}>
                    <Icon size={18} />
                  </span>
                  <span>{t(lang, key)}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>
        <div className="p-3 mx-3 mb-3 rounded-3xl fill space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs text-stone-500 dark:text-stone-400">{t(lang, 'theme')}</span>
            <button onClick={toggleTheme} className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/80 dark:bg-white/10 text-xs text-stone-700 dark:text-stone-200">
              {theme === 'dark' ? <MdLightMode size={14} /> : <MdDarkMode size={14} />}
              {theme === 'dark' ? t(lang, 'light') : t(lang, 'dark')}
            </button>
          </div>
          <div>
            <div className="text-xs text-stone-500 dark:text-stone-400 mb-1.5">{t(lang, 'language')}</div>
            <Select pill className="w-full" icon={MdLanguage} label="Til / Язык" value={lang} onChange={(e) => setLang(e.target.value)} options={langs.map((l) => ({ value: l.code, label: l.label }))} />
          </div>
        </div>
      </aside>
    </>
  );
}
