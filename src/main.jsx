import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import './index.css';
import App from './App';
import ErrorBoundary from './components/common/ErrorBoundary';
import { AuthProvider } from './context/AuthContext';
import { SettingsProvider } from './context/SettingsContext';

// Yangi build chiqqanda ochiq turgan ilova eski fayllarni topa olmaydi: bir marta qayta yuklaymiz
window.addEventListener('vite:preloadError', (e) => {
  try {
    if (Date.now() - Number(sessionStorage.getItem('mc_reload') || 0) < 15000) return;
    sessionStorage.setItem('mc_reload', String(Date.now()));
  } catch { return; }
  e.preventDefault();
  window.location.reload();
});

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ErrorBoundary>
    <BrowserRouter>
      <SettingsProvider>
        <AuthProvider>
          <App />
          <ToastContainer position="bottom-right" autoClose={3000} newestOnTop />
        </AuthProvider>
      </SettingsProvider>
    </BrowserRouter>
    </ErrorBoundary>
  </React.StrictMode>,
);
