import { lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './routes/ProtectedRoute';
import MainLayout from './layouts/MainLayout';
import Login from './pages/auth/Login';
import { ROLES } from './utils/constants';

const Dashboard = lazy(() => import('./pages/dashboard/Dashboard'));
const Metals = lazy(() => import('./pages/metals/Metals'));
const Inventory = lazy(() => import('./pages/metals/Inventory'));
const Purchases = lazy(() => import('./pages/purchases/Purchases'));
const Sales = lazy(() => import('./pages/sales/Sales'));
const Expenses = lazy(() => import('./pages/expenses/Expenses'));
const Salaries = lazy(() => import('./pages/salaries/Salaries'));
const Reports = lazy(() => import('./pages/reports/Reports'));
const Users = lazy(() => import('./pages/users/Users'));
const UserDetail = lazy(() => import('./pages/users/UserDetail'));
const Audit = lazy(() => import('./pages/audit/Audit'));

const { ADMIN, WORKER, ACCOUNTANT } = ROLES;

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route element={<ProtectedRoute><MainLayout /></ProtectedRoute>}>
        <Route index element={<Dashboard />} />
        <Route path="inventory" element={<Inventory />} />
        <Route path="metals" element={<ProtectedRoute roles={[ADMIN, ACCOUNTANT]}><Metals /></ProtectedRoute>} />
        <Route path="purchases" element={<Purchases />} />
        <Route path="sales" element={<Sales />} />
        <Route path="expenses" element={<Expenses />} />
        <Route path="salaries" element={<ProtectedRoute roles={[ADMIN, ACCOUNTANT]}><Salaries /></ProtectedRoute>} />
        <Route path="reports" element={<ProtectedRoute roles={[ADMIN, ACCOUNTANT]}><Reports /></ProtectedRoute>} />
        <Route path="audit" element={<ProtectedRoute roles={[ADMIN, ACCOUNTANT]}><Audit /></ProtectedRoute>} />
        <Route path="users" element={<ProtectedRoute roles={[ADMIN]}><Users /></ProtectedRoute>} />
        <Route path="users/:id" element={<ProtectedRoute roles={[ADMIN]}><UserDetail /></ProtectedRoute>} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
