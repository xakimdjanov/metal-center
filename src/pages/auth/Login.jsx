import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { MdDarkMode, MdLightMode, MdLanguage, MdLock, MdPhone } from 'react-icons/md';
import { Input, Select } from '../../components/forms';
import { useAuth } from '../../context/AuthContext';
import { useSettings } from '../../context/SettingsContext';
import { errMsg } from '../../api/client';
import { t } from '../../utils/i18n';

export default function Login() {
  const { user, login } = useAuth();
  const { theme, toggleTheme, lang, setLang, langs } = useSettings();
  const navigate = useNavigate();
  const [phone, setPhone] = useState('+998');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  if (user) return <Navigate to="/" replace />;

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await login(phone, password);
      navigate('/');
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      <div className="hidden lg:flex flex-col justify-between text-stone-900 dark:text-white p-12">
        <div className="flex items-center gap-3"><img src="/logo.svg" className="w-11 h-11" alt="" /><span className="text-xl font-bold">Metal Center</span></div>
        <div>
          <h2 className="text-5xl font-bold leading-[1.1] tracking-tight">{t(lang, 'heroTitle')}<br />{t(lang, 'heroTitle2')}</h2>
          <p className="text-stone-600 dark:text-stone-300 mt-4 max-w-md">{t(lang, 'heroSub')}</p>
        </div>
        <div className="text-sm text-stone-500 dark:text-stone-400">© {new Date().getFullYear()} Metal Center</div>
      </div>
      <div className="flex items-center justify-center p-6">
        <form onSubmit={submit} className="card !rounded-[32px] w-full max-w-sm p-8 space-y-5">
          <div className="flex items-center justify-between gap-2">
            <div className="lg:hidden flex items-center gap-2"><img src="/logo.svg" className="w-9 h-9" alt="" /><span className="hidden sm:inline whitespace-nowrap text-sm font-bold text-stone-900 dark:text-stone-100">Metal Center</span></div>
            <div className="flex items-center gap-2 ml-auto">
              <Select pill icon={MdLanguage} label="Til / Язык" value={lang} onChange={(e) => setLang(e.target.value)} options={langs.map((l) => ({ value: l.code, label: l.label }))} />
              <button type="button" className="icon-btn" aria-label={t(lang, 'theme')} onClick={toggleTheme}>
                {theme === 'dark' ? <MdLightMode size={18} /> : <MdDarkMode size={18} />}
              </button>
            </div>
          </div>
          <div>
            <h1 className="text-[28px] tracking-tight font-bold text-stone-900 dark:text-stone-100">{t(lang, 'loginTitle')}</h1>
            <p className="text-sm text-stone-500 dark:text-stone-400 mt-1">{t(lang, 'loginSub')}</p>
          </div>
          <Input label={t(lang, 'phone')} icon={MdPhone} type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+998901234567" required autoFocus />
          <Input label={t(lang, 'password')} icon={MdLock} type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          <button className="btn-primary w-full !py-2.5" disabled={busy}>{busy ? t(lang, 'loggingIn') : t(lang, 'login')}</button>
        </form>
      </div>
    </div>
  );
}
