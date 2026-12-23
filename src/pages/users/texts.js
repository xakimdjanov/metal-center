const TX = {
  uz: {
    name: 'Ism *', phone: 'Telefon (login) *', pass: 'Bir martalik parol *', passEdit: "Yangi parol (o'zgarmasa bo'sh qoldiring)", passHint: "Bu parolni xodimga bering. Birinchi kirganda uni o'z paroliga almashtiradi.", role: 'Rol', active: 'Faol', activeHint: "O'chirilsa, tizimga kira olmaydi", cancel: 'Bekor', save: 'Saqlash', saved: 'Saqlandi',
    create: 'Yangi foydalanuvchi', edit: 'Tahrirlash', share: 'Ulashish', gen: 'Ismga moslab yaratish', del: "O'chirish", back: 'Foydalanuvchilar', lastLogin: 'Oxirgi kirish', never: 'Hali kirmagan', logins: 'Jami kirishlar', lastAct: 'Oxirgi amal', tg: 'Telegram bot', tgOn: 'Ulangan', tgOff: 'Ulanmagan', purchases: 'Kirimlar', sales: 'Sotuvlar', expenses: 'Xarajatlar', cancels: 'Bekor qilganlari', activity: 'Faoliyat', loginsTab: 'Kirishlar tarixi', none: "Bu davrda yozuv yo'q", times: 'ta', today: 'Bugun', yesterday: 'Kecha', viaBot: 'Telegram bot',
  },
  uzc: {
    name: 'Исм *', phone: 'Телефон (логин) *', pass: 'Бир марталик парол *', passHint: 'Бу паролни ходимга беринг. Биринчи кирганда уни ўз паролига алмаштиради.', passEdit: 'Янги парол (ўзгармаса бўш қолдиринг)', role: 'Рол', active: 'Фаол', activeHint: 'Ўчирилса, тизимга кира олмайди', cancel: 'Бекор', save: 'Сақлаш', saved: 'Сақланди',
    create: 'Янги фойдаланувчи', edit: 'Таҳрирлаш', share: 'Улашиш', gen: 'Исмга мослаб яратиш', del: 'Ўчириш', back: 'Фойдаланувчилар', lastLogin: 'Охирги кириш', never: 'Ҳали кирмаган', logins: 'Жами киришлар', lastAct: 'Охирги амал', tg: 'Telegram бот', tgOn: 'Уланган', tgOff: 'Уланмаган', purchases: 'Киримлар', sales: 'Сотувлар', expenses: 'Харажатлар', cancels: 'Бекор қилганлари', activity: 'Фаолият', loginsTab: 'Киришлар тарихи', none: 'Бу даврда ёзув йўқ', times: 'та', today: 'Бугун', yesterday: 'Кеча', viaBot: 'Telegram бот',
  },
  ru: {
    name: 'Имя *', phone: 'Телефон (логин) *', pass: 'Одноразовый пароль *', passHint: 'Передайте этот пароль сотруднику. При первом входе он сменит его на свой.', passEdit: 'Новый пароль (пусто, если не менять)', role: 'Роль', active: 'Активен', activeHint: 'Если выключить, вход будет закрыт', cancel: 'Отмена', save: 'Сохранить', saved: 'Сохранено',
    create: 'Новый пользователь', edit: 'Редактировать', share: 'Поделиться', gen: 'Создать по имени', del: 'Удалить', back: 'Пользователи', lastLogin: 'Последний вход', never: 'Ещё не входил', logins: 'Всего входов', lastAct: 'Последнее действие', tg: 'Telegram-бот', tgOn: 'Подключён', tgOff: 'Не подключён', purchases: 'Приходы', sales: 'Продажи', expenses: 'Расходы', cancels: 'Отмены', activity: 'Действия', loginsTab: 'История входов', none: 'За этот период записей нет', times: '', today: 'Сегодня', yesterday: 'Вчера', viaBot: 'Telegram-бот',
  },
};
export const userTexts = (lang) => TX[lang] || TX.uz;
