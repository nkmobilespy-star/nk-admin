'use client';

import React from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { Bell, LogOut } from 'lucide-react';
import { NavSection } from './Sidebar';

const NAV_ITEMS: { id: NavSection; label: string }[] = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'chat', label: 'Chat' },
  { id: 'orders', label: 'Orders' },
  { id: 'shops', label: 'Shop Owners' },
  { id: 'partners', label: 'Partners' },
  { id: 'staff', label: 'Staff' },
  { id: 'settings', label: 'Settings' },
];

export function Header({
  active,
  unreadAlerts,
  pendingShops = 0,
  pendingPartners = 0,
  pendingChats = 0,
  onNavigate,
  onLogout,
}: {
  active: NavSection;
  searchQuery?: string;
  onSearchChange?: (q: string) => void;
  unreadAlerts: number;
  pendingShops?: number;
  pendingPartners?: number;
  pendingChats?: number;
  onNavigate: (section: NavSection) => void;
  onLogout?: () => void;
}) {
  const badgeFor = (id: NavSection) => {
    if (id === 'chat') return pendingChats;
    if (id === 'shops') return pendingShops;
    if (id === 'partners') return pendingPartners;
    return 0;
  };

  return (
    <header className="px-5 md:px-7 py-4 flex items-center justify-between gap-4 border-b border-black/[0.05] sticky top-0 z-30 bg-white/70 backdrop-blur-xl rounded-t-[28px]">
      {/* Left: Brand Wordmark */}
      <button
        type="button"
        onClick={() => onNavigate('dashboard')}
        className="flex items-center gap-2.5 shrink-0 group"
      >
        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#FF3B30] to-[#E50914] p-0.5 shadow-md shadow-[#E50914]/25 overflow-hidden">
          <div className="w-full h-full rounded-full bg-white flex items-center justify-center overflow-hidden">
            <Image
              src="/nk-logo.jpg"
              alt="NK Admin"
              width={36}
              height={36}
              className="w-full h-full object-cover"
            />
          </div>
        </div>
        <div className="text-left">
          <span className="font-extrabold text-[17px] tracking-tight text-[#111111]">
            NK Admin
          </span>
        </div>
      </button>

      {/* Center: V15 Pill Navigation Bar */}
      <nav className="hidden lg:flex items-center gap-1 bg-[#F3F4F6]/90 p-1.5 rounded-full border border-black/[0.04]">
        {NAV_ITEMS.map((item) => {
          const isActive = active === item.id;
          const badge = badgeFor(item.id);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`relative px-4 py-1.5 rounded-full text-[13px] font-semibold transition-colors flex items-center gap-1.5 ${
                isActive ? 'text-white' : 'text-neutral-600 hover:text-[#111111]'
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="nkV15NavPill"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute inset-0 bg-[#111111] rounded-full shadow-sm"
                />
              )}
              <span className="relative z-10">{item.label}</span>
              {badge > 0 && (
                <span
                  className={`relative z-10 px-1.5 py-0.5 rounded-full text-[10px] font-bold leading-none ${
                    isActive
                      ? 'bg-[#E50914] text-white'
                      : 'bg-[#FDE8E9] text-[#E50914]'
                  }`}
                >
                  {badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Right: Utility Buttons + Profile */}
      <div className="flex items-center gap-2.5 shrink-0">
        <button
          type="button"
          onClick={() => onNavigate('chat')}
          className="relative w-9 h-9 rounded-full border border-black/[0.08] bg-white hover:bg-neutral-50 flex items-center justify-center transition"
          title="Notifications"
        >
          <Bell size={16} className="text-[#111111]" />
          {unreadAlerts > 0 && (
            <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#E50914] text-white text-[9px] font-bold flex items-center justify-center">
              {unreadAlerts}
            </span>
          )}
        </button>

        {onLogout && (
          <button
            type="button"
            onClick={onLogout}
            className="w-9 h-9 rounded-full border border-black/[0.08] bg-white hover:bg-[#FDE8E9] hover:text-[#E50914] flex items-center justify-center transition"
            title="Sign Out"
          >
            <LogOut size={15} />
          </button>
        )}

        <div className="flex items-center gap-2 pl-1">
          <div className="w-9 h-9 rounded-full bg-[#111111] text-white font-bold text-xs flex items-center justify-center shadow-sm">
            NK
          </div>
        </div>
      </div>
    </header>
  );
}
