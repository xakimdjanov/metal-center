import { MdBadge, MdBolt, MdPerson, MdWidgets } from 'react-icons/md';
import { useState } from 'react';
import { reportsApi, usersApi } from '../../api';
import useFetch from '../../hooks/useFetch';
import useList from '../../hooks/useList';
import { useAuth } from '../../context/AuthContext';
import { useT } from '../../hooks/useT';
import { useLabels } from '../../hooks/useLabels';
import { PageHeader, Modal, Badge } from '../../components/common';
import { DataTable, Pagination } from '../../components/tables';
import { Select, FilterBar } from '../../components/forms';
import { fmtDateTime, fmtMoney } from '../../utils/format';

const opts = (obj) => Object.entries(obj).map(([value, label]) => ({ value, label }));

const FIELD_LABELS = {
  id: 'ID', name: 'Nomi', category: 'Kategoriya', status: 'Holati', phone: 'Telefon', role: 'Rol',
  firstName: 'Ism', lastName: 'Familiya', mustChangePassword: 'Bir martalik parol', quantity: 'Miqdor (kg)', remainingQuantity: 'Qoldiq (kg)',
  purchasePrice: 'Kirim narxi', salePrice: 'Sotuv narxi', totalAmount: 'Jami summa', costAmount: 'Tannarx',
  profit: 'Foyda', amount: 'Summa', description: 'Izoh', reason: 'Sabab', saleDate: 'Sotuv sanasi',
  purchaseDate: 'Kirim sanasi', expenseDate: 'Xarajat sanasi', batchNumber: 'Partiya', batches: 'Partiya', customer: 'Mijoz',
  supplier: 'Yetkazib beruvchi', metalId: 'Metall ID', purchaseId: 'Kirim ID', categoryId: 'Kategoriya ID',
  salary: 'Belgilangan oylik', workerId: 'Ishchi ID', contactPhone: 'Telefon', salaryMonth: 'Qaysi oy uchun',
  createdBy: 'Kiritgan (ID)', note: 'Izoh', action: 'Amal', module: 'Modul', entityId: 'Obyekt ID',
};

const LOCAL = {
  uz: {
    Nomi: 'Nomi', Holati: 'Holati', 'Xarajat sanasi': 'Xarajat sanasi', 'Kirim ID': 'Kirim ID',
    Ha: 'Ha', "Yo'q": "Yo'q", 'Yangi holat': 'Yangi holat', Batafsil: 'Batafsil',
    "Kim, qachon, nima qilgani. Yozuvlarni o'zgartirish yoki o'chirish mumkin emas.": "Kim, qachon, nima qilgani. Yozuvlarni o'zgartirish yoki o'chirish mumkin emas.",
    "Izoh bo'yicha": "Izoh bo'yicha",
  },
  uzc: {
    'Belgilangan oylik': 'Белгиланган ойлик', 'Ishchi ID': 'Ишчи ID', 'Qaysi oy uchun': 'Қайси ой учун',
    Nomi: 'Номи', Holati: 'Ҳолати', 'Xarajat sanasi': 'Харажат санаси', 'Kirim ID': 'Кирим ID',
    Ha: 'Ҳа', "Yo'q": 'Йўқ', 'Yangi holat': 'Янги ҳолат', Batafsil: 'Батафсил',
    "Kim, qachon, nima qilgani. Yozuvlarni o'zgartirish yoki o'chirish mumkin emas.": 'Ким, қачон, нима қилгани. Ёзувларни ўзгартириш ёки ўчириш мумкин эмас.',
    "Izoh bo'yicha": 'Изоҳ бўйича',
  },
  ru: {
    'Belgilangan oylik': 'Оклад', 'Ishchi ID': 'ID сотрудника', 'Qaysi oy uchun': 'За месяц',
    Nomi: 'Название', Holati: 'Статус', 'Xarajat sanasi': 'Дата расхода', 'Kirim ID': 'ID прихода',
    Ha: 'Да', "Yo'q": 'Нет', 'Yangi holat': 'Новое состояние', Batafsil: 'Подробнее',
    "Kim, qachon, nima qilgani. Yozuvlarni o'zgartirish yoki o'chirish mumkin emas.": 'Кто, когда и что сделал. Записи нельзя изменить или удалить.',
    "Izoh bo'yicha": 'По примечанию',
  },
};

function prettyValue(v, tr, loc) {
  if (v === null || v === undefined || v === '') return '—';
  if (typeof v === 'boolean') return v ? tr(loc('Ha')) : tr(loc("Yo'q"));
  if (typeof v === 'object') return null;
  return String(v);
}

function DetailCard({ title, tone, data, tr, loc }) {
  if (!data || typeof data !== 'object') return <div className="rounded-2xl border border-stone-200 p-4 text-sm text-stone-400 dark:border-white/10 dark:bg-white/5 dark:text-stone-500">{tr("Ma'lumot yo'q")}</div>;
  const entries = Object.entries(data).filter(([, v]) => v !== null && v !== undefined && typeof v !== 'object');
  return (
    <div className={`rounded-2xl border p-4 ${tone === 'old' ? 'border-amber-200 bg-amber-50/40 dark:border-amber-200/20 dark:bg-amber-900/15' : 'border-emerald-200 bg-emerald-50/40 dark:border-emerald-200/20 dark:bg-emerald-900/15'}`}>
      <div className={`text-sm font-semibold mb-3 ${tone === 'old' ? 'text-amber-800 dark:text-amber-300' : 'text-emerald-800 dark:text-emerald-300'}`}>{title}</div>
      <dl className="space-y-2">
        {entries.map(([k, v]) => (
          <div key={k} className="flex gap-3 text-sm">
            <dt className="w-36 shrink-0 text-stone-500 dark:text-stone-400">{tr(loc(FIELD_LABELS[k] || k))}</dt>
            <dd className="font-medium text-stone-800 break-words dark:text-stone-100">{prettyValue(v, tr, loc)}</dd>
          </div>
        ))}
        {!entries.length && <div className="text-sm text-stone-400 dark:text-stone-500">{tr("Ma'lumot yo'q")}</div>}
      </dl>
    </div>
  );
}

export default function Audit() {
  const { can } = useAuth();
  const tr = useT();
  const { lang, ROLE_LABELS, ACTION_LABELS, MODULE_LABELS } = useLabels();
  const loc = (text) => LOCAL[lang]?.[text] || text;
  const list = useList(reportsApi.audit, { limit: 30 });
  const { filters, setFilter, data, loading } = list;
  const { data: users } = useFetch((p) => (can('ADMIN') ? usersApi.list(p) : Promise.resolve({ items: [] })), { limit: 200 });
  const [detail, setDetail] = useState(null);

  const columns = [
    { key: 'date', title: tr('Sana va vaqt'), render: (l) => fmtDateTime(l.createdAt) },
    { key: 'user', title: tr('Foydalanuvchi'), render: (l) => <div><div className="font-medium text-stone-800 dark:text-stone-100">{l.userName || '—'}</div><div className="text-xs text-stone-400 dark:text-stone-500">{ROLE_LABELS[l.userRole]}</div></div> },
    { key: 'action', title: tr('Amal'), render: (l) => <Badge status={l.action === 'OPERATION_CANCEL' ? 'CANCELLED' : 'ACTIVE'}>{ACTION_LABELS[l.action] || l.action}</Badge> },
    { key: 'module', title: tr('Modul'), render: (l) => MODULE_LABELS[l.module] || l.module },
    { key: 'entity', title: tr('Obyekt'), render: (l) => (l.entityId ? `#${l.entityId}` : '—') },
    { key: 'desc', title: tr('Izoh'), render: (l) => <span className="max-w-sm truncate inline-block align-bottom">{l.description}</span> },
    { key: 'amount', title: tr('Summa'), render: (l) => (l.amount ? fmtMoney(l.amount) : '—') },
    { key: 'ip', title: 'IP', render: (l) => <span className="text-xs text-stone-400 dark:text-stone-500">{l.ipAddress}</span> },
    { key: 'more', title: '', render: (l) => (l.oldData || l.newData) && <button className="btn-secondary !py-1.5 !px-3 text-xs" onClick={() => setDetail(l)}>{tr(loc('Batafsil'))}</button> },
  ];

  return (
    <div className="text-stone-800 dark:text-stone-100">
      <PageHeader title={tr('Audit jurnali')} subtitle={tr(loc("Kim, qachon, nima qilgani. Yozuvlarni o'zgartirish yoki o'chirish mumkin emas."))} />
      <FilterBar list={list} placeholder={tr(loc("Izoh bo'yicha"))} dates>
        {can('ADMIN') && (
          <Select pill icon={MdPerson} value={filters.userId || ''} onChange={(e) => setFilter('userId', e.target.value)} placeholder={tr('Barcha foydalanuvchilar')}
            options={(users?.items || []).map((u) => ({ value: u.id, label: u.firstName }))} />
        )}
        <Select pill icon={MdBadge} value={filters.role || ''} onChange={(e) => setFilter('role', e.target.value)} placeholder={tr('Barcha rollar')} options={opts(ROLE_LABELS)} />
        <Select pill icon={MdBolt} value={filters.action || ''} onChange={(e) => setFilter('action', e.target.value)} placeholder={tr('Barcha amallar')} options={opts(ACTION_LABELS)} />
        <Select pill icon={MdWidgets} value={filters.module || ''} onChange={(e) => setFilter('module', e.target.value)} placeholder={tr('Barcha modullar')} options={opts(MODULE_LABELS)} />
      </FilterBar>
      <DataTable columns={columns} rows={data?.items} loading={loading} />
      <Pagination {...(data || {})} onChange={(p) => setFilter('page', p)} />

      <Modal open={!!detail} title={tr('Amal tafsilotlari')} onClose={() => setDetail(null)} size="max-w-4xl">
        {detail && (
          <div className="space-y-4">
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="rounded-2xl fill p-3"><div className="text-xs text-stone-500 dark:text-stone-400">{tr('Sana va vaqt')}</div><div className="font-medium text-sm text-stone-800 dark:text-stone-100">{fmtDateTime(detail.createdAt)}</div></div>
              <div className="rounded-2xl fill p-3"><div className="text-xs text-stone-500 dark:text-stone-400">{tr('Foydalanuvchi')}</div><div className="font-medium text-sm text-stone-800 dark:text-stone-100">{detail.userName || '—'}</div><div className="text-xs text-stone-500 dark:text-stone-400">{ROLE_LABELS[detail.userRole] || ''}</div></div>
              <div className="rounded-2xl fill p-3"><div className="text-xs text-stone-500 dark:text-stone-400">{tr('Amal / Modul')}</div><div className="font-medium text-sm text-stone-800 dark:text-stone-100">{ACTION_LABELS[detail.action] || detail.action}</div><div className="text-xs text-stone-500 dark:text-stone-400">{MODULE_LABELS[detail.module] || detail.module}</div></div>
              <div className="rounded-2xl fill p-3"><div className="text-xs text-stone-500 dark:text-stone-400">{tr('Summa / Obyekt')}</div><div className="font-medium text-sm text-stone-800 dark:text-stone-100">{detail.amount ? fmtMoney(detail.amount) : '—'}</div><div className="text-xs text-stone-500 dark:text-stone-400">{detail.entityId ? `#${detail.entityId}` : '—'}</div></div>
            </div>
            <div className="rounded-2xl border border-stone-200 p-4 dark:border-white/10 dark:bg-white/5">
              <div className="text-xs text-stone-500 mb-1 dark:text-stone-400">{tr('Izoh')}</div>
              <div className="text-sm text-stone-800 dark:text-stone-100">{detail.description || '—'}</div>
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              <DetailCard title={tr('Oldingi holat')} tone="old" data={detail.oldData} tr={tr} loc={loc} />
              <DetailCard title={tr(loc('Yangi holat'))} tone="new" data={detail.newData} tr={tr} loc={loc} />
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
