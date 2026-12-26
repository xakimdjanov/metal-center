import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { MdPictureAsPdf, MdTableView } from 'react-icons/md';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { reportsApi, metalsApi, usersApi } from '../../api';
import { showError } from '../../api/client';
import useFetch from '../../hooks/useFetch';
import { useAuth } from '../../context/AuthContext';
import { useSettings } from '../../context/SettingsContext';
import { useT } from '../../hooks/useT';
import { PageHeader, StatCard, PeriodFilter, Spinner } from '../../components/common';
import { DataTable } from '../../components/tables';
import { Select } from '../../components/forms';
import { getInitData } from '../../utils/telegram';
import { fmtMoney, fmtKg, fmtDate, periodRange } from '../../utils/format';

const LOCAL = {
  uz: { Kunlik: 'Kunlik', Haftalik: 'Haftalik', Oylik: 'Oylik', Yillik: 'Yillik', Barchasi: 'Barchasi' },
  uzc: { Kunlik: 'Кунлик', Haftalik: 'Ҳафталик', Oylik: 'Ойлик', Yillik: 'Йиллик', Barchasi: 'Барчаси', 'Ishchilar oyligi': 'Ишчилар ойлиги', Ishchi: 'Ишчи', 'Qaysi oy uchun': 'Қайси ой учун', 'Belgilangan oylik': 'Белгиланган ойлик', Olgan: 'Олган', Qolgan: 'Қолган', 'Hisobot botga yuborildi': 'Ҳисобот ботга юборилди' },
  ru: { Kunlik: 'Ежедневно', Haftalik: 'Еженедельно', Oylik: 'Ежемесячно', Yillik: 'Ежегодно', Barchasi: 'Все', 'Ishchilar oyligi': 'Зарплата сотрудников', Ishchi: 'Сотрудник', 'Qaysi oy uchun': 'За месяц', 'Belgilangan oylik': 'Оклад', Olgan: 'Получил', Qolgan: 'Осталось', 'Hisobot botga yuborildi': 'Отчёт отправлен в бот' },
};

export default function Reports() {
  const { can } = useAuth();
  const { lang } = useSettings();
  const tr = useT();
  const loc = (text) => LOCAL[lang]?.[text] || text;
  const [url] = useSearchParams(); // dashboard kartasidan kelganda davr URL da bo'ladi
  const [period, setPeriod] = useState(() => (url.get('from')
    ? { key: url.get('period') || 'custom', from: url.get('from'), to: url.get('to') || '' }
    : { key: 'month', ...periodRange('month') }));
  const [extra, setExtra] = useState({ metalId: '', userId: '', operationType: '' });
  const [busy, setBusy] = useState('');
  const { data: metals } = useFetch(metalsApi.list, {});
  const { data: users } = useFetch((p) => (can('ADMIN') ? usersApi.list(p) : Promise.resolve({ items: [] })), { limit: 200 });

  const params = Object.fromEntries(Object.entries({ from: period.from, to: period.to, ...extra }).filter(([, v]) => v));
  const { data: r, loading } = useFetch(reportsApi.report, params);

  const exp = async (type) => {
    setBusy(type);
    try { 
      const initData = getInitData();
      if (initData) { await reportsApi.send(type, params, initData); toast.success(loc('Hisobot botga yuborildi')); }
      else { await reportsApi[type](params); toast.success(tr('Hisobot yuklab olindi')); }
    } catch (e) { showError(e); } finally { setBusy(''); }
  };

  const pie = r ? [
    { name: tr('Tannarx'), value: Number(r.cost), color: '#a16207' },
    { name: tr('Xarajat'), value: Number(r.expenses), color: '#b91c1c' },
    { name: loc('Ishchilar oyligi'), value: Number(r.salaryAmount), color: '#d97706' },
    { name: tr('Sof foyda'), value: Math.max(0, Number(r.netProfit)), color: '#15803d' },
  ] : [];

  return (
    <div className="space-y-6 text-stone-800 dark:text-stone-100">
      <PageHeader title={tr('Moliyaviy hisobot')} subtitle={`${fmtDate(period.from)} – ${fmtDate(period.to)}`}>
        <button className="btn-secondary" disabled={!!busy} onClick={() => exp('pdf')}><MdPictureAsPdf className="text-red-600" /> {busy === 'pdf' ? '...' : 'PDF'}</button>
        <button className="btn-secondary" disabled={!!busy} onClick={() => exp('excel')}><MdTableView className="text-emerald-700" /> {busy === 'excel' ? '...' : 'Excel'}</button>
      </PageHeader>

      <div className="card p-4 space-y-3">
        <PeriodFilter value={period} onChange={setPeriod} />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 dark:text-stone-100">
          <Select label={tr('Metall turi')} value={extra.metalId} onChange={(e) => setExtra({ ...extra, metalId: e.target.value })} placeholder={tr(loc('Barchasi'))}
            options={(metals || []).map((m) => ({ value: m.id, label: m.name }))} />
          <Select label={tr('Operatsiya turi (eksport)')} value={extra.operationType} onChange={(e) => setExtra({ ...extra, operationType: e.target.value })} placeholder={tr(loc('Barchasi'))}
            options={[{ value: 'PURCHASE', label: tr('Kirimlar') }, { value: 'SALE', label: tr('Sotuvlar') }, { value: 'EXPENSE', label: tr('Xarajatlar') }, { value: 'SALARY', label: loc('Ishchilar oyligi') }]} />
          {can('ADMIN') && (
            <Select label={tr('Foydalanuvchi')} value={extra.userId} onChange={(e) => setExtra({ ...extra, userId: e.target.value })} placeholder={tr(loc('Barchasi'))}
              options={(users?.items || []).map((u) => ({ value: u.id, label: u.firstName }))} />
          )}
        </div>
      </div>

      {loading || !r ? <Spinner /> : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <StatCard label={tr('Metall kirimi')} value={fmtKg(r.purchaseKg)} />
            <StatCard label={tr('Metall sotilishi')} value={fmtKg(r.saleKg)} />
            <StatCard label={tr('Davr oxiridagi qoldiq')} value={fmtKg(r.stockEnd)} />
            <StatCard label={tr('Operatsiyalar soni')} value={r.operationCount} />
            <StatCard tone="amber" label={tr('Jami kirim summasi')} value={fmtMoney(r.purchaseAmount)} />
            <StatCard tone="green" label={tr('Jami sotuv (tushum)')} value={fmtMoney(r.revenue)} />
            <StatCard tone="stone" label={tr('Sotilgan metall tannarxi')} value={fmtMoney(r.cost)} />
            <StatCard tone="brand" label={tr('Yalpi foyda')} value={fmtMoney(r.grossProfit)} />
            <StatCard tone="red" label={tr('Jami xarajatlar')} value={fmtMoney(r.expenses)} />
            <StatCard tone="red" label={loc('Ishchilar oyligi')} value={fmtMoney(r.salaryAmount)} />
          </div>

          <div className={`rounded-3xl p-6 text-white dark:border dark:border-white/10 ${Number(r.netProfit) >= 0 ? 'bg-emerald-700 dark:bg-emerald-900/70' : 'bg-red-700 dark:bg-red-900/70'}`}>
            <div className="text-sm opacity-80">{tr('Sof foyda = Tushum − Tannarx − Xarajat − Ishchilar oyligi')}</div>
            <div className="text-3xl font-bold mt-1">{fmtMoney(r.netProfit)}</div>
            <div className="text-xs opacity-80 mt-2">{tr('Sotilmagan metall qiymati xarajat hisoblanmaydi — u ombordagi aktiv.')}</div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="card p-4">
              <h3 className="font-semibold mb-2 text-stone-800 dark:text-stone-100">{tr('Tushum tarkibi')}</h3>
              <div className="h-60">
                <ResponsiveContainer>
                  <PieChart>
                    <Pie data={pie} dataKey="value" nameKey="name" innerRadius={45} outerRadius={80}>
                      {pie.map((p) => <Cell key={p.name} fill={p.color} />)}
                    </Pie>
                    <Tooltip formatter={(v) => fmtMoney(v)} /><Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
            <div className="card p-4">
              <h3 className="font-semibold mb-2 text-stone-800 dark:text-stone-100">{tr("Metallar bo'yicha sotuv")}</h3>
              <ul className="divide-y divide-stone-100 text-sm dark:divide-white/10">
                {r.byMetal.map((m) => <li key={m.name} className="flex justify-between py-2 text-stone-700 dark:text-stone-200"><span>{m.name} · {fmtKg(m.kg)}</span><b>{fmtMoney(m.amount)}</b></li>)}
                {!r.byMetal.length && <li className="py-4 text-stone-400 text-center dark:text-stone-500">{tr("Ma'lumot yo'q")}</li>}
              </ul>
            </div>
            <div className="card p-4">
              <h3 className="font-semibold mb-2 text-stone-800 dark:text-stone-100">{tr('Xarajatlar kategoriyalar bo\'yicha')}</h3>
              <ul className="divide-y divide-stone-100 text-sm dark:divide-white/10">
                {r.byCategory.map((c) => <li key={c.name} className="flex justify-between py-2 text-stone-700 dark:text-stone-200"><span>{c.name}</span><b>{fmtMoney(c.amount)}</b></li>)}
                {!r.byCategory.length && <li className="py-4 text-stone-400 text-center dark:text-stone-500">{tr("Ma'lumot yo'q")}</li>}
              </ul>
            </div>
          </div>

          <div>
            <h3 className="font-semibold mb-3 text-stone-800 dark:text-stone-100">{loc('Ishchilar oyligi')}</h3>
            <DataTable rows={r.salaries.rows.map((s) => ({ ...s, id: `${s.workerId}-${s.month}` }))} columns={[
              { key: 'name', title: loc('Ishchi'), render: (s) => <span className="font-medium">{s.name}</span> },
              { key: 'month', title: loc('Qaysi oy uchun'), render: (s) => s.month.split('-').reverse().join('.') },
              { key: 'salary', title: loc('Belgilangan oylik'), render: (s) => (s.salary === null ? '—' : fmtMoney(s.salary)) },
              { key: 'paid', title: loc('Olgan'), render: (s) => <b>{fmtMoney(s.paid)}</b> },
              { key: 'remaining', title: loc('Qolgan'), render: (s) => (s.remaining === null ? '—' : fmtMoney(s.remaining)) },
            ]} />
          </div>
        </>
      )}
    </div>
  );
}
