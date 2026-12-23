import { useState } from 'react';
import { toast } from 'react-toastify';
import { usersApi } from '../../api';
import { showError } from '../../api/client';
import { useLabels } from '../../hooks/useLabels';
import { Modal } from '../../components/common';

const TX = {
  uz: { title: "Foydalanuvchini o'chirish", text: (n) => `${n} o'chirilsinmi? U sayt va botga boshqa kira olmaydi. Qilgan kirim, sotuv va xarajatlari hisobotlarda saqlanib qoladi. Buni ortga qaytarib bo'lmaydi.`, no: "Yo'q, qolsin", yes: "Ha, o'chirish", done: "O'chirildi" },
  uzc: { title: 'Фойдаланувчини ўчириш', text: (n) => `${n} ўчирилсинми? У сайт ва ботга бошқа кира олмайди. Қилган кирим, сотув ва харажатлари ҳисоботларда сақланиб қолади. Буни ортга қайтариб бўлмайди.`, no: 'Йўқ, қолсин', yes: 'Ҳа, ўчириш', done: 'Ўчирилди' },
  ru: { title: 'Удалить пользователя', text: (n) => `Удалить ${n}? Вход на сайт и в бот будет закрыт. Приходы, продажи и расходы этого пользователя останутся в отчётах. Отменить удаление нельзя.`, no: 'Нет, оставить', yes: 'Да, удалить', done: 'Удалено' },
};

export default function DeleteUser({ user, onClose, onDeleted }) {
  const { lang } = useLabels();
  const x = TX[lang] || TX.uz;
  const [busy, setBusy] = useState(false);
  const remove = async () => {
    setBusy(true);
    try {
      await usersApi.remove(user.id);
      toast.success(x.done);
      onClose();
      onDeleted();
    } catch (e) { showError(e); } finally { setBusy(false); }
  };
  return (
    <Modal open={!!user} title={x.title} onClose={onClose} size="max-w-sm">
      <p className="mb-5 text-sm text-stone-600 dark:text-stone-300">{user && x.text(user.firstName)}</p>
      <div className="grid grid-cols-2 gap-2">
        <button type="button" className="btn-secondary !py-2.5" onClick={onClose}>{x.no}</button>
        <button type="button" className="btn-danger !py-2.5" disabled={busy} onClick={remove}>{x.yes}</button>
      </div>
    </Modal>
  );
}
