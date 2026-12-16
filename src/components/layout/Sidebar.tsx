'use client';

import React from 'react';
import Image from 'next/image';
import {
  LayoutDashboard,
  MessageSquare,
  BarChart3,
  Store,
  Bike,
  Users,
  Settings,
  LogOut,
} from 'lucide-react';

export type NavSection =
  | 'dashboard'
  | 'chat'
  | 'orders'
  | 'shops'
  | 'partners'
  | 'staff'
  | 'settings';

const NAV_ITEMS: { id: NavSection; label: string; icon: React.ElementType }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'chat', label: 'Chat', icon: MessageSquare },
  { id: 'orders', label: 'Orders & Analytics', icon: BarChart3 },
  { id: 'shops', label: 'Shop Owners', icon: Store },
  { id: 'partners', label: 'Delivery Partners', icon: Bike },
  { id: 'staff', label: 'Users & Staff', icon: Users },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function Sidebar({
  active,
  onNavigate,
  onLogout,
  pendingShops,
  pendingPartners,
  pendingChats,
}: {
  active: NavSection;
  onNavigate: (s: NavSection) => void;
  onLogout: () => void;
  pendingShops: number;
  pendingPartners: number;
  pendingChats: number;
}) {
  return (
    <aside className="w-[240px] shrink-0 bg-[#111111] text-white flex flex-col h-screen sticky top-0 border-r border-neutral-800">
      <div className="px-5 py-5 border-b border-neutral-800 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-white p-1 flex items-center justify-center shadow-lg shadow-[#E50914]/25 overflow-hidden">
          <Image
            src="/nk-logo.jpg"
            alt="THE NK"
            width={40}
            height={40}
            className="w-full h-full object-contain"
          />
        </div>
        <div>
          <h1 className="font-extrabold text-base tracking-tight">NK ADMIN</h1>
          <p className="text-[11px] text-neutral-400">Command Center</p>
        </div>
      </div>

      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = active === item.id;
          const badge =
            item.id === 'shops'
              ? pendingShops
              : item.id === 'partners'
              ? pendingPartners
              : item.id === 'chat'
              ? pendingChats
              : 0;
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                isActive
                  ? 'bg-[#E50914] text-white font-semibold shadow-md shadow-[#E50914]/25'
                  : 'text-neutral-300 hover:bg-white/10 hover:text-white'
              }`}
            >
              <Icon size={17} />
              <span className="flex-1 text-left">{item.label}</span>
              {badge > 0 && (
                <span
                  className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                    isActive ? 'bg-white text-[#E50914]' : 'bg-[#E50914] text-white'
                  }`}
                >
                  {badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="p-3 border-t border-neutral-800">
        <button
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-neutral-300 hover:bg-red-950/50 hover:text-[#E50914] transition-all"
        >
          <LogOut size={17} />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}
