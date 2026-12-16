'use client';

import React, { useState } from 'react';
import { ShieldCheck, Lock } from 'lucide-react';
import { signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { ADMIN_ALLOWED_EMAIL, ADMIN_ALLOWED_UID, auth } from '@/lib/firebase';
import { NKButton } from '@/components/ui/NKComponents';

export function AdminLoginView({ onLogin }: { onLogin: () => void }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (!auth) {
        setError('Firebase is not configured. Check NEXT_PUBLIC_FIREBASE_* environment variables.');
        return;
      }
      const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
      const isAllowed =
        cred.user.uid === ADMIN_ALLOWED_UID ||
        cred.user.email?.toLowerCase() === ADMIN_ALLOWED_EMAIL;

      if (!isAllowed) {
        await signOut(auth);
        setError('Unauthorized: Only the registered NK Admin account can sign in.');
        return;
      }
      onLogin();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Authentication failed';
      setError(message.replace('Firebase: ', ''));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-[#F4F4F4]">
      <div className="bg-[#111111] text-white p-12 flex flex-col justify-between">
        <div className="flex items-center gap-3">
          <div className="w-14 h-14 rounded-2xl bg-white p-1.5 flex items-center justify-center shadow-lg overflow-hidden">
            <img src="/nk-logo.jpg" alt="THE NK" className="w-full h-full object-contain" />
          </div>
          <div>
            <h1 className="font-extrabold text-xl">NK ADMIN</h1>
            <p className="text-xs text-neutral-400">Connected Commerce & Fleet Command</p>
          </div>
        </div>

        <div>
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E50914]/20 text-[#E50914] text-xs font-bold mb-4">
            <ShieldCheck size={14} /> Firebase Auth & Real-Time Sync
          </span>
          <h2 className="text-4xl font-extrabold leading-tight">
            One Command Center for <span className="text-[#E50914]">NK StoreHub</span> &{' '}
            <span className="text-[#E50914]">NK Go</span>.
          </h2>
          <p className="text-neutral-400 mt-4 text-sm max-w-md">
            Approve Shop Owners & Delivery Partners, confirm chat-based product orders, dispatch 5 km fleets, and monitor 6-digit OTP deliveries in real time.
          </p>
        </div>

        <p className="text-xs text-neutral-500">Secured by Firebase Auth • © 2026 NK Commerce</p>
      </div>

      <div className="flex items-center justify-center p-8">
        <form
          onSubmit={handleSubmit}
          className="w-full max-w-md bg-white rounded-2xl border border-[#E0E0E0] p-8 shadow-sm space-y-5"
        >
          <div>
            <h3 className="text-2xl font-extrabold text-[#111111]">Admin Sign In</h3>
            <p className="text-sm text-neutral-500 mt-1">Sign in with your NK Admin Firebase credentials</p>
          </div>

          <div>
            <label className="text-xs font-semibold text-neutral-600">Admin Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nkmobilespy@gmail.com"
              className="mt-1 w-full px-3.5 py-2.5 rounded-xl border border-[#E0E0E0] bg-[#F4F4F4] text-sm focus:outline-none focus:border-[#E50914]"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-neutral-600 flex items-center gap-1">
              <Lock size={12} className="text-[#E50914]" /> Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter admin password"
              className="mt-1 w-full px-3.5 py-2.5 rounded-xl border border-[#E0E0E0] bg-[#F4F4F4] text-sm focus:outline-none focus:border-[#E50914]"
            />
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-[#B20710] font-semibold">
              {error}
            </div>
          )}

          <NKButton type="submit" disabled={loading} className="w-full">
            {loading ? 'Signing in...' : 'Enter NK Admin Command Center'}
          </NKButton>
        </form>
      </div>
    </div>
  );
}
