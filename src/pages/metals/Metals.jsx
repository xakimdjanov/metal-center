import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { MdAdd, MdEdit, MdDeleteOutline } from 'react-icons/md';
import { metalsApi } from '../../api';
import { showError } from '../../api/client';
import useFetch from '../../hooks/useFetch';
import { useAuth } from '../../context/AuthContext';
import { useSettings } from '../../context/SettingsContext';
import { useT } from '../../hooks/useT';
import { PageHeader, Badge, Modal } from '../../components/common';
import { DataTable } from '../../components/tables';
import { Input, Select, SearchInput } from '../../components/forms';
import { fmtKg, fmtMoney, fmtDate } from '../../utils/format';
import DeleteMetal from './DeleteMetal';

const EMPTY = { name: '', category: '', salePrice: '', status: 'ACTIVE' };

const LOCAL = {
  uzc: {
    "Metall turlari": 'Металл турлари',
    "Metall turlari va ularning umumiy qoldig'i": 'Металл турлари ва уларнинг умумий қолдиғи',
    "O'rtacha kirim narxi": 'Ўртача кирим нархи',
    'Birlik': 'Бирлик',
    'Holati': 'Ҳолати',
    "Tavsiya etilgan sotuv narxi (so'm/kg)": "Тавсия этилган сотув нархи (сўм/кг)",
    'Rangli metall, qora metall...': 'Рангли металл, қора металл...',
    'Bekor': 'Бекор',
    'Saqlash': 'Сақлаш',
  },
  ru: {
    "Metall turlari": 'Типы металлов',
    "Metall turlari va ularning umumiy qoldig'i": 'Типы металлов и их общий остаток',
    "O'rtacha kirim narxi": 'Средняя цена прихода',
    'Birlik': 'Ед.',
    'Holati': 'Статус',
    "Tavsiya etilgan sotuv narxi (so'm/kg)": 'Рекомендуемая цена продажи (сум/кг)',
    'Rangli metall, qora metall...': 'Цветной металл, чёрный металл...',
    'Bekor': 'Отмена',
    'Saqlash': 'Сохранить',
  },
};

export default function Metals() {
  const { can } = useAuth();
  const isAdmin = can('ADMIN');
  const { lang } = useSettings();
  const tr = useT();
  const tx = (s) => LOCAL[lang]?.[s] || tr(s);
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  useEffect(() => { const id = setTimeout(() => setQuery(search.trim()), 300); return () => clearTimeout(id); }, [search]);
  const { data, loading, reload } = useFetch(metalsApi.list, { search: query });
  const [form, setForm] = useState(null);
  const [busy, setBusy] = useState(false);
  const [deleting, setDeleting] = useState(null);

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const body = { name: form.name, category: form.category, salePrice: Number(form.salePrice) > 0 ? form.salePrice : null, status: form.status };
      if (form.id) await metalsApi.update(form.id, body); else await metalsApi.create(body);
      toast.success(tr('Saqlandi'));
      setForm(null);
      reload();
    } catch (err) { showError(err); } finally { setBusy(false); }
  };

  const columns = [
    { key: 'name', title: tr('Metall'), render: (m) => <span className="font-medium text-stone-900 dark:text-stone-100">{m.name}</span> },
    { key: 'category', title: tr('Kategoriya') },
    { key: 'unit', title: tx('Birlik') },
    { key: 'currentStock', title: tr('Joriy qoldiq'), render: (m) => fmtKg(m.currentStock) },
    { key: 'avg', title: tx("O'rtacha kirim narxi"), render: (m) => fmtMoney(m.avgPurchasePrice) },
    { key: 'salePrice', title: tr('Sotuv narxi'), render: (m) => (m.salePrice ? fmtMoney(m.salePrice) : '—') },
    { key: 'createdAt', title: tr('Yaratilgan'), render: (m) => fmtDate(m.createdAt) },
    { key: 'status', title: tx('Holati'), render: (m) => <Badge status={m.status} /> },
    ...(isAdmin ? [{ key: 'act', title: '', render: (m) => (
      <div className="flex justify-end gap-1">
        <button className="btn-ghost" aria-label={tr('Metallni tahrirlash')} onClick={() => setForm({ ...EMPTY, ...m, salePrice: m.salePrice || '' })}><MdEdit /></button>
        <button className="btn-ghost text-red-600 dark:text-red-400" aria-label={`O'chirish: ${m.name}`} onClick={() => setDeleting(m)}><MdDeleteOutline size={18} /></button>
      </div>
    ) }] : []),
  ];

  return (
    <div className="space-y-4">
      <PageHeader title={tx("Metall turlari")} subtitle={tx("Metall turlari va ularning umumiy qoldig'i")}>
        <SearchInput value={search} onChange={setSearch} />
        {isAdmin && <button className="btn-primary" onClick={() => setForm(EMPTY)}><MdAdd /> {tr('Yangi metall')}</button>}
      </PageHeader>
      <DataTable columns={columns} rows={data} loading={loading} />

      <Modal open={!!form} title={form?.id ? tr('Metallni tahrirlash') : tr('Yangi metall turi')} onClose={() => setForm(null)}>
        {form && (
          <form onSubmit={save} className="space-y-4">
            <Input label={tr('Metall nomi *')} required maxLength={80} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <Input label={tr('Kategoriya')} maxLength={80} value={form.category || ''} onChange={(e) => setForm({ ...form, category: e.target.value })} placeholder={tx('Rangli metall, qora metall...')} />
            <Input label={tx("Tavsiya etilgan sotuv narxi (so'm/kg)")} type="number" min="0" step="0.01" value={form.salePrice} onChange={(e) => setForm({ ...form, salePrice: e.target.value })} />
            <Select label={tx('Holati')} value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}
              options={[{ value: 'ACTIVE', label: tr('Faol') }, { value: 'INACTIVE', label: tr('Nofaol') }]} />
            <div className="flex justify-end gap-2">
              <button type="button" className="btn-secondary" onClick={() => setForm(null)}>{tx('Bekor')}</button>
              <button className="btn-primary" disabled={busy}>{tx('Saqlash')}</button>
            </div>
          </form>
        )}
      </Modal>
      <DeleteMetal metal={deleting} onClose={() => setDeleting(null)} onDeleted={reload} />
    </div>
  );
}
