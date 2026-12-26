import { useState } from 'react';
import { toast } from 'react-toastify';
import { MdCallSplit, MdCategory, MdDeleteOutline, MdEdit, MdLocalShipping, MdPayments, MdScale } from 'react-icons/md';
import { purchasesApi } from '../../api';
import { showError } from '../../api/client';
import { useSettings } from '../../context/SettingsContext';
import { useT } from '../../hooks/useT';
import { Modal, CancelModal } from '../../components/common';
import { Input, Select, Textarea } from '../../components/forms';
import SplitForm, { splitTexts } from './SplitForm';
import { fmtKg, fmtMoney, mulKgPrice, localToday } from '../../utils/format';

const LOCAL = {
  uzc: {
    'O\'chirish (sabab bilan)': 'Ўчириш (сабаб билан)',
    'O\'chirish': 'Ўчириш',
    'Tahrirlash': 'Таҳрирлаш',
    'Bekor': 'Бекор',
    'Saqlash': 'Сақлаш',
    'Og\'irlik (kg) *': 'Оғирлик (кг) *',
    '1 kg narxi (so\'m) *': '1 кг нархи (сўм) *',
    'Kirimni o\'chirish': 'Киримни ўчириш',
    'Partiyani tahrirlash': 'Партияни таҳрирлаш',
    'Bu partiyadan sotilgan:': 'Бу партиядан сотилган:',
    'Metall turini almashtirib, og\'irlikni bundan kamaytirib bo\'lmaydi. Narx o\'zgarsa, sotuvlar foydasi qayta hisoblanadi.': 'Металл турини алмаштириб, оғирликни бундан камайтириб бўлмайди. Нарх ўзгарса, сотувлар фойдаси қайта ҳисобланади.',
    'Bu partiyadan sotuvlar mavjud. Avval bog\'liq sotuvlarni bekor qiling.': 'Бу партиядан сотувлар мавжуд. Аввал боғлиқ сотувларни бекор қилинг.',
    'Partiya bekor qilinadi, ombordan chiqariladi va tarixda saqlanadi. Sabab auditda ko\'rinadi.': 'Партия бекор қилинади, омбордан чиқарилади ва тарихда сақланади. Сабаб аудитда кўринади.',
  },
  ru: {
    'O\'chirish (sabab bilan)': 'Удалить (с указанием причины)',
    'O\'chirish': 'Удалить',
    'Tahrirlash': 'Изменить',
    'Bekor': 'Отмена',
    'Saqlash': 'Сохранить',
    'Og\'irlik (kg) *': 'Вес (кг) *',
    '1 kg narxi (so\'m) *': 'Цена за 1 кг (сум) *',
    'Kirimni o\'chirish': 'Удалить приход',
    'Partiyani tahrirlash': 'Изменить партию',
    'Bu partiyadan sotilgan:': 'Из этой партии продано:',
    'Metall turini almashtirib, og\'irlikni bundan kamaytirib bo\'lmaydi. Narx o\'zgarsa, sotuvlar foydasi qayta hisoblanadi.': 'Тип металла изменить нельзя, вес не может быть меньше проданного. При изменении цены прибыль продаж пересчитается.',
    'Bu partiyadan sotuvlar mavjud. Avval bog\'liq sotuvlarni bekor qiling.': 'По этой партии есть продажи. Сначала отмените связанные продажи.',
    'Partiya bekor qilinadi, ombordan chiqariladi va tarixda saqlanadi. Sabab auditda ko\'rinadi.': 'Партия будет отменена, списана со склада и сохранена в истории. Причина будет видна в аудите.',
  },
};
const useTl = () => { const { lang } = useSettings(); return (text) => LOCAL[lang]?.[text] || text; };

const EMPTY = () => ({ metalId: '', quantity: '', purchasePrice: '', supplier: '', note: '', purchaseDate: localToday() });
const fromPurchase = (p) => ({
  metalId: p.metalId, quantity: String(Number(p.quantity)), purchasePrice: String(Number(p.purchasePrice)),
  supplier: p.supplier || '', note: p.note || '', purchaseDate: p.purchaseDate,
});

function PurchaseForm({ metals, purchase, onClose, onSaved }) {
  const tr = useT();
  const tl = useTl();
  const [form, setForm] = useState(() => (purchase ? fromPurchase(purchase) : EMPTY()));
  const [busy, setBusy] = useState(false);
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });
  const sold = Number(purchase?.soldQuantity || 0);
  const options = (metals || []).filter((m) => m.status === 'ACTIVE' || m.id === purchase?.metalId).map((m) => ({ value: m.id, label: m.name }));
  if (purchase && !options.some((o) => o.value === purchase.metalId)) options.unshift({ value: purchase.metalId, label: purchase.Metal?.name });

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      if (purchase) await purchasesApi.update(purchase.id, form);
      else await purchasesApi.create(form);
      toast.success(tr('Kirim saqlandi'));
      onClose();
      onSaved();
    } catch (err) { showError(err); } finally { setBusy(false); }
  };

  return (
    <form onSubmit={save} className="space-y-4">
      {sold > 0 && (
        <div className="rounded-xl bg-amber-50 dark:bg-amber-900/20 text-amber-800 dark:text-amber-300 text-sm p-3">
          {tl('Bu partiyadan sotilgan:')} <b>{fmtKg(sold)}</b>. {tl("Metall turini almashtirib, og'irlikni bundan kamaytirib bo'lmaydi. Narx o'zgarsa, sotuvlar foydasi qayta hisoblanadi.")}
        </div>
      )}
      <Select icon={MdCategory} label={tr('Metall turi *')} required disabled={sold > 0} value={form.metalId} onChange={set('metalId')} placeholder={tr('Tanlang')} options={options} />
      <div className="grid grid-cols-2 gap-3">
        <Input icon={MdScale} label={tl("Og'irlik (kg) *")} type="number" min={sold || '0.001'} step="0.001" required value={form.quantity} onChange={set('quantity')} />
        <Input icon={MdPayments} label={tl("1 kg narxi (so'm) *")} type="number" min="0.01" step="0.01" required value={form.purchasePrice} onChange={set('purchasePrice')} />
      </div>
      <div className="rounded-2xl bg-brand-50 dark:bg-brand-900/30 p-4 flex justify-between items-center">
        <span className="text-sm text-brand-700 dark:text-brand-300">{tr('Jami sotib olish summasi')}</span>
        <span className="text-lg font-bold text-brand-800 dark:text-brand-200">{fmtMoney(mulKgPrice(form.quantity, form.purchasePrice))}</span>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Input icon={MdLocalShipping} label={tr('Yetkazib beruvchi')} value={form.supplier} onChange={set('supplier')} />
        <Input label={tr('Kirim sanasi')} type="date" value={form.purchaseDate} onChange={set('purchaseDate')} />
      </div>
      <Textarea label={tr('Izoh')} value={form.note} onChange={set('note')} />
      <div className="flex justify-end gap-2">
        <button type="button" className="btn-secondary" onClick={onClose}>{tl('Bekor')}</button>
        <button className="btn-primary" disabled={busy}>{tl('Saqlash')}</button>
      </div>
    </form>
  );
}

// Ro'yxatdagi tahrirlash va o'chirish tugmalari (faqat boshliqqa chiqariladi)
export function PurchaseActions({ purchase, onAction }) {
  const tl = useTl();
  const { lang } = useSettings();
  const sort = splitTexts(lang).title;
  if (purchase.status !== 'ACTIVE') return null;
  return (
    <div className="flex justify-end gap-1">
      {Number(purchase.remainingQuantity) > 0 && <button type="button" className="btn-ghost text-brand-700 dark:text-brand-300" title={sort} onClick={() => onAction({ type: 'split', purchase })}><MdCallSplit size={18} /> {sort}</button>}
      <button type="button" className="btn-ghost" title={tl('Tahrirlash')} aria-label={tl('Tahrirlash')} onClick={() => onAction({ type: 'edit', purchase })}><MdEdit size={18} /></button>
      <button type="button" className="btn-ghost text-red-600 dark:text-red-400" title={tl("O'chirish (sabab bilan)")} aria-label={tl("O'chirish (sabab bilan)")} onClick={() => onAction({ type: 'delete', purchase })}><MdDeleteOutline size={18} /></button>
    </div>
  );
}

// action: null | { type: 'create' } | { type: 'edit' | 'split' | 'delete', purchase }
export function PurchaseModals({ action, metals, onClose, onSaved }) {
  const tr = useT();
  const tl = useTl();
  const p = action?.purchase;
  const { lang } = useSettings();
  const deleting = action?.type === 'delete';
  const splitting = action?.type === 'split';

  const doCancel = async (reason) => {
    try {
      await purchasesApi.cancel(p.id, reason);
      toast.success(tr('Kirim bekor qilindi'));
      onClose();
      onSaved();
    } catch (err) { showError(err); }
  };

  return (
    <>
      <Modal open={!!action && !deleting && !splitting} title={p ? `${tl('Partiyani tahrirlash')} — ${p.batchNumber}` : tr('Yangi metall kirimi')} onClose={onClose}>
        {action && !deleting && !splitting && <PurchaseForm key={p?.id || 'new'} metals={metals} purchase={p} onClose={onClose} onSaved={onSaved} />}
      </Modal>
      <Modal open={splitting} title={`${splitTexts(lang).title} — ${p?.batchNumber || ''}`} onClose={onClose}>
        {splitting && <SplitForm key={p.id} metals={metals} purchase={p} onClose={onClose} onSaved={onSaved} />}
      </Modal>
      <CancelModal open={deleting} title={`${tl("Kirimni o'chirish")} — ${p?.batchNumber || ''}`} confirmText={tl("O'chirish")} onClose={onClose} onConfirm={doCancel}
        warning={deleting && (Number(p.soldQuantity) > 0 ? tl("Bu partiyadan sotuvlar mavjud. Avval bog'liq sotuvlarni bekor qiling.") : tl("Partiya bekor qilinadi, ombordan chiqariladi va tarixda saqlanadi. Sabab auditda ko'rinadi."))} />
    </>
  );
}
