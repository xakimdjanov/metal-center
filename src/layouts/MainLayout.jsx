import { Suspense, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from '../components/layout/Sidebar';
import Header from '../components/layout/Header';
import BottomNav from '../components/layout/BottomNav';
import ErrorBoundary from '../components/common/ErrorBoundary';
import { Spinner } from '../components/common';

export default function MainLayout() {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  return (
    <div className="min-h-screen">
      <Sidebar open={open} onClose={() => setOpen(false)} />
      <div className="lg:pl-[284px]">
        <Header onMenu={() => setOpen(true)} />
        <main className="px-4 pt-8 lg:p-8 pb-32 lg:pb-8 max-w-[1600px] mx-auto"><ErrorBoundary key={pathname}><Suspense fallback={<Spinner />}><Outlet /></Suspense></ErrorBoundary></main>
        <BottomNav />
      </div>
    </div>
  );
}
