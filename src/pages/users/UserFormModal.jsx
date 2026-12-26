import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { MdLock, MdPayments, MdPerson, MdPhone } from 'react-icons/md';
import { usersApi } from '../../api';
import { showError } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { useLabels } from '../../hooks/useLabels';
import { Modal } from '../../components/common';
import { Input } from '../../components/forms';
import { passwordFor } from '../../utils/password';
import ShareAccess from './ShareAccess';
import { userTexts } from './texts';

const EMPTY = { firstName: '', phone: '+998', password: '', role: 'WORKER', status: 'ACTIVE', salary: '' };

// user: null = yopiq, {} = yangi, {id, ...} = tahrirlash
export default function UserFormModal({ user, onClose, onSaved }) {
  const { user: me } = useAuth();
  const { lang, ROLE_LABELS } = useLabels();
  const x = userTexts(lang);
  const [form, setForm] = useState(EMPTY);
  const [access, setAccess] = useState(null); // saqlangach ulashiladigan bir martalik parol
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (user) setForm({ ...EMPTY, ...Object.fromEntries(['firstName', 'phone', 'role', 'status'].filter((k) => user[k]).map((k) => [k, user[k]])), salary: user.salary ? String(Number(user.salary)) : '' });
  }, [user]);
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const self = user?.id === me.id;
  const active = form.status === 'ACTIVE';

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const { password, ...body } = form;
      if (password) body.password = password;
      const saved = user.id ? await usersApi.update(user.id, body) : await usersApi.create(body);
      if (password && !self) setAccess({ firstName: saved.firstName, phone: saved.phone, password });
      toast.success(x.saved);
      onSaved();
    } catch (err) { showError(err); } finally { setBusy(false); }
  };

  return (
    <>
    <Modal open={!!user} title={user?.id ? x.edit : x.create} onClose={onClose}>
      <form onSubmit={save} className="space-y-4" autoComplete="off">
        <Input label={x.name} icon={MdPerson} required maxLength={60} value={form.firstName} onChange={(e) => set('firstName', e.target.value)} />
        <Input label={x.phone} icon={MdPhone} type="tel" required value={form.phone} onChange={(e) => set('phone', e.target.value)} />
        <div>
          <Input label={user?.id ? x.passEdit : x.pass} icon={MdLock} type="password" autoComplete="new-password" minLength={6} required={!user?.id} value={form.password} onChange={(e) => set('password', e.target.value)} />
          {!self && <button type="button" className="mt-1.5 px-1 text-sm font-medium text-brand-700 disabled:opacity-40 dark:text-brand-300" disabled={!form.firstName.trim()} onClick={() => set('password', passwordFor(form.firstName))}>{x.gen}</button>}
          {!self && (!user?.id || form.password) && <p className="mt-1.5 px-1 text-xs text-stone-500 dark:text-stone-400">{x.passHint}</p>}
        </div>
        <div>
          <div className="label">{x.role}</div>
          <div className="segmented" role="group" aria-label={x.role}>
            {Object.entries(ROLE_LABELS).map(([k, l]) => (
              <button key={k} type="button" disabled={self} aria-pressed={form.role === k} onClick={() => set('role', k)} className={`segment flex-1 !py-2 disabled:cursor-not-allowed ${form.role === k ? 'segment-on' : ''}`}>{l}</button>
            ))}
          </div>
        </div>
        {form.role !== 'ACCOUNTANT' && <Input label={x.salary} icon={MdPayments} type="number" min="0" step="0.01" value={form.salary} onChange={(e) => set('salary', e.target.value)} />}
        <button type="button" role="switch" aria-checked={active} disabled={self} onClick={() => set('status', active ? 'BLOCKED' : 'ACTIVE')} className="fill flex w-full items-center gap-3 rounded-2xl p-3.5 text-left disabled:cursor-not-allowed disabled:opacity-60">
          <span className="flex-1"><span className="block text-sm font-medium">{x.active}</span><span className="block text-xs text-stone-500 dark:text-stone-400">{x.activeHint}</span></span>
          <span className={`h-[30px] w-[50px] shrink-0 rounded-full p-0.5 transition-colors ${active ? 'bg-brand-500' : 'bg-stone-400/50'}`}><span className={`block h-[26px] w-[26px] rounded-full bg-white shadow transition-transform ${active ? 'translate-x-5' : ''}`} /></span>
        </button>
        <div className="flex justify-end gap-2">
          <button type="button" className="btn-secondary" onClick={onClose}>{x.cancel}</button>
          <button className="btn-primary" disabled={busy}>{x.save}</button>
        </div>
      </form>
    </Modal>
    <ShareAccess access={access} onClose={() => setAccess(null)} />
    </>
  );
}
