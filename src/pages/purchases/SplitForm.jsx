import { useState } from 'react';
import { toast } from 'react-toastify';
import { MdAdd, MdCategory, MdDeleteOutline, MdPayments, MdScale } from 'react-icons/md';
import { purchasesApi } from '../../api';
import { showError } from '../../api/client';
import { useSettings } from '../../context/SettingsContext';
import { Input, Select } from '../../components/forms';
import { fmtKg, fmtMoney, mulKgPrice, subKg } from '../../utils/format';

const TX = {
  uz: { title: 'Saralash', left: 'Partiyada qolgan', hint: "Ajratib olingan turni, kilosini va narxini yozing. Qolganining kilosi va narxini dastur o'zi hisoblaydi, jami pul o'zgarmaydi.", metal: 'Metall turi *', pick: 'Tanlang', kg: "Og'irlik (kg) *", price: '1 kg narxi *', add: "Yana tur qo'shish", del: 'Olib tashlash', rest: 'Qolgani', perKg: '1 kg narxi', total: 'Jami', over: "Og'irlik partiyadagidan oshib ketdi yoki qolganiga hech narsa qolmadi.", overMoney: 'Kiritilgan narxlar partiya pulidan oshib ketdi.', cancel: 'Bekor', save: 'Saralash', saved: 'Partiya saralandi' },
  uzc: { title: 'Саралаш', left: 'Партияда қолган', hint: 'Ажратиб олинган турни, килосини ва нархини ёзинг. Қолганининг килоси ва нархини дастур ўзи ҳисоблайди, жами пул ўзгармайди.', metal: 'Металл тури *', pick: 'Танланг', kg: 'Оғирлик (кг) *', price: '1 кг нархи *', add: 'Яна тур қўшиш', del: 'Олиб ташлаш', rest: 'Қолгани', perKg: '1 кг нархи', total: 'Жами', over: 'Оғирлик партиядагидан ошиб кетди ёки қолганига ҳеч нарса қолмади.', overMoney: 'Киритилган нархлар партия пулидан ошиб кетди.', cancel: 'Бекор', save: 'Саралаш', saved: 'Партия сараланди' },
  ru: { title: 'Сортировка', left: 'Осталось в партии', hint: 'Укажите отобранный тип, вес и цену. Вес и цену остатка программа посчитает сама, общая сумма не изменится.', metal: 'Тип металла *', pick: 'Выберите', kg: 'Вес (кг) *', price: 'Цена за 1 кг *', add: 'Добавить тип', del: 'Убрать', rest: 'Остальное', perKg: 'Цена за 1 кг', total: 'Итого', over: 'Вес больше, чем в партии, или на остаток ничего не осталось.', overMoney: 'Указанные цены превышают сумму партии.', cancel: 'Отмена', save: 'Сортировать', saved: 'Партия рассортирована' },
};
export const splitTexts = (lang) => TX[lang] || TX.uz;

const ROW = { metalId: '', quantity: '', purchasePrice: '' };

// Aralash partiyani turlarga bo'lish. Oxirgi tur "qolgani": kilosi va narxi avtomatik
export default function SplitForm({ purchase, metals, onClose, onSaved }) {
  const { lang } = useSettings();
  const x = splitTexts(lang);
  const [rows, setRows] = useState([ROW]);
  const [restMetal, setRestMetal] = useState('');
  const [busy, setBusy] = useState(false);
  const options = (metals || []).filter((m) => m.status === 'ACTIVE').map((m) => ({ value: m.id, label: m.name }));
  const set = (i, key) => (e) => setRows(rows.map((r, k) => (k === i ? { ...r, [key]: e.target.value } : r)));

  const cost = mulKgPrice(purchase.remainingQuantity, purchase.purchasePrice);
  const restKg = rows.reduce((left, r) => subKg(left, r.quantity), Number(purchase.remainingQuantity));
  const restMoney = rows.reduce((left, r) => left - mulKgPrice(r.quantity, r.purchasePrice), cost);
  const restPrice = restKg > 0 ? restMoney / restKg : 0;
  const filled = rows.every((r) => Number(r.quantity) > 0 && Number(r.purchasePrice) > 0);
  const error = restKg <= 0 ? x.over : restPrice < 0.01 ? x.overMoney : '';

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await purchasesApi.split(purchase.id, [...rows, { metalId: restMetal, quantity: restKg }]);
      toast.success(x.saved);
      onClose();
      onSaved();
    } catch (err) { showError(err); } finally { setBusy(false); }
  };

  return (
    <form onSubmit={save} className="space-y-4">
      <div className="fill rounded-2xl p-3.5">
        <div className="text-xs text-stone-500 dark:text-stone-400">{x.left} · {purchase.Metal?.name}</div>
        <div className="font-semibold tabular-nums">{fmtKg(purchase.remainingQuantity)} × {fmtMoney(purchase.purchasePrice)} = {fmtMoney(cost)}</div>
      </div>
      <p className="px-1 text-xs text-stone-500 dark:text-stone-400">{x.hint}</p>

      {rows.map((r, i) => (
        <div key={i} className="space-y-3 rounded-2xl border border-stone-300/60 p-3 dark:border-white/10">
          <Select icon={MdCategory} label={x.metal} required value={r.metalId} onChange={set(i, 'metalId')} placeholder={x.pick} options={options} />
          <div className="grid grid-cols-2 gap-3">
            <Input icon={MdScale} label={x.kg} type="number" min="0.001" step="0.001" required value={r.quantity} onChange={set(i, 'quantity')} />
            <Input icon={MdPayments} label={x.price} type="number" min="0.01" step="0.01" required value={r.purchasePrice} onChange={set(i, 'purchasePrice')} />
          </div>
          {rows.length > 1 && <button type="button" className="btn-ghost text-red-600 dark:text-red-400" onClick={() => setRows(rows.filter((_, k) => k !== i))}><MdDeleteOutline size={18} /> {x.del}</button>}
        </div>
      ))}
      {rows.length < 9 && <button type="button" className="btn-ghost text-brand-700 dark:text-brand-300" onClick={() => setRows([...rows, ROW])}><MdAdd size={18} /> {x.add}</button>}

      <div className="space-y-3 rounded-2xl bg-brand-50 p-3 dark:bg-brand-900/30">
        <Select icon={MdCategory} label={`${x.rest}: ${x.metal}`} required value={restMetal} onChange={(e) => setRestMetal(e.target.value)} placeholder={x.pick} options={options} />
        {filled && (error ? <p className="px-1 text-sm font-medium text-red-600 dark:text-red-400">{error}</p> : (
          <div className="flex flex-wrap justify-between gap-x-4 gap-y-1 px-1 text-sm text-brand-800 dark:text-brand-200">
            <span><b>{fmtKg(restKg)}</b></span>
            <span>{x.perKg}: <b>{fmtMoney(restPrice)}</b></span>
            <span>{x.total}: <b>{fmtMoney(restMoney)}</b></span>
          </div>
        ))}
      </div>

      <div className="flex justify-end gap-2">
        <button type="button" className="btn-secondary" onClick={onClose}>{x.cancel}</button>
        <button className="btn-primary" disabled={busy || !filled || !!error}>{x.save}</button>
      </div>
    </form>
  );
}
