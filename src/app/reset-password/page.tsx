'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, Lock } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { Logo } from '@/components/ui/Logo';

export default function ResetPasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [checking, setChecking] = useState(true);
  const [hasSession, setHasSession] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    let active = true;

    async function checkSession() {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!active) return;
      setHasSession(Boolean(session));
      setChecking(false);
    }

    checkSession();

    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return;
      if (event === 'PASSWORD_RECOVERY' || session) {
        setHasSession(true);
        setChecking(false);
      }
    });

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  async function handleReset(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    const { error: updateError } = await supabase.auth.updateUser({ password });

    if (updateError) {
      setError(updateError.message);
      setLoading(false);
      return;
    }

    setDone(true);
    setLoading(false);
    setTimeout(() => {
      router.push('/dashboard');
      router.refresh();
    }, 1500);
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#f8faf9] px-4 py-12 text-[#121010]">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-md rounded-3xl border border-black/5 bg-white p-7 shadow-sm sm:p-9"
      >
        <Link href="/" className="inline-flex">
          <Logo size={32} />
        </Link>

        {checking ? (
          <p className="mt-6 text-xs text-[#6b6b6b]">Verifying reset link...</p>
        ) : done ? (
          <div className="mt-6">
            <CheckCircle2 className="h-10 w-10 text-[#196d5b]" />
            <h1 className="mt-4 text-2xl font-bold tracking-[-0.03em]">Password updated</h1>
            <p className="mt-2 text-xs text-[#6b6b6b] sm:text-sm">
              Your new password is saved. Redirecting you to your dashboard...
            </p>
            <Link
              href="/dashboard"
              className="mt-6 inline-flex min-h-10 items-center justify-center rounded-full bg-[#121010] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#2a2727]"
            >
              Go to dashboard
            </Link>
          </div>
        ) : !hasSession ? (
          <div className="mt-6">
            <h1 className="text-2xl font-bold tracking-[-0.03em]">Link expired or invalid</h1>
            <p className="mt-2 text-xs leading-relaxed text-[#6b6b6b] sm:text-sm">
              Please request a new password reset link to continue.
            </p>
            <Link
              href="/forgot-password"
              className="mt-6 inline-flex min-h-10 items-center justify-center rounded-full bg-[#f5d351] px-5 py-2.5 text-xs font-semibold text-[#121010] hover:bg-[#ebca43]"
            >
              Request new link
            </Link>
          </div>
        ) : (
          <>
            <h1 className="mt-6 text-2xl font-bold tracking-[-0.03em] sm:text-3xl">
              Set a new password
            </h1>
            <p className="mt-1.5 text-xs text-[#6b6b6b] sm:text-sm">
              Choose a strong password for your Smart CRM account.
            </p>

            {error && (
              <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
                {error}
              </div>
            )}

            <form onSubmit={handleReset} className="mt-6 space-y-4">
              <label className="grid gap-1.5 text-xs font-medium text-[#4a4a4a]">
                New password
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8a8686]" />
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 6 characters"
                    className="min-h-11 w-full rounded-xl border border-black/10 bg-[#f8faf9] pl-10 pr-3.5 text-sm text-[#121010] outline-none transition-colors focus:border-[#196d5b] focus:bg-white"
                  />
                </div>
              </label>

              <label className="grid gap-1.5 text-xs font-medium text-[#4a4a4a]">
                Confirm new password
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8a8686]" />
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter your password"
                    className="min-h-11 w-full rounded-xl border border-black/10 bg-[#f8faf9] pl-10 pr-3.5 text-sm text-[#121010] outline-none transition-colors focus:border-[#196d5b] focus:bg-white"
                  />
                </div>
              </label>

              <button
                type="submit"
                disabled={loading}
                className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#f5d351] px-6 py-3 text-xs font-semibold text-[#121010] transition-colors hover:bg-[#ebca43] disabled:opacity-60"
              >
                <span>{loading ? 'Updating...' : 'Update password'}</span>
                {!loading && <ArrowRight className="h-3.5 w-3.5" />}
              </button>
            </form>
          </>
        )}
      </motion.div>
    </div>
  );
}
