import { useState } from 'react';
import { toast } from 'react-toastify';
import { MdAdd, MdDeleteOutline, MdWarning, MdToggleOn, MdScale, MdPayments, MdPerson, MdCategory } from 'react-icons/md';
import { metalsApi, purchasesApi, salesApi } from '../../api';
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
import { fmtKg, fmtMoney, fmtDate, fullName, mulKgPrice, subKg, localToday } from '../../utils/format';

const LOCAL = {
  uzc: {
    'Kg': 'Кг',
    'O\'chirish (sabab bilan)': 'Ўчириш (сабаб билан)',
    'O\'chirish': 'Ўчириш',
    'Bekor': 'Бекор',
    'Ombordagidan ortiq metall sotib bo\'lmaydi': 'Омбордагидан ортиқ металл сотиб бўлмайди',
    'Sotuv narxi (so\'m/kg) *': 'Сотув нархи (сўм/кг) *',
    'Tasdiqlayman': 'Тасдиқлайман',
    'Sotuvchi': 'Сотувчи',
    'Metall sotuvlari ro\'yxati': 'Металл сотувлари рўйхати',
    'Sotuvni o\'chirish': 'Сотувни ўчириш',
    'Bu sotuv bekor qilinadi': 'Бу сотув бекор қилинади',
    'omborga qaytariladi': 'омборга қайтарилади',
    'tushumdan chiqariladi. Sabab auditda saqlanadi.': 'тушумдан чиқарилади. Сабаб аудитда сақланади.',
  },
  ru: {
    'Kg': 'Кг',
    'O\'chirish (sabab bilan)': 'Удалить (с указанием причины)',
    'O\'chirish': 'Удалить',
    'Bekor': 'Отмена',
    'Ombordagidan ortiq metall sotib bo\'lmaydi': 'Нельзя продать больше металла, чем есть на складе',
    'Sotuv narxi (so\'m/kg) *': 'Цена продажи (сум/кг) *',
    'Tasdiqlayman': 'Подтверждаю',
    'Sotuvchi': 'Продавец',
    'Metall sotuvlari ro\'yxati': 'Список продаж металла',
    'Sotuvni o\'chirish': 'Удалить продажу',
    'Bu sotuv bekor qilinadi': 'Эта продажа будет отменена',
    'omborga qaytariladi': 'будет возвращён на склад',
    'tushumdan chiqariladi. Sabab auditda saqlanadi.': 'будет исключён из выручки. Причина сохраняется в аудите.',
  },
};

const EMPTY = () => ({ metalId: '', purchaseId: '', quantity: '', salePrice: '', customer: '', note: '', saleDate: localToday(), confirmLoss: false });

function SaleForm({ metals, onClose, onSaved }) {
  const { can } = useAuth();
  const { lang } = useSettings();
  const tr = useT();
  const tl = (text) => LOCAL[lang]?.[text] || text;
  const [form, setForm] = useState(EMPTY());
  const [busy, setBusy] = useState(false);
  const { data: batches } = useFetch(
    (p) => (p.metalId ? purchasesApi.list(p) : Promise.resolve({ items: [] })),
    { metalId: form.metalId, available: 'true', scope: 'inventory', limit: 200 },
  );
  const batch = batches?.items?.find((b) => String(b.id) === String(form.purchaseId));
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const total = mulKgPrice(form.quantity, form.salePrice);
  const cost = batch ? mulKgPrice(form.quantity, batch.purchasePrice) : 0;
  const profit = total - cost;
  const left = batch ? subKg(batch.remainingQuantity, form.quantity || 0) : 0;
  const over = batch && left < 0;
  const loss = batch && Number(form.quantity) > 0 && Number(form.salePrice) > 0 && profit < 0;

  const chooseMetal = (id) => {
    const m = metals.find((x) => String(x.id) === String(id));
    setForm((f) => ({ ...f, metalId: id, purchaseId: '', salePrice: m?.salePrice ? Number(m.salePrice) : f.salePrice }));
  };

  const submit = async (e) => {
    e.preventDefault();
    if (over) return toast.error(tl("Ombordagidan ortiq metall sotib bo'lmaydi"));
    if (loss && !form.confirmLoss) return toast.warn(tr('Zarar bilan sotishni tasdiqlang'));
    setBusy(true);
    try {
      const { metalId, ...body } = form;
      await salesApi.create(body);
      toast.success(tr('Sotuv amalga oshirildi'));
      onSaved();
    } catch (err) { showError(err); } finally { setBusy(false); }
    return undefined;
  };

  return (
    <form onSubmit={submit} className="space-y-4 dark:text-stone-100">
      <div className="grid gap-3 sm:grid-cols-2">
        <Select label={tr('Metall turi *')} required value={form.metalId} onChange={(e) => chooseMetal(e.target.value)} placeholder={tr('Tanlang')}
          options={metals.filter((m) => Number(m.currentStock) > 0).map((m) => ({ value: m.id, label: `${m.name} (${fmtKg(m.currentStock)})` }))} />
        <Select label={tr('Kirim partiyasi *')} required value={form.purchaseId} onChange={(e) => set('purchaseId', e.target.value)} placeholder={tr('Tanlang')}
          options={(batches?.items || []).map((b) => ({ value: b.id, label: `${b.batchNumber} — ${fmtKg(b.remainingQuantity)}` }))} />
      </div>
      {batch && (
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div className="rounded-2xl fill p-3"><div className="text-xs text-stone-500 dark:text-stone-400">{tr('Mavjud qoldiq')}</div><b>{fmtKg(batch.remainingQuantity)}</b></div>
          <div className="rounded-2xl fill p-3"><div className="text-xs text-stone-500 dark:text-stone-400">{tr('Kirim narxi')}</div><b>{fmtMoney(batch.purchasePrice)}/kg</b></div>
        </div>
      )}
      <div className="grid grid-cols-2 gap-3">
        <Input icon={MdScale} label={tr('Sotiladigan miqdor (kg) *')} type="number" min="0.001" step="0.001" max={batch?.remainingQuantity} required value={form.quantity} onChange={(e) => set('quantity', e.target.value)} />
        <Input icon={MdPayments} label={tl("Sotuv narxi (so'm/kg) *")} type="number" min="0.01" step="0.01" required value={form.salePrice} onChange={(e) => set('salePrice', e.target.value)} />
      </div>
      <div className="rounded-2xl border border-stone-200 dark:border-white/10 divide-y divide-stone-100 dark:divide-white/10 text-sm">
        <div className="flex justify-between p-3"><span className="text-stone-500 dark:text-stone-400">{tr('Jami sotuv')}</span><b className="text-base">{fmtMoney(total)}</b></div>
        {can('ADMIN', 'ACCOUNTANT') && (
          <>
            <div className="flex justify-between p-3"><span className="text-stone-500 dark:text-stone-400">{tr('Tannarx')}</span><span>{fmtMoney(cost)}</span></div>
            <div className="flex justify-between p-3"><span className="text-stone-500 dark:text-stone-400">{tr('Yalpi foyda')}</span><b className={profit >= 0 ? 'text-emerald-700 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}>{profit >= 0 ? '+' : ''}{fmtMoney(profit)}</b></div>
          </>
        )}
        <div className="flex justify-between p-3"><span className="text-stone-500 dark:text-stone-400">{tr('Qoladigan metall')}</span><b className={over ? 'text-red-600 dark:text-red-400' : ''}>{fmtKg(left)}</b></div>
      </div>
      {over && <div className="rounded-2xl bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300 text-sm p-3">{tr('Ombordagidan ortiq metall sotib bo\'lmaydi.')}</div>}
      {loss && (
        <label className="flex gap-2 items-start rounded-2xl bg-amber-50 dark:bg-amber-900/20 text-amber-800 dark:text-amber-300 text-sm p-3">
          <MdWarning className="shrink-0 mt-0.5" size={18} />
          <span className="flex-1">{tr('Diqqat! Sotuv narxi kirim narxidan past — sotuv zarar bilan amalga oshadi.')}</span>
          <input type="checkbox" className="check" checked={form.confirmLoss} onChange={(e) => set('confirmLoss', e.target.checked)} />
          <span>{tl('Tasdiqlayman')}</span>
        </label>
      )}
      <div className="grid grid-cols-2 gap-3">
        <Input icon={MdPerson} label={tr('Mijoz')} value={form.customer} onChange={(e) => set('customer', e.target.value)} />
        <Input label={tr('Sotuv sanasi')} type="date" value={form.saleDate} onChange={(e) => set('saleDate', e.target.value)} />
      </div>
      <Textarea label={tr('Izoh')} value={form.note} onChange={(e) => set('note', e.target.value)} />
      <div className="flex justify-end gap-2">
        <button type="button" className="btn-secondary" onClick={onClose}>{tl('Bekor')}</button>
        <button className="btn-primary" disabled={busy || over}>{tr('Sotuvni tasdiqlash')}</button>
      </div>
    </form>
  );
}

export default function Sales() {
  const { can } = useAuth();
  const { lang } = useSettings();
  const tr = useT();
  const { STATUS_LABELS } = useLabels();
  const tl = (text) => LOCAL[lang]?.[text] || text;
  const canCreate = can('ADMIN', 'WORKER');
  const isAdmin = can('ADMIN');
  const { data: metals, reload: reloadMetals } = useFetch(metalsApi.list, { status: 'ACTIVE' });
  const list = useList(salesApi.list);
  const { filters, setFilter, data, loading, reload } = list;
  const [open, setOpen] = useState(false);
  const [cancelling, setCancelling] = useState(null);

  const doCancel = async (reason) => {
    try {
      await salesApi.cancel(cancelling.id, reason);
      toast.success(tr('Sotuv bekor qilindi, qoldiq qaytarildi'));
      setCancelling(null);
      reload(); reloadMetals();
    } catch (err) { showError(err); }
  };

  const columns = [
    { key: 'id', title: tr('ID'), render: (s) => `#${s.id}` },
    { key: 'date', title: tr('Sana'), render: (s) => fmtDate(s.saleDate) },
    { key: 'metal', title: tr('Metall'), render: (s) => <span className="font-medium">{s.Metal?.name}</span> },
    { key: 'batch', title: tr('Partiya'), render: (s) => <span className="font-mono text-xs">{s.Purchase?.batchNumber}</span> },
    { key: 'quantity', title: tl('Kg'), render: (s) => fmtKg(s.quantity) },
    { key: 'pp', title: tr('Kirim narxi'), render: (s) => fmtMoney(s.purchasePrice) },
    { key: 'sp', title: tr('Sotuv narxi'), render: (s) => fmtMoney(s.salePrice) },
    { key: 'total', title: tr('Jami'), render: (s) => <b>{fmtMoney(s.totalAmount)}</b> },
    ...(can('ADMIN', 'ACCOUNTANT') ? [{ key: 'profit', title: tr('Yalpi foyda'), render: (s) => <span className={Number(s.profit) >= 0 ? 'text-emerald-700 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}>{fmtMoney(s.profit)}</span> }] : []),
    { key: 'customer', title: tr('Mijoz'), render: (s) => s.customer || '—' },
    { key: 'creator', title: tl('Sotuvchi'), render: (s) => fullName(s.creator) },
    { key: 'status', title: tr('Holat'), render: (s) => <Badge status={s.status} /> },
    ...(isAdmin ? [{
      key: 'act', title: '', render: (s) => s.status === 'ACTIVE' && (
        <button className="btn-ghost text-red-600 dark:text-red-400" title={tl("O'chirish (sabab bilan)")} onClick={() => setCancelling(s)}><MdDeleteOutline size={18} /></button>
      ),
    }] : []),
  ];

  return (
    <div className="dark:text-stone-100">
      <PageHeader title={tr('Sotuvlar')} subtitle={tl("Metall sotuvlari ro'yxati")}>
        {canCreate && <button className="btn-primary" onClick={() => setOpen(true)}><MdAdd /> {tr('Yangi sotuv')}</button>}
      </PageHeader>

      <FilterBar list={list} placeholder={tr('Mijoz, metall, partiya')} dates>
        <Select pill icon={MdCategory} value={filters.metalId || ''} onChange={(e) => setFilter('metalId', e.target.value)} placeholder={tr('Barcha metallar')}
          options={(metals || []).map((m) => ({ value: m.id, label: m.name }))} />
        <Select pill icon={MdToggleOn} value={filters.status || ''} onChange={(e) => setFilter('status', e.target.value)} placeholder={tr('Barcha holatlar')}
          options={[{ value: 'ACTIVE', label: STATUS_LABELS.ACTIVE }, { value: 'CANCELLED', label: STATUS_LABELS.CANCELLED }]} />
      </FilterBar>

      <DataTable columns={columns} rows={data?.items} loading={loading} rowClass={(s) => (s.status === 'CANCELLED' ? 'opacity-60' : '')} />
      <Pagination {...(data || {})} onChange={(p) => setFilter('page', p)} />

      <Modal open={open} title={tr('Yangi sotuv')} onClose={() => setOpen(false)} size="max-w-xl">
        {open && metals && <SaleForm metals={metals} onClose={() => setOpen(false)} onSaved={() => { setOpen(false); reload(); reloadMetals(); }} />}
      </Modal>
      <CancelModal open={!!cancelling} title={`${tl("Sotuvni o'chirish")} — #${cancelling?.id || ''}`} confirmText={tl("O'chirish")} onClose={() => setCancelling(null)} onConfirm={doCancel}
        warning={cancelling && `${tl('Bu sotuv bekor qilinadi')}: ${fmtKg(cancelling.quantity)} ${cancelling.Metal?.name} ${tl('omborga qaytariladi')}, ${fmtMoney(cancelling.totalAmount)} ${tl('tushumdan chiqariladi. Sabab auditda saqlanadi.')}`} />
    </div>
  );
}
