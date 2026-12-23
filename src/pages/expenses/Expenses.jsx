import { useState } from 'react';
import { toast } from 'react-toastify';
import { MdAdd, MdDeleteOutline, MdSettings, MdSell, MdPayments } from 'react-icons/md';
import { expensesApi } from '../../api';
import { showError } from '../../api/client';
import useFetch from '../../hooks/useFetch';
import useList from '../../hooks/useList';
import { useAuth } from '../../context/AuthContext';
import { useSettings } from '../../context/SettingsContext';
import { useT } from '../../hooks/useT';
import { PageHeader, Badge, Modal, CancelModal } from '../../components/common';
import { DataTable, Pagination } from '../../components/tables';
import { Input, Select, Textarea, FilterBar } from '../../components/forms';
import { fmtMoney, fmtDate, fullName, localToday } from '../../utils/format';

const LOCAL = {
  uzc: {
    'O\'chirish (sabab bilan)': 'Ўчириш (сабаб билан)',
    'O\'chirish': 'Ўчириш',
    'Bekor': 'Бекор',
    'Saqlash': 'Сақлаш',
    'Xarajat qo\'shildi': 'Харажат қўшилди',
    'Izoh bo\'yicha': 'Изоҳ бўйича',
    'Summa (so\'m) *': 'Сумма (сўм) *',
    'Xarajatni o\'chirish': 'Харажатни ўчириш',
    'xarajat bekor qilinadi. Sabab auditda saqlanadi.': 'харажат бекор қилинади. Сабаб аудитда сақланади.',
  },
  ru: {
    'O\'chirish (sabab bilan)': 'Удалить (с указанием причины)',
    'O\'chirish': 'Удалить',
    'Bekor': 'Отмена',
    'Saqlash': 'Сохранить',
    'Xarajat qo\'shildi': 'Добавлен расход',
    'Izoh bo\'yicha': 'По примечанию',
    'Summa (so\'m) *': 'Сумма (сум) *',
    'Xarajatni o\'chirish': 'Удалить расход',
    'xarajat bekor qilinadi. Sabab auditda saqlanadi.': 'расход будет отменён. Причина сохраняется в аудите.',
  },
};

function Categories({ cats, reload }) {
  const { lang } = useSettings();
  const tr = useT();
  const tl = (text) => LOCAL[lang]?.[text] || text;
  const [name, setName] = useState('');
  const add = async (e) => {
    e.preventDefault();
    try { await expensesApi.createCategory(name); setName(''); reload(); } catch (err) { showError(err); }
  };
  const toggle = async (c) => {
    try { await expensesApi.updateCategory(c.id, { status: c.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE' }); reload(); } catch (err) { showError(err); }
  };
  return (
    <div className="space-y-3 dark:text-stone-100">
      <form onSubmit={add} className="flex gap-2">
        <input className="input" placeholder={tr('Yangi kategoriya')} required value={name} onChange={(e) => setName(e.target.value)} />
        <button className="btn-primary"><MdAdd /></button>
      </form>
      <ul className="divide-y divide-stone-100 dark:divide-white/10">
        {cats.map((c) => (
          <li key={c.id} className="flex items-center py-2 gap-2">
            <span className="flex-1 text-sm">{c.name}</span>
            <Badge status={c.status} />
            <button className="btn-ghost text-xs" onClick={() => toggle(c)}>{c.status === 'ACTIVE' ? tl("O'chirish") : tr('Yoqish')}</button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Expenses() {
  const { can } = useAuth();
  const { lang } = useSettings();
  const tr = useT();
  const tl = (text) => LOCAL[lang]?.[text] || text;
  const canCreate = can('ADMIN', 'WORKER');
  const isAdmin = can('ADMIN');
  const { data: cats, reload: reloadCats } = useFetch(expensesApi.categories, {});
  const list = useList(expensesApi.list);
  const { filters, setFilter, data, loading, reload } = list;
  const [form, setForm] = useState(null);
  const [busy, setBusy] = useState(false);
  const [cancelling, setCancelling] = useState(null);
  const [catOpen, setCatOpen] = useState(false);

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await expensesApi.create(form);
      toast.success(tl("Xarajat qo'shildi"));
      setForm(null);
      reload();
    } catch (err) { showError(err); } finally { setBusy(false); }
  };

  const doCancel = async (reason) => {
    try { await expensesApi.cancel(cancelling.id, reason); toast.success(tr('Xarajat bekor qilindi')); setCancelling(null); reload(); } catch (err) { showError(err); }
  };

  const columns = [
    { key: 'id', title: tr('ID'), render: (x) => `#${x.id}` },
    { key: 'date', title: tr('Sana'), render: (x) => fmtDate(x.expenseDate) },
    { key: 'cat', title: tr('Kategoriya'), render: (x) => <span className="font-medium">{x.category?.name}</span> },
    { key: 'amount', title: tr('Summa'), render: (x) => <b>{fmtMoney(x.amount)}</b> },
    { key: 'desc', title: tr('Izoh'), render: (x) => <span className="max-w-xs truncate inline-block align-bottom">{x.description || '—'}</span> },
    { key: 'creator', title: tr('Kiritgan'), render: (x) => fullName(x.creator) },
    { key: 'status', title: tr('Holat'), render: (x) => <Badge status={x.status} /> },
    ...(isAdmin ? [{
      key: 'act', title: '', render: (x) => x.status === 'ACTIVE' && (
        <button className="btn-ghost text-red-600 dark:text-red-400" title={tl("O'chirish (sabab bilan)")} onClick={() => setCancelling(x)}><MdDeleteOutline size={18} /></button>
      ),
    }] : []),
  ];

  const activeCats = (cats || []).filter((c) => c.status === 'ACTIVE');

  return (
    <div className="dark:text-stone-100">
      <PageHeader title={tr('Xarajatlar')} subtitle={tr('Biznes faoliyati xarajatlari')}>
        {isAdmin && <button className="btn-secondary" onClick={() => setCatOpen(true)}><MdSettings /> {tr('Kategoriyalar')}</button>}
        {canCreate && <button className="btn-primary" onClick={() => setForm({ categoryId: '', amount: '', description: '', expenseDate: localToday() })}><MdAdd /> {tr("Xarajat qo'shish")}</button>}
      </PageHeader>

      <FilterBar list={list} placeholder={tl("Izoh bo'yicha")} dates>
        <Select pill icon={MdSell} value={filters.categoryId || ''} onChange={(e) => setFilter('categoryId', e.target.value)} placeholder={tr('Barcha kategoriyalar')}
          options={(cats || []).map((c) => ({ value: c.id, label: c.name }))} />
      </FilterBar>

      <DataTable columns={columns} rows={data?.items} loading={loading} rowClass={(x) => (x.status === 'CANCELLED' ? 'opacity-60' : '')} />
      <Pagination {...(data || {})} onChange={(p) => setFilter('page', p)} />

      <Modal open={!!form} title={tr('Yangi xarajat')} onClose={() => setForm(null)}>
        {form && (
          <form onSubmit={save} className="space-y-4">
            <Select icon={MdSell} label={tr('Kategoriya *')} required value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })} placeholder={tr('Tanlang')}
              options={activeCats.map((c) => ({ value: c.id, label: c.name }))} />
            <div className="grid grid-cols-2 gap-3">
              <Input icon={MdPayments} label={tl("Summa (so'm) *")} type="number" min="0.01" step="0.01" required value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
              <Input label={tr('Sana')} type="date" value={form.expenseDate} onChange={(e) => setForm({ ...form, expenseDate: e.target.value })} />
            </div>
            <Textarea label={tr('Izoh')} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            <div className="flex justify-end gap-2">
              <button type="button" className="btn-secondary" onClick={() => setForm(null)}>{tl('Bekor')}</button>
              <button className="btn-primary" disabled={busy}>{tl('Saqlash')}</button>
            </div>
          </form>
        )}
      </Modal>
      <Modal open={catOpen} title={tr('Xarajat kategoriyalari')} onClose={() => setCatOpen(false)}>
        <Categories cats={cats || []} reload={reloadCats} />
      </Modal>
      <CancelModal open={!!cancelling} title={`${tl("Xarajatni o'chirish")} — #${cancelling?.id || ''}`} confirmText={tl("O'chirish")} onClose={() => setCancelling(null)} onConfirm={doCancel}
        warning={cancelling && `${fmtMoney(cancelling.amount)} ${tl('xarajat bekor qilinadi. Sabab auditda saqlanadi.')}`} />
    </div>
  );
}
