'use client';

import React, { useState } from 'react';
import { MapPin, Bell, Sliders, UserCheck } from 'lucide-react';
import { useAdminStore } from '@/store/useAdminStore';
import { NKButton } from '@/components/ui/NKComponents';

export function SettingsView() {
  const { settings, updateSettings } = useAdminStore();
  const [name, setName] = useState(settings.name);
  const [address, setAddress] = useState(settings.address);
  const [radius, setRadius] = useState(String(settings.deliveryRadiusKm));
  const [baseFee, setBaseFee] = useState(String(settings.baseDeliveryFee));
  const [perKm, setPerKm] = useState(String(settings.perKmFee));
  const [lat, setLat] = useState(String(settings.lat));
  const [lng, setLng] = useState(String(settings.lng));

  const saveAll = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      name,
      address,
      deliveryRadiusKm: Number(radius) || 5,
      baseDeliveryFee: Number(baseFee) || 40,
      perKmFee: Number(perKm) || 12,
      lat: Number(lat) || 13.0067,
      lng: Number(lng) || 80.2206,
    });
  };

  return (
    <form onSubmit={saveAll} className="grid grid-cols-1 lg:grid-cols-2 gap-5">
      {/* ADMIN-37 & ADMIN-40 Warehouse GPS Settings */}
      <div className="nk-panel p-5 space-y-4">
        <h3 className="font-bold text-base flex items-center gap-2">
          <MapPin size={18} className="text-[#E50914]" /> Warehouse Location & General Settings
        </h3>
        <div>
          <label className="text-xs font-semibold text-neutral-600">Warehouse Name</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="mt-1 w-full px-3 py-2 rounded-xl border border-[#E0E0E0] bg-[#F4F4F4] text-sm"
          />
        </div>
        <div>
          <label className="text-xs font-semibold text-neutral-600">Warehouse Address</label>
          <input
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="mt-1 w-full px-3 py-2 rounded-xl border border-[#E0E0E0] bg-[#F4F4F4] text-sm"
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-semibold text-neutral-600">GPS Latitude</label>
            <input
              value={lat}
              onChange={(e) => setLat(e.target.value)}
              className="mt-1 w-full px-3 py-2 rounded-xl border border-[#E0E0E0] bg-[#F4F4F4] text-sm font-mono"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-neutral-600">GPS Longitude</label>
            <input
              value={lng}
              onChange={(e) => setLng(e.target.value)}
              className="mt-1 w-full px-3 py-2 rounded-xl border border-[#E0E0E0] bg-[#F4F4F4] text-sm font-mono"
            />
          </div>
        </div>
      </div>

      {/* ADMIN-38 & ADMIN-39 Delivery Radius (5 km) & Notification Settings */}
      <div className="nk-panel p-5 space-y-4">
        <h3 className="font-bold text-base flex items-center gap-2">
          <Sliders size={18} className="text-[#E50914]" /> Delivery Radius (5 km) & Pricing Rules
        </h3>
        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="text-xs font-semibold text-neutral-600">Radius (km)</label>
            <input
              value={radius}
              onChange={(e) => setRadius(e.target.value)}
              className="mt-1 w-full px-3 py-2 rounded-xl border border-[#E0E0E0] bg-[#F4F4F4] text-sm font-mono"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-neutral-600">Base Fee (₹)</label>
            <input
              value={baseFee}
              onChange={(e) => setBaseFee(e.target.value)}
              className="mt-1 w-full px-3 py-2 rounded-xl border border-[#E0E0E0] bg-[#F4F4F4] text-sm font-mono"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-neutral-600">Per km (₹)</label>
            <input
              value={perKm}
              onChange={(e) => setPerKm(e.target.value)}
              className="mt-1 w-full px-3 py-2 rounded-xl border border-[#E0E0E0] bg-[#F4F4F4] text-sm font-mono"
            />
          </div>
        </div>

        <div className="pt-2 space-y-2 border-t border-[#E0E0E0]">
          <p className="text-xs font-bold text-neutral-500 flex items-center gap-1">
            <Bell size={13} className="text-[#E50914]" /> Notification & Dispatch Toggles
          </p>
          <p className="text-sm text-neutral-600 py-1">
            Confirmed orders are offered to approved online partners within the radius. The first
            partner to accept gets the order; admins can also assign one manually.
          </p>
          <label className="flex items-center justify-between text-sm py-1">
            <span>High-priority SMS / FCM OTP Alerts</span>
            <input
              type="checkbox"
              checked={settings.smsOtpAlerts}
              onChange={(e) => updateSettings({ smsOtpAlerts: e.target.checked })}
              className="accent-[#E50914]"
            />
          </label>
        </div>
      </div>

      {/* ADMIN-41 Admin Profile */}
      <div className="lg:col-span-2 nk-panel p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-full bg-[#111111] text-white flex items-center justify-center">
            <UserCheck size={20} />
          </div>
          <div>
            <p className="font-bold text-sm">Riyash Khan • Super Admin (ADMIN-01)</p>
            <p className="text-xs text-neutral-500">admin@nkcommerce.com • Firebase Project: nkcommerce</p>
          </div>
        </div>
        <NKButton type="submit">Save All Platform Settings</NKButton>
      </div>
    </form>
  );
}
