import { useEffect, useId, useRef, useState } from 'react';
import { MdCheck, MdClose, MdExpandMore, MdSearch } from 'react-icons/md';
import { useSettings } from '../../context/SettingsContext';
import { translate } from '../../utils/translate';
import Popover from './Popover';

const TX = {
  uz: { none: 'Topilmadi', clear: 'Tozalash' },
  uzc: { none: 'Топилмади', clear: 'Тозалаш' },
  ru: { none: 'Не найдено', clear: 'Сбросить' },
};

// Glass ro'yxat. onChange native select kabi { target: { value } } oladi.
// pill: filtr va sozlamalar uchun ixcham ko'rinish
export default function SelectBox({ id, value, onChange, options = [], placeholder, label, required, disabled, pill, icon: Icon, className = '' }) {
  const { lang } = useSettings();
  const tx = TX[lang] || TX.uz;
  const uid = useId();
  const btn = useRef(null);
  const list = useRef(null);
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const [cur, setCur] = useState(0);

  const same = (a, b) => String(a ?? '') === String(b ?? '');
  // Majburiy bo'lmagan maydonda placeholder "hammasi" varianti bo'lib qoladi
  const hasAll = placeholder !== undefined && !required;
  const all = hasAll ? [{ value: '', label: placeholder }, ...options] : options;
  const searchable = options.length > 7;
  const shown = q ? all.filter((o) => String(o.label).toLowerCase().includes(q.toLowerCase())) : all;
  const selected = options.find((o) => same(o.value, value));
  const active = pill && hasAll && !!selected;

  const show = () => { setQ(''); setCur(Math.max(0, all.findIndex((o) => same(o.value, value)))); setOpen(true); };
  const hide = () => setOpen(false);
  const pick = (o) => {
    if (!o || o.disabled) return;
    onChange({ target: { value: String(o.value) } });
    hide();
    btn.current?.focus();
  };
  const onKey = (e) => {
    if (!open) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); show(); }
      return;
    }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); setCur((c) => Math.max(0, Math.min(shown.length - 1, c + (e.key === 'ArrowDown' ? 1 : -1)))); }
    else if (e.key === 'Enter') { e.preventDefault(); pick(shown[cur]); }
    else if (e.key === 'Tab') hide();
  };
  useEffect(() => { if (open) list.current?.children[cur]?.scrollIntoView({ block: 'nearest' }); }, [open, cur]);

  const trigger = {
    ref: btn, id: id || uid, type: 'button', disabled, onKeyDown: onKey, onClick: () => (open ? hide() : show()),
    'aria-haspopup': 'listbox', 'aria-expanded': open, 'aria-controls': open ? `${uid}l` : undefined,
    'aria-activedescendant': open && shown[cur] ? `${uid}o${cur}` : undefined,
  };
  const arrow = <MdExpandMore size={18} className={`shrink-0 opacity-60 transition-transform ${open ? 'rotate-180' : ''}`} />;

  return (
    <div className={`${pill ? `pill ${active ? 'pill-on' : ''}` : 'relative'} ${className}`}>
      {pill ? (
        <>
          <button {...trigger} className="pill-btn flex-1">
            {Icon && <Icon size={18} className="shrink-0 opacity-70" />}
            <span className="flex-1 truncate text-left">{selected?.label ?? placeholder}</span>
            {!active && arrow}
          </button>
          {active && <button type="button" className="pill-x" aria-label={tx.clear} onClick={() => onChange({ target: { value: '' } })}><MdClose size={16} /></button>}
        </>
      ) : (
        <>
          <button {...trigger} className={`input flex items-center gap-2 text-left ${open ? 'input-open' : ''}`}>
            {Icon && <Icon size={18} className="shrink-0 text-stone-400" />}
            <span className={`flex-1 truncate ${selected || hasAll ? '' : 'text-stone-400'}`}>{selected?.label ?? placeholder ?? ''}</span>
            {arrow}
          </button>
          {/* Majburiy maydonni brauzerning o'zi tekshirishi uchun */}
          {required && (
            <select required value={selected ? String(value) : ''} onChange={() => {}} tabIndex={-1} aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-full opacity-0">
              <option value="" />{selected && <option value={String(value)} />}
            </select>
          )}
        </>
      )}
      {open && (
        <Popover anchor={btn} title={label || placeholder} onClose={hide}>
          {searchable && (
            <div className="relative mb-1.5 shrink-0">
              <MdSearch size={18} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
              <input className="input !pl-9" autoFocus={window.innerWidth >= 640} value={q} onKeyDown={onKey} aria-label={translate(lang, 'Qidirish...')} placeholder={translate(lang, 'Qidirish...')}
                onChange={(e) => { setQ(e.target.value); setCur(0); }} />
            </div>
          )}
          <ul ref={list} id={`${uid}l`} role="listbox" className="min-h-0 overflow-y-auto overscroll-contain">
            {shown.map((o, i) => {
              const on = same(o.value, value);
              return (
                <li key={o.value} id={`${uid}o${i}`} role="option" aria-selected={on} aria-disabled={o.disabled || undefined} onClick={() => pick(o)} onPointerMove={() => cur !== i && setCur(i)}
                  className={`flex cursor-pointer items-center gap-3 rounded-2xl px-3 py-3 text-[15px] sm:py-2 sm:text-sm ${i === cur ? 'fill' : ''} ${on ? 'font-semibold text-brand-700 dark:text-brand-300' : 'text-stone-800 dark:text-stone-100'} ${o.disabled ? 'opacity-40' : ''}`}>
                  <span className="flex-1">{o.label}</span>{on && <MdCheck size={18} className="shrink-0" />}
                </li>
              );
            })}
            {!shown.length && <li className="px-3 py-4 text-center text-sm text-stone-500">{tx.none}</li>}
          </ul>
        </Popover>
      )}
    </div>
  );
}
