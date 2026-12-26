import client, { download } from './client';

const data = (p) => p.then((r) => r.data);

export const authApi = {
  login: (body) => data(client.post('/auth/login', body)),
  telegram: (initData) => data(client.post('/auth/telegram', { initData })),
  logout: (body) => data(client.post('/auth/logout', body)),
  setPassword: (password) => data(client.post('/auth/password', { password })),
  me: () => data(client.get('/auth/me')),
};

export const usersApi = {
  list: (params) => data(client.get('/users', { params })),
  remove: (id) => data(client.delete(`/users/${id}`)),
  bot: () => data(client.get('/users/bot')),
  get: (id) => data(client.get(`/users/${id}`)),
  create: (body) => data(client.post('/users', body)),
  update: (id, body) => data(client.patch(`/users/${id}`, body)),
};

export const metalsApi = {
  list: (params) => data(client.get('/metals', { params })),
  create: (body) => data(client.post('/metals', body)),
  update: (id, body) => data(client.patch(`/metals/${id}`, body)),
  remove: (id) => data(client.delete(`/metals/${id}`)),
};

const operation = (base) => ({
  list: (params) => data(client.get(base, { params })),
  create: (body) => data(client.post(base, body)),
  cancel: (id, reason) => data(client.post(`${base}/${id}/cancel`, { reason })),
});

export const purchasesApi = {
  ...operation('/purchases'),
  update: (id, body) => data(client.patch(`/purchases/${id}`, body)),
  sorting: () => data(client.get('/purchases/sorting')),
  applySorting: (groups) => data(client.post('/purchases/sorting', { groups })),
  split: (id, parts) => data(client.post(`/purchases/${id}/split`, { parts })),
};
export const salesApi = operation('/sales');
export const expensesApi = {
  ...operation('/expenses'),
  categories: () => data(client.get('/expense-categories')),
  createCategory: (name) => data(client.post('/expense-categories', { name })),
  updateCategory: (id, body) => data(client.patch(`/expense-categories/${id}`, body)),
};

// Bekor qilish: expensesApi.cancel
export const salariesApi = {
  workers: (params) => data(client.get('/salaries/workers', { params })),
  createEmployee: (body) => data(client.post('/employees', body)),
  updateEmployee: (id, body) => data(client.patch(`/employees/${id}`, body)),
  removeEmployee: (id) => data(client.delete(`/employees/${id}`)),
  allPdf: (month) => download('/salaries/pdf', { month }, `Ishchilar_oyligi${month ? `_${month}` : ''}.pdf`),
  allExcel: (month) => download('/salaries/excel', { month }, `Ishchilar_oyligi${month ? `_${month}` : ''}.xlsx`),
  sendAll: (type, month, initData) => data(client.post('/salaries/send', { type, month, initData })),
  history: ({ id }) => data(client.get(`/salaries/workers/${id}`)),
  pay: (body) => data(client.post('/salaries', body)),
  pdf: (id, name) => download(`/salaries/workers/${id}/pdf`, {}, `Oylik_${name}.pdf`),
  excel: (id, name) => download(`/salaries/workers/${id}/excel`, {}, `Oylik_${name}.xlsx`),
  send: (id, type, initData) => data(client.post(`/salaries/workers/${id}/send`, { type, initData })),
};

export const reportsApi = {
  dashboard: (params) => data(client.get('/dashboard', { params })),
  report: (params) => data(client.get('/reports', { params })),
  pdf: (params) => download('/reports/pdf', params, 'Metal_Center_Report.pdf'),
  excel: (params) => download('/reports/excel', params, 'Metal_Center_Report.xlsx'),
  send: (type, filters, initData) => data(client.post('/reports/send', { type, filters, initData })),
  audit: (params) => data(client.get('/audit', { params })),
};
