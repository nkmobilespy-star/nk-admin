'use client';

import React, { useState } from 'react';
import { UserPlus, Shield, Power, Activity } from 'lucide-react';
import { useAdminStore } from '@/store/useAdminStore';
import { StaffMember } from '@/types/admin';
import { NKBadge, NKButton } from '@/components/ui/NKComponents';

const ALL_PERMISSIONS = [
  'Approve KYC',
  'Confirm Orders',
  'Chat Support',
  'Dispatch Fleet',
  'Manage Staff',
  'Settings',
];

export function StaffRbacView() {
  const { staff, logs, addStaffMember, toggleStaffActive } = useAdminStore();
  const [name, setName] = useState('');
  const [staffId, setStaffId] = useState('');
  const [mobile, setMobile] = useState('');
  const [role, setRole] = useState<StaffMember['role']>('Order Manager');
  const [perms, setPerms] = useState<string[]>(['Confirm Orders', 'Chat Support']);

  const togglePerm = (p: string) => {
    setPerms((prev) => (prev.includes(p) ? prev.filter((x) => x !== p) : [...prev, p]));
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    addStaffMember({
      name: name.trim(),
      staffId: staffId.trim() || `STF-${Math.floor(100 + Math.random() * 900)}`,
      role,
      mobile: mobile.trim() || '+91 90000 00000',
      permissions: perms,
    });
    setName('');
    setStaffId('');
    setMobile('');
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
      {/* ADMIN-33..35 Create Staff & Permissions */}
      <div className="xl:col-span-4 bg-white rounded-2xl border border-[#E0E0E0] p-5 space-y-4">
        <h3 className="font-bold text-base flex items-center gap-2">
          <UserPlus size={18} className="text-[#E50914]" /> Create Staff Account
        </h3>
        <form onSubmit={handleCreate} className="space-y-3">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Staff Name"
            required
            className="w-full px-3 py-2 rounded-xl border border-[#E0E0E0] bg-[#F4F4F4] text-sm"
          />
          <input
            value={staffId}
            onChange={(e) => setStaffId(e.target.value)}
            placeholder="Staff ID (e.g. STF-205)"
            className="w-full px-3 py-2 rounded-xl border border-[#E0E0E0] bg-[#F4F4F4] text-sm font-mono"
          />
          <input
            value={mobile}
            onChange={(e) => setMobile(e.target.value)}
            placeholder="Mobile (+91...)"
            className="w-full px-3 py-2 rounded-xl border border-[#E0E0E0] bg-[#F4F4F4] text-sm"
          />
          <select
            value={role}
            onChange={(e) => setRole(e.target.value as StaffMember['role'])}
            className="w-full px-3 py-2 rounded-xl border border-[#E0E0E0] bg-[#F4F4F4] text-sm"
          >
            <option value="Order Manager">Order Manager</option>
            <option value="Chat Support">Chat Support</option>
            <option value="Fleet Coordinator">Fleet Coordinator</option>
            <option value="Super Admin">Super Admin</option>
          </select>

          <div>
            <p className="text-xs font-bold text-neutral-500 mb-1.5">Permissions</p>
            <div className="flex flex-wrap gap-1.5">
              {ALL_PERMISSIONS.map((p) => {
                const active = perms.includes(p);
                return (
                  <button
                    type="button"
                    key={p}
                    onClick={() => togglePerm(p)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold border ${
                      active
                        ? 'bg-[#111111] text-white border-[#111111]'
                        : 'bg-[#F4F4F4] text-neutral-600 border-[#E0E0E0]'
                    }`}
                  >
                    {p}
                  </button>
                );
              })}
            </div>
          </div>

          <NKButton type="submit" className="w-full">
            Create & Sync Staff ID
          </NKButton>
        </form>
      </div>

      {/* ADMIN-32 & ADMIN-36 Staff List + Activity Logs */}
      <div className="xl:col-span-8 space-y-5">
        <div className="bg-white rounded-2xl border border-[#E0E0E0] overflow-hidden">
          <div className="p-4 border-b border-[#E0E0E0] font-bold text-sm">
            Assigned Staff Accounts ({staff.length})
          </div>
          <table className="w-full text-sm">
            <thead className="bg-[#F4F4F4] text-xs text-neutral-500">
              <tr>
                <th className="text-left p-3.5">Staff ID</th>
                <th className="text-left p-3.5">Name & Role</th>
                <th className="text-left p-3.5">Permissions</th>
                <th className="text-left p-3.5">Status</th>
                <th className="text-right p-3.5">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E0E0E0]">
              {staff.map((m) => (
                <tr key={m.id}>
                  <td className="p-3.5">
                    <span className="inline-flex items-center gap-1 font-mono font-bold text-xs bg-[#111111] text-white px-2.5 py-1 rounded-lg">
                      <Shield size={11} className="text-[#E50914]" /> {m.staffId}
                    </span>
                  </td>
                  <td className="p-3.5">
                    <p className="font-bold">{m.name}</p>
                    <p className="text-xs text-neutral-500">{m.role}</p>
                  </td>
                  <td className="p-3.5 text-xs text-neutral-600">
                    {m.permissions.join(' • ')}
                  </td>
                  <td className="p-3.5">
                    <NKBadge
                      label={m.active ? 'Active' : 'Suspended'}
                      tone={m.active ? 'green' : 'red'}
                    />
                  </td>
                  <td className="p-3.5 text-right">
                    <NKButton
                      size="sm"
                      variant="outline"
                      onClick={() => toggleStaffActive(m.id)}
                    >
                      <Power size={13} /> {m.active ? 'Disable' : 'Enable'}
                    </NKButton>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="bg-white rounded-2xl border border-[#E0E0E0] p-5">
          <h3 className="font-bold text-sm flex items-center gap-2 mb-3">
            <Activity size={16} className="text-[#E50914]" /> RBAC Activity Logs
          </h3>
          <div className="space-y-2">
            {logs.slice(0, 6).map((l) => (
              <div key={l.id} className="flex justify-between text-xs py-1.5 border-b border-[#F4F4F4]">
                <span>
                  <strong>{l.actor}</strong> — {l.action} ({l.target})
                </span>
                <span className="text-neutral-400">{l.timestamp}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
