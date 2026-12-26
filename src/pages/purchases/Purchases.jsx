import { useState } from 'react';
import { MdAdd, MdToggleOn, MdCategory } from 'react-icons/md';
import { metalsApi, purchasesApi } from '../../api';
import useFetch from '../../hooks/useFetch';
import useList from '../../hooks/useList';
import { useAuth } from '../../context/AuthContext';
import { useSettings } from '../../context/SettingsContext';
import { useT } from '../../hooks/useT';
import { useLabels } from '../../hooks/useLabels';
import { PageHeader, Badge } from '../../components/common';
import { DataTable, Pagination } from '../../components/tables';
import { Select, FilterBar } from '../../components/forms';
import { fmtKg, fmtMoney, fmtDate, fullName } from '../../utils/format';
import { PurchaseActions, PurchaseModals } from './PurchaseModals';

const LOCAL = { uzc: { Kg: 'Кг' }, ru: { Kg: 'Кг' } };

export default function Purchases() {
  const { can } = useAuth();
  const { lang } = useSettings();
  const tr = useT();
  const { STATUS_LABELS } = useLabels();
  const tl = (text) => LOCAL[lang]?.[text] || text;
  const canCreate = can('ADMIN', 'WORKER');
  const isAdmin = can('ADMIN');
  const { data: metals } = useFetch(metalsApi.list, { status: 'ACTIVE' });
  const list = useList(purchasesApi.list);
  const { filters, setFilter, data, loading, reload } = list;
  const [action, setAction] = useState(null);

  const columns = [
    { key: 'batchNumber', title: tr('Partiya'), render: (p) => <span className="font-mono text-xs">{p.batchNumber}</span> },
    { key: 'date', title: tr('Sana'), render: (p) => fmtDate(p.purchaseDate) },
    { key: 'metal', title: tr('Metall'), render: (p) => <span className="font-medium">{p.Metal?.name}</span> },
    { key: 'quantity', title: tl('Kg'), render: (p) => fmtKg(p.quantity) },
    { key: 'price', title: tr('Narxi/kg'), render: (p) => fmtMoney(p.purchasePrice) },
    { key: 'total', title: tr('Jami'), render: (p) => <b>{fmtMoney(p.totalAmount)}</b> },
    { key: 'remaining', title: tr('Qoldiq'), render: (p) => fmtKg(p.remainingQuantity) },
    { key: 'supplier', title: tr('Yetkazib beruvchi'), render: (p) => p.supplier || '—' },
    { key: 'creator', title: tr('Kiritgan'), render: (p) => fullName(p.creator) },
    { key: 'status', title: tr('Holat'), render: (p) => <Badge status={p.status === 'CANCELLED' ? 'CANCELLED' : p.batchStatus} /> },
    ...(isAdmin ? [{ key: 'act', title: '', render: (p) => <PurchaseActions purchase={p} onAction={setAction} /> }] : []),
  ];

  return (
    <div className="dark:text-stone-100">
      <PageHeader title={tr('Metall kirimi')} subtitle={tr('Sotib olingan metall partiyalari')}>
        {canCreate && <button className="btn-primary" onClick={() => setAction({ type: 'create' })}><MdAdd /> {tr('Yangi kirim')}</button>}
      </PageHeader>

      <FilterBar list={list} placeholder={tr('Partiya, metall, yetkazib beruvchi')} dates>
        <Select pill icon={MdCategory} value={filters.metalId || ''} onChange={(e) => setFilter('metalId', e.target.value)} placeholder={tr('Barcha metallar')}
          options={(metals || []).map((m) => ({ value: m.id, label: m.name }))} />
        <Select pill icon={MdToggleOn} value={filters.status || ''} onChange={(e) => setFilter('status', e.target.value)} placeholder={tr('Barcha holatlar')}
          options={[{ value: 'ACTIVE', label: STATUS_LABELS.ACTIVE }, { value: 'CANCELLED', label: STATUS_LABELS.CANCELLED }]} />
      </FilterBar>

      <DataTable columns={columns} rows={data?.items} loading={loading} rowClass={(p) => (p.status === 'CANCELLED' ? 'opacity-60' : '')} />
      <Pagination {...(data || {})} onChange={(p) => setFilter('page', p)} />

      <PurchaseModals action={action} metals={metals} onClose={() => setAction(null)} onSaved={reload} />
    </div>
  );
}
