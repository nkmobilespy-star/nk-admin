'use client';

import React, { useState } from 'react';
import { Check, X, Map, List, MapPin, ShieldAlert } from 'lucide-react';
import { useAdminStore } from '@/store/useAdminStore';
import { ShopOwner } from '@/types/admin';
import { NKBadge, NKButton, NKDrawer, NKLiveMap } from '@/components/ui/NKComponents';

export function ShopOwnersView({ defaultMapMode = false }: { defaultMapMode?: boolean }) {
  const { shops, settings, updateShopStatus } = useAdminStore();
  const [filter, setFilter] = useState<'all' | 'under_review' | 'approved' | 'rejected'>('all');
  const [showMap, setShowMap] = useState(defaultMapMode);
  const [mapFilter, setMapFilter] = useState<'all' | 'active'>('all');
  const [selectedShop, setSelectedShop] = useState<ShopOwner | null>(null);
  const [rejectReason, setRejectReason] = useState('Incomplete GSTIN or address mismatch');

  const filtered = shops.filter((s) => (filter === 'all' ? true : s.status === filter));
  const mapShops = mapFilter === 'active' ? shops.filter((s) => s.status === 'approved') : shops;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          {(['all', 'under_review', 'approved', 'rejected'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold capitalize border transition ${
                filter === tab
                  ? 'bg-[#E50914] text-white border-[#E50914]'
                  : 'bg-white text-neutral-700 border-[#E0E0E0]'
              }`}
            >
              {tab.replace('_', ' ')}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          {showMap && (
            <button
              onClick={() => setMapFilter(mapFilter === 'all' ? 'active' : 'all')}
              className="px-3 py-1.5 rounded-xl bg-white border border-[#E0E0E0] text-xs font-bold"
            >
              Map: {mapFilter === 'all' ? 'All Shops' : 'Active Only'}
            </button>
          )}
          <NKButton
            variant={showMap ? 'secondary' : 'outline'}
            size="sm"
            onClick={() => setShowMap(!showMap)}
          >
            {showMap ? <List size={15} /> : <Map size={15} />}
            {showMap ? 'Table View' : 'Shop Owners Map'}
          </NKButton>
        </div>
      </div>

      {showMap && (
        <NKLiveMap
          mode="shops"
          shops={mapShops}
          warehouseLat={settings.lat}
          warehouseLng={settings.lng}
          onApproveShop={(id) => updateShopStatus(id, 'approved')}
          onRejectShop={(id) => updateShopStatus(id, 'rejected', rejectReason)}
          onSelectShop={(s) => setSelectedShop(s)}
        />
      )}

      <div className="bg-white rounded-2xl border border-[#E0E0E0] overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-[#F4F4F4] text-xs text-neutral-500">
            <tr>
              <th className="text-left p-4">Shop & ID</th>
              <th className="text-left p-4">Owner</th>
              <th className="text-left p-4">Location & GSTIN</th>
              <th className="text-left p-4">Status</th>
              <th className="text-right p-4">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E0E0E0]">
            {filtered.map((s) => (
              <tr key={s.id} className="hover:bg-neutral-50">
                <td className="p-4">
                  <p className="font-bold text-[#111111]">{s.shopName}</p>
                  <p className="text-xs text-neutral-500 font-mono">#{s.id}</p>
                </td>
                <td className="p-4">
                  <p className="font-medium">{s.ownerName}</p>
                  <p className="text-xs text-neutral-500">{s.mobile}</p>
                </td>
                <td className="p-4">
                  <p className="text-xs flex items-center gap-1 text-neutral-700">
                    <MapPin size={12} className="text-[#E50914]" /> {s.address}
                  </p>
                  <p className="text-[11px] text-neutral-400 mt-0.5">GSTIN: {s.gstin}</p>
                </td>
                <td className="p-4">
                  <NKBadge
                    label={s.status.replace('_', ' ')}
                    tone={
                      s.status === 'approved'
                        ? 'green'
                        : s.status === 'under_review'
                        ? 'amber'
                        : 'red'
                    }
                  />
                </td>
                <td className="p-4 text-right">
                  <div className="inline-flex gap-2">
                    <NKButton size="sm" variant="outline" onClick={() => setSelectedShop(s)}>
                      Review
                    </NKButton>
                    {s.status !== 'approved' && (
                      <NKButton
                        size="sm"
                        variant="success"
                        onClick={() => updateShopStatus(s.id, 'approved')}
                      >
                        <Check size={14} /> Approve
                      </NKButton>
                    )}
                    {s.status !== 'rejected' && (
                      <NKButton
                        size="sm"
                        variant="danger"
                        onClick={() => updateShopStatus(s.id, 'rejected', rejectReason)}
                      >
                        <X size={14} /> Reject
                      </NKButton>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* ADMIN-04..08 Shop Owner Review Drawer */}
      <NKDrawer
        open={!!selectedShop}
        title={`Shop Review • ${selectedShop?.shopName || ''}`}
        onClose={() => setSelectedShop(null)}
      >
        {selectedShop && (
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-[#F4F4F4] border border-[#E0E0E0] space-y-1">
              <p className="text-xs text-neutral-500">Merchant ID</p>
              <p className="font-bold text-base">#{selectedShop.id}</p>
              <p className="text-sm font-semibold">{selectedShop.ownerName} • {selectedShop.mobile}</p>
              <p className="text-xs text-neutral-600">{selectedShop.address}</p>
              <p className="text-xs font-mono text-neutral-600">
                GPS: {selectedShop.lat.toFixed(4)}, {selectedShop.lng.toFixed(4)} • GSTIN: {selectedShop.gstin}
              </p>
            </div>

            <div>
              <label className="text-xs font-bold text-neutral-600 flex items-center gap-1 mb-1">
                <ShieldAlert size={13} className="text-[#E50914]" /> Rejection / Audit Reason
              </label>
              <input
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#E0E0E0] text-sm"
              />
            </div>

            <div className="flex gap-2 pt-2">
              <NKButton
                variant="success"
                className="flex-1"
                onClick={() => {
                  updateShopStatus(selectedShop.id, 'approved');
                  setSelectedShop(null);
                }}
              >
                Approve Shop ✓
              </NKButton>
              <NKButton
                variant="danger"
                className="flex-1"
                onClick={() => {
                  updateShopStatus(selectedShop.id, 'rejected', rejectReason);
                  setSelectedShop(null);
                }}
              >
                Reject
              </NKButton>
            </div>

            <NKButton
              variant="outline"
              className="w-full"
              onClick={() => {
                updateShopStatus(
                  selectedShop.id,
                  selectedShop.status === 'suspended' ? 'approved' : 'suspended'
                );
                setSelectedShop(null);
              }}
            >
              {selectedShop.status === 'suspended' ? 'Reactivate Shop' : 'Suspend Shop Account'}
            </NKButton>
          </div>
        )}
      </NKDrawer>
    </div>
  );
}
