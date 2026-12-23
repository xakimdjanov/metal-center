export const ROLES = { ADMIN: 'ADMIN', WORKER: 'WORKER', ACCOUNTANT: 'ACCOUNTANT' };
export const ROLE_LABELS = { ADMIN: 'Boshliq', WORKER: 'Ishchi', ACCOUNTANT: 'Buxgalter' };
export const STATUS_LABELS = {
  ACTIVE: 'Faol', BLOCKED: 'Nofaol', CANCELLED: 'Bekor qilingan', INACTIVE: 'Nofaol',
  IN_STOCK: 'Omborda mavjud', PARTIAL: 'Qisman sotilgan', SOLD_OUT: "To'liq sotilgan",
};
export const STATUS_COLORS = {
  ACTIVE: 'bg-emerald-100 text-emerald-700', IN_STOCK: 'bg-emerald-100 text-emerald-700',
  PARTIAL: 'bg-amber-100 text-amber-700', SOLD_OUT: 'bg-stone-200 text-stone-600',
  BLOCKED: 'bg-red-100 text-red-700', CANCELLED: 'bg-red-100 text-red-700', INACTIVE: 'bg-stone-200 text-stone-600',
};
export const ACTION_LABELS = {
  LOGIN: 'Tizimga kirish', LOGOUT: 'Tizimdan chiqish',
  METAL_CREATE: 'Metall turi yaratildi', METAL_UPDATE: "Metall o'zgartirildi", METAL_DELETE: "Metall turi o'chirildi",
  PURCHASE_CREATE: 'Metall kirimi yaratildi', SALE_CREATE: 'Metall sotildi',
  EXPENSE_CREATE: "Xarajat qo'shildi", OPERATION_CANCEL: 'Operatsiya bekor qilindi',
  USER_CREATE: 'Foydalanuvchi yaratildi', USER_UPDATE: "Foydalanuvchi o'zgartirildi",
  USER_ROLE_CHANGE: "Rol o'zgartirildi", USER_BLOCK: 'Foydalanuvchi bloklandi', USER_ACTIVATE: 'Foydalanuvchi faollashtirildi',
  REPORT_EXPORT: 'Hisobot eksport qilindi', CATEGORY_CREATE: 'Kategoriya yaratildi', CATEGORY_UPDATE: "Kategoriya o'zgartirildi",
};
export const MODULE_LABELS = {
  AUTH: 'Avtorizatsiya', METALS: 'Metallar', PURCHASES: 'Kirimlar', SALES: 'Sotuvlar',
  EXPENSES: 'Xarajatlar', USERS: 'Foydalanuvchilar', REPORTS: 'Hisobotlar',
};
