import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { MdContentCopy, MdSend } from 'react-icons/md';
import { usersApi } from '../../api';
import { showError } from '../../api/client';
import { getInitData } from '../../utils/telegram';
import { useLabels } from '../../hooks/useLabels';
import { Modal, Spinner } from '../../components/common';

const TX = {
  uz: { title: "Kirish ma'lumotini ulashing", warn: "Parol faqat hozir ko'rinadi. Yopishdan oldin xodimga yuboring.", share: 'Telegram orqali ulashish', copy: 'Nusxa olish', copied: 'Nusxa olindi', close: 'Yopish',
    msg: (u, bot) => `Assalomu alaykum, ${u.firstName}!\nMetal Center tizimiga kirish ma'lumotlaringiz:\n\n🤖 Bot: @${bot}\n📱 Login: ${u.phone}\n🔑 Bir martalik parol: ${u.password}\n\nBotga kirib /start bosing, raqamingizni ulashing va parolni yozing. Kirganingizdan keyin parolni o'zingiznikiga almashtirasiz.` },
  uzc: { title: 'Кириш маълумотини улашинг', warn: 'Парол фақат ҳозир кўринади. Ёпишдан олдин ходимга юборинг.', share: 'Telegram орқали улашиш', copy: 'Нусха олиш', copied: 'Нусха олинди', close: 'Ёпиш',
    msg: (u, bot) => `Ассалому алайкум, ${u.firstName}!\nMetal Center тизимига кириш маълумотларингиз:\n\n🤖 Бот: @${bot}\n📱 Логин: ${u.phone}\n🔑 Бир марталик парол: ${u.password}\n\nБотга кириб /start босинг, рақамингизни улашинг ва паролни ёзинг. Кирганингиздан кейин паролни ўзингизникига алмаштирасиз.` },
  ru: { title: 'Отправьте данные для входа', warn: 'Пароль виден только сейчас. Отправьте его сотруднику до закрытия окна.', share: 'Поделиться в Telegram', copy: 'Скопировать', copied: 'Скопировано', close: 'Закрыть',
    msg: (u, bot) => `Здравствуйте, ${u.firstName}!\nВаши данные для входа в Metal Center:\n\n🤖 Бот: @${bot}\n📱 Логин: ${u.phone}\n🔑 Одноразовый пароль: ${u.password}\n\nОткройте бота, нажмите /start, поделитесь номером и введите пароль. После входа вы смените пароль на свой.` },
};

// access: { firstName, phone, password } yoki null
export default function ShareAccess({ access, onClose }) {
  const { lang } = useLabels();
  const x = TX[lang] || TX.uz;
  const [bot, setBot] = useState('');
  useEffect(() => {
    if (access && !bot) usersApi.bot().then((r) => setBot(r.username)).catch(showError);
  }, [access, bot]);
  const text = access && bot ? x.msg(access, bot) : '';

  const share = () => {
    const link = `https://t.me/share/url?url=${encodeURIComponent(`https://t.me/${bot}`)}&text=${encodeURIComponent(text)}`;
    const app = window.Telegram?.WebApp;
    if (getInitData() && app?.openTelegramLink) app.openTelegramLink(link);
    else window.open(link, '_blank', 'noopener,noreferrer');
  };
  const copy = async () => {
    try { await navigator.clipboard.writeText(`${text}\n\nhttps://t.me/${bot}`); toast.success(x.copied); } catch (e) { showError(e); }
  };

  return (
    <Modal open={!!access} title={x.title} onClose={onClose}>
      {text ? <div className="fill select-text whitespace-pre-line break-words rounded-2xl p-4 text-sm">{text}</div> : <Spinner />}
      <p className="mb-4 mt-3 px-1 text-xs text-stone-500 dark:text-stone-400">{x.warn}</p>
      <div className="space-y-2">
        <button type="button" className="btn-primary w-full !py-2.5" disabled={!text} onClick={share}><MdSend /> {x.share}</button>
        <div className="grid grid-cols-2 gap-2">
          <button type="button" className="btn-secondary !py-2.5" disabled={!text} onClick={copy}><MdContentCopy /> {x.copy}</button>
          <button type="button" className="btn-secondary !py-2.5" onClick={onClose}>{x.close}</button>
        </div>
      </div>
    </Modal>
  );
}
