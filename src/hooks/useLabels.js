import { useSettings } from '../context/SettingsContext';

const ROLE = {
  uz: { ADMIN: 'Boshliq', WORKER: 'Ishchi', ACCOUNTANT: 'Buxgalter' },
  uzc: { ADMIN: 'Бошлиқ', WORKER: 'Ишчи', ACCOUNTANT: 'Бухгалтер' },
  ru: { ADMIN: 'Руководитель', WORKER: 'Сотрудник', ACCOUNTANT: 'Бухгалтер' },
};
const STATUS = {
  uz: { ACTIVE: 'Faol', BLOCKED: 'Nofaol', CANCELLED: 'Bekor qilingan', INACTIVE: 'Nofaol', IN_STOCK: 'Omborda mavjud', PARTIAL: 'Qisman sotilgan', SOLD_OUT: "To'liq sotilgan" },
  uzc: { ACTIVE: 'Фаол', BLOCKED: 'Нофаол', CANCELLED: 'Бекор қилинган', INACTIVE: 'Нофаол', IN_STOCK: 'Омборда мавжуд', PARTIAL: 'Қисман сотилган', SOLD_OUT: "Тўлиқ сотилган" },
  ru: { ACTIVE: 'Активный', BLOCKED: 'Неактивный', CANCELLED: 'Отменено', INACTIVE: 'Неактивный', IN_STOCK: 'На складе', PARTIAL: 'Частично продано', SOLD_OUT: 'Продано полностью' },
};
const ACTION = {
  uz: { LOGIN: 'Tizimga kirish', LOGOUT: 'Tizimdan chiqish', PASSWORD_CHANGE: 'Parol almashtirildi', METAL_CREATE: 'Metall turi yaratildi', METAL_DELETE: "Metall turi o'chirildi", METAL_UPDATE: "Metall o'zgartirildi", PURCHASE_CREATE: 'Metall kirimi yaratildi', SALE_CREATE: 'Metall sotildi', EXPENSE_CREATE: "Xarajat qo'shildi", OPERATION_CANCEL: 'Operatsiya bekor qilindi', USER_CREATE: 'Foydalanuvchi yaratildi', USER_UPDATE: "Foydalanuvchi o'zgartirildi", USER_ROLE_CHANGE: "Rol o'zgartirildi", USER_BLOCK: 'Foydalanuvchi bloklandi', USER_DELETE: "Foydalanuvchi o'chirildi", USER_ACTIVATE: 'Foydalanuvchi faollashtirildi', REPORT_EXPORT: 'Hisobot eksport qilindi', CATEGORY_CREATE: 'Kategoriya yaratildi', CATEGORY_UPDATE: "Kategoriya o'zgartirildi", PURCHASE_UPDATE: 'Kirim tahrirlandi', PURCHASE_SPLIT: 'Partiya saralandi', SALARY_PAY: "Oylik berildi", EMPLOYEE_CREATE: "Ishchi qo'shildi", EMPLOYEE_UPDATE: "Ishchi o'zgartirildi", EMPLOYEE_DELETE: "Ishchi o'chirildi" },
  uzc: { LOGIN: 'Тизимга кириш', LOGOUT: 'Тизимдан чиқиш', PASSWORD_CHANGE: 'Парол алмаштирилди', METAL_CREATE: 'Металл тури яратилди', METAL_DELETE: 'Металл тури ўчирилди', METAL_UPDATE: "Металл ўзгартирилди", PURCHASE_CREATE: 'Металл кирими яратилди', SALE_CREATE: 'Металл сотилди', EXPENSE_CREATE: "Харажат қўшилди", OPERATION_CANCEL: 'Операция бекор қилинди', USER_CREATE: 'Фойдаланувчи яратилди', USER_UPDATE: "Фойдаланувчи ўзгартирилди", USER_ROLE_CHANGE: "Рол ўзгартирилди", USER_BLOCK: 'Фойдаланувчи блокланди', USER_DELETE: 'Фойдаланувчи ўчирилди', USER_ACTIVATE: 'Фойдаланувчи фаоллаштирилди', REPORT_EXPORT: 'Ҳисобот экспорт қилинди', CATEGORY_CREATE: 'Категория яратилди', CATEGORY_UPDATE: "Категория ўзгартирилди", PURCHASE_UPDATE: 'Кирим таҳрирланди', PURCHASE_SPLIT: 'Партия сараланди', SALARY_PAY: 'Ойлик берилди', EMPLOYEE_CREATE: 'Ишчи қўшилди', EMPLOYEE_UPDATE: 'Ишчи ўзгартирилди', EMPLOYEE_DELETE: 'Ишчи ўчирилди' },
  ru: { LOGIN: 'Вход в систему', LOGOUT: 'Выход из системы', PASSWORD_CHANGE: 'Пароль изменён', METAL_CREATE: 'Создан тип металла', METAL_DELETE: 'Тип металла удалён', METAL_UPDATE: 'Тип металла изменён', PURCHASE_CREATE: 'Создан приход металла', SALE_CREATE: 'Продажа выполнена', EXPENSE_CREATE: 'Добавлен расход', OPERATION_CANCEL: 'Операция отменена', USER_CREATE: 'Создан пользователь', USER_UPDATE: 'Пользователь изменён', USER_ROLE_CHANGE: 'Роль изменена', USER_BLOCK: 'Пользователь заблокирован', USER_DELETE: 'Пользователь удалён', USER_ACTIVATE: 'Пользователь активирован', REPORT_EXPORT: 'Отчёт экспортирован', CATEGORY_CREATE: 'Категория создана', CATEGORY_UPDATE: 'Категория изменена', PURCHASE_UPDATE: 'Приход изменён', PURCHASE_SPLIT: 'Партия рассортирована', SALARY_PAY: 'Выдана зарплата', EMPLOYEE_CREATE: 'Добавлен сотрудник', EMPLOYEE_UPDATE: 'Сотрудник изменён', EMPLOYEE_DELETE: 'Сотрудник удалён' },
};
const MODULE = {
  uz: { AUTH: 'Avtorizatsiya', METALS: 'Metallar', PURCHASES: 'Kirimlar', SALES: 'Sotuvlar', EXPENSES: 'Xarajatlar', USERS: 'Foydalanuvchilar', REPORTS: 'Hisobotlar', SALARIES: 'Oyliklar' },
  uzc: { AUTH: 'Авторизация', METALS: 'Металлар', PURCHASES: 'Киримлар', SALES: 'Сотувлар', EXPENSES: 'Харажатлар', USERS: 'Фойдаланувчилар', REPORTS: 'Ҳисоботлар', SALARIES: 'Ойликлар' },
  ru: { AUTH: 'Авторизация', METALS: 'Металлы', PURCHASES: 'Приходы', SALES: 'Продажи', EXPENSES: 'Расходы', USERS: 'Пользователи', REPORTS: 'Отчёты', SALARIES: 'Зарплата' },
};

export function useLabels() {
  const { lang } = useSettings();
  return {
    lang,
    ROLE_LABELS: ROLE[lang] || ROLE.uz,
    STATUS_LABELS: STATUS[lang] || STATUS.uz,
    ACTION_LABELS: ACTION[lang] || ACTION.uz,
    MODULE_LABELS: MODULE[lang] || MODULE.uz,
  };
}
