import { useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { MdAdd, MdEdit, MdBlock, MdCheckCircle, MdChevronRight, MdToggleOn, MdBadge, MdSend, MdDelete } from 'react-icons/md';
import { usersApi } from '../../api';
import { showError } from '../../api/client';
import useList from '../../hooks/useList';
import { useAuth } from '../../context/AuthContext';
import { useT } from '../../hooks/useT';
import { useLabels } from '../../hooks/useLabels';
import { PageHeader, Badge } from '../../components/common';
import { DataTable, Pagination } from '../../components/tables';
import { Select, FilterBar } from '../../components/forms';
import { fmtDateTime } from '../../utils/format';
import UserFormModal from './UserFormModal';
import DeleteUser from './DeleteUser';
import ShareUser from './ShareUser';
import { userTexts } from './texts';

export default function Users() {
  const { user: me, can } = useAuth();
  const isAdmin = can('ADMIN');
  const tr = useT();
  const { lang, ROLE_LABELS, STATUS_LABELS } = useLabels();
  const x = userTexts(lang);
  const list = useList(usersApi.list);
  const { filters, setFilter, data, loading, reload } = list;
  const [edit, setEdit] = useState(null);
  const [share, setShare] = useState(null);
  const [del, setDel] = useState(null);

  const toggle = async (u) => {
    try {
      await usersApi.update(u.id, { status: u.status === 'ACTIVE' ? 'BLOCKED' : 'ACTIVE' });
      toast.success(u.status === 'ACTIVE' ? tr('Bloklandi') : tr('Faollashtirildi'));
      reload();
    } catch (err) { showError(err); }
  };

  const columns = [
    { key: 'name', title: tr('Ism'), render: (u) => (
      <Link to={`/users/${u.id}`} className="inline-flex items-center gap-3 font-medium text-stone-900 dark:text-stone-100">
        <span className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-brand-600 to-brand-800 text-white">{u.firstName?.[0]?.toUpperCase()}</span>{u.firstName}<MdChevronRight size={18} className="text-stone-400" />
      </Link>
    ) },
    ...(isAdmin ? [{
      key: 'act', title: '', render: (u) => (
        <div className="flex">
          {u.id !== me.id && u.status === 'ACTIVE' && <button type="button" className="btn-ghost text-brand-700 dark:text-brand-300" title={x.share} aria-label={x.share} onClick={() => setShare(u)}><MdSend size={18} /></button>}
          <button className="btn-ghost" title={x.edit} aria-label={x.edit} onClick={() => setEdit(u)}><MdEdit size={18} /></button>
          {u.id !== me.id && (
            <button className={`btn-ghost ${u.status === 'ACTIVE' ? 'text-red-600 dark:text-red-400' : 'text-emerald-700 dark:text-emerald-400'}`} title={u.status === 'ACTIVE' ? tr('Bloklash') : tr('Faollashtirish')} aria-label={u.status === 'ACTIVE' ? tr('Bloklash') : tr('Faollashtirish')} onClick={() => toggle(u)}>
              {u.status === 'ACTIVE' ? <MdBlock size={18} /> : <MdCheckCircle size={18} />}
            </button>
          )}
          {u.id !== me.id && <button className="btn-ghost text-red-600 dark:text-red-400" title={x.del} aria-label={x.del} onClick={() => setDel(u)}><MdDelete size={18} /></button>}
        </div>
      ),
    }] : []),
    { key: 'role', title: tr('Rol'), render: (u) => ROLE_LABELS[u.role] },
    { key: 'status', title: tr('Holat'), render: (u) => <Badge status={u.status} /> },
    { key: 'lastLoginAt', title: x.lastLogin, render: (u) => (u.lastLoginAt ? fmtDateTime(u.lastLoginAt) : <span className="text-stone-400">{x.never}</span>) },
    { key: 'phone', title: tr('Telefon (login)') },
  ];

  return (
    <div>
      <PageHeader title={tr('Foydalanuvchilar')} subtitle={tr('Ishchilar va buxgalterlarni boshqarish')}>
        {isAdmin && <button className="btn-primary" onClick={() => setEdit({})}><MdAdd /> {x.create}</button>}
      </PageHeader>
      <FilterBar list={list} placeholder={tr('Ism, telefon')}>
        <Select pill icon={MdBadge} value={filters.role || ''} onChange={(e) => setFilter('role', e.target.value)} placeholder={tr('Barcha rollar')} options={Object.entries(ROLE_LABELS).map(([value, label]) => ({ value, label }))} />
        <Select pill icon={MdToggleOn} value={filters.status || ''} onChange={(e) => setFilter('status', e.target.value)} placeholder={tr('Barcha holatlar')}
          options={['ACTIVE', 'BLOCKED'].map((value) => ({ value, label: STATUS_LABELS[value] }))} />
      </FilterBar>
      <DataTable columns={columns} rows={data?.items} loading={loading} />
      <Pagination {...(data || {})} onChange={(p) => setFilter('page', p)} />
      <DeleteUser user={del} onClose={() => setDel(null)} onDeleted={reload} />
      <ShareUser user={share} onClose={() => setShare(null)} onSaved={reload} />
      <UserFormModal user={edit} onClose={() => setEdit(null)} onSaved={() => { setEdit(null); reload(); }} />
    </div>
  );
}
