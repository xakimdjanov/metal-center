import { useId, useRef, useState } from 'react';
import { MdCalendarMonth, MdChevronLeft, MdChevronRight, MdClose, MdKeyboardDoubleArrowLeft, MdKeyboardDoubleArrowRight } from 'react-icons/md';
import { useSettings } from '../../context/SettingsContext';
import { fmtDate, localToday, periodRange } from '../../utils/format';
import Popover from './Popover';

const TX = {
  uz: { months: ['Yanvar', 'Fevral', 'Mart', 'Aprel', 'May', 'Iyun', 'Iyul', 'Avgust', 'Sentabr', 'Oktabr', 'Noyabr', 'Dekabr'], days: ['Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh', 'Ya'], date: 'Sana', pick: 'Sanani tanlang', end: 'Tugash sanasini tanlang', clear: 'Tozalash', prevM: 'Oldingi oy', nextM: 'Keyingi oy', prevY: 'Oldingi yil', nextY: 'Keyingi yil', presets: { today: 'Bugun', yesterday: 'Kecha', week: '7 kun', month: 'Joriy oy', year: 'Joriy yil' } },
  uzc: { months: ['Январ', 'Феврал', 'Март', 'Апрел', 'Май', 'Июн', 'Июл', 'Август', 'Сентабр', 'Октабр', 'Ноябр', 'Декабр'], days: ['Ду', 'Се', 'Чо', 'Па', 'Жу', 'Ша', 'Як'], date: 'Сана', pick: 'Санани танланг', end: 'Тугаш санасини танланг', clear: 'Тозалаш', prevM: 'Олдинги ой', nextM: 'Кейинги ой', prevY: 'Олдинги йил', nextY: 'Кейинги йил', presets: { today: 'Бугун', yesterday: 'Кеча', week: '7 кун', month: 'Жорий ой', year: 'Жорий йил' } },
  ru: { months: ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'], days: ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'], date: 'Дата', pick: 'Выберите дату', end: 'Выберите дату окончания', clear: 'Сбросить', prevM: 'Предыдущий месяц', nextM: 'Следующий месяц', prevY: 'Предыдущий год', nextY: 'Следующий год', presets: { today: 'Сегодня', yesterday: 'Вчера', week: '7 дней', month: 'Этот месяц', year: 'Этот год' } },
};
const useTx = () => { const { lang } = useSettings(); return TX[lang] || TX.uz; };
const pad = (n) => String(n).padStart(2, '0');

function Calendar({ from, to, onPick }) {
  const tx = useTx();
  const today = localToday();
  const [ym, setYm] = useState(() => { const [y, m] = (to || from || today).split('-').map(Number); return y * 12 + m - 1; });
  const y = Math.floor(ym / 12);
  const m = ym % 12;
  const offset = (new Date(y, m, 1).getDay() + 6) % 7;
  const count = new Date(y, m + 1, 0).getDate();
  const nav = (d, label, Icon) => <button type="button" className="icon-btn !h-9 !w-9" aria-label={label} onClick={() => setYm(ym + d)}><Icon size={20} /></button>;
  return (
    <div className="mx-auto w-full max-w-[340px] p-1.5 sm:w-[340px]">
      <div className="mb-1 flex items-center">
        {nav(-12, tx.prevY, MdKeyboardDoubleArrowLeft)}{nav(-1, tx.prevM, MdChevronLeft)}
        <div className="flex-1 text-center text-sm font-semibold text-stone-900 dark:text-stone-100" aria-live="polite">{tx.months[m]} {y}</div>
        {nav(1, tx.nextM, MdChevronRight)}{nav(12, tx.nextY, MdKeyboardDoubleArrowRight)}
      </div>
      <div className="grid grid-cols-7 text-center">
        {tx.days.map((d) => <div key={d} className="py-1.5 text-[11px] font-medium text-stone-500 dark:text-stone-400">{d}</div>)}
        {Array.from({ length: offset }, (_, i) => <span key={`e${i}`} />)}
        {Array.from({ length: count }, (_, i) => {
          const d = `${y}-${pad(m + 1)}-${pad(i + 1)}`;
          const edge = d === from || d === to;
          const mid = from && to && d > from && d < to;
          return (
            <button key={d} type="button" aria-pressed={edge} aria-label={fmtDate(d)} onClick={() => onPick(d)}
              className={`my-0.5 grid h-10 place-items-center text-sm tabular-nums sm:h-9 ${mid ? 'bg-brand-500/15 text-stone-900 dark:text-stone-100' : `rounded-full ${edge ? 'bg-brand-700 font-semibold text-white' : `text-stone-700 hover:bg-stone-500/15 dark:text-stone-200 ${d === today ? 'font-bold !text-brand-700 dark:!text-brand-300' : ''}`}`}`}>
              {i + 1}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// Formadagi bitta sana. onChange native input kabi { target: { value } } oladi
export function DatePicker({ id, value, onChange, label, disabled }) {
  const tx = useTx();
  const ref = useRef(null);
  const [open, setOpen] = useState(false);
  const auto = useId();
  return (
    <>
      <button ref={ref} id={id || auto} type="button" disabled={disabled} aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(!open)}
        className={`input flex items-center gap-2 text-left ${open ? 'input-open' : ''}`}>
        <span className={`flex-1 truncate tabular-nums ${value ? '' : 'text-stone-400'}`}>{value ? fmtDate(value) : tx.pick}</span>
        <MdCalendarMonth size={18} className="shrink-0 text-stone-400" />
      </button>
      {open && (
        <Popover anchor={ref} title={label || tx.pick} onClose={() => setOpen(false)}>
          <Calendar from={value} to={value} onPick={(d) => { onChange({ target: { value: d } }); setOpen(false); ref.current?.focus(); }} />
        </Popover>
      )}
    </>
  );
}

export function MonthName({ value }) {
  const tx = useTx();
  const [y, m] = value.split('-');
  return `${tx.months[m - 1]} ${y}`;
}

// Oy tanlash: value va onChange 'YYYY-MM'
export function MonthPicker({ value, onChange }) {
  const tx = useTx();
  const [y, m] = value.split('-').map(Number);
  const go = (d) => { const n = y * 12 + m - 1 + d; onChange(`${Math.floor(n / 12)}-${pad((n % 12) + 1)}`); };
  return (
    <div className="pill">
      <button type="button" className="icon-btn !h-9 !w-9" aria-label={tx.prevM} onClick={() => go(-1)}><MdChevronLeft size={20} /></button>
      <span className="min-w-[116px] text-center text-sm font-semibold tabular-nums" aria-live="polite"><MonthName value={value} /></span>
      <button type="button" className="icon-btn !h-9 !w-9" aria-label={tx.nextM} onClick={() => go(1)}><MdChevronRight size={20} /></button>
    </div>
  );
}

// Filtr uchun sana oralig'i: tayyor davrlar + kalendar
export function DateRange({ from, to, onChange, presets = true, clearable = true }) {
  const tx = useTx();
  const ref = useRef(null);
  const [open, setOpen] = useState(false);
  const [start, setStart] = useState('');
  const active = !!(from || to);
  const text = !active ? tx.date : from === to ? fmtDate(from) : `${from ? fmtDate(from) : '…'} – ${to ? fmtDate(to) : '…'}`;
  const close = () => { setOpen(false); setStart(''); };
  const pick = (d) => {
    if (!start) { setStart(d); return; }
    onChange(start < d ? { from: start, to: d } : { from: d, to: start });
    close();
  };
  return (
    <div className={`pill ${active ? 'pill-on' : ''}`}>
      <button ref={ref} type="button" className="pill-btn" aria-haspopup="dialog" aria-expanded={open} onClick={() => (open ? close() : setOpen(true))}>
        <MdCalendarMonth size={18} className="shrink-0 opacity-70" /><span className="tabular-nums">{text}</span>
      </button>
      {active && clearable && <button type="button" className="pill-x" aria-label={tx.clear} onClick={() => onChange({ from: '', to: '' })}><MdClose size={16} /></button>}
      {open && (
        <Popover anchor={ref} title={tx.date} onClose={close}>
          {presets && (
            <div className="flex flex-wrap gap-1.5 justify-center p-1.5 sm:max-w-[352px]">
              {Object.entries(tx.presets).map(([k, l]) => {
                const r = periodRange(k);
                return <button key={k} type="button" onClick={() => { onChange(r); close(); }} className={`rounded-full px-2.5 py-1.5 text-xs font-medium ${r.from === from && r.to === to ? 'bg-brand-700 text-white' : 'fill text-stone-700 dark:text-stone-200'}`}>{l}</button>;
              })}
            </div>
          )}
          <Calendar from={start || from} to={start || to} onPick={pick} />
          {start && <div className="pb-2 text-center text-xs text-stone-500 dark:text-stone-400" role="status">{fmtDate(start)} – {tx.end}</div>}
        </Popover>
      )}
    </div>
  );
}
