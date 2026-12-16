'use client';

import React, { useState } from 'react';
import { Check, X, Map, List, Video, FileCheck2 } from 'lucide-react';
import { useAdminStore } from '@/store/useAdminStore';
import { DeliveryPartner } from '@/types/admin';
import { NKBadge, NKButton, NKDrawer, NKLiveMap } from '@/components/ui/NKComponents';

export function DeliveryPartnersView({ defaultMapMode = false }: { defaultMapMode?: boolean }) {
  const { partners, settings, updatePartnerStatus } = useAdminStore();
  const [filter, setFilter] = useState<'all' | 'under_review' | 'online' | 'offline'>('all');
  const [showMap, setShowMap] = useState(defaultMapMode);
  const [selectedPartner, setSelectedPartner] = useState<DeliveryPartner | null>(null);

  const filtered = partners.filter((p) => {
    if (filter === 'under_review') return p.status === 'under_review';
    if (filter === 'online') return p.onlineState !== 'offline';
    if (filter === 'offline') return p.onlineState === 'offline';
    return true;
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          {(['all', 'under_review', 'online', 'offline'] as const).map((tab) => (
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

        <NKButton
          variant={showMap ? 'secondary' : 'outline'}
          size="sm"
          onClick={() => setShowMap(!showMap)}
        >
          {showMap ? <List size={15} /> : <Map size={15} />}
          {showMap ? 'Directory View' : '5 km Live Fleet Map'}
        </NKButton>
      </div>

      {showMap && (
        <NKLiveMap
          mode="fleet"
          partners={filtered}
          warehouseLat={settings.lat}
          warehouseLng={settings.lng}
          radiusKm={settings.deliveryRadiusKm}
          onSelectPartner={(p) => setSelectedPartner(p)}
        />
      )}

      <div className="bg-white rounded-2xl border border-[#E0E0E0] overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-[#F4F4F4] text-xs text-neutral-500">
            <tr>
              <th className="text-left p-4">Partner & Vehicle</th>
              <th className="text-left p-4">KYC Proofs</th>
              <th className="text-left p-4">Availability</th>
              <th className="text-left p-4">Status</th>
              <th className="text-right p-4">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E0E0E0]">
            {filtered.map((p) => (
              <tr key={p.id} className="hover:bg-neutral-50">
                <td className="p-4">
                  <p className="font-bold text-[#111111]">{p.name} ({p.rating} ★)</p>
                  <p className="text-xs text-neutral-500">{p.vehicleNumber} • {p.mobile}</p>
                </td>
                <td className="p-4 text-xs text-neutral-600">
                  <p>Lic: {p.licenseNo}</p>
                  <p>Aadhar: {p.aadharNo} • PAN: {p.panNo}</p>
                </td>
                <td className="p-4">
                  <NKBadge
                    label={
                      p.onlineState === 'online'
                        ? `ONLINE (${p.distanceFromWarehouseKm} km)`
                        : p.onlineState === 'on_delivery'
                        ? 'ON DELIVERY'
                        : 'OFFLINE'
                    }
                    tone={
                      p.onlineState === 'online'
                        ? 'green'
                        : p.onlineState === 'on_delivery'
                        ? 'red'
                        : 'neutral'
                    }
                  />
                </td>
                <td className="p-4">
                  <NKBadge
                    label={p.status.replace('_', ' ')}
                    tone={p.status === 'approved' ? 'green' : p.status === 'under_review' ? 'amber' : 'red'}
                  />
                </td>
                <td className="p-4 text-right">
                  <div className="inline-flex gap-2">
                    <NKButton size="sm" variant="outline" onClick={() => setSelectedPartner(p)}>
                      KYC Docs
                    </NKButton>
                    {p.status !== 'approved' && (
                      <NKButton
                        size="sm"
                        variant="success"
                        onClick={() => updatePartnerStatus(p.id, 'approved')}
                      >
                        <Check size={14} /> Approve
                      </NKButton>
                    )}
                    {p.status !== 'rejected' && (
                      <NKButton
                        size="sm"
                        variant="danger"
                        onClick={() => updatePartnerStatus(p.id, 'rejected')}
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

      {/* ADMIN-10..13 KYC Document Viewer Drawer */}
      <NKDrawer
        open={!!selectedPartner}
        title={`KYC Verification • ${selectedPartner?.name || ''}`}
        onClose={() => setSelectedPartner(null)}
      >
        {selectedPartner && (
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-[#111111] text-white flex items-center justify-between">
              <div>
                <p className="font-bold text-base">{selectedPartner.name}</p>
                <p className="text-xs text-neutral-400">{selectedPartner.vehicleNumber} • {selectedPartner.mobile}</p>
              </div>
              <span className="inline-flex items-center gap-1 text-xs bg-[#E50914] px-2.5 py-1 rounded-lg font-bold">
                <Video size={13} /> 15s Selfie Video
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {[
                ['Driving Licence', selectedPartner.licenseNo],
                ['Aadhaar Card', selectedPartner.aadharNo],
                ['PAN Card', selectedPartner.panNo],
                ['Vehicle RC', selectedPartner.vehicleNumber],
              ].map(([label, val]) => (
                <div key={label} className="p-3 rounded-xl border border-[#E0E0E0] bg-[#F4F4F4]">
                  <p className="text-[11px] text-neutral-500 flex items-center gap-1">
                    <FileCheck2 size={12} className="text-[#16A34A]" /> {label}
                  </p>
                  <p className="font-bold text-xs mt-1 font-mono">{val}</p>
                </div>
              ))}
            </div>

            <div className="flex gap-2 pt-2">
              <NKButton
                variant="success"
                className="flex-1"
                onClick={() => {
                  updatePartnerStatus(selectedPartner.id, 'approved');
                  setSelectedPartner(null);
                }}
              >
                Approve Partner ✓
              </NKButton>
              <NKButton
                variant="danger"
                className="flex-1"
                onClick={() => {
                  updatePartnerStatus(selectedPartner.id, 'rejected');
                  setSelectedPartner(null);
                }}
              >
                Reject KYC
              </NKButton>
            </div>
          </div>
        )}
      </NKDrawer>
    </div>
  );
}
