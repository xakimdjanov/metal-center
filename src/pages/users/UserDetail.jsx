import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { MdBlock, MdCategory, MdChevronLeft, MdDelete, MdDescription, MdEdit, MdLogin, MdLogout, MdMoveToInbox, MdPayments, MdPeople, MdPointOfSale, MdReceiptLong, MdSchedule, MdSend } from 'react-icons/md';
import { reportsApi, usersApi } from '../../api';
import useFetch from '../../hooks/useFetch';
import useList from '../../hooks/useList';
import { useAuth } from '../../context/AuthContext';
import { useLabels } from '../../hooks/useLabels';
import { Badge, Spinner, StatCard } from '../../components/common';
import { Pagination } from '../../components/tables';
import { DateRange } from '../../components/forms';
import { fmtDate, fmtDateTime, fmtKg, fmtMoney, periodRange } from '../../utils/format';
import UserFormModal from './UserFormModal';
import DeleteUser from './DeleteUser';
import ShareUser from './ShareUser';
import { userTexts } from './texts';

const ICON = { LOGIN: MdLogin, LOGOUT: MdLogout, OPERATION_CANCEL: MdBlock, PURCHASES: MdMoveToInbox, SALES: MdPointOfSale, EXPENSES: MdReceiptLong, SALARIES: MdPayments, METALS: MdCategory, USERS: MdPeople, REPORTS: MdDescription };
const pad = (n) => String(n).padStart(2, '0');
const dayOf = (d) => { const x = new Date(d); return `${x.getFullYear()}-${pad(x.getMonth() + 1)}-${pad(x.getDate())}`; };
const clock = (d) => { const x = new Date(d); return `${pad(x.getHours())}:${pad(x.getMinutes())}`; };

function Timeline({ userId, action, x }) {
  const { ACTION_LABELS } = useLabels();
  const { filters, setFilter, setMany, data, loading } = useList(reportsApi.audit, { userId, ...(action ? { action } : {}) });
  const days = [];
  for (const l of data?.items || []) {
    const day = dayOf(l.createdAt);
    if (days.at(-1)?.day !== day) days.push({ day, items: [] });
    days.at(-1).items.push(l);
  }
  const name = (d) => (d === periodRange('today').from ? x.today : d === periodRange('yesterday').from ? x.yesterday : fmtDate(d));
  return (
    <div>
      <div className="mb-4"><DateRange from={filters.from} to={filters.to} onChange={setMany} /></div>
      {loading && !data ? <Spinner /> : (
        <div className={`space-y-5 transition-opacity ${loading ? 'opacity-50' : ''}`}>
          {days.map((g) => (
            <section key={g.day}>
              <h3 className="mb-2 px-1 text-xs font-semibold text-stone-500 dark:text-stone-400">{name(g.day)}</h3>
              <ul className="card divide-y divide-black/5 dark:divide-white/5">
                {g.items.map((l) => {
                  const Icon = ICON[l.action] || ICON[l.module] || MdSchedule;
                  const danger = ['OPERATION_CANCEL', 'USER_BLOCK', 'USER_DELETE', 'METAL_DELETE'].includes(l.action);
                  return (
                    <li key={l.id} className="flex items-start gap-3 p-3.5">
                      <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full ${danger ? 'bg-red-500/15 text-red-600 dark:text-red-400' : 'bg-brand-500/15 text-brand-700 dark:text-brand-300'}`}><Icon size={18} /></span>
                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-medium">{ACTION_LABELS[l.action] || l.action}</div>
                        <div className="break-words text-xs text-stone-500 dark:text-stone-400">{l.description}</div>
                        {action && l.ipAddress && <div className="mt-0.5 text-xs text-stone-500 dark:text-stone-400">{l.ipAddress === 'telegram-bot' ? x.viaBot : `IP: ${l.ipAddress}`}</div>}
                      </div>
                      <div className="shrink-0 text-right">
                        <div className="text-xs tabular-nums text-stone-500 dark:text-stone-400">{clock(l.createdAt)}</div>
                        {l.amount && <div className="mt-0.5 text-sm font-semibold tabular-nums">{fmtMoney(l.amount)}</div>}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
          {!days.length && <div className="card py-12 text-center text-sm text-stone-500 dark:text-stone-400">{x.none}</div>}
          <Pagination {...(data || {})} onChange={(p) => setFilter('page', p)} />
        </div>
      )}
    </div>
  );
}

export default function UserDetail() {
  const { id } = useParams();
  const { lang, ROLE_LABELS } = useLabels();
  const x = userTexts(lang);
  const { data: u, loading, reload } = useFetch(() => usersApi.get(id), { id });
  const [tab, setTab] = useState('activity');
  const [edit, setEdit] = useState(null);
  const [share, setShare] = useState(null);
  const [del, setDel] = useState(null);
  const navigate = useNavigate();
  const { user: me, can } = useAuth();

  const back = <Link to="/users" className="mb-4 inline-flex items-center gap-1 rounded-full text-sm font-medium text-brand-700 dark:text-brand-300"><MdChevronLeft size={20} />{x.back}</Link>;
  if (!u) return <div>{back}{loading && <Spinner />}</div>;
  const s = u.stats;
  const n = (c) => `${c} ${x.times}`.trim();

  return (
    <div className="text-stone-800 dark:text-stone-100">
      {back}
      <div className="card mb-4 flex flex-wrap items-center gap-4 p-5">
        <div className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-gradient-to-br from-brand-600 to-brand-800 text-2xl font-semibold text-white">{u.firstName?.[0]?.toUpperCase()}</div>
        <div className="min-w-0 flex-1">
          <h1 className="break-words text-2xl font-bold tracking-tight">{u.firstName}</h1>
          <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-stone-500 dark:text-stone-400"><span>{ROLE_LABELS[u.role]}</span><span className="tabular-nums">{u.phone}</span><Badge status={u.status} /></div>
        </div>
        {can('ADMIN') && <div className="flex flex-wrap gap-2">
          {u.id !== me.id && u.status === 'ACTIVE' && <button className="btn-primary" onClick={() => setShare(u)}><MdSend /> {x.share}</button>}
          <button className="btn-secondary" onClick={() => setEdit(u)}><MdEdit /> {x.edit}</button>
          {u.id !== me.id && <button className="btn-danger" onClick={() => setDel(u)}><MdDelete /> {x.del}</button>}
        </div>}
      </div>

      <div className="mb-6 grid grid-cols-2 gap-3 xl:grid-cols-4">
        <StatCard compact icon={MdLogin} label={x.lastLogin} value={s.lastLoginAt ? fmtDateTime(s.lastLoginAt) : x.never} hint={`${x.logins}: ${s.loginCount}`} />
        <StatCard compact icon={MdSchedule} tone="stone" label={x.lastAct} value={s.lastActivityAt ? fmtDateTime(s.lastActivityAt) : '—'} />
        <StatCard compact icon={MdSend} tone={s.telegram ? 'green' : 'stone'} label={x.tg} value={s.telegram ? x.tgOn : x.tgOff} />
        <StatCard compact icon={MdBlock} tone="red" label={x.cancels} value={n(s.cancellations)} />
        <StatCard compact icon={MdMoveToInbox} tone="amber" label={x.purchases} value={fmtMoney(s.purchases.amount)} hint={`${n(s.purchases.count)} · ${fmtKg(s.purchases.kg)}`} />
        <StatCard compact icon={MdPointOfSale} tone="green" label={x.sales} value={fmtMoney(s.sales.amount)} hint={`${n(s.sales.count)} · ${fmtKg(s.sales.kg)}`} />
        <StatCard compact icon={MdReceiptLong} tone="red" label={x.expenses} value={fmtMoney(s.expenses.amount)} hint={n(s.expenses.count)} />
        {(u.role !== 'ACCOUNTANT' || Number(s.salaryPaid) > 0) && <StatCard compact icon={MdPayments} label={x.salaryGot} value={fmtMoney(s.salaryPaid)} hint={u.salary ? `${x.salarySet}: ${fmtMoney(u.salary)}` : undefined} />}
      </div>

      <div className="segmented mb-4 w-fit" role="group">
        {[['activity', x.activity], ['logins', x.loginsTab]].map(([k, l]) => (
          <button key={k} type="button" aria-pressed={tab === k} onClick={() => setTab(k)} className={`segment !px-5 !text-sm ${tab === k ? 'segment-on' : ''}`}>{l}</button>
        ))}
      </div>
      <Timeline key={`${id}${tab}`} userId={id} action={tab === 'logins' ? 'LOGIN' : ''} x={x} />
      <DeleteUser user={del} onClose={() => setDel(null)} onDeleted={() => navigate('/users', { replace: true })} />
      <ShareUser user={share} onClose={() => setShare(null)} onSaved={reload} />
      <UserFormModal user={edit} onClose={() => setEdit(null)} onSaved={() => { setEdit(null); reload(); }} />
    </div>
  );
}
