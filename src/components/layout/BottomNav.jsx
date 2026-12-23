import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useSettings } from '../../context/SettingsContext';
import { t } from '../../utils/i18n';
import { NAV } from './Sidebar';

const QUICK = ['/', '/inventory', '/purchases', '/sales', '/expenses'];

export default function BottomNav() {
  const { user } = useAuth();
  const { lang } = useSettings();
  const items = NAV.filter((n) => QUICK.includes(n.to) && n.roles.includes(user.role)).slice(0, 5);
  return (
    <nav className="lg:hidden glass-bar fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-30 rounded-[28px]">
      <div className="grid grid-cols-5 p-1.5">
        {items.map(({ to, key, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end}
            className={({ isActive }) => `flex flex-col items-center justify-center min-w-0 rounded-[22px] py-1.5 text-[11px] font-medium transition ${isActive ? 'fill text-brand-700 dark:text-brand-300' : 'text-stone-500 dark:text-stone-400'}`}>
            <>
                <Icon size={24} />
                <span className="truncate max-w-full px-1">{t(lang, key)}</span>
            </>
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
