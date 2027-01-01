import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { MdAdd, MdDeleteOutline, MdEdit, MdFileDownload, MdPersonAdd, MdPhone, MdPayments, MdPerson, MdPictureAsPdf, MdTableView, MdVisibility } from 'react-icons/md';
import { expensesApi, salariesApi } from '../../api';
import { showError } from '../../api/client';
import useFetch from '../../hooks/useFetch';
import { useAuth } from '../../context/AuthContext';
import { useLabels } from '../../hooks/useLabels';
import { useSettings } from '../../context/SettingsContext';
import { PageHeader, Badge, Modal, CancelModal, Spinner } from '../../components/common';
import { DataCards } from '../../components/tables';
import { Field, Input, Select, Textarea, MonthPicker, MonthName } from '../../components/forms';
import { fmtMoney, fmtDate, fullName, localToday, monthOf } from '../../utils/format';
import { getInitData } from '../../utils/telegram';

const TX = {
  uz: {
    title: 'Ishchilar oyligi', sub: 'Qaysi oyda kim qancha olgani', give: 'Oylik berish', workerReq: 'Ishchi *', choose: 'Tanlang', month: 'Qaysi oy uchun',
    salary: 'Belgilangan oylik', salaryOpt: "Belgilangan oylik (ixtiyoriy)", salaryHint: "Oyiga qancha olishi kerakligi. O'zgartirsangiz, tanlangan oydan boshlab amal qiladi.", got: 'Olgan', gotMonth: 'Shu oyda olgan', left: 'Qolgan',
    amount: "Berilayotgan summa (so'm) *", date: 'Berilgan sana', note: 'Izoh', view: "Ko'rish", exp: 'Eksport', expTitle: 'Hamma ishchilar oyligini eksport qilish', allMonths: 'Barcha oylar', history: 'Oylik tarixi', total: 'Jami olgan', times: 'marta', noPay: "Hali oylik berilmagan", sent: 'Fayl botga yuborildi', over: "Belgilangan oylikdan ko'p berilyapti.",
    none: "Ishchi yo'q. «Ishchi qo'shish» tugmasini bosing.", add: "Ishchi qo'shish", edit: 'Ishchini tahrirlash', name: 'Ism *', role: 'Lavozim', phone: 'Telefon (ixtiyoriy)', addHint: 'Bu ishchi tizimga kirmaydi, faqat oylik hisobi yuritiladi.', fromNow: "Oylik o'zgarsa, joriy oydan boshlab amal qiladi.", savedW: 'Saqlandi', delW: "Ishchini o'chirish", delWText: (n) => `${n} o'chirilsinmi? Ro'yxatdan chiqadi, olgan oyliklari hisobotlarda saqlanadi.`, no: "Yo'q, qolsin", yesW: "Ha, o'chirish", deletedW: "O'chirildi", save: 'Saqlash', cancel: 'Bekor', saved: 'Oylik berildi', del: "Oylikni o'chirish", yes: "O'chirish", warn: (s) => `${s} oylik bekor qilinadi va hisobdan chiqariladi. Sabab auditda saqlanadi.`, cancelled: 'Oylik bekor qilindi',
  },
  uzc: {
    title: 'Ишчилар ойлиги', sub: 'Қайси ойда ким қанча олгани', give: 'Ойлик бериш', workerReq: 'Ишчи *', choose: 'Танланг', month: 'Қайси ой учун',
    salary: 'Белгиланган ойлик', salaryOpt: 'Белгиланган ойлик (ихтиёрий)', salaryHint: 'Ойига қанча олиши кераклиги. Ўзгартирсангиз, танланган ойдан бошлаб амал қилади.', got: 'Олган', gotMonth: 'Шу ойда олган', left: 'Қолган',
    amount: 'Берилаётган сумма (сўм) *', date: 'Берилган сана', note: 'Изоҳ', view: 'Кўриш', exp: 'Экспорт', expTitle: 'Ҳамма ишчилар ойлигини экспорт қилиш', allMonths: 'Барча ойлар', history: 'Ойлик тарихи', total: 'Жами олган', times: 'марта', noPay: 'Ҳали ойлик берилмаган', sent: 'Файл ботга юборилди', over: 'Белгиланган ойликдан кўп бериляпти.',
    none: 'Ишчи йўқ. «Ишчи қўшиш» тугмасини босинг.', add: 'Ишчи қўшиш', edit: 'Ишчини таҳрирлаш', name: 'Исм *', role: 'Лавозим', phone: 'Телефон (ихтиёрий)', addHint: 'Бу ишчи тизимга кирмайди, фақат ойлик ҳисоби юритилади.', fromNow: 'Ойлик ўзгарса, жорий ойдан бошлаб амал қилади.', savedW: 'Сақланди', delW: 'Ишчини ўчириш', delWText: (n) => `${n} ўчирилсинми? Рўйхатдан чиқади, олган ойликлари ҳисоботларда сақланади.`, no: 'Йўқ, қолсин', yesW: 'Ҳа, ўчириш', deletedW: 'Ўчирилди', save: 'Сақлаш', cancel: 'Бекор', saved: 'Ойлик берилди', del: 'Ойликни ўчириш', yes: 'Ўчириш', warn: (s) => `${s} ойлик бекор қилинади ва ҳисобдан чиқарилади. Сабаб аудитда сақланади.`, cancelled: 'Ойлик бекор қилинди',
  },
  ru: {
    title: 'Зарплата сотрудников', sub: 'Кто и сколько получил за месяц', give: 'Выдать зарплату', workerReq: 'Сотрудник *', choose: 'Выберите', month: 'За какой месяц',
    salary: 'Оклад', salaryOpt: 'Оклад (необязательно)', salaryHint: 'Сколько должен получать в месяц. Изменение действует с выбранного месяца.', got: 'Получил', gotMonth: 'Получил за месяц', left: 'Осталось',
    amount: 'Выдаваемая сумма (сум) *', date: 'Дата выдачи', note: 'Примечание', view: 'Смотреть', exp: 'Экспорт', expTitle: 'Экспорт зарплат всех сотрудников', allMonths: 'Все месяцы', history: 'История зарплаты', total: 'Всего получил', times: 'раз', noPay: 'Зарплата ещё не выдавалась', sent: 'Файл отправлен в бот', over: 'Выдаётся больше оклада.',
    none: 'Сотрудников нет. Нажмите «Добавить сотрудника».', add: 'Добавить сотрудника', edit: 'Изменить сотрудника', name: 'Имя *', role: 'Должность', phone: 'Телефон (необязательно)', addHint: 'Этот сотрудник не входит в систему, ведётся только учёт зарплаты.', fromNow: 'Новый оклад действует с текущего месяца.', savedW: 'Сохранено', delW: 'Удалить сотрудника', delWText: (n) => `Удалить «${n}»? Он исчезнет из списка, выплаты останутся в отчётах.`, no: 'Нет, оставить', yesW: 'Да, удалить', deletedW: 'Удалено', save: 'Сохранить', cancel: 'Отмена', saved: 'Зарплата выдана', del: 'Удалить зарплату', yes: 'Удалить', warn: (s) => `Выплата ${s} будет отменена и убрана из расчётов. Причина сохраняется в аудите.`, cancelled: 'Выплата отменена',
  },
};
const money = (v) => (v === null || v === undefined ? '—' : fmtMoney(v));

function SalaryForm({ initial, x, onClose, onSaved }) {
  const [form, setForm] = useState({ workerId: '', amount: '', date: localToday(), note: '', ...initial });
  const [busy, setBusy] = useState(false);
  const { data } = useFetch(salariesApi.workers, { month: form.month });
  const workers = (data || []).filter((w) => w.active);
  const w = workers.find((v) => String(v.workerId) === String(form.workerId));
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });
  // Qo'lda o'zgartirilmaguncha ishchining belgilangan oyligi ko'rinadi
  const salary = form.salary ?? (w?.salary ? String(Number(w.salary)) : '');
  const left = Number(salary) - Number(w?.paid || 0);

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await salariesApi.pay(form);
      toast.success(x.saved);
      onClose();
      onSaved();
    } catch (err) { showError(err); } finally { setBusy(false); }
  };

  if (data && !workers.length) return <p className="py-4 text-center text-sm text-stone-500 dark:text-stone-400">{x.none}</p>;
  return (
    <form onSubmit={save} className="space-y-4">
      <Select icon={MdPerson} label={x.workerReq} required value={form.workerId} onChange={(e) => setForm({ ...form, workerId: e.target.value, salary: undefined })} placeholder={x.choose}
        options={workers.map((v) => ({ value: v.workerId, label: v.name }))} />
      <div className="grid sm:grid-cols-2 gap-3">
        <Field label={x.month}><MonthPicker value={form.month} onChange={(month) => setForm({ ...form, month, salary: undefined })} /></Field>
        <Input label={x.date} type="date" value={form.date} onChange={set('date')} />
      </div>
      <div>
        <Input icon={MdPayments} label={x.salaryOpt} type="number" min="0" step="0.01" disabled={!w} value={salary} onChange={set('salary')} />
        <p className="mt-1.5 px-1 text-xs text-stone-500 dark:text-stone-400">{x.salaryHint}</p>
      </div>
      <Input icon={MdPayments} label={x.amount} type="number" min="0.01" step="0.01" required value={form.amount} onChange={set('amount')} />
      {w && (
        <div className="fill rounded-2xl p-4 flex flex-wrap justify-between gap-2 text-sm">
          <span>{x.gotMonth}: <b>{fmtMoney(w.paid)}</b></span>
          {Number(salary) > 0 && <span>{x.left}: <b>{fmtMoney(Math.max(0, left))}</b></span>}
        </div>
      )}
      {w && Number(salary) > 0 && Number(form.amount) > Math.max(0, left) && <div className="rounded-xl bg-amber-50 dark:bg-amber-900/20 text-amber-800 dark:text-amber-300 text-sm p-3">{x.over}</div>}
      <Textarea label={x.note} value={form.note} onChange={set('note')} />
      <div className="flex justify-end gap-2">
        <button type="button" className="btn-secondary" onClick={onClose}>{x.cancel}</button>
        <button className="btn-primary" disabled={busy || !data}>{x.save}</button>
      </div>
    </form>
  );
}

// Oddiy ishchi: login va parolsiz, faqat oylik uchun
function EmployeeForm({ employee, x, onClose, onSaved }) {
  const [form, setForm] = useState({
    name: employee?.name || '', role: employee?.role || 'WORKER', phone: employee?.phone || '', salary: employee?.currentSalary ? String(Number(employee.currentSalary)) : '',
  });
  const [busy, setBusy] = useState(false);
  const { ROLE_LABELS } = useLabels();
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });
  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      if (employee) await salariesApi.updateEmployee(employee.workerId, form);
      else await salariesApi.createEmployee(form);
      toast.success(x.savedW);
      onClose();
      onSaved();
    } catch (err) { showError(err); } finally { setBusy(false); }
  };
  return (
    <form onSubmit={save} className="space-y-4">
      <Input icon={MdPerson} label={x.name} required maxLength={60} value={form.name} onChange={set('name')} />
      <div>
        <div className="label">{x.role}</div>
        <div className="segmented" role="group" aria-label={x.role}>
          {['WORKER', 'ADMIN', 'ACCOUNTANT'].map((r) => (
            <button key={r} type="button" aria-pressed={form.role === r} onClick={() => setForm({ ...form, role: r })} className={`segment flex-1 !py-2 ${form.role === r ? 'segment-on' : ''}`}>{ROLE_LABELS[r]}</button>
          ))}
        </div>
      </div>
      <Input icon={MdPhone} label={x.phone} type="tel" maxLength={20} value={form.phone} onChange={set('phone')} />
      <Input icon={MdPayments} label={x.salaryOpt} type="number" min="0" step="0.01" value={form.salary} onChange={set('salary')} />
      <p className="px-1 text-xs text-stone-500 dark:text-stone-400">{employee ? x.fromNow : x.addHint}</p>
      <div className="flex justify-end gap-2">
        <button type="button" className="btn-secondary" onClick={onClose}>{x.cancel}</button>
        <button className="btn-primary" disabled={busy}>{x.save}</button>
      </div>
    </form>
  );
}

function ExportButtons({ busy, onExport, className = '' }) {
  return (
    <div className={`flex gap-2 ${className}`}>
      <button type="button" className="btn-secondary flex-1" disabled={!!busy} onClick={() => onExport('pdf')}><MdPictureAsPdf className="text-red-600" /> {busy === 'pdf' ? '...' : 'PDF'}</button>
      <button type="button" className="btn-secondary flex-1" disabled={!!busy} onClick={() => onExport('excel')}><MdTableView className="text-emerald-700" /> {busy === 'excel' ? '...' : 'Excel'}</button>
    </div>
  );
}

// Hamma ishchilar bitta faylda: tanlangan oy yoki barcha oylar
function ExportAll({ month, x }) {
  const [all, setAll] = useState(false);
  const [busy, setBusy] = useState('');
  const exp = async (type) => {
    setBusy(type);
    const m = all ? undefined : month;
    try {
      const initData = getInitData();
      if (initData) { await salariesApi.sendAll(type, m, initData); toast.success(x.sent); } else await (type === 'pdf' ? salariesApi.allPdf : salariesApi.allExcel)(m);
    } catch (e) { showError(e); } finally { setBusy(''); }
  };
  return (
    <div className="space-y-4">
      <div className="segmented" role="group">
        <button type="button" aria-pressed={!all} className={`segment flex-1 !py-2 ${all ? '' : 'segment-on'}`} onClick={() => setAll(false)}><MonthName value={month} /></button>
        <button type="button" aria-pressed={all} className={`segment flex-1 !py-2 ${all ? 'segment-on' : ''}`} onClick={() => setAll(true)}>{x.allMonths}</button>
      </div>
      <ExportButtons busy={busy} onExport={exp} />
    </div>
  );
}

// Bitta ishchi: qachon, qancha berilgani (oylar bo'yicha) va eksport
function History({ worker, x, onChanged }) {
  const { can } = useAuth();
  const { data, reload } = useFetch(salariesApi.history, { id: worker.workerId });
  const [cancelling, setCancelling] = useState(null);
  const [busy, setBusy] = useState('');

  const exp = async (type) => {
    setBusy(type);
    try {
      const initData = getInitData();
      if (initData) { await salariesApi.send(worker.workerId, type, initData); toast.success(x.sent); } else await salariesApi[type](worker.workerId, worker.name);
    } catch (e) { showError(e); } finally { setBusy(''); }
  };
  const doCancel = async (reason) => {
    try { await expensesApi.cancel(cancelling.id, reason); toast.success(x.cancelled); setCancelling(null); reload(); onChanged(); } catch (e) { showError(e); }
  };

  if (!data) return <Spinner />;
  return (
    <div className="space-y-4">
      <div className="fill flex flex-wrap items-center gap-3 rounded-2xl p-4">
        <div className="min-w-0 flex-1">
          <div className="text-xs text-stone-500 dark:text-stone-400">{x.total}</div>
          <div className="text-xl font-bold tabular-nums">{fmtMoney(data.total)}</div>
          <div className="text-xs text-stone-500 dark:text-stone-400">{data.count} {x.times} · {x.salary}: {money(data.salary)}</div>
        </div>
        <ExportButtons busy={busy} onExport={exp} />
      </div>
      {!data.months.length && <p className="py-6 text-center text-sm text-stone-400">{x.noPay}</p>}
      {data.months.map((m) => (
        <section key={m.month} className="rounded-2xl border border-black/5 dark:border-white/10">
          <div className="fill flex flex-wrap items-baseline justify-between gap-x-3 rounded-t-2xl px-4 py-2.5 text-sm">
            <b><MonthName value={m.month} /></b>
            <span>{x.got}: <b>{fmtMoney(m.paid)}</b>{m.remaining !== null && <span className="text-stone-500 dark:text-stone-400"> · {x.left}: {fmtMoney(m.remaining)}</span>}</span>
          </div>
          <ul className="divide-y divide-black/5 px-4 dark:divide-white/10">
            {m.payments.map((p) => (
              <li key={p.id} className={`flex items-center gap-3 py-2.5 ${p.status === 'CANCELLED' ? 'opacity-60' : ''}`}>
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-medium tabular-nums">{fmtDate(p.expenseDate)}</div>
                  <div className="break-words text-xs text-stone-500 dark:text-stone-400">{fullName(p.creator)} · {p.description}</div>
                </div>
                <b className={`whitespace-nowrap text-sm tabular-nums ${p.status === 'CANCELLED' ? 'line-through' : ''}`}>{fmtMoney(p.amount)}</b>
                {p.status === 'CANCELLED' ? <Badge status="CANCELLED" />
                  : can('ADMIN') && <button type="button" className="btn-ghost text-red-600 dark:text-red-400" title={x.del} aria-label={x.del} onClick={() => setCancelling(p)}><MdDeleteOutline size={18} /></button>}
              </li>
            ))}
          </ul>
        </section>
      ))}
      <CancelModal open={!!cancelling} title={`${x.del} — ${worker.name}`} confirmText={x.yes} onClose={() => setCancelling(null)} onConfirm={doCancel} warning={cancelling && x.warn(fmtMoney(cancelling.amount))} />
    </div>
  );
}

export default function Salaries() {
  const { lang } = useSettings();
  const x = TX[lang] || TX.uz;
  const [url] = useSearchParams(); // dashboard kartasidan kelganda oy URL da bo'ladi
  const [month, setMonth] = useState(url.get('month') || monthOf(localToday()));
  const { data: workers, reload } = useFetch(salariesApi.workers, { month });
  const [form, setForm] = useState(null);
  const [view, setView] = useState(null);
  const [exporting, setExporting] = useState(false);
  const [employee, setEmployee] = useState(null); // null = yopiq, {} = yangi, { workerId, ... } = tahrirlash
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);
  const { can } = useAuth();
  const { ROLE_LABELS } = useLabels();

  const remove = async () => {
    setBusy(true);
    try { await salariesApi.removeEmployee(deleting.workerId); toast.success(x.deletedW); setDeleting(null); reload(); } catch (e) { showError(e); } finally { setBusy(false); }
  };

  const columns = [
    { key: 'name', card: 'title', render: (w) => <>{w.name}{w.phone && <a href={`tel:${w.phone}`} className="block text-xs font-normal tabular-nums text-stone-500 dark:text-stone-400">{w.phone}</a>}</> },
    { key: 'role', card: 'badge', render: (w) => <Badge>{ROLE_LABELS[w.role]}</Badge> },
    { key: 'paid', title: x.got, card: 'main', render: (w) => fmtMoney(w.paid) },
    { key: 'salary', title: x.salary, render: (w) => money(w.salary) },
    { key: 'remaining', title: x.left, render: (w) => money(w.remaining) },
    { key: 'act', card: 'actions', render: (w) => (
      <div className="flex flex-wrap items-center">
        <button type="button" className="btn-ghost" onClick={() => setView(w)}><MdVisibility size={18} /> {x.view}</button>
        {w.noLogin && w.active && <button type="button" className="btn-ghost !px-1.5" title={x.edit} aria-label={x.edit} onClick={() => setEmployee(w)}><MdEdit size={18} /></button>}
        {w.noLogin && w.active && can('ADMIN') && <button type="button" className="btn-ghost !px-1.5 text-red-600 dark:text-red-400" title={x.delW} aria-label={x.delW} onClick={() => setDeleting(w)}><MdDeleteOutline size={18} /></button>}
        {w.active && <button type="button" className="btn-ghost ml-auto text-brand-700 dark:text-brand-300" onClick={() => setForm({ month, workerId: w.workerId })}><MdPayments size={18} /> {x.give}</button>}
      </div>
    ) },
  ];

  return (
    <div className="dark:text-stone-100">
      <PageHeader title={x.title} subtitle={x.sub}>
        <MonthPicker value={month} onChange={setMonth} />
        <button className="btn-secondary" onClick={() => setExporting(true)}><MdFileDownload size={18} /> {x.exp}</button>
        <button className="btn-secondary" onClick={() => setEmployee({})}><MdPersonAdd size={18} /> {x.add}</button>
        <button className="btn-primary" onClick={() => setForm({ month })}><MdAdd /> {x.give}</button>
      </PageHeader>

      {workers && !workers.length ? <div className="card py-10 px-4 text-center text-sm text-stone-500 dark:text-stone-400">{x.none}</div>
        : <DataCards columns={columns} rows={workers?.map((w) => ({ ...w, id: w.workerId }))} loading={!workers} />}

      <Modal open={!!form} title={x.give} onClose={() => setForm(null)}>
        {form && <SalaryForm initial={form} x={x} onClose={() => setForm(null)} onSaved={reload} />}
      </Modal>
      <Modal open={!!employee} title={employee?.workerId ? x.edit : x.add} onClose={() => setEmployee(null)}>
        {employee && <EmployeeForm employee={employee.workerId ? employee : null} x={x} onClose={() => setEmployee(null)} onSaved={reload} />}
      </Modal>
      <Modal open={!!deleting} title={x.delW} onClose={() => setDeleting(null)} size="max-w-sm">
        <p className="mb-5 text-sm text-stone-600 dark:text-stone-300">{deleting && x.delWText(deleting.name)}</p>
        <div className="grid grid-cols-2 gap-2">
          <button type="button" className="btn-secondary !py-2.5" onClick={() => setDeleting(null)}>{x.no}</button>
          <button type="button" className="btn-danger !py-2.5" disabled={busy} onClick={remove}>{x.yesW}</button>
        </div>
      </Modal>
      <Modal open={exporting} title={x.expTitle} onClose={() => setExporting(false)}>
        {exporting && <ExportAll month={month} x={x} />}
      </Modal>
      <Modal open={!!view} title={`${x.history} — ${view?.name || ''}`} onClose={() => setView(null)} size="max-w-2xl">
        {view && <History worker={view} x={x} onChanged={reload} />}
      </Modal>
    </div>
  );
}
