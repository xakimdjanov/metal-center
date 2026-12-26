import { useState } from 'react';
import { MdInventory2, MdMoveToInbox, MdPointOfSale, MdReceiptLong, MdTrendingUp, MdToday, MdSavings, MdPayments } from 'react-icons/md';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, CartesianGrid, AreaChart, Area, PieChart, Pie, Cell, LineChart, Line } from 'recharts';
import { reportsApi } from '../../api';
import useFetch from '../../hooks/useFetch';
import { useAuth } from '../../context/AuthContext';
import { PageHeader, StatCard, PeriodFilter, Spinner } from '../../components/common';
import { fmtMoney, fmtKg, fmtNum, fmtDateTime, periodRange } from '../../utils/format';
import { useSettings } from '../../context/SettingsContext';
import { useLabels } from '../../hooks/useLabels';

const COLORS = ['#0a84ff', '#ff9f0a', '#30b158', '#bf5af2', '#ff6961', '#40b8d0'];
const short = (v) => (Math.abs(v) >= 1e6 ? `${(v / 1e6).toFixed(1)}M` : Math.abs(v) >= 1e3 ? `${(v / 1e3).toFixed(0)}K` : v);
const dayLabel = (d) => d?.slice(5).split('-').reverse().join('.');

function ChartCard({ title, children }) {
  return (
    <div className="card p-4">
      <h3 className="font-semibold text-stone-800 dark:text-stone-100 mb-3">{title}</h3>
      <div className="h-64">{children}</div>
    </div>
  );
}

export default function Dashboard() {
  const { can } = useAuth();
  const { lang } = useSettings();
  const { ACTION_LABELS } = useLabels();
  const showProfit = can('ADMIN', 'ACCOUNTANT');
  const [period, setPeriod] = useState({ key: 'month', ...periodRange('month') });
  const { data, loading } = useFetch(reportsApi.dashboard, { from: period.from, to: period.to });
  const L = {
    uz: { title:'Asosiy dashboard', sub:"Metal Center faoliyati bo'yicha umumiy ko'rinish", stock:"Ombor qoldig'i", purchase:"Jami kirim summasi", revenue:"Jami sotuv (tushum)", expenses:"Jami xarajatlar", salary:'Ishchilar oyligi', thisMonth:'bu oy', salaryL:'Oylik', net:"Sof foyda", gross:"Yalpi", todaySales:"Bugungi sotuvlar", todayExp:"Bugungi xarajatlar", todayNet:"Bugungi sof foyda", inout:"Kirim va sotuv (kg)", money:"Tushum va xarajat (so'm)", profit:"Sof foyda (so'm)", top:"Eng ko'p sotilgan metallar (kg)", recent:"Oxirgi operatsiyalar", none:"Operatsiyalar yo'q", nosales:"Sotuvlar yo'q", purchaseL:'Kirim', saleL:'Sotuv', revenueL:'Tushum', expenseL:'Xarajat', profitL:'Sof foyda', cost:'Tannarxi' },
    uzc:{ title:'Асосий дашборд', sub:"Metal Center фаолияти бўйича умумий кўриниш", stock:"Омбор қолдиғи", purchase:"Жами кирим суммаси", revenue:"Жами сотув (тушум)", expenses:"Жами харажатлар", salary:'Ишчилар ойлиги', thisMonth:'бу ой', salaryL:'Ойлик', net:"Соф фойда", gross:"Ялпи", todaySales:"Бугунги сотувлар", todayExp:"Бугунги харажатлар", todayNet:"Бугунги соф фойда", inout:"Кирим ва сотув (кг)", money:"Тушум ва харажат (сўм)", profit:"Соф фойда (сўм)", top:"Энг кўп сотилган металлар (кг)", recent:"Охирги операциялар", none:"Операциялар йўқ", nosales:"Сотувлар йўқ", purchaseL:'Кирим', saleL:'Сотув', revenueL:'Тушум', expenseL:'Харажат', profitL:'Соф фойда', cost:'Таннархи' },
    ru: { title:'Главная панель', sub:"Общий обзор деятельности Metal Center", stock:"Остаток на складе", purchase:"Сумма приходов", revenue:"Сумма продаж (выручка)", expenses:"Всего расходов", salary:'Зарплата сотрудников', thisMonth:'этот месяц', salaryL:'Зарплата', net:"Чистая прибыль", gross:"Валовая", todaySales:"Продажи сегодня", todayExp:"Расходы сегодня", todayNet:"Чистая прибыль сегодня", inout:"Приход и продажи (кг)", money:"Выручка и расходы (сум)", profit:"Чистая прибыль (сум)", top:"Самые продаваемые металлы (кг)", recent:"Последние операции", none:"Нет операций", nosales:"Нет продаж", purchaseL:'Приход', saleL:'Продажа', revenueL:'Выручка', expenseL:'Расход', profitL:'Чистая прибыль', cost:'Себестоимость' },
  }[lang] || {};

  if (loading && !data) return <Spinner />;
  if (!data) return null;
  const { period: p, today: t, stock, series, topMetals, recent } = data;
  // Karta o'sha davr bo'yicha filtrlangan sahifani ochadi
  const link = (path, r) => `${path}?${new URLSearchParams(Object.entries({ period: r.key, from: r.from, to: r.to }).filter(([, v]) => v))}`;
  const day = { key: 'today', ...periodRange('today') };
  const tip = { formatter: (v) => fmtNum(v), labelFormatter: dayLabel };

  return (
    <div className="space-y-6">
      <PageHeader title={L.title} subtitle={L.sub}>
        <PeriodFilter value={period} onChange={setPeriod} />
      </PageHeader>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        <StatCard to="/inventory" icon={MdInventory2} label={L.stock} value={fmtKg(stock.stockKg)} hint={showProfit ? `${L.cost}: ${fmtMoney(stock.stockValue)}` : undefined} />
        <StatCard to={link('/purchases', period)} icon={MdMoveToInbox} tone="amber" label={L.purchase} value={fmtMoney(p.purchaseAmount)} hint={fmtKg(p.purchaseKg)} />
        <StatCard to={link('/sales', period)} icon={MdPointOfSale} tone="green" label={L.revenue} value={fmtMoney(p.revenue)} hint={fmtKg(p.saleKg)} />
        <StatCard to={link('/expenses', period)} icon={MdReceiptLong} tone="red" label={L.expenses} value={fmtMoney(p.expenses)} />
        {showProfit && <StatCard to={`/salaries${period.from ? `?month=${(period.to || period.from).slice(0, 7)}` : ''}`} icon={MdPayments} tone="amber" label={period.key === 'month' ? `${L.salary} (${L.thisMonth})` : L.salary} value={fmtMoney(p.salaryAmount)} />}
        {showProfit && <StatCard to={link('/reports', period)} icon={MdTrendingUp} tone={Number(p.netProfit) >= 0 ? 'green' : 'red'} label={L.net} value={fmtMoney(p.netProfit)} hint={`${L.gross}: ${fmtMoney(p.grossProfit)}`} />}
        <StatCard to={link('/sales', day)} icon={MdToday} tone="stone" label={L.todaySales} value={fmtMoney(t.revenue)} hint={fmtKg(t.saleKg)} />
        <StatCard to={link('/expenses', day)} icon={MdToday} tone="stone" label={L.todayExp} value={fmtMoney(t.expenses)} />
        {showProfit && <StatCard to={link('/reports', day)} icon={MdSavings} tone="stone" label={L.todayNet} value={fmtMoney(t.netProfit)} />}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <ChartCard title={L.inout}>
          <ResponsiveContainer>
            <BarChart data={series}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="date" tickFormatter={dayLabel} fontSize={11} />
              <YAxis tickFormatter={short} fontSize={11} />
              <Tooltip {...tip} />
              <Legend />
              <Bar dataKey="purchaseKg" name={L.purchaseL} fill="#ff9f0a" radius={[4, 4, 0, 0]} />
              <Bar dataKey="saleKg" name={L.saleL} fill="#0a84ff" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
        <ChartCard title={L.money}>
          <ResponsiveContainer>
            <AreaChart data={series}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="date" tickFormatter={dayLabel} fontSize={11} />
              <YAxis tickFormatter={short} fontSize={11} />
              <Tooltip {...tip} />
              <Legend />
              <Area type="monotone" dataKey="sale" name={L.revenueL} stroke="#30b158" fill="#30b15833" />
              <Area type="monotone" dataKey="expense" name={L.expenseL} stroke="#ff6961" fill="#ff696122" />
              {showProfit && <Area type="monotone" dataKey="salary" name={L.salaryL} stroke="#ff9f0a" fill="#ff9f0a22" />}
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>
        {showProfit && (
          <ChartCard title={L.profit}>
            <ResponsiveContainer>
              <LineChart data={series}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="date" tickFormatter={dayLabel} fontSize={11} />
                <YAxis tickFormatter={short} fontSize={11} />
                <Tooltip {...tip} />
                <Line type="monotone" dataKey="profit" name={L.profitL} stroke="#16a34a" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </ChartCard>
        )}
        <ChartCard title={L.top}>
          {topMetals.length ? (
            <ResponsiveContainer>
              <PieChart>
                <Pie data={topMetals} dataKey="kg" nameKey="name" innerRadius={50} outerRadius={90} paddingAngle={2}>
                  {topMetals.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip formatter={(v) => fmtKg(v)} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : <div className="h-full grid place-items-center text-sm text-stone-400 dark:text-stone-500">{L.nosales}</div>}
        </ChartCard>
      </div>

      <div className="card p-4">
        <h3 className="font-semibold text-stone-800 dark:text-stone-100 mb-3">{L.recent}</h3>
        <ul className="divide-y divide-stone-100 dark:divide-white/10">
          {recent.map((r) => (
            <li key={r.id} className="py-3 flex items-center gap-3">
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium text-stone-800 dark:text-stone-100">{ACTION_LABELS[r.action] || r.action}</div>
                <div className="text-xs text-stone-500 dark:text-stone-400 truncate">{fmtDateTime(r.createdAt)} · {r.userName} — {r.description}</div>
              </div>
              {r.amount && <div className="text-sm font-semibold text-stone-700 dark:text-stone-200 whitespace-nowrap">{fmtMoney(r.amount)}</div>}
            </li>
          ))}
          {!recent.length && <li className="py-6 text-center text-sm text-stone-400 dark:text-stone-500">{L.none}</li>}
        </ul>
      </div>
    </div>
  );
}
