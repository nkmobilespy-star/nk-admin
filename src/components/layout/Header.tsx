'use client';

import React from 'react';
import { Bell, Search, ChevronRight } from 'lucide-react';
import { NavSection } from './Sidebar';

const TITLES: Record<NavSection, string> = {
  dashboard: 'Dashboard Overview',
  chat: 'Chat Management',
  orders: 'Orders & Analytics',
  shops: 'Shop Owner Management',
  partners: 'Delivery Partner Fleet',
  staff: 'Users & Staff (RBAC)',
  settings: 'Platform Settings',
};

export function Header({
  active,
  searchQuery,
  onSearchChange,
  unreadAlerts,
  onNavigate,
}: {
  active: NavSection;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  unreadAlerts: number;
  onNavigate: (section: NavSection) => void;
}) {
  return (
    <header className="h-[72px] bg-white border-b border-[#E0E0E0] px-6 flex items-center justify-between sticky top-0 z-30">
      <div className="flex items-center gap-2 text-sm">
        <button
          type="button"
          onClick={() => onNavigate('dashboard')}
          className="text-neutral-400 font-medium hover:text-[#E50914] transition-colors"
          aria-label="Open dashboard"
        >
          NK Admin
        </button>
        <ChevronRight size={14} className="text-neutral-400" />
        <span className="font-bold text-[#111111]">{TITLES[active]}</span>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative hidden md:block w-72">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
          <input
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Global search (⌘K)..."
            className="w-full pl-9 pr-3 py-2 text-sm bg-[#F4F4F4] border border-[#E0E0E0] rounded-xl focus:outline-none focus:border-[#E50914]"
          />
        </div>

        <button className="relative p-2 rounded-xl bg-[#F4F4F4] hover:bg-neutral-200 transition">
          <Bell size={18} className="text-[#111111]" />
          {unreadAlerts > 0 && (
            <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-[#E50914] text-white text-[10px] font-bold flex items-center justify-center">
              {unreadAlerts}
            </span>
          )}
        </button>

        <div className="flex items-center gap-2.5 pl-3 border-l border-[#E0E0E0]">
          <div className="w-9 h-9 rounded-full bg-[#111111] text-white font-bold text-xs flex items-center justify-center">
            RK
          </div>
          <div className="hidden sm:block text-left">
            <p className="text-xs font-bold text-[#111111]">Riyash Khan</p>
            <p className="text-[11px] text-neutral-500">Super Admin</p>
          </div>
        </div>
      </div>
    </header>
  );
}
