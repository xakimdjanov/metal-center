import { useState } from 'react';
import { MdCategory, MdInventory2 } from 'react-icons/md';
import { metalsApi, purchasesApi } from '../../api';
import useFetch from '../../hooks/useFetch';
import useList from '../../hooks/useList';
import { useAuth } from '../../context/AuthContext';
import { useSettings } from '../../context/SettingsContext';
import { useT } from '../../hooks/useT';
import { PageHeader, Badge } from '../../components/common';
import { DataCards, Pagination } from '../../components/tables';
import { Select, FilterBar } from '../../components/forms';
import { fmtKg, fmtMoney, fmtDate } from '../../utils/format';
import AutoSort from './AutoSort';
import { PurchaseActions, PurchaseModals } from '../purchases/PurchaseModals';

const LOCAL = {
  uzc: {
    "Ombor": 'Омбор',
    "Metall turlari bo'yicha joriy qoldiq": 'Металл турлари бўйича жорий қолдиқ',
    "O'rtacha kirim narxi": 'Ўртача кирим нархи',
    "Boshlang'ich": 'Бошланғич',
    'Sotilgan': 'Сотилган',
    'Qolgan': 'Қолган',
  },
  ru: {
    "Ombor": 'Склад',
    "Metall turlari bo'yicha joriy qoldiq": 'Текущий остаток по типам металлов',
    "O'rtacha kirim narxi": 'Средняя цена прихода',
    "Boshlang'ich": 'Начальное',
    'Sotilgan': 'Продано',
    'Qolgan': 'Осталось',
  },
};

export default function Inventory() {
  const { can } = useAuth();
  const showCost = can('ADMIN', 'ACCOUNTANT');
  const { lang } = useSettings();
  const tr = useT();
  const tx = (s) => LOCAL[lang]?.[s] || tr(s);
  const { data: metals, reload: reloadMetals } = useFetch(metalsApi.list, {});
  const list = useList(purchasesApi.list, { scope: 'inventory', status: 'ACTIVE' });
  const { filters, setFilter, data, loading, reload } = list;
  const [version, setVersion] = useState(0); // o'zgarishdan keyin saralash taklifi qayta hisoblanadi
  const refresh = () => { reload(); reloadMetals(); setVersion((v) => v + 1); };
  const [action, setAction] = useState(null);

  const metalCols = [
    { key: 'name', title: tr('Metall'), card: 'title' },
    { key: 'currentStock', title: tr('Qoldiq'), card: 'main', render: (m) => fmtKg(m.currentStock) },
    { key: 'avg', title: tx("O'rtacha kirim narxi"), render: (m) => fmtMoney(m.avgPurchasePrice) },
    ...(showCost ? [{ key: 'value', title: tr('Qoldiq tannarxi'), render: (m) => fmtMoney(m.stockValue) }] : []),
  ];

  const batchCols = [
    { key: 'batchNumber', title: tr('Partiya'), render: (p) => <span className="font-mono text-xs text-stone-700 dark:text-stone-300">{p.batchNumber}</span> },
    { key: 'metal', title: tr('Metall'), card: 'title', render: (p) => p.Metal?.name },
    { key: 'quantity', title: tx("Boshlang'ich"), render: (p) => fmtKg(p.quantity) },
    { key: 'sold', title: tx('Sotilgan'), render: (p) => fmtKg(p.soldQuantity) },
    { key: 'remaining', title: tx('Qolgan'), card: 'main', render: (p) => fmtKg(p.remainingQuantity) },
    { key: 'price', title: tr('Kirim narxi'), render: (p) => fmtMoney(p.purchasePrice) },
    ...(showCost ? [{ key: 'cost', title: tr('Qoldiq tannarxi'), render: (p) => fmtMoney(p.remainingCost) }] : []),
    { key: 'date', title: tr('Kirim sanasi'), render: (p) => fmtDate(p.purchaseDate) },
    { key: 'status', title: tr('Holat'), card: 'badge', render: (p) => <Badge status={p.batchStatus} /> },
    ...(can('ADMIN') ? [{ key: 'act', card: 'actions', render: (p) => <PurchaseActions purchase={p} onAction={setAction} /> }] : []),
  ];

  return (
    <div className="space-y-8">
      <div>
        <PageHeader title={tx("Ombor")} subtitle={tx("Metall turlari bo'yicha joriy qoldiq")} />
        {can('ADMIN') && <AutoSort metals={metals} version={version} onSaved={refresh} />}
        <DataCards columns={metalCols} rows={metals?.filter((m) => Number(m.currentStock) > 0 || m.status === 'ACTIVE')} loading={!metals} />
      </div>
      <div>
        <PageHeader title={tr("Kirim partiyalari")} subtitle={tr("Har bir partiya alohida hisoblanadi")} />
        <FilterBar list={list} placeholder={tr("Partiya, metall...")}>
          <Select pill icon={MdCategory} value={filters.metalId || ''} onChange={(e) => setFilter('metalId', e.target.value)} placeholder={tr("Barcha metallar")}
            options={(metals || []).map((m) => ({ value: m.id, label: m.name }))} />
          <Select pill icon={MdInventory2} value={filters.available || ''} onChange={(e) => setFilter('available', e.target.value)} placeholder={tr("Barcha partiyalar")}
            options={[{ value: 'true', label: tr('Faqat mavjud') }]} />
        </FilterBar>
        <DataCards columns={batchCols} rows={data?.items} loading={loading} />
        <Pagination {...(data || {})} onChange={(p) => setFilter('page', p)} />
        <PurchaseModals action={action} metals={metals} onClose={() => setAction(null)} onSaved={refresh} />
      </div>
    </div>
  );
}
