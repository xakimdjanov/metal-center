import { useId, useState } from 'react';
import { MdClose, MdRestartAlt, MdSearch, MdVisibility, MdVisibilityOff } from 'react-icons/md';
import { useSettings } from '../../context/SettingsContext';
import { translate } from '../../utils/translate';
import SelectBox from './Select';
import { DatePicker, DateRange, MonthName, MonthPicker } from './dates';

export { DateRange, MonthName, MonthPicker };

const RESET = { uz: 'Tozalash', uzc: 'Тозалаш', ru: 'Сбросить' };

export function Field({ label, children, className = '', id }) {
  return (
    <div className={`min-w-0 ${className}`}>
      {label && <label className="label" htmlFor={id}>{label}</label>}
      {children}
    </div>
  );
}

export function Input({ label, className, icon: Icon, type, ...props }) {
  const id = useId();
  const [visible, setVisible] = useState(false);
  if (type === 'date') return <Field label={label} className={className} id={id}><DatePicker id={id} label={label} {...props} /></Field>;
  const secret = type === 'password';
  return (
    <Field label={label} className={className} id={id}>
      <div className="relative">
        {Icon && <Icon size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />}
        <input id={id} type={secret && visible ? 'text' : type} inputMode={type === 'number' ? 'decimal' : undefined} className={`input ${Icon ? '!pl-10' : ''} ${secret ? '!pr-11' : ''}`} {...props} />
        {secret && (
          <button type="button" className="icon-btn !absolute right-1 top-1/2 !h-9 !w-9 -translate-y-1/2" aria-label="Parol" aria-pressed={visible} onClick={() => setVisible(!visible)}>
            {visible ? <MdVisibilityOff size={18} /> : <MdVisibility size={18} />}
          </button>
        )}
      </div>
    </Field>
  );
}

export function Select({ label, className, pill, ...props }) {
  const id = useId();
  if (pill) return <SelectBox pill label={label} className={className} {...props} />;
  return <Field label={label} className={className} id={id}><SelectBox id={id} label={label} {...props} /></Field>;
}

export function Textarea({ label, className, ...props }) {
  const id = useId();
  return <Field label={label} className={className} id={id}><textarea id={id} className="input resize-none" rows={2} {...props} /></Field>;
}

export function SearchInput({ value, onChange, placeholder = 'Qidirish...', className = 'w-full sm:w-64' }) {
  const { lang } = useSettings();
  const text = translate(lang, placeholder);
  return (
    <div className={`relative ${className}`}>
      <MdSearch size={20} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
      <input className="input !rounded-full !pl-10 !pr-10" aria-label={text} placeholder={text} value={value} onChange={(e) => onChange(e.target.value)} />
      {value && <button type="button" className="icon-btn !absolute right-1 top-1/2 !h-8 !w-8 -translate-y-1/2" aria-label={RESET[lang] || RESET.uz} onClick={() => onChange('')}><MdClose size={16} /></button>}
    </div>
  );
}

// Ro'yxat sahifalari filtri: qidiruv + chiplar. Telefonda chiplar yonga suriladi
export function FilterBar({ list, placeholder, dates, children }) {
  const { lang } = useSettings();
  const { filters, setMany, search, setSearch, dirty, reset } = list;
  return (
    <div className="card mb-4 flex flex-col gap-2.5 p-2.5 lg:flex-row lg:items-start">
      <SearchInput value={search} onChange={setSearch} placeholder={placeholder} className="w-full lg:w-72 lg:shrink-0" />
      <div className="no-bar -mx-2.5 flex min-w-0 flex-1 items-center gap-2 overflow-x-auto px-2.5 sm:flex-wrap">
        {children}
        {dates && <DateRange from={filters.from} to={filters.to} onChange={setMany} />}
        {dirty && <button type="button" className="btn-ghost fade-in shrink-0 !px-3 text-red-600 dark:text-red-400" onClick={reset}><MdRestartAlt size={18} /> {RESET[lang] || RESET.uz}</button>}
      </div>
    </div>
  );
}
