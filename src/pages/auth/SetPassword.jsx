import { useState } from 'react';
import { toast } from 'react-toastify';
import { MdLock, MdLockReset } from 'react-icons/md';
import { Input } from '../../components/forms';
import LogoutConfirm from '../../components/layout/LogoutConfirm';
import { useAuth } from '../../context/AuthContext';
import { useSettings } from '../../context/SettingsContext';
import { errMsg } from '../../api/client';

const TX = {
  uz: { title: 'Parolni almashtiring', hello: 'Assalomu alaykum', text: "Siz bir martalik parol bilan kirdingiz. Davom etish uchun o'zingizning yangi parolingizni o'rnating.", next: 'Yangi parol', again: 'Yangi parolni takrorlang', min: 'Kamida 6 belgi', diff: 'Parollar bir xil emas', save: 'Saqlash va davom etish', done: "Yangi parol o'rnatildi", out: 'Chiqish' },
  uzc: { title: 'Паролни алмаштиринг', hello: 'Ассалому алайкум', text: 'Сиз бир марталик парол билан кирдингиз. Давом этиш учун ўзингизнинг янги паролингизни ўрнатинг.', next: 'Янги парол', again: 'Янги паролни такрорланг', min: 'Камида 6 белги', diff: 'Пароллар бир хил эмас', save: 'Сақлаш ва давом этиш', done: 'Янги парол ўрнатилди', out: 'Чиқиш' },
  ru: { title: 'Смените пароль', hello: 'Здравствуйте', text: 'Вы вошли по одноразовому паролю. Чтобы продолжить, задайте свой новый пароль.', next: 'Новый пароль', again: 'Повторите новый пароль', min: 'Не менее 6 символов', diff: 'Пароли не совпадают', save: 'Сохранить и продолжить', done: 'Новый пароль установлен', out: 'Выйти' },
};

export default function SetPassword() {
  const { user, setPassword } = useAuth();
  const { lang } = useSettings();
  const x = TX[lang] || TX.uz;
  const [next, setNext] = useState('');
  const [again, setAgain] = useState('');
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const differs = !!again && next !== again;

  const submit = async (e) => {
    e.preventDefault();
    if (next !== again) return;
    setBusy(true);
    try { await setPassword(next); toast.success(x.done); } catch (err) { toast.error(errMsg(err)); setBusy(false); }
  };

  return (
    <div className="grid min-h-screen place-items-center p-6">
      <form onSubmit={submit} className="card w-full max-w-sm space-y-5 !rounded-[32px] p-8">
        <div className="grid h-14 w-14 place-items-center rounded-2xl bg-brand-500/15 text-brand-700 dark:text-brand-300"><MdLockReset size={30} /></div>
        <div>
          <h1 className="text-[28px] font-bold leading-tight tracking-tight text-stone-900 dark:text-stone-100">{x.title}</h1>
          <p className="mt-2 text-sm text-stone-500 dark:text-stone-400">{x.hello}, {user.firstName}! {x.text}</p>
        </div>
        <div>
          <Input label={x.next} icon={MdLock} type="password" autoComplete="new-password" minLength={6} maxLength={72} required autoFocus value={next} onChange={(e) => setNext(e.target.value)} />
          <p className="mt-1.5 px-1 text-xs text-stone-500 dark:text-stone-400">{x.min}</p>
        </div>
        <div>
          <Input label={x.again} icon={MdLock} type="password" autoComplete="new-password" required value={again} onChange={(e) => setAgain(e.target.value)} />
          {differs && <p role="alert" className="mt-1.5 px-1 text-xs text-red-600 dark:text-red-400">{x.diff}</p>}
        </div>
        <button className="btn-primary w-full !py-2.5" disabled={busy || next.length < 6 || next !== again}>{x.save}</button>
        <button type="button" className="btn-ghost w-full justify-center" onClick={() => setAsking(true)}>{x.out}</button>
      </form>
      <LogoutConfirm open={asking} onClose={() => setAsking(false)} />
    </div>
  );
}
