'use client';

import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import { DeliveryPartner, ShopOwner } from '@/types/admin';

export default function OsmLiveMap({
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
  onSelectShop?: (shop: ShopOwner) => void;
  onSelectPartner?: (partner: DeliveryPartner) => void;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [warehouseLat, warehouseLng],
      zoom: 13,
      zoomControl: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    layerGroupRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      layerGroupRef.current = null;
    };
  }, [warehouseLat, warehouseLng]);

  useEffect(() => {
    const group = layerGroupRef.current;
    if (!group) return;
    group.clearLayers();

    // Warehouse pin
    const warehouseIcon = L.divIcon({
      className: '',
      html: `<div style="width:30px;height:30px;border-radius:999px;background:#111111;color:#ffffff;border:2px solid #ffffff;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:12px;box-shadow:0 4px 10px rgba(0,0,0,0.4);">W</div>`,
      iconSize: [30, 30],
      iconAnchor: [15, 15],
    });
    L.marker([warehouseLat, warehouseLng], { icon: warehouseIcon })
      .bindPopup('<b>NK Central Warehouse</b><br/>Dispatch Hub')
      .addTo(group);

    if (mode === 'fleet') {
      L.circle([warehouseLat, warehouseLng], {
        radius: radiusKm * 1000,
        color: '#E50914',
        weight: 2,
        dashArray: '6 6',
        fillColor: '#E50914',
        fillOpacity: 0.08,
      }).addTo(group);

      partners.forEach((p) => {
        const bg =
          p.onlineState === 'online'
            ? '#16A34A'
            : p.onlineState === 'on_delivery'
            ? '#E50914'
            : '#6B7280';
        const icon = L.divIcon({
          className: '',
          html: `<div style="width:34px;height:34px;border-radius:999px;background:${bg};color:#ffffff;border:2px solid #ffffff;display:flex;align-items:center;justify-content:center;font-size:15px;box-shadow:0 4px 10px rgba(0,0,0,0.4);">🛵</div>`,
          iconSize: [34, 34],
          iconAnchor: [17, 17],
        });
        const marker = L.marker([p.lat, p.lng], { icon })
          .bindPopup(
            `<b>${p.name}</b><br/>${p.vehicleNumber} • ${p.distanceFromWarehouseKm} km<br/>Status: ${p.onlineState}`
          )
          .addTo(group);
        marker.on('click', () => onSelectPartner?.(p));
      });
    } else {
      shops.forEach((s) => {
        const bg = s.status === 'approved' ? '#16A34A' : '#E50914';
        const icon = L.divIcon({
          className: '',
          html: `<div style="width:30px;height:30px;border-radius:999px;background:${bg};color:#ffffff;border:2px solid #ffffff;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:12px;box-shadow:0 4px 10px rgba(0,0,0,0.4);">S</div>`,
          iconSize: [30, 30],
          iconAnchor: [15, 15],
        });
        const marker = L.marker([s.lat, s.lng], { icon })
          .bindPopup(`<b>${s.shopName}</b><br/>${s.ownerName}<br/>${s.address}`)
          .addTo(group);
        marker.on('click', () => onSelectShop?.(s));
      });
    }
  }, [mode, shops, partners, warehouseLat, warehouseLng, radiusKm, onSelectShop, onSelectPartner]);

  return (
    <div className="relative w-full h-[380px] rounded-2xl overflow-hidden border border-[#E0E0E0] z-0">
      <div ref={containerRef} className="w-full h-full" />
      <div className="absolute top-3 right-3 z-[400] bg-white/95 px-3 py-1 rounded-full text-[11px] font-bold text-[#111111] shadow border border-[#E0E0E0]">
        OpenStreetMap • Real-Time
      </div>
    </div>
  );
}
