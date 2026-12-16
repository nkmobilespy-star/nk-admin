'use client';

import React, { useEffect, useState } from 'react';
import {
  getIdTokenResult,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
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
  const [accessState, setAccessState] = useState<'checking' | 'signed-out' | 'admin'>('checking');
  const [active, setActive] = useState<NavSection>('dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const [shopMapDefault, setShopMapDefault] = useState(false);
  const [fleetMapDefault, setFleetMapDefault] = useState(false);

  const { shops, partners, messages, toasts, dismissToast } = useAdminStore();

  useEffect(() => {
    return onAuthStateChanged(auth, (user) => {
      if (!user) {
        setAccessState('signed-out');
        return;
      }

      setAccessState('checking');
      void getIdTokenResult(user, true)
        .then(async ({ claims }) => {
          if (claims.role === 'admin') {
            setAccessState('admin');
            return;
          }
          await signOut(auth);
          setAccessState('signed-out');
        })
        .catch(async () => {
          await signOut(auth);
          setAccessState('signed-out');
        });
    });
  }, []);

  const handleLogin = async (email: string, password: string) => {
    const credential = await signInWithEmailAndPassword(auth, email, password);
    const { claims } = await getIdTokenResult(credential.user, true);
    if (claims.role !== 'admin') {
      await signOut(auth);
      throw new Error('Admin access is not enabled for this account.');
    }
    setAccessState('admin');
  };

  if (accessState === 'checking') {
    return (
      <div className="min-h-screen grid place-items-center bg-[var(--nk-background)] text-sm text-neutral-600">
        Checking admin access…
      </div>
    );
  }

  if (accessState === 'signed-out') {
    return <AdminLoginView onLogin={handleLogin} />;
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
