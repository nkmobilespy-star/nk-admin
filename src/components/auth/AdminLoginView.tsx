'use client';

import React, { useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import Image from 'next/image';
import { NKButton } from '@/components/ui/NKComponents';

export function AdminLoginView({
  onLogin,
}: {
  onLogin: (email: string, password: string) => Promise<void>;
}) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);
    try {
      await onLogin(email.trim(), password);
    } catch {
      setError('Sign-in failed. Check your credentials and admin access.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-[#F4F4F4]">
      <div className="bg-[#111111] text-white p-12 flex flex-col justify-between">
        <div className="flex items-center gap-3">
          <div className="w-14 h-14 rounded-2xl bg-white p-1.5 flex items-center justify-center shadow-lg overflow-hidden">
            <Image
              src="/nk-logo.jpg"
              alt="THE NK"
              width={56}
              height={56}
              priority
              className="w-full h-full object-contain"
            />
          </div>
          <div>
            <h1 className="font-extrabold text-xl">NK ADMIN</h1>
            <p className="text-xs text-neutral-400">Connected Commerce & Fleet Command</p>
          </div>
        </div>

        <div>
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E50914]/20 text-[#E50914] text-xs font-bold mb-4">
            <ShieldCheck size={14} /> Firebase Real-Time Sync Active
          </span>
          <h2 className="text-4xl font-extrabold leading-tight">
            One Command Center for <span className="text-[#E50914]">NK StoreHub</span> &{' '}
            <span className="text-[#E50914]">NK Go</span>.
          </h2>
          <p className="text-neutral-400 mt-4 text-sm max-w-md">
            Approve Shop Owners & Delivery Partners, confirm chat-based product orders, dispatch 5 km fleets, and monitor 6-digit OTP deliveries in real time.
          </p>
        </div>

        <p className="text-xs text-neutral-500">Project ID: nkcommerce • © 2026 NK Commerce</p>
      </div>

      <div className="flex items-center justify-center p-8">
        <form
          onSubmit={handleSubmit}
          className="w-full max-w-md bg-white rounded-2xl border border-[#E0E0E0] p-8 shadow-sm space-y-5"
        >
          <div>
            <h3 className="text-2xl font-extrabold text-[#111111]">Admin Sign In</h3>
            <p className="text-sm text-neutral-500 mt-1">
              Sign in with an authorized NK Admin Firebase account.
            </p>
          </div>

          <div>
            <label className="text-xs font-semibold text-neutral-600">Admin Email</label>
            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              type="email"
              autoComplete="username"
              required
              className="mt-1 w-full px-3.5 py-2.5 rounded-xl border border-[#E0E0E0] bg-[#F4F4F4] text-sm"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-neutral-600">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
              className="mt-1 w-full px-3.5 py-2.5 rounded-xl border border-[#E0E0E0] bg-[#F4F4F4] text-sm"
            />
          </div>

          {error && (
            <p role="alert" className="text-sm text-red-700" aria-live="polite">
              {error}
            </p>
          )}

          <NKButton type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? 'Signing in…' : 'Sign in to NK Admin'}
          </NKButton>
        </form>
      </div>
    </div>
  );
}
