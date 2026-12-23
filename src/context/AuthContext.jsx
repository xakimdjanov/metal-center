import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { authApi } from '../api';
import { useSettings } from './SettingsContext';
import { getInitData } from '../utils/telegram';
import { translate } from '../utils/translate';

const AuthContext = createContext(null);

const store = {
  get: (k) => { try { return localStorage.getItem(k); } catch { return null; } },
  set: (k, v) => { try { localStorage.setItem(k, v); } catch {} },
  del: (k) => { try { localStorage.removeItem(k); } catch {} },
};

export function AuthProvider({ children }) {
  const { lang } = useSettings();
  const [user, setUser] = useState(() => {
    try { return JSON.parse(store.get('mc_user')); } catch { return null; }
  });
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const save = (me) => { store.set('mc_user', JSON.stringify(me)); setUser(me); };
    const clear = () => { store.del('mc_token'); store.del('mc_user'); setUser(null); };
    const start = async () => {
      const initData = getInitData();
      if (initData) {
        // Botda kirgan bo'lsa parol so'ralmaydi; botdan chiqqan bo'lsa bu yerda ham chiqadi
        try {
          const res = await authApi.telegram(initData);
          store.set('mc_token', res.token);
          save(res.user);
          return;
        } catch (e) {
          if (e.response?.status === 401 && /Avval/.test(e.response.data?.message || '')) { clear(); return; }
        }
      }
      const fromUrl = params.get('tg_token');
      if (fromUrl) {
        store.set('mc_token', fromUrl);
        params.delete('tg_token');
        window.history.replaceState({}, '', window.location.pathname + (params.toString() ? `?${params}` : ''));
      }
      if (!store.get('mc_token')) { clear(); return; }
      // Rol yoki ism o'zgargan bo'lishi mumkin; internet uzilsa saqlangan hisob qoladi
      try { save(await authApi.me()); } catch (e) { if (e.response) clear(); }
    };
    start().finally(() => setReady(true));
  }, []);

  const login = useCallback(async (phone, password) => {
    const res = await authApi.login({ phone, password, initData: getInitData() || undefined });
    store.set('mc_token', res.token);
    store.set('mc_user', JSON.stringify(res.user));
    setUser(res.user);
    return res.user;
  }, []);

  const setPassword = useCallback(async (password) => {
    const me = await authApi.setPassword(password);
    store.set('mc_user', JSON.stringify(me));
    setUser(me);
  }, []);

  const logout = useCallback(async () => {
    try { await authApi.logout({ initData: getInitData() || undefined }); } catch { /* token eskirgan bo'lishi mumkin */ }
    store.del('mc_token');
    store.del('mc_user');
    setUser(null);
  }, []);

  const can = useCallback((...roles) => !!user && roles.includes(user.role), [user]);

  if (!ready) return <div className="min-h-screen grid place-items-center text-stone-500 dark:text-stone-400 text-sm">{translate(lang, 'Yuklanmoqda...')}</div>;

  return <AuthContext.Provider value={{ user, login, setPassword, logout, can }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
