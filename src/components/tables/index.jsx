import { Spinner } from '../common';
import { useSettings } from '../../context/SettingsContext';

const EMPTY = { uz: "Ma'lumot topilmadi", uzc: "Маълумот топилмади", ru: "Данные не найдены" };
const TOTAL = { uz: 'Jami', uzc: 'Жами', ru: 'Всего' };

export function DataTable({ columns, rows, loading, empty, rowClass }) {
  const { lang } = useSettings();
  const emptyText = empty || EMPTY[lang] || EMPTY.uz;
  return (
    <div className="card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-black/5 dark:divide-white/10">
          <thead className="fill">
            <tr>{columns.map((c) => <th key={c.key} className={`th ${c.className || ''}`}>{c.title}</th>)}</tr>
          </thead>
          <tbody className="divide-y divide-black/5 dark:divide-white/5">
            {!loading && rows?.map((r, i) => (
              <tr key={r.id ?? i} className={`hover:bg-white/50 dark:hover:bg-white/5 ${rowClass ? rowClass(r) : ''}`}>
                {columns.map((c) => <td key={c.key} className={`td ${c.className || ''}`}>{c.render ? c.render(r) : r[c.key]}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {loading && <Spinner />}
      {!loading && !rows?.length && <div className="text-center text-sm text-stone-400 py-10">{emptyText}</div>}
    </div>
  );
}

export function Pagination({ page, pages, total, onChange }) {
  const { lang } = useSettings();
  const tTotal = TOTAL[lang] || TOTAL.uz;
  if (!pages || pages <= 1) return total ? <div className="text-xs text-stone-500 mt-3">{tTotal}: {total}</div> : null;
  const nums = [];
  for (let i = Math.max(1, page - 2); i <= Math.min(pages, page + 2); i++) nums.push(i);
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 mt-3">
      <div className="text-xs text-stone-500 dark:text-stone-400">{tTotal}: {total}</div>
      <div className="flex gap-1">
        <button className="btn-secondary !px-3 !py-1" disabled={page <= 1} onClick={() => onChange(page - 1)}>‹</button>
        {nums.map((n) => (
          <button key={n} onClick={() => onChange(n)} className={`btn !px-3 !py-1 ${n === page ? 'bg-brand-700 text-white' : 'fill text-stone-700 dark:text-stone-200'}`}>{n}</button>
        ))}
        <button className="btn-secondary !px-3 !py-1" disabled={page >= pages} onClick={() => onChange(page + 1)}>›</button>
      </div>
    </div>
  );
}
