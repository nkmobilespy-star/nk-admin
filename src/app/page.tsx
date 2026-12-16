'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  getIdTokenResult,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  type User,
} from 'firebase/auth';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { AdminStoreProvider, useAdminStore } from '@/store/useAdminStore';
import { Sidebar, NavSection } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { AdminLoginView } from '@/components/auth/AdminLoginView';
import { auth } from '@/lib/firebase';
import { DashboardView } from '@/components/views/DashboardView';
import { ShopOwnersView } from '@/components/views/ShopOwnersView';
import { DeliveryPartnersView } from '@/components/views/DeliveryPartnersView';
import { ChatManagementView } from '@/components/views/ChatManagementView';
import { OrdersAnalyticsView } from '@/components/views/OrdersAnalyticsView';
import { StaffRbacView } from '@/components/views/StaffRbacView';
import { SettingsView } from '@/components/views/SettingsView';

function AdminWorkspace() {
  const [accessState, setAccessState] = useState<'checking' | 'signed-out' | 'unauthorized' | 'verification-error' | 'admin'>('checking');
  const [accessNotice, setAccessNotice] = useState('');
  const [active, setActive] = useState<NavSection>('dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const [shopMapDefault, setShopMapDefault] = useState(false);
  const [fleetMapDefault, setFleetMapDefault] = useState(false);

  const { shops, partners, messages, toasts, dismissToast } = useAdminStore();

  const verifyAdminAccess = useCallback(async (user: User) => {
    setAccessState('checking');
    try {
      const { claims } = await getIdTokenResult(user, true);
      if (auth.currentUser?.uid !== user.uid) return;
      if (claims.role === 'admin') {
        setAccessNotice('');
        setAccessState('admin');
        return;
      }
      setAccessNotice('This account signed in successfully, but it is not authorized for NK Admin. Ask a Firebase project administrator to grant this account the role: "admin" custom claim.');
      setAccessState('unauthorized');
    } catch {
      if (auth.currentUser?.uid !== user.uid) return;
      setAccessNotice('Could not verify admin access with Firebase. Check your connection and Firebase Authentication configuration, then retry.');
      setAccessState('verification-error');
    }
  }, []);

  useEffect(() => {
    return onAuthStateChanged(auth, (user) => {
      if (!user) {
        setAccessState('signed-out');
        return;
      }
      void verifyAdminAccess(user);
    });
  }, [verifyAdminAccess]);

  const handleLogin = async (email: string, password: string) => {
    setAccessNotice('');
    setAccessState('checking');
    await signInWithEmailAndPassword(auth, email, password);
  };

  const retryAccessCheck = () => {
    if (auth.currentUser) void verifyAdminAccess(auth.currentUser);
  };

  if (accessState === 'unauthorized' || accessState === 'verification-error') {
    const isUnauthorized = accessState === 'unauthorized';
    return (
      <main className="min-h-screen grid place-items-center bg-[var(--nk-background)] p-6">
        <section className="w-full max-w-lg rounded-2xl border border-neutral-200 bg-white p-8 shadow-sm">
          <div className={`mb-4 grid h-12 w-12 place-items-center rounded-full ${isUnauthorized ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'}`} aria-hidden="true">
            <X size={22} />
          </div>
          <h1 className="text-xl font-bold text-neutral-950">
            {isUnauthorized ? 'Admin access not enabled' : 'Could not verify access'}
          </h1>
          <p className="mt-2 text-sm leading-6 text-neutral-600">{accessNotice}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            {!isUnauthorized && (
              <button onClick={retryAccessCheck} className="rounded-xl bg-[#E50914] px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700">
                Retry access check
              </button>
            )}
            <button onClick={() => void signOut(auth)} className="rounded-xl border border-neutral-300 px-4 py-2.5 text-sm font-semibold text-neutral-700 hover:bg-neutral-50">
              Sign out
            </button>
          </div>
        </section>
      </main>
    );
  }

  if (accessState === 'signed-out') {
    return <AdminLoginView onLogin={handleLogin} accessNotice={accessNotice} />;
  }

  if (accessState === 'checking') {
    return (
      <div className="min-h-screen grid place-items-center bg-[var(--nk-background)] text-sm text-neutral-600">
        Checking admin access…
      </div>
    );
  }

  const pendingShops = shops.filter((s) => s.status === 'under_review').length;
  const pendingPartners = partners.filter((p) => p.status === 'under_review').length;
  const pendingChats = messages.filter((m) => m.actionStatus === 'pending').length;

  return (
    <div className="min-h-screen flex bg-[var(--nk-background)] text-[var(--nk-ink)]">
      <Sidebar
        active={active}
        onNavigate={(sec) => {
          setShopMapDefault(false);
          setFleetMapDefault(false);
          setActive(sec);
        }}
        onLogout={() => void signOut(auth)}
        pendingShops={pendingShops}
        pendingPartners={pendingPartners}
        pendingChats={pendingChats}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <Header
          active={active}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          unreadAlerts={pendingShops + pendingPartners + pendingChats}
          onNavigate={(sec) => {
            setShopMapDefault(false);
            setFleetMapDefault(false);
            setActive(sec);
          }}
        />

        <main className="flex-1 px-4 py-5 sm:px-6 lg:px-8 max-w-[1440px] w-full mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={active}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            >
              {active === 'dashboard' && (
                <DashboardView
                  onNavigate={setActive}
                  onDrillToShopMap={() => {
                    setShopMapDefault(true);
                    setActive('shops');
                  }}
                  onDrillToFleetMap={() => {
                    setFleetMapDefault(true);
                    setActive('partners');
                  }}
                />
              )}
              {active === 'shops' && <ShopOwnersView defaultMapMode={shopMapDefault} />}
              {active === 'partners' && <DeliveryPartnersView defaultMapMode={fleetMapDefault} />}
              {active === 'chat' && <ChatManagementView />}
              {active === 'orders' && <OrdersAnalyticsView />}
              {active === 'staff' && <StaffRbacView />}
              {active === 'settings' && <SettingsView />}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Real-time Toast Alerts */}
      <div className="fixed bottom-5 right-5 z-50 space-y-2 w-80">
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10 }}
              className="bg-[#111111] text-white p-3.5 rounded-xl shadow-xl border border-neutral-800 flex items-start justify-between gap-3"
            >
              <div>
                <p
                  className={`text-xs font-bold ${
                    t.tone === 'success'
                      ? 'text-[#16A34A]'
                      : t.tone === 'red'
                      ? 'text-[#E50914]'
                      : 'text-white'
                  }`}
                >
                  {t.title}
                </p>
                <p className="text-xs text-neutral-300 mt-0.5">{t.body}</p>
              </div>
              <button onClick={() => dismissToast(t.id)} className="text-neutral-400 hover:text-white">
                <X size={14} />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

    </div>
  );
}

export default function HomePage() {
  return (
    <AdminStoreProvider>
      <AdminWorkspace />
    </AdminStoreProvider>
  );
}
