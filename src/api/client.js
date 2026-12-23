import axios from 'axios';
import { toast } from 'react-toastify';

const client = axios.create({ baseURL: import.meta.env.VITE_API_URL || '/api' });
const store = {
  get: (k) => { try { return localStorage.getItem(k); } catch { return null; } },
  del: (k) => { try { localStorage.removeItem(k); } catch {} },
};

client.interceptors.request.use((config) => {
  const token = store.get('mc_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

client.interceptors.response.use(
  (res) => res,
  (err) => {
    const status = err.response?.status;
    if ((status === 401 || (status === 403 && err.response?.data?.message?.includes('bloklangan'))) && !/\/auth\/(login|telegram)/.test(err.config.url)) {
      store.del('mc_token');
      store.del('mc_user');
      if (window.location.pathname !== '/login') window.location.href = '/login';
    }
    return Promise.reject(err);
  },
);

export const errMsg = (e) => e?.response?.data?.message || e?.message || 'Xatolik yuz berdi';
export const showError = (e) => toast.error(errMsg(e));

export const download = async (url, params, filename) => {
  const res = await client.get(url, { params, responseType: 'blob' }).catch(async (e) => {
    // Xato ham blob bo'lib keladi: server xabarini o'qib olamiz
    try { e.response.data = JSON.parse(await e.response.data.text()); } catch { /* matn emas */ }
    throw e;
  });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(res.data);
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10000);
};

export default client;
