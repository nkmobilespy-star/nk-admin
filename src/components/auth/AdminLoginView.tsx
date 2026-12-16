'use client';

import React, { useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import Image from 'next/image';
import { FirebaseError } from 'firebase/app';
import { NKButton } from '@/components/ui/NKComponents';

function getLoginErrorMessage(error: unknown): string {
  if (error instanceof Error && error.message === 'Admin access is not enabled for this account.') {
    return 'You signed in, but this account is not authorized for NK Admin. A Firebase project administrator must grant it the role: "admin" custom claim.';
  }

  if (!(error instanceof FirebaseError)) {
    return 'An unexpected sign-in error occurred. Check your Firebase configuration and try again.';
  }

  switch (error.code) {
    case 'auth/invalid-credential':
      return 'Email or password is incorrect. Check the Firebase Authentication account and try again.';
    case 'auth/invalid-email':
      return 'Enter a valid email address.';
    case 'auth/user-disabled':
      return 'This account is disabled. Contact a Firebase project administrator.';
    case 'auth/too-many-requests':
      return 'Too many sign-in attempts. Wait a while, then try again.';
    case 'auth/operation-not-allowed':
      return 'Email/password sign-in is disabled. Enable it in Firebase Authentication sign-in providers.';
    case 'auth/network-request-failed':
      return 'Could not reach Firebase Authentication. Check your network connection and try again.';
    case 'auth/invalid-api-key':
    case 'auth/api-key-not-valid':
      return 'The Firebase API key is invalid. Check NEXT_PUBLIC_FIREBASE_API_KEY in .env.local and restart the app.';
    default:
      return 'Firebase sign-in failed. Check Firebase Authentication settings and try again.';
  }
}

export function AdminLoginView({
  onLogin,
  accessNotice = '',
}: {
  onLogin: (email: string, password: string) => Promise<void>;
  accessNotice?: string;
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
    } catch (error) {
      setError(getLoginErrorMessage(error));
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
          {!error && accessNotice && (
            <p role="status" className="text-sm text-amber-800 bg-amber-50 border border-amber-200 rounded-xl p-3" aria-live="polite">
              {accessNotice}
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
