import { useState } from 'react';
import { toast } from 'react-toastify';
import { MdAdd, MdDeleteOutline, MdToggleOn, MdCategory, MdScale, MdPayments, MdLocalShipping } from 'react-icons/md';
import { metalsApi, purchasesApi } from '../../api';
import { showError } from '../../api/client';
import useFetch from '../../hooks/useFetch';
import useList from '../../hooks/useList';
import { useAuth } from '../../context/AuthContext';
import { useSettings } from '../../context/SettingsContext';
import { useT } from '../../hooks/useT';
import { useLabels } from '../../hooks/useLabels';
import { PageHeader, Badge, Modal, CancelModal } from '../../components/common';
import { DataTable, Pagination } from '../../components/tables';
import { Input, Select, Textarea, FilterBar } from '../../components/forms';
import { fmtKg, fmtMoney, fmtDate, fullName, mulKgPrice, localToday } from '../../utils/format';

const LOCAL = {
  uzc: {
    'Kg': 'Кг',
    'O\'chirish (sabab bilan)': 'Ўчириш (сабаб билан)',
    'O\'chirish': 'Ўчириш',
    'Bekor': 'Бекор',
    'Saqlash': 'Сақлаш',
    'Og\'irlik (kg) *': 'Оғирлик (кг) *',
    '1 kg narxi (so\'m) *': '1 кг нархи (сўм) *',
    'Kirimni o\'chirish': 'Киримни ўчириш',
    'Bu partiyadan sotuvlar mavjud. Avval bog\'liq sotuvlarni bekor qiling.': 'Бу партиядан сотувлар мавжуд. Аввал боғлиқ сотувларни бекор қилинг.',
    'Partiya bekor qilinadi, ombordan chiqariladi va tarixda saqlanadi. Sabab auditda ko\'rinadi.': 'Партия бекор қилинади, омбордан чиқарилади ва тарихда сақланади. Сабаб аудитда кўринади.',
  },
  ru: {
    'Kg': 'Кг',
    'O\'chirish (sabab bilan)': 'Удалить (с указанием причины)',
    'O\'chirish': 'Удалить',
    'Bekor': 'Отмена',
    'Saqlash': 'Сохранить',
    'Og\'irlik (kg) *': 'Вес (кг) *',
    '1 kg narxi (so\'m) *': 'Цена за 1 кг (сум) *',
    'Kirimni o\'chirish': 'Удалить приход',
    'Bu partiyadan sotuvlar mavjud. Avval bog\'liq sotuvlarni bekor qiling.': 'По этой партии есть продажи. Сначала отмените связанные продажи.',
    'Partiya bekor qilinadi, ombordan chiqariladi va tarixda saqlanadi. Sabab auditda ko\'rinadi.': 'Партия будет отменена, списана со склада и сохранена в истории. Причина будет видна в аудите.',
  },
};

const EMPTY = () => ({ metalId: '', quantity: '', purchasePrice: '', supplier: '', note: '', purchaseDate: localToday() });

export default function Purchases() {
  const { can } = useAuth();
  const { lang } = useSettings();
  const tr = useT();
  const { STATUS_LABELS } = useLabels();
  const tl = (text) => LOCAL[lang]?.[text] || text;
  const canCreate = can('ADMIN', 'WORKER');
  const isAdmin = can('ADMIN');
  const { data: metals } = useFetch(metalsApi.list, { status: 'ACTIVE' });
  const list = useList(purchasesApi.list);
  const { filters, setFilter, data, loading, reload } = list;
  const [form, setForm] = useState(null);
  const [busy, setBusy] = useState(false);
  const [cancelling, setCancelling] = useState(null);

  const total = form ? mulKgPrice(form.quantity, form.purchasePrice) : 0;

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await purchasesApi.create(form);
      toast.success(tr('Kirim saqlandi'));
      setForm(null);
      reload();
    } catch (err) { showError(err); } finally { setBusy(false); }
  };

  const doCancel = async (reason) => {
    try {
      await purchasesApi.cancel(cancelling.id, reason);
      toast.success(tr('Kirim bekor qilindi'));
      setCancelling(null);
      reload();
    } catch (err) { showError(err); }
  };

  const columns = [
    { key: 'batchNumber', title: tr('Partiya'), render: (p) => <span className="font-mono text-xs">{p.batchNumber}</span> },
    { key: 'date', title: tr('Sana'), render: (p) => fmtDate(p.purchaseDate) },
    { key: 'metal', title: tr('Metall'), render: (p) => <span className="font-medium">{p.Metal?.name}</span> },
    { key: 'quantity', title: tl('Kg'), render: (p) => fmtKg(p.quantity) },
    { key: 'price', title: tr('Narxi/kg'), render: (p) => fmtMoney(p.purchasePrice) },
    { key: 'total', title: tr('Jami'), render: (p) => <b>{fmtMoney(p.totalAmount)}</b> },
    { key: 'remaining', title: tr('Qoldiq'), render: (p) => fmtKg(p.remainingQuantity) },
    { key: 'supplier', title: tr('Yetkazib beruvchi'), render: (p) => p.supplier || '—' },
    { key: 'creator', title: tr('Kiritgan'), render: (p) => fullName(p.creator) },
    { key: 'status', title: tr('Holat'), render: (p) => <Badge status={p.status === 'CANCELLED' ? 'CANCELLED' : p.batchStatus} /> },
    ...(isAdmin ? [{
      key: 'act', title: '', render: (p) => p.status === 'ACTIVE' && (
        <button className="btn-ghost text-red-600 dark:text-red-400" title={tl("O'chirish (sabab bilan)")} onClick={() => setCancelling(p)}><MdDeleteOutline size={18} /></button>
      ),
    }] : []),
  ];

  return (
    <div className="dark:text-stone-100">
      <PageHeader title={tr('Metall kirimi')} subtitle={tr('Sotib olingan metall partiyalari')}>
        {canCreate && <button className="btn-primary" onClick={() => setForm(EMPTY())}><MdAdd /> {tr('Yangi kirim')}</button>}
      </PageHeader>

      <FilterBar list={list} placeholder={tr('Partiya, metall, yetkazib beruvchi')} dates>
        <Select pill icon={MdCategory} value={filters.metalId || ''} onChange={(e) => setFilter('metalId', e.target.value)} placeholder={tr('Barcha metallar')}
          options={(metals || []).map((m) => ({ value: m.id, label: m.name }))} />
        <Select pill icon={MdToggleOn} value={filters.status || ''} onChange={(e) => setFilter('status', e.target.value)} placeholder={tr('Barcha holatlar')}
          options={[{ value: 'ACTIVE', label: STATUS_LABELS.ACTIVE }, { value: 'CANCELLED', label: STATUS_LABELS.CANCELLED }]} />
      </FilterBar>

      <DataTable columns={columns} rows={data?.items} loading={loading} rowClass={(p) => (p.status === 'CANCELLED' ? 'opacity-60' : '')} />
      <Pagination {...(data || {})} onChange={(p) => setFilter('page', p)} />

      <Modal open={!!form} title={tr('Yangi metall kirimi')} onClose={() => setForm(null)}>
        {form && (
          <form onSubmit={save} className="space-y-4">
            <Select icon={MdCategory} label={tr('Metall turi *')} required value={form.metalId} onChange={(e) => setForm({ ...form, metalId: e.target.value })} placeholder={tr('Tanlang')}
              options={(metals || []).map((m) => ({ value: m.id, label: m.name }))} />
            <div className="grid grid-cols-2 gap-3">
              <Input icon={MdScale} label={tl("Og'irlik (kg) *")} type="number" min="0.001" step="0.001" required value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} />
              <Input icon={MdPayments} label={tl("1 kg narxi (so'm) *")} type="number" min="0.01" step="0.01" required value={form.purchasePrice} onChange={(e) => setForm({ ...form, purchasePrice: e.target.value })} />
            </div>
            <div className="rounded-2xl bg-brand-50 dark:bg-brand-900/30 p-4 flex justify-between items-center">
              <span className="text-sm text-brand-700 dark:text-brand-300">{tr('Jami sotib olish summasi')}</span>
              <span className="text-lg font-bold text-brand-800 dark:text-brand-200">{fmtMoney(total)}</span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Input icon={MdLocalShipping} label={tr('Yetkazib beruvchi')} value={form.supplier} onChange={(e) => setForm({ ...form, supplier: e.target.value })} />
              <Input label={tr('Kirim sanasi')} type="date" value={form.purchaseDate} onChange={(e) => setForm({ ...form, purchaseDate: e.target.value })} />
            </div>
            <Textarea label={tr('Izoh')} value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} />
            <div className="flex justify-end gap-2">
              <button type="button" className="btn-secondary" onClick={() => setForm(null)}>{tl('Bekor')}</button>
              <button className="btn-primary" disabled={busy}>{tl('Saqlash')}</button>
            </div>
          </form>
        )}
      </Modal>

      <CancelModal open={!!cancelling} title={`${tl("Kirimni o'chirish")} — ${cancelling?.batchNumber || ''}`} confirmText={tl("O'chirish")} onClose={() => setCancelling(null)} onConfirm={doCancel}
        warning={cancelling && (Number(cancelling.soldQuantity) > 0 ? tl("Bu partiyadan sotuvlar mavjud. Avval bog'liq sotuvlarni bekor qiling.") : tl("Partiya bekor qilinadi, ombordan chiqariladi va tarixda saqlanadi. Sabab auditda ko'rinadi."))} />
    </div>
  );
}
