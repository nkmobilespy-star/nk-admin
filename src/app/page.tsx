'use client';

import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { ADMIN_ALLOWED_EMAIL, ADMIN_ALLOWED_UID, auth } from '@/lib/firebase';
import { AdminStoreProvider, useAdminStore } from '@/store/useAdminStore';
import { NavSection } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { AdminLoginView } from '@/components/auth/AdminLoginView';
import { DashboardView } from '@/components/views/DashboardView';
import { ShopOwnersView } from '@/components/views/ShopOwnersView';
import { DeliveryPartnersView } from '@/components/views/DeliveryPartnersView';
import { ChatManagementView } from '@/components/views/ChatManagementView';
import { OrdersAnalyticsView } from '@/components/views/OrdersAnalyticsView';
import { StaffRbacView } from '@/components/views/StaffRbacView';
import { SettingsView } from '@/components/views/SettingsView';

function AdminWorkspace() {
  const [authenticated, setAuthenticated] = useState(false);
  const [authChecking, setAuthChecking] = useState(true);
  const [active, setActive] = useState<NavSection>('dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const [shopMapDefault, setShopMapDefault] = useState(false);
  const [fleetMapDefault, setFleetMapDefault] = useState(false);

  const { shops, partners, messages, toasts, dismissToast } = useAdminStore();

  useEffect(() => {
    if (!auth) {
      setAuthChecking(false);
      return;
    }
    const unsub = onAuthStateChanged(auth, (user) => {
      const isAllowed =
        !!user &&
        (user.uid === ADMIN_ALLOWED_UID ||
          user.email?.toLowerCase() === ADMIN_ALLOWED_EMAIL);
      setAuthenticated(isAllowed);
      setAuthChecking(false);
    });
    return () => unsub();
  }, []);

  if (authChecking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#111111] text-white text-sm font-semibold">
        Verifying NK Admin session...
      </div>
    );
  }

  if (!authenticated) {
    return <AdminLoginView onLogin={() => setAuthenticated(true)} />;
  }

  const pendingShops = shops.filter((s) => s.status === 'under_review').length;
  const pendingPartners = partners.filter((p) => p.status === 'under_review').length;
  const pendingChats = messages.filter((m) => m.actionStatus === 'pending').length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#FFEAE6] via-[#F5F6FA] to-[#E8F0FE] p-2 sm:p-4 md:p-6 text-[#111111]">
      <div className="max-w-[1460px] mx-auto min-h-[calc(100vh-3rem)] bg-white/75 backdrop-blur-xl rounded-[28px] border border-white/80 shadow-[0_24px_80px_-20px_rgba(15,23,42,0.12)] flex flex-col overflow-hidden">
        <Header
          active={active}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          unreadAlerts={pendingShops + pendingPartners + pendingChats}
          pendingShops={pendingShops}
          pendingPartners={pendingPartners}
          pendingChats={pendingChats}
          onNavigate={(sec) => {
            setShopMapDefault(false);
            setFleetMapDefault(false);
            setActive(sec);
          }}
          onLogout={() => {
            if (auth) signOut(auth);
            setAuthenticated(false);
          }}
        />

        {/* Mobile/Tablet quick pill nav */}
        <div className="lg:hidden px-4 py-2.5 border-b border-black/[0.05] flex gap-1.5 overflow-x-auto bg-white/50">
          {(['dashboard', 'chat', 'orders', 'shops', 'partners', 'staff', 'settings'] as NavSection[]).map((sec) => (
            <button
              key={sec}
              type="button"
              onClick={() => setActive(sec)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold capitalize shrink-0 transition ${
                active === sec ? 'bg-[#111111] text-white' : 'bg-white text-neutral-600'
              }`}
            >
              {sec}
            </button>
          ))}
        </div>

        <main className="flex-1 p-5 md:p-7 w-full">
          <AnimatePresence mode="wait">
            <motion.div
              key={active}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22 }}
            >
              {active === 'dashboard' && (
                <DashboardView
                  searchQuery={searchQuery}
                  onSearchChange={setSearchQuery}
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
