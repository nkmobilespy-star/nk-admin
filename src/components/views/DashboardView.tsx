'use client';

import React from 'react';
import {
  Package,
  Store,
  Bike,
  IndianRupee,
  Truck,
  Clock,
  TrendingUp,
} from 'lucide-react';
import { useAdminStore } from '@/store/useAdminStore';
import { NKBadge, NKButton, NKStatCard, NKOtpBadge } from '@/components/ui/NKComponents';
import { NavSection } from '@/components/layout/Sidebar';

export function DashboardView({
  onNavigate,
  onDrillToShopMap,
  onDrillToFleetMap,
}: {
  onNavigate: (s: NavSection) => void;
  onDrillToShopMap: () => void;
  onDrillToFleetMap: () => void;
}) {
  const { orders, shops, partners, logs } = useAdminStore();

  const totalRevenue = orders
    .filter((o) => o.status !== 'declined' && o.status !== 'cancelled')
    .reduce((sum, o) => sum + o.productPrice, 0);
  const activeDeliveries = orders.filter((o) =>
    ['assigned', 'picked', 'delivering'].includes(o.status)
  ).length;
  const pendingApprovals =
    shops.filter((s) => s.status === 'under_review').length +
    partners.filter((p) => p.status === 'under_review').length;

  return (
    <div className="space-y-6">
      {/* 6 KPI Cards with Direct Map Drill-Down */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        <NKStatCard
          title="Total Orders"
          value={orders.length}
          delta="+14% this week"
          icon={<Package size={20} />}
          onClick={() => onNavigate('orders')}
          clickableHint="View Orders"
        />
        <NKStatCard
          title="Shop Owners"
          value={shops.length}
          delta={`${shops.filter((s) => s.status === 'approved').length} Active`}
          icon={<Store size={20} />}
          onClick={onDrillToShopMap}
          clickableHint="Open Shop Map"
        />
        <NKStatCard
          title="Delivery Partners"
          value={partners.length}
          delta={`${partners.filter((p) => p.onlineState !== 'offline').length} Online`}
          icon={<Bike size={20} />}
          onClick={onDrillToFleetMap}
          clickableHint="Open 5km Fleet Map"
        />
        <NKStatCard
          title="Total Revenue"
          value={totalRevenue}
          prefix="₹"
          delta="+18% GMV"
          icon={<IndianRupee size={20} />}
          onClick={() => onNavigate('orders')}
        />
        <NKStatCard
          title="Active Deliveries"
          value={activeDeliveries}
          delta="Live GPS Tracking"
          icon={<Truck size={20} />}
          onClick={() => onNavigate('orders')}
        />
        <NKStatCard
          title="Pending Approvals"
          value={pendingApprovals}
          delta="Requires Review"
          icon={<Clock size={20} />}
          onClick={() => onNavigate('shops')}
        />
      </div>

      {/* Revenue Chart & Recent Activity */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <div className="xl:col-span-2 bg-white rounded-2xl border border-[#E0E0E0] p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-base text-[#111111] flex items-center gap-2">
                <TrendingUp size={18} className="text-[#E50914]" /> Weekly Revenue & Order Velocity
              </h3>
              <p className="text-xs text-neutral-500">Live GMV across NK StoreHub orders</p>
            </div>
            <NKBadge label="Live Sync" tone="green" />
          </div>
          <div className="h-44 flex items-end gap-3 pt-4">
            {[42, 65, 58, 84, 72, 95, 88].map((pct, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-2">
                <div className="w-full bg-[#F4F4F4] rounded-t-xl h-32 flex items-end overflow-hidden">
                  <div
                    style={{ height: `${pct}%` }}
                    className="w-full bg-gradient-to-t from-[#B20710] to-[#E50914] rounded-t-xl transition-all"
                  />
                </div>
                <span className="text-[11px] font-semibold text-neutral-500">
                  {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][i]}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#E0E0E0] p-5">
          <h3 className="font-bold text-base text-[#111111] mb-3">Pending Registrations Queue</h3>
          <div className="space-y-3">
            {shops
              .filter((s) => s.status === 'under_review')
              .map((s) => (
                <div
                  key={s.id}
                  className="p-3 rounded-xl bg-[#F4F4F4] border border-[#E0E0E0] flex items-center justify-between"
                >
                  <div>
                    <p className="text-sm font-bold">{s.shopName}</p>
                    <p className="text-xs text-neutral-500">Shop Owner • {s.ownerName}</p>
                  </div>
                  <NKButton size="sm" onClick={() => onNavigate('shops')}>
                    Review
                  </NKButton>
                </div>
              ))}
            {partners
              .filter((p) => p.status === 'under_review')
              .map((p) => (
                <div
                  key={p.id}
                  className="p-3 rounded-xl bg-[#F4F4F4] border border-[#E0E0E0] flex items-center justify-between"
                >
                  <div>
                    <p className="text-sm font-bold">{p.name}</p>
                    <p className="text-xs text-neutral-500">NK Go KYC • {p.vehicleNumber}</p>
                  </div>
                  <NKButton size="sm" onClick={() => onNavigate('partners')}>
                    Verify
                  </NKButton>
                </div>
              ))}
          </div>
        </div>
      </div>

      {/* Live Delivery Overview & Activity */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <div className="xl:col-span-2 bg-white rounded-2xl border border-[#E0E0E0] p-5">
          <h3 className="font-bold text-base mb-3">Live Delivery Overview</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-neutral-500 border-b border-[#E0E0E0]">
                  <th className="pb-2">Order</th>
                  <th className="pb-2">Shop</th>
                  <th className="pb-2">Partner</th>
                  <th className="pb-2">Pickup OTP</th>
                  <th className="pb-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E0E0E0]">
                {orders.slice(0, 5).map((o) => (
                  <tr key={o.id}>
                    <td className="py-3 font-bold tabular-nums">{o.id}</td>
                    <td className="py-3">{o.shopName}</td>
                    <td className="py-3 text-neutral-600">{o.partnerName || 'Unassigned'}</td>
                    <td className="py-3">
                      <NKOtpBadge code={o.pickupCode} />
                    </td>
                    <td className="py-3">
                      <NKBadge
                        label={o.status.replace('_', ' ')}
                        tone={
                          o.status === 'delivered' || o.status === 'confirmed'
                            ? 'green'
                            : o.status === 'declined'
                            ? 'red'
                            : 'amber'
                        }
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#E0E0E0] p-5">
          <h3 className="font-bold text-base mb-3">Recent Activity Feed</h3>
          <div className="space-y-3">
            {logs.slice(0, 5).map((log) => (
              <div key={log.id} className="text-xs border-l-2 border-[#E50914] pl-3 py-0.5">
                <p className="font-bold text-[#111111]">
                  {log.action}: <span className="text-[#E50914]">{log.target}</span>
                </p>
                <p className="text-neutral-500">
                  {log.actor} • {log.timestamp}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
