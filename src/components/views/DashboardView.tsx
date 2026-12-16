'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowUpRight,
  Bike,
  Check,
  MapPin,
  Plus,
  Search,
  Store,
} from 'lucide-react';
import { useAdminStore } from '@/store/useAdminStore';
import { NKOtpBadge } from '@/components/ui/NKComponents';
import { NavSection } from '@/components/layout/Sidebar';

function CountUp({ value, prefix = '' }: { value: number; prefix?: string }) {
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    let frame = 0;
    const totalFrames = 24;
    const timer = setInterval(() => {
      frame += 1;
      setDisplay(Math.round((value * frame) / totalFrames));
      if (frame >= totalFrames) clearInterval(timer);
    }, 18);
    return () => clearInterval(timer);
  }, [value]);
  return (
    <span className="tabular-nums">
      {prefix}
      {display.toLocaleString('en-IN')}
    </span>
  );
}

export function DashboardView({
  searchQuery = '',
  onSearchChange,
  onNavigate,
  onDrillToShopMap,
  onDrillToFleetMap,
}: {
  searchQuery?: string;
  onSearchChange?: (q: string) => void;
  onNavigate: (s: NavSection) => void;
  onDrillToShopMap: () => void;
  onDrillToFleetMap: () => void;
}) {
  const { orders, shops, partners, logs, updateShopStatus, updatePartnerStatus } = useAdminStore();

  const totalRevenue = orders
    .filter((o) => o.status !== 'declined' && o.status !== 'cancelled')
    .reduce((sum, o) => sum + o.productPrice, 0);
  const activeDeliveries = orders.filter((o) =>
    ['assigned', 'picked', 'delivering'].includes(o.status)
  );
  const onlinePartners = partners.filter((p) => p.onlineState !== 'offline').length;
  const activeShops = shops.filter((s) => s.status === 'approved').length;

  const pendingShopList = shops.filter((s) => s.status === 'under_review');
  const pendingPartnerList = partners.filter((p) => p.status === 'under_review');
  const pendingApprovals = pendingShopList.length + pendingPartnerList.length;

  const q = searchQuery.trim().toLowerCase();
  const filteredActivity = logs.filter(
    (l) => !q || l.action.toLowerCase().includes(q) || l.actor.toLowerCase().includes(q)
  );

  const gaugePct = partners.length > 0 ? Math.min(100, Math.round((onlinePartners / partners.length) * 100)) : 72;
  const spotlightOrder = activeDeliveries[0] || orders[0];

  const weeklyBars = [
    { day: 'Mon', val: 42 },
    { day: 'Tue', val: 65 },
    { day: 'Wed', val: 58 },
    { day: 'Thu', val: 84 },
    { day: 'Fri', val: 72 },
    { day: 'Sat', val: 95 },
    { day: 'Sun', val: 88 },
  ];

  return (
    <div className="space-y-6">
      {/* V15 Hero Search + Borderless Horizontal KPI Strip */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-2">
        <div className="relative flex-1 max-w-md">
          <Search
            size={20}
            className="absolute left-0 top-1/2 -translate-y-1/2 text-neutral-400"
          />
          <input
            value={searchQuery}
            onChange={(e) => onSearchChange?.(e.target.value)}
            placeholder="Search orders, shops, partners..."
            className="w-full pl-8 pr-4 py-2 bg-transparent text-lg font-medium text-[#111111] placeholder:text-neutral-400 focus:outline-none border-b border-transparent focus:border-black/10 transition"
          />
        </div>

        <div className="flex flex-wrap items-center gap-8 md:gap-12">
          <button
            type="button"
            onClick={() => onNavigate('orders')}
            className="text-left group"
          >
            <p className="text-xs font-medium text-neutral-500">Total Orders</p>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-3xl font-light tracking-tight text-[#111111] group-hover:text-[#E50914] transition">
                <CountUp value={orders.length} />
              </span>
              <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-[#DCFCE7] text-[#16A34A]">
                +14%
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={onDrillToShopMap}
            className="text-left group"
          >
            <p className="text-xs font-medium text-neutral-500">Shop Owners</p>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-3xl font-light tracking-tight text-[#111111] group-hover:text-[#E50914] transition">
                <CountUp value={shops.length} />
              </span>
              <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-[#DCFCE7] text-[#16A34A]">
                {activeShops} Active
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={onDrillToFleetMap}
            className="text-left group"
          >
            <p className="text-xs font-medium text-neutral-500">Delivery Partners</p>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-3xl font-light tracking-tight text-[#111111] group-hover:text-[#E50914] transition">
                <CountUp value={partners.length} />
              </span>
              <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-[#DCFCE7] text-[#16A34A]">
                {onlinePartners} Online
              </span>
            </div>
          </button>
        </div>
      </div>

      {/* Row 1: 4 Asymmetric Bento Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-12 gap-5">
        {/* Card 1: Revenue & Fleet Gauge */}
        <motion.div
          whileHover={{ y: -4 }}
          className="xl:col-span-4 bg-white rounded-3xl p-6 border border-black/[0.04] shadow-[0_12px_36px_-12px_rgba(15,23,42,0.06)] flex flex-col justify-between"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-[15px] text-[#111111]">Revenue & Fleet</h3>
            <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-[#F4F4F5] text-neutral-600">
              5 km Zone
            </span>
          </div>

          <div className="grid grid-cols-2 items-center gap-3 my-4">
            <div>
              <p className="text-xs text-neutral-400 font-medium">Total GMV</p>
              <p className="text-2xl font-bold text-[#111111] mt-1 tabular-nums">
                ₹{totalRevenue.toLocaleString('en-IN')}
              </p>
              <span className="inline-block mt-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#DCFCE7] text-[#16A34A]">
                +18% this week
              </span>
              <div className="flex items-center gap-2 mt-4">
                <span className="px-2.5 py-1 rounded-full bg-[#111111] text-white text-[11px] font-semibold">
                  {activeDeliveries.length} Active
                </span>
              </div>
            </div>

            {/* Semi-Circular Gauge */}
            <div className="flex flex-col items-center">
              <svg viewBox="0 0 120 70" className="w-32 h-20 overflow-visible">
                <path
                  d="M 12 60 A 48 48 0 0 1 108 60"
                  fill="none"
                  stroke="#F1F5F9"
                  strokeWidth="12"
                  strokeLinecap="round"
                />
                <motion.path
                  d="M 12 60 A 48 48 0 0 1 108 60"
                  fill="none"
                  stroke="url(#nkGaugeGrad)"
                  strokeWidth="12"
                  strokeLinecap="round"
                  strokeDasharray="151"
                  initial={{ strokeDashoffset: 151 }}
                  animate={{ strokeDashoffset: 151 - (151 * gaugePct) / 100 }}
                  transition={{ duration: 0.9, ease: 'easeOut' }}
                />
                <defs>
                  <linearGradient id="nkGaugeGrad" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#FF6B4A" />
                    <stop offset="100%" stopColor="#E50914" />
                  </linearGradient>
                </defs>
              </svg>
              <p className="text-xs font-bold text-[#111111] -mt-2">{gaugePct}% Online</p>
            </div>
          </div>
        </motion.div>

        {/* Card 2: Hero Solid Vivid Red Card (Ember Manage Quotes Equivalent) */}
        <motion.div
          whileHover={{ y: -4 }}
          className="xl:col-span-3 rounded-3xl p-6 bg-gradient-to-br from-[#FF3B30] to-[#E50914] text-white shadow-[0_18px_40px_-12px_rgba(229,9,20,0.45)] flex flex-col justify-between"
        >
          <div className="flex items-start justify-between">
            <div>
              <h3 className="font-bold text-[15px]">Order Queue</h3>
              <p className="text-xs text-white/80 mt-0.5">Live StoreHub Chat</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('chat')}
              className="w-9 h-9 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center transition"
            >
              <ArrowUpRight size={17} />
            </button>
          </div>

          <div className="my-5">
            <button
              type="button"
              onClick={() => onNavigate('chat')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white text-[#111111] text-xs font-bold shadow-sm hover:scale-[1.02] transition"
            >
              <Plus size={14} /> Review Chats
            </button>
          </div>

          <div className="flex items-end justify-between">
            <span className="text-5xl font-light tracking-tight tabular-nums">
              <CountUp value={pendingApprovals} />
            </span>
            <span className="text-[11px] font-semibold text-white/80">
              Pending Approvals
            </span>
          </div>
        </motion.div>

        {/* Card 3: Stacked Pending Approvals Card (Ember Meeting Notes Equivalent) */}
        <motion.div
          whileHover={{ y: -4 }}
          className="xl:col-span-3 bg-white rounded-3xl p-5 border border-black/[0.04] shadow-[0_12px_36px_-12px_rgba(15,23,42,0.06)] flex flex-col justify-between"
        >
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-bold text-[15px] text-[#111111]">Approvals</h3>
            <button
              type="button"
              onClick={() => onNavigate('shops')}
              className="w-7 h-7 rounded-full bg-[#F4F4F5] hover:bg-neutral-200 flex items-center justify-center text-xs font-bold"
            >
              +
            </button>
          </div>

          <div className="space-y-2.5">
            {pendingShopList[0] ? (
              <div className="p-3.5 rounded-2xl bg-[#18181B] text-white">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 flex items-center gap-1">
                    <Store size={11} /> Shop Review
                  </span>
                  <button
                    type="button"
                    onClick={() => updateShopStatus(pendingShopList[0].id, 'approved')}
                    className="px-2.5 py-0.5 rounded-full bg-[#16A34A] text-white text-[10px] font-bold flex items-center gap-1"
                  >
                    <Check size={10} /> Approve
                  </button>
                </div>
                <p className="font-bold text-sm mt-1.5 truncate">
                  {pendingShopList[0].shopName}
                </p>
                <p className="text-[11px] text-neutral-400 truncate">
                  {pendingShopList[0].ownerName}
                </p>
              </div>
            ) : (
              <div className="p-3.5 rounded-2xl bg-[#18181B] text-white">
                <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                  Shop Queue
                </p>
                <p className="font-bold text-sm mt-1">All Shops Verified</p>
              </div>
            )}

            {pendingPartnerList[0] ? (
              <div className="p-3.5 rounded-2xl bg-[#F4F4F5] text-[#111111]">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-500 flex items-center gap-1">
                    <Bike size={11} /> Partner KYC
                  </span>
                  <button
                    type="button"
                    onClick={() => updatePartnerStatus(pendingPartnerList[0].id, 'approved')}
                    className="px-2.5 py-0.5 rounded-full bg-[#111111] text-white text-[10px] font-bold"
                  >
                    Approve
                  </button>
                </div>
                <p className="font-bold text-xs mt-1 truncate">
                  {pendingPartnerList[0].name}
                </p>
              </div>
            ) : (
              <div className="p-3 rounded-2xl bg-[#F4F4F5] text-[#111111]">
                <p className="text-xs font-semibold text-neutral-600">
                  Partner KYC queue clear
                </p>
              </div>
            )}
          </div>
        </motion.div>

        {/* Card 4: Live Network Map Preview */}
        <motion.div
          whileHover={{ y: -4 }}
          onClick={onDrillToFleetMap}
          className="xl:col-span-2 bg-white rounded-3xl p-5 border border-black/[0.04] shadow-[0_12px_36px_-12px_rgba(15,23,42,0.06)] flex flex-col justify-between cursor-pointer relative overflow-hidden"
        >
          <div className="flex items-center justify-between z-10">
            <h3 className="font-bold text-[14px] text-[#111111]">Live Map</h3>
            <span className="w-2.5 h-2.5 rounded-full bg-[#16A34A] animate-pulse" />
          </div>

          {/* Subtle stylized vector grid backdrop */}
          <div className="my-4 h-20 rounded-2xl bg-[#F8FAFC] border border-black/[0.04] relative flex items-center justify-center">
            <div className="w-8 h-8 rounded-full bg-[#E50914]/15 flex items-center justify-center">
              <MapPin size={16} className="text-[#E50914]" />
            </div>
            <span className="absolute top-2.5 right-3 w-2.5 h-2.5 rounded-full bg-[#16A34A]" />
            <span className="absolute bottom-3 left-4 w-2 h-2 rounded-full bg-[#111111]" />
          </div>

          <div className="flex items-end justify-between z-10">
            <div>
              <span className="text-3xl font-light text-[#111111] tabular-nums">
                {shops.length + partners.length}
              </span>
              <p className="text-[11px] text-neutral-400 font-medium">Live Nodes</p>
            </div>
            <span className="w-8 h-8 rounded-full bg-[#111111] text-white flex items-center justify-center">
              <ArrowUpRight size={14} />
            </span>
          </div>
        </motion.div>
      </div>

      {/* Row 2: 2 Wider Bento Cards */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Left: Weekly Order Velocity Bar Chart with Floating Tooltip Pill */}
        <motion.div
          whileHover={{ y: -3 }}
          className="xl:col-span-5 bg-white rounded-3xl p-6 border border-black/[0.04] shadow-[0_12px_36px_-12px_rgba(15,23,42,0.06)]"
        >
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="font-bold text-[15px] text-[#111111]">Order Velocity</h3>
              <p className="text-xs text-neutral-400">Weekly StoreHub dispatch volume</p>
            </div>
            <span className="px-3 py-1 rounded-full bg-[#F4F4F5] text-xs font-semibold text-neutral-600">
              Last 7 days
            </span>
          </div>

          <div className="h-44 flex items-end gap-3 pt-6">
            {weeklyBars.map((bar, i) => {
              const isPeak = bar.day === 'Sat';
              return (
                <div key={bar.day} className="flex-1 flex flex-col items-center gap-2 relative">
                  {isPeak && (
                    <span className="px-2 py-0.5 rounded-full bg-[#111111] text-white text-[10px] font-bold shadow-sm -mt-6 mb-1">
                      {bar.val}
                    </span>
                  )}
                  <div className="w-full bg-[#F4F4F5] rounded-2xl h-32 flex items-end overflow-hidden">
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: `${bar.val}%` }}
                      transition={{ duration: 0.6, delay: i * 0.05 }}
                      className={`w-full rounded-2xl ${
                        isPeak
                          ? 'bg-gradient-to-t from-[#E50914] to-[#FF5A3C]'
                          : 'bg-neutral-300/70'
                      }`}
                    />
                  </div>
                  <span className="text-[11px] font-semibold text-neutral-500">
                    {bar.day}
                  </span>
                </div>
              );
            })}
          </div>
        </motion.div>

        {/* Right: Live Operations & Dark Spotlight Card */}
        <motion.div
          whileHover={{ y: -3 }}
          className="xl:col-span-7 bg-white rounded-3xl p-6 border border-black/[0.04] shadow-[0_12px_36px_-12px_rgba(15,23,42,0.06)] grid grid-cols-1 md:grid-cols-12 gap-5"
        >
          <div className="md:col-span-7 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-bold text-[15px] text-[#111111]">Live Activity</h3>
                <p className="text-xs text-neutral-400">Real-time ecosystem events</p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('orders')}
                className="text-xs font-bold text-[#E50914] hover:underline"
              >
                View All
              </button>
            </div>

            <div className="space-y-2.5">
              {filteredActivity.slice(0, 4).map((l) => (
                <div
                  key={l.id}
                  className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-2xl bg-[#F8F9FA]"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#111111] truncate">
                      {l.action}
                    </p>
                    <p className="text-[11px] text-neutral-400">{l.actor}</p>
                  </div>
                  <span className="text-[10px] font-medium text-neutral-400 shrink-0">
                    {l.timestamp}
                  </span>
                </div>
              ))}
              {filteredActivity.length === 0 && (
                <p className="text-xs text-neutral-400 py-6 text-center">
                  No recent events yet.
                </p>
              )}
            </div>
          </div>

          {/* Dark Charcoal Spotlight Card */}
          <div className="md:col-span-5 rounded-3xl bg-[#18181B] text-white p-5 flex flex-col justify-between">
            <div>
              <span className="px-2.5 py-1 rounded-full bg-white/10 text-[10px] font-bold uppercase tracking-wider text-white/80">
                Active Spotlight
              </span>
              <h4 className="font-bold text-base mt-3">
                {spotlightOrder ? spotlightOrder.productName : 'No Active Dispatch'}
              </h4>
              <p className="text-xs text-neutral-400 mt-1">
                {spotlightOrder
                  ? `${spotlightOrder.shopName} • ${spotlightOrder.id}`
                  : 'Waiting for StoreHub orders'}
              </p>
            </div>

            {spotlightOrder && (
              <div className="mt-5 pt-4 border-t border-white/10 flex items-center justify-between">
                <div>
                  <p className="text-[10px] text-neutral-400 uppercase font-semibold">
                    Pickup OTP
                  </p>
                  <div className="mt-1">
                    <NKOtpBadge code={spotlightOrder.pickupCode} />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('orders')}
                  className="w-9 h-9 rounded-full bg-[#E50914] text-white flex items-center justify-center hover:scale-105 transition"
                >
                  <ArrowUpRight size={16} />
                </button>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
