'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useCrmStore } from '@/hooks/useCrmStore';
import { initials } from '@/lib/format';
import { StatusPill } from '@/components/ui/StatusPill';
import { supabase } from '@/lib/supabase';

const AUTH_STATES = ['Login', 'Verify email', 'Reset password', 'MFA', 'Session expired'] as const;

export default function ProfilePage() {
  const { db, activeBrand, updateProfile } = useCrmStore();
  const [name, setName] = useState(db.profile.name);
  const [email, setEmail] = useState(db.profile.email);
  const [mfaPreference, setMfaPreference] = useState(db.profile.mfaPreference);
  const [authPreview, setAuthPreview] = useState<(typeof AUTH_STATES)[number]>('Login');

  useEffect(() => {
    setName(db.profile.name);
    setEmail(db.profile.email);
    setMfaPreference(db.profile.mfaPreference);
  }, [db.profile.name, db.profile.email, db.profile.mfaPreference]);

  const activeBrandsCount = db.businesses.filter((b) => !b.archived).length;

  return (
    <div className="min-w-0">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[10px] font-bold tracking-[1.7px] text-[#196d5b]">
            {activeBrand.name.toUpperCase()}
          </div>
          <h1 className="text-2xl font-semibold tracking-[-0.03em] sm:text-[27px]">
            Owner profile
          </h1>
          <p className="mt-1 text-xs text-[#72838a]">
            Single-owner identity, MFA preference, and authentication flow previews.
          </p>
        </div>
        <Link
          href="/dashboard/settings"
          className="min-h-10 rounded-[8px] border border-[#e4e9ea] bg-white px-4 py-2.5 text-xs font-semibold text-[#172c32] hover:bg-[#f5faf8]"
        >
          Workspace settings
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.2fr)_minmax(280px,1fr)]">
        <section className="rounded-[10px] border border-[#e4e9ea] bg-white p-5 text-xs sm:p-6">
          <div className="flex items-center gap-3.5 border-b border-[#eff2f3] pb-5">
            <div className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-[#e5efdf] text-sm font-bold text-[#42604a]">
              {initials(name || db.profile.name)}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="truncate text-base font-semibold text-[#172c32]">
                  {db.profile.name}
                </h2>
                <StatusPill label="Workspace owner" tone="green" />
              </div>
              <p className="mt-0.5 text-[11px] text-[#72838a]">
                {activeBrandsCount} active brand{activeBrandsCount === 1 ? '' : 's'} · Local preview
              </p>
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              updateProfile(name, email, mfaPreference);
              supabase.auth.getUser().then(({ data }) => {
                if (data.user) {
                  supabase.from('profiles').upsert({
                    id: data.user.id,
                    full_name: name,
                    email,
                    mfa_preference: mfaPreference,
                    updated_at: new Date().toISOString(),
                  });
                }
              });
            }}
            className="mt-5 space-y-4"
          >
            <label className="grid gap-1.5 text-[#597078]">
              Full name
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="min-h-10 rounded-[7px] border border-[#dce3e4] px-3 text-[#172c32]"
              />
            </label>

            <label className="grid gap-1.5 text-[#597078]">
              Email address
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="owner@example.com"
                className="min-h-10 rounded-[7px] border border-[#dce3e4] px-3 text-[#172c32]"
              />
            </label>

            <label className="flex items-center gap-2.5 text-[#172c32]">
              <input
                type="checkbox"
                checked={mfaPreference}
                onChange={(e) => setMfaPreference(e.target.checked)}
                className="h-4 w-4 accent-[#196d5b]"
              />
              Require MFA before production launch
            </label>

            <div className="pt-2">
              <button
                type="submit"
                className="min-h-10 rounded-[8px] bg-[#196d5b] px-5 font-semibold text-white hover:bg-[#115343]"
              >
                Save profile
              </button>
              <button
                type="button"
                onClick={async () => {
                  await supabase.auth.signOut();
                  window.location.href = '/login';
                }}
                className="ml-3 min-h-10 rounded-[8px] border border-[#e4e9ea] px-4 font-semibold text-[#b42318] hover:bg-red-50"
              >
                Sign out
              </button>
            </div>
          </form>
        </section>

        <section className="rounded-[10px] border border-[#e4e9ea] bg-white p-5 text-xs sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-[#172c32]">Authentication states</h2>
            <StatusPill label="Server required" tone="amber" />
          </div>
          <p className="mt-1.5 text-[#72838a]">
            Preview of the production auth screens to be wired to your backend identity provider.
          </p>

          <div className="mt-4 flex flex-wrap gap-1.5">
            {AUTH_STATES.map((state) => (
              <button
                key={state}
                type="button"
                onClick={() => setAuthPreview(state)}
                className={`rounded-[6px] px-2.5 py-1.5 text-[11px] font-semibold ${
                  authPreview === state
                    ? 'bg-[#dcece3] text-[#185b48]'
                    : 'border border-[#e4e9ea] text-[#597078]'
                }`}
              >
                {state}
              </button>
            ))}
          </div>

          <div className="mt-4 rounded-[8px] border border-[#e4e9ea] bg-[#f6f9f7] p-4">
            <div className="text-sm font-semibold text-[#172c32]">{authPreview}</div>
            <p className="mt-1.5 leading-relaxed text-[#72838a]">
              {authPreview === 'Login' && 'Private single-owner login; public sign-up is disabled.'}
              {authPreview === 'Verify email' && 'Backend sends a one-time verification link before activating access.'}
              {authPreview === 'Reset password' && 'Password reset requests are rate-limited on the server.'}
              {authPreview === 'MFA' && 'TOTP or authenticator app verification is required for production sessions.'}
              {authPreview === 'Session expired' && 'Browser session ended; server-held social capture continues independently.'}
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
