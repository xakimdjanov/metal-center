import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useSettings } from '../../context/SettingsContext';
import { Modal } from '../common';

const CONFIRM = {
  uz: ['Hisobdan chiqasizmi?', "Qayta kirish uchun telefon raqam va parol kerak bo'ladi.", "Yo'q, qolish", 'Ha, chiqish'],
  uzc: ['Ҳисобдан чиқасизми?', 'Қайта кириш учун телефон рақам ва парол керак бўлади.', 'Йўқ, қолиш', 'Ҳа, чиқиш'],
  ru: ['Выйти из аккаунта?', 'Для повторного входа понадобятся номер телефона и пароль.', 'Нет, остаться', 'Да, выйти'],
};

export default function LogoutConfirm({ open, onClose }) {
  const { logout } = useAuth();
  const { lang } = useSettings();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [title, text, stay, leave] = CONFIRM[lang] || CONFIRM.uz;
  const handleLogout = async () => { setBusy(true); await logout(); navigate('/login'); };
  return (
    <Modal open={open} title={title} onClose={onClose} size="max-w-sm">
      <p className="mb-5 text-sm text-stone-600 dark:text-stone-300">{text}</p>
      <div className="grid grid-cols-2 gap-2">
        <button type="button" className="btn-secondary !py-2.5" autoFocus onClick={onClose}>{stay}</button>
        <button type="button" className="btn-danger !py-2.5" disabled={busy} onClick={handleLogout}>{leave}</button>
      </div>
    </Modal>
  );
}
