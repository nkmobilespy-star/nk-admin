'use client';

import React, { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { DeliveryPartner, ShopOwner } from '@/types/admin';

const OsmLiveMap = dynamic(() => import('./OsmLiveMap'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[380px] rounded-2xl bg-[#F4F4F4] border border-[#E0E0E0] flex items-center justify-center text-sm text-neutral-500">
      Loading OpenStreetMap...
    </div>
  ),
});

export function NKButton({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'success' | 'danger' | 'outline';
  size?: 'sm' | 'md';
}) {
  const base =
    'inline-flex items-center justify-center gap-2 font-semibold rounded-xl transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed';
  const sizes = size === 'sm' ? 'px-3 py-1.5 text-xs' : 'px-4 py-2.5 text-sm';
  const variants = {
    primary: 'bg-[#E50914] hover:bg-[#B20710] text-white shadow-sm',
    secondary: 'bg-[#111111] hover:bg-[#262626] text-white',
    success: 'bg-[#16A34A] hover:bg-[#15803D] text-white shadow-sm',
    danger: 'bg-[#DC2626] hover:bg-[#B91C1C] text-white',
    outline: 'bg-white hover:bg-[#F4F4F4] text-[#111111] border border-[#E0E0E0]',
  };
  return (
    <button className={`${base} ${sizes} ${variants[variant]} ${className}`} {...props}>
      {children}
    </button>
  );
}

export function NKBadge({
  label,
  tone = 'neutral',
}: {
  label: string;
  tone?: 'green' | 'red' | 'amber' | 'blue' | 'neutral';
}) {
  const tones = {
    green: 'bg-green-100 text-green-700 border-green-200',
    red: 'bg-red-100 text-[#B20710] border-red-200',
    amber: 'bg-amber-100 text-amber-800 border-amber-200',
    blue: 'bg-blue-100 text-blue-700 border-blue-200',
    neutral: 'bg-neutral-100 text-neutral-700 border-neutral-200',
  };
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${tones[tone]}`}
    >
      {label}
    </span>
  );
}

export function NKOtpBadge({ code, label }: { code?: string; label?: string }) {
  if (!code) return <span className="text-neutral-400 text-xs">—</span>;
  return (
    <div className="inline-flex items-center gap-1.5 bg-[#111111] text-white px-2.5 py-1 rounded-lg text-xs font-mono tabular-nums tracking-widest">
      {label && <span className="text-[10px] text-neutral-400 font-sans tracking-normal">{label}:</span>}
      <span className="font-bold text-[#E50914]">{code}</span>
    </div>
  );
}

export function NKStatCard({
  title,
  value,
  prefix = '',
  delta,
  icon,
  onClick,
  clickableHint,
}: {
  title: string;
  value: number;
  prefix?: string;
  delta?: string;
  icon: React.ReactNode;
  onClick?: () => void;
  clickableHint?: string;
}) {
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
    <motion.div
      whileHover={{ y: -2 }}
      onClick={onClick}
      className={`bg-white rounded-2xl border border-[#E0E0E0] p-5 transition-all ${
        onClick ? 'cursor-pointer hover:border-[#E50914] hover:shadow-md' : ''
      }`}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium text-neutral-500 uppercase tracking-wider">{title}</p>
          <p className="text-2xl font-extrabold text-[#111111] mt-1.5 tabular-nums">
            {prefix}
            {display.toLocaleString('en-IN')}
          </p>
        </div>
        <div className="w-10 h-10 rounded-xl bg-[#F4F4F4] text-[#E50914] flex items-center justify-center">
          {icon}
        </div>
      </div>
      <div className="mt-3 flex items-center justify-between text-xs">
        {delta && <span className="text-[#16A34A] font-semibold">{delta}</span>}
        {clickableHint && (
          <span className="text-[#E50914] font-semibold ml-auto">{clickableHint} →</span>
        )}
      </div>
    </motion.div>
  );
}

export function NKDrawer({
  open,
  title,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 backdrop-blur-[2px]"
          />
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 280 }}
            className="relative z-10 w-full max-w-lg bg-white h-full shadow-2xl border-l border-[#E0E0E0] flex flex-col"
          >
            <div className="px-6 py-4 border-b border-[#E0E0E0] flex items-center justify-between bg-[#111111] text-white">
              <h3 className="font-bold text-base">{title}</h3>
              <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-white/10">
                <X size={18} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-6">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

export function NKLiveMap({
  mode,
  shops = [],
  partners = [],
  warehouseLat = 13.0067,
  warehouseLng = 80.2206,
  radiusKm = 5,
  onSelectShop,
  onSelectPartner,
}: {
  mode: 'shops' | 'fleet';
  shops?: ShopOwner[];
  partners?: DeliveryPartner[];
  warehouseLat?: number;
  warehouseLng?: number;
  radiusKm?: number;
  onApproveShop?: (id: string) => void;
  onRejectShop?: (id: string) => void;
  onSelectShop?: (shop: ShopOwner) => void;
  onSelectPartner?: (partner: DeliveryPartner) => void;
}) {
  return (
    <OsmLiveMap
      mode={mode}
      shops={shops}
      partners={partners}
      warehouseLat={warehouseLat}
      warehouseLng={warehouseLng}
      radiusKm={radiusKm}
      onSelectShop={onSelectShop}
      onSelectPartner={onSelectPartner}
    />
  );
}
