import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { MdChevronRight, MdClose } from 'react-icons/md';
import { STATUS_COLORS, STATUS_LABELS as STATUS_LABELS_UZ } from '../../utils/constants';
import { PERIODS as PERIODS_UZ, periodRange } from '../../utils/format';
import { useSettings } from '../../context/SettingsContext';
import { useLabels } from '../../hooks/useLabels';
import { DateRange } from '../forms';
import { t } from '../../utils/i18n';

export function PageHeader({ title, subtitle, children }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end gap-3 mb-6">
      <div className="flex-1">
        <h1 className="text-[28px] leading-tight tracking-tight font-bold text-stone-900 dark:text-stone-100">{title}</h1>
        {subtitle && <p className="text-sm text-stone-500 dark:text-stone-400 mt-1">{subtitle}</p>}
      </div>
      <div className="flex flex-wrap gap-2 min-w-0">{children}</div>
    </div>
  );
}

export function StatCard({ label, value, icon: Icon, tone = 'brand', hint, compact, to }) {
  const tones = {
    brand: 'bg-brand-50 text-brand-700 dark:bg-brand-900/30 dark:text-brand-300', green: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300',
    red: 'bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-300', amber: 'bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300', stone: 'bg-stone-100 text-stone-700 dark:bg-white/10 dark:text-stone-200',
  };
  const Box = to ? Link : 'div';
  return (
    <Box {...(to && { to })} className={`card p-4 flex items-start gap-3 ${to ? 'relative transition hover:brightness-105 hover:-translate-y-0.5 active:scale-[.98]' : ''} ${compact ? 'flex-col sm:flex-row' : ''}`}>
      {Icon && <div className={`w-10 h-10 shrink-0 rounded-2xl grid place-items-center ${tones[tone]}`}><Icon size={20} /></div>}
      <div className="min-w-0 flex-1">
        <div className="text-xs text-stone-500 dark:text-stone-400">{label}</div>
        <div className={`tracking-tight tabular-nums font-bold text-stone-900 dark:text-stone-100 ${compact ? 'text-base' : 'text-xl'}`}>{value}</div>
        {hint && <div className="text-xs text-stone-400 dark:text-stone-500">{hint}</div>}
      </div>
      {to && <MdChevronRight size={20} className="absolute right-3 top-3 text-stone-400" />}
    </Box>
  );
}

export function Badge({ status, children }) {
  const { STATUS_LABELS } = useLabels();
  return (
    <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_COLORS[status] || 'bg-stone-100 text-stone-600 dark:bg-white/10 dark:text-stone-300'}`}>
      {children || STATUS_LABELS[status] || STATUS_LABELS_UZ[status] || status}
    </span>
  );
}

export function Modal({ open, title, onClose, children, size = 'max-w-lg' }) {
  useEffect(() => {
    if (!open) return undefined;
    const h = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [open, onClose]);
  if (!open) return null;
  return createPortal(
    <div className="fade-in fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/30 p-2 sm:p-4">
      <div className={`glass-sheet sheet-in text-stone-800 dark:text-stone-100 w-full ${size} rounded-[32px] max-h-[92vh] flex flex-col`}>
        <div className="flex items-center px-5 py-4 border-b border-black/5 dark:border-white/10">
          <h3 className="flex-1 font-semibold text-stone-900 dark:text-stone-100">{title}</h3>
          <button className="icon-btn fill" aria-label="Close" onClick={onClose}><MdClose size={20} /></button>
        </div>
        <div className="p-5 overflow-y-auto">{children}</div>
      </div>
    </div>,
    document.body,
  );
}

export function CancelModal({ open, title, warning, onClose, onConfirm, confirmText }) {
  const { lang } = useSettings();
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => { if (open) setReason(''); }, [open]);
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try { await onConfirm(reason); } finally { setBusy(false); }
  };
  return (
    <Modal open={open} title={title || t(lang, 'delete')} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        {warning && <div className="rounded-xl bg-amber-50 dark:bg-amber-900/20 text-amber-800 dark:text-amber-300 text-sm p-3">{warning}</div>}
        <div>
          <label className="label">{t(lang, 'reason')}</label>
          <textarea className="input" rows={3} required minLength={3} placeholder={t(lang, 'reasonPlaceholder')} value={reason} onChange={(e) => setReason(e.target.value)} />
          <p className="text-xs text-stone-400 mt-1">{t(lang, 'reasonHint')}</p>
        </div>
        <div className="flex justify-end gap-2">
          <button type="button" className="btn-secondary" onClick={onClose}>{t(lang, 'close')}</button>
          <button className="btn-danger" disabled={busy || reason.trim().length < 3}>{confirmText || t(lang, 'confirmDelete')}</button>
        </div>
      </form>
    </Modal>
  );
}

const PERIOD_I18N = {
  uz: { all: 'Hammasi', today: 'Bugun', yesterday: 'Kecha', week: 'Oxirgi 7 kun', month: 'Joriy oy', year: 'Joriy yil', custom: 'Maxsus' },
  uzc: { all: 'Ҳаммаси', today: 'Бугун', yesterday: 'Кеча', week: 'Охирги 7 кун', month: 'Жорий ой', year: 'Жорий йил', custom: 'Махсус' },
  ru: { all: 'Все', today: 'Сегодня', yesterday: 'Вчера', week: 'Последние 7 дней', month: 'Текущий месяц', year: 'Текущий год', custom: 'Период' },
};

export function PeriodFilter({ value, onChange, withAll = false }) {
  const { lang } = useSettings();
  const [key, setKey] = useState(value.key || 'month');
  const labels = PERIOD_I18N[lang] || PERIOD_I18N.uz;
  const choose = (k) => {
    setKey(k);
    if (k === 'all') onChange({ key: k });
    else if (k !== 'custom') onChange({ key: k, ...periodRange(k) });
    else onChange({ ...value, key: k });
  };
  const items = (withAll ? [{ key: 'all' }, ...PERIODS_UZ] : PERIODS_UZ);
  return (
    <div className="flex flex-wrap items-center gap-2 min-w-0 max-w-full">
      <div className="segmented">
        {items.map((p) => (
          <button key={p.key} onClick={() => choose(p.key)}
            className={`segment ${key === p.key ? 'segment-on' : ''}`}>
            {labels[p.key] || p.label}
          </button>
        ))}
      </div>
      {key === 'custom' && (
        <DateRange presets={false} clearable={false} from={value.from} to={value.to} onChange={(r) => onChange({ ...value, key, ...r })} />
      )}
    </div>
  );
}

export function Spinner() {
  return <div className="flex justify-center py-10"><div className="w-8 h-8 border-4 border-brand-100 border-t-brand-700 rounded-full animate-spin" /></div>;
}


