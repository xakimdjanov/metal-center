import { useState } from 'react';
import { toast } from 'react-toastify';
import { MdAutoAwesome, MdCategory } from 'react-icons/md';
import { purchasesApi } from '../../api';
import { showError } from '../../api/client';
import useFetch from '../../hooks/useFetch';
import { useSettings } from '../../context/SettingsContext';
import { Modal } from '../../components/common';
import { Select } from '../../components/forms';
import { fmtKg, fmtMoney } from '../../utils/format';

const TX = {
  uz: { title: 'Avtomatik saralash', found: (n, k) => `${n} ichida narxi boshqacha partiyalar bor: ${k}`, open: "Ko'rish va saralash", usual: 'Odatdagi narxi', cheap: 'Arzoni', expensive: 'Qimmati', other: "Boshqa metall bo'lishi mumkin", to: "Qaysi turga o'tkaziladi *", pick: 'Tanlang', fresh: 'yangi ochiladi', stays: (n) => `${n}da qoladi`, avg: "o'rtacha", hint: "Belgilangan partiyalar yangi turga o'tadi. Kilosi, narxi va oldingi sotuvlar o'zgarmaydi.", cancel: 'Bekor', save: 'Saralash', saved: (n) => `${n} ta partiya saralandi` },
  uzc: { title: 'Автоматик саралаш', found: (n, k) => `${n} ичида нархи бошқача партиялар бор: ${k}`, open: 'Кўриш ва саралаш', usual: 'Одатдаги нархи', cheap: 'Арзони', expensive: 'Қиммати', other: 'Бошқа металл бўлиши мумкин', to: 'Қайси турга ўтказилади *', pick: 'Танланг', fresh: 'янги очилади', stays: (n) => `${n}да қолади`, avg: 'ўртача', hint: 'Белгиланган партиялар янги турга ўтади. Килоси, нархи ва олдинги сотувлар ўзгармайди.', cancel: 'Бекор', save: 'Саралаш', saved: (n) => `${n} та партия сараланди` },
  ru: { title: 'Автосортировка', found: (n, k) => `«${n}»: есть партии с другой ценой, ${k}`, open: 'Посмотреть и сортировать', usual: 'Обычная цена', cheap: 'Дешёвые', expensive: 'Дорогие', other: 'Возможно, другой металл', to: 'В какой тип перенести *', pick: 'Выберите', fresh: 'будет создан', stays: (n) => `Останется в «${n}»`, avg: 'в среднем', hint: 'Отмеченные партии перейдут в новый тип. Вес, цена и прошлые продажи не изменятся.', cancel: 'Отмена', save: 'Сортировать', saved: (n) => `Отсортировано партий: ${n}` },
};
const NEW = 'new:';

function SortForm({ items, metals, x, onClose, onSaved }) {
  const [targets, setTargets] = useState(() => items.map((m) => m.groups.map((g) => g.metalId || (g.newName ? NEW + g.newName : ''))));
  const [off, setOff] = useState([]); // belgisi olib tashlangan partiyalar
  const [busy, setBusy] = useState(false);
  const toggle = (id) => setOff(off.includes(id) ? off.filter((v) => v !== id) : [...off, id]);
  const chosen = (g) => g.purchases.filter((p) => !off.includes(p.id));
  const groups = items.flatMap((m, i) => m.groups.map((g, k) => ({ target: targets[i][k], purchaseIds: chosen(g).map((p) => p.id) }))).filter((g) => g.purchaseIds.length);

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const { moved } = await purchasesApi.applySorting(groups.map(({ target, purchaseIds }) => (String(target).startsWith(NEW) ? { newName: target.slice(NEW.length), purchaseIds } : { metalId: target, purchaseIds })));
      toast.success(x.saved(moved));
      onClose();
      onSaved();
    } catch (err) { showError(err); } finally { setBusy(false); }
  };

  return (
    <form onSubmit={save} className="space-y-5">
      {items.map((m, i) => (
        <section key={m.metalId} className="space-y-3">
          <div className="fill rounded-2xl p-3.5">
            <div className="font-semibold">{m.name}</div>
            <div className="text-sm tabular-nums text-stone-600 dark:text-stone-300">{fmtKg(m.before.quantity)} · {x.usual}: {fmtMoney(m.usualPrice)}</div>
          </div>
          {m.groups.map((g, k) => (
            <div key={`${g.kind}${g.metalId || ''}`} className="space-y-3 rounded-2xl border border-stone-300/60 p-3 dark:border-white/10">
              <div className="flex flex-wrap items-baseline justify-between gap-x-3 px-1">
                <b>{x[g.kind]}</b>
                <span className="text-sm tabular-nums">{fmtKg(g.quantity)} · {x.avg} {fmtMoney(g.avgPrice)}</span>
              </div>
              {g.purchases.map((p) => (
                <label key={p.id} className="flex cursor-pointer items-start gap-3 px-1 text-sm">
                  <input type="checkbox" className="mt-0.5 h-5 w-5 shrink-0 accent-brand-600" checked={!off.includes(p.id)} onChange={() => toggle(p.id)} />
                  <span className="min-w-0 flex-1">
                    <span className="block tabular-nums"><b>{fmtKg(p.quantity)}</b> × {fmtMoney(p.price)}</span>
                    <span className="block text-xs text-stone-500 dark:text-stone-400">{[p.batchNumber, p.supplier, p.note].filter(Boolean).join(' · ')}</span>
                  </span>
                </label>
              ))}
              <Select icon={MdCategory} label={x.to} required={chosen(g).length > 0} value={targets[i][k]} placeholder={x.pick}
                onChange={(e) => setTargets(targets.map((row, a) => (a === i ? row.map((v, b) => (b === k ? e.target.value : v)) : row)))}
                options={[...(g.newName ? [{ value: NEW + g.newName, label: `${g.newName} (${x.fresh})` }] : []), ...(metals || []).filter((v) => v.status === 'ACTIVE' && v.id !== m.metalId).map((v) => ({ value: v.id, label: v.name }))]} />
            </div>
          ))}
          {!off.length && <div className="rounded-2xl bg-brand-50 p-3.5 text-sm text-brand-800 dark:bg-brand-900/30 dark:text-brand-200">{x.stays(m.name)}: <b className="tabular-nums">{fmtKg(m.after.quantity)}</b> · {x.avg} <b className="tabular-nums">{fmtMoney(m.after.avgPrice)}</b></div>}
        </section>
      ))}
      <p className="px-1 text-xs text-stone-500 dark:text-stone-400">{x.hint}</p>
      <div className="flex justify-end gap-2">
        <button type="button" className="btn-secondary" onClick={onClose}>{x.cancel}</button>
        <button className="btn-primary" disabled={busy || !groups.length || groups.some((g) => !g.target)}>{x.save}</button>
      </div>
    </form>
  );
}

// Dastur narxiga qarab arzon yoki adashib yozilgan partiyalarni topadi, boshliq tasdiqlaydi
export default function AutoSort({ metals, version, onSaved }) {
  const { lang } = useSettings();
  const x = TX[lang] || TX.uz;
  const { data: items } = useFetch(purchasesApi.sorting, {}, [version]);
  const [open, setOpen] = useState(false);
  if (!items?.length) return null;
  return (
    <>
      <div className="mb-4 space-y-3 rounded-3xl bg-amber-50 p-4 text-amber-900 dark:bg-amber-900/20 dark:text-amber-200">
        <div className="flex gap-3">
          <MdAutoAwesome size={22} className="mt-0.5 shrink-0" />
          <div className="space-y-1 text-sm font-medium">
            {items.map((m) => <p key={m.metalId}>{x.found(m.name, m.groups.map((g) => `${x[g.kind].toLowerCase()} ${fmtKg(g.quantity)}`).join(', '))}</p>)}
          </div>
        </div>
        <button type="button" className="btn-primary" onClick={() => setOpen(true)}>{x.open}</button>
      </div>
      <Modal open={open} title={x.title} onClose={() => setOpen(false)}>
        {open && <SortForm items={items} metals={metals} x={x} onClose={() => setOpen(false)} onSaved={onSaved} />}
      </Modal>
    </>
  );
}
