const nf = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 2 });
const nfKg = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 3 });
const MONEY = { uz: "so'm", uzc: 'сўм', ru: 'сум' };
const KG = { uz: 'kg', uzc: 'кг', ru: 'кг' };

let formatLang = 'uz';
export const setFormatLang = (lang) => { formatLang = lang; };

export const fmtMoney = (v) => `${nf.format(Number(v || 0))} ${MONEY[formatLang] || MONEY.uz}`;
export const fmtNum = (v) => nf.format(Number(v || 0));
export const fmtKg = (v) => `${nfKg.format(Number(v || 0))} ${KG[formatLang] || KG.uz}`;
export const fmtDate = (d) => (d ? String(d).slice(0, 10).split('-').reverse().join('.') : '—');
export const fmtDateTime = (d) => {
  if (!d) return '—';
  const x = new Date(d);
  const p = (n) => String(n).padStart(2, '0');
  return `${p(x.getDate())}.${p(x.getMonth() + 1)}.${x.getFullYear()} ${p(x.getHours())}:${p(x.getMinutes())}`;
};
export const fullName = (u) => u?.firstName || '—';

// Butun sonlarga o'tkazib aniq hisoblash (float xatolarini kamaytirish uchun)
const SCALE = 1000n;
const toBig = (v, scale) => {
  const [i, f = ''] = String(v || '0').replace(',', '.').split('.');
  const digits = Math.round(Math.log10(Number(scale)));
  const neg = i.startsWith('-');
  const abs = BigInt((i.replace('-', '') || '0') + f.padEnd(digits, '0').slice(0, digits));
  return neg ? -abs : abs;
};
// kg (3 xona) × narx (2 xona) → so'm
export const mulKgPrice = (kgVal, price) => {
  const r = toBig(kgVal, SCALE) * toBig(price, 100n); // 5 xona kasr
  return Number(r) / 100000;
};
export const subKg = (a, b) => Number(toBig(a, SCALE) - toBig(b, SCALE)) / 1000;

export const localToday = () => {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
};

const iso = (d) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);

// Hisob oyi 15-sanadan keyingi oyning 14-sanasigacha. '2026-12' = 15.12.2026 – 14.01.2027 (backend: salaryService)
const MONTH_START = 15;
export const monthOf = (date) => {
  const [y, m, day] = date.split('-').map(Number);
  return iso(new Date(y, m - (day < MONTH_START ? 2 : 1), 1)).slice(0, 7);
};
export const fmtMonth = (month) => {
  const [y, m] = month.split('-').map(Number);
  return `${fmtDate(iso(new Date(y, m - 1, MONTH_START))).slice(0, 5)} – ${fmtDate(iso(new Date(y, m, MONTH_START - 1)))}`;
};

export const PERIODS = [
  { key: 'today', label: 'Bugun' },
  { key: 'yesterday', label: 'Kecha' },
  { key: 'week', label: 'Oxirgi 7 kun' },
  { key: 'month', label: 'Joriy oy' },
  { key: 'year', label: 'Joriy yil' },
  { key: 'custom', label: 'Maxsus' },
];

export const periodRange = (key) => {
  const now = new Date();
  const d = (y, m, day) => new Date(y, m, day);
  switch (key) {
    case 'today': return { from: iso(now), to: iso(now) };
    case 'yesterday': { const y = d(now.getFullYear(), now.getMonth(), now.getDate() - 1); return { from: iso(y), to: iso(y) }; }
    case 'week': return { from: iso(d(now.getFullYear(), now.getMonth(), now.getDate() - 6)), to: iso(now) };
    case 'month': return { from: `${monthOf(iso(now))}-${MONTH_START}`, to: iso(now) };
    case 'year': return { from: `${monthOf(iso(now)).slice(0, 4)}-01-${MONTH_START}`, to: iso(now) };
    default: return {};
  }
};
