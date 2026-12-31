import { lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './routes/ProtectedRoute';
import MainLayout from './layouts/MainLayout';
import Login from './pages/auth/Login';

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

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route element={<ProtectedRoute><MainLayout /></ProtectedRoute>}>
        <Route index element={<Dashboard />} />
        <Route path="inventory" element={<Inventory />} />
        <Route path="metals" element={<ProtectedRoute><Metals /></ProtectedRoute>} />
        <Route path="purchases" element={<Purchases />} />
        <Route path="sales" element={<Sales />} />
        <Route path="expenses" element={<Expenses />} />
        <Route path="salaries" element={<ProtectedRoute><Salaries /></ProtectedRoute>} />
        <Route path="reports" element={<ProtectedRoute><Reports /></ProtectedRoute>} />
        <Route path="audit" element={<ProtectedRoute><Audit /></ProtectedRoute>} />
        <Route path="users" element={<ProtectedRoute><Users /></ProtectedRoute>} />
        <Route path="users/:id" element={<ProtectedRoute><UserDetail /></ProtectedRoute>} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
