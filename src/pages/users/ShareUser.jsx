import { useState } from 'react';
import { usersApi } from '../../api';
import { showError } from '../../api/client';
import { useLabels } from '../../hooks/useLabels';
import { Modal } from '../../components/common';
import { passwordFor } from '../../utils/password';
import ShareAccess from './ShareAccess';

const TX = {
  uz: { title: 'Yangi parol bilan ulashish', text: (n, used) => `${n} uchun yangi bir martalik parol yaratiladi va Telegram orqali yuborish oynasi ochiladi. ${used ? "Hozirgi paroli ishlamay qoladi, botga ham qayta kirishi kerak bo'ladi." : 'Oldin berilgan bir martalik parol ishlamay qoladi.'}`, no: 'Bekor', yes: 'Yaratish' },
  uzc: { title: 'Янги парол билан улашиш', text: (n, used) => `${n} учун янги бир марталик парол яратилади ва Telegram орқали юбориш ойнаси очилади. ${used ? 'Ҳозирги пароли ишламай қолади, ботга ҳам қайта кириши керак бўлади.' : 'Олдин берилган бир марталик парол ишламай қолади.'}`, no: 'Бекор', yes: 'Яратиш' },
  ru: { title: 'Поделиться с новым паролем', text: (n, used) => `Для ${n} будет создан новый одноразовый пароль, и откроется окно отправки в Telegram. ${used ? 'Текущий пароль перестанет работать, в бот тоже нужно будет войти заново.' : 'Ранее выданный одноразовый пароль перестанет работать.'}`, no: 'Отмена', yes: 'Создать' },
};

// Parol bazada shifrlangan, eskisini ko'rsatib bo'lmaydi: ulashish uchun yangisi yaratiladi
export default function ShareUser({ user, onClose, onSaved }) {
  const { lang } = useLabels();
  const x = TX[lang] || TX.uz;
  const [access, setAccess] = useState(null);
  const [busy, setBusy] = useState(false);

  const create = async () => {
    setBusy(true);
    try {
      const password = passwordFor(user.firstName);
      const saved = await usersApi.update(user.id, { password });
      setAccess({ firstName: saved.firstName, phone: saved.phone, password });
      onClose();
      onSaved();
    } catch (e) { showError(e); } finally { setBusy(false); }
  };

  return (
    <>
      <Modal open={!!user} title={x.title} onClose={onClose} size="max-w-sm">
        <p className="mb-5 text-sm text-stone-600 dark:text-stone-300">{user && x.text(user.firstName, !user.mustChangePassword)}</p>
        <div className="grid grid-cols-2 gap-2">
          <button type="button" className="btn-secondary !py-2.5" onClick={onClose}>{x.no}</button>
          <button type="button" className="btn-primary !py-2.5" disabled={busy} onClick={create}>{x.yes}</button>
        </div>
      </Modal>
      <ShareAccess access={access} onClose={() => setAccess(null)} />
    </>
  );
}
