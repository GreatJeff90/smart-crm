'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, CheckCircle2, Mail } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { Logo } from '@/components/ui/Logo';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const redirectTo = `${window.location.origin}/reset-password`;
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo,
    });

    if (resetError) {
      setError(resetError.message);
      setLoading(false);
      return;
    }

    setSent(true);
    setLoading(false);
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

        {sent ? (
          <div className="mt-6">
            <CheckCircle2 className="h-10 w-10 text-[#196d5b]" />
            <h1 className="mt-4 text-2xl font-bold tracking-[-0.03em]">Check your email</h1>
            <p className="mt-2 text-xs leading-relaxed text-[#6b6b6b] sm:text-sm">
              We sent a password reset link to <strong className="text-[#121010]">{email}</strong>.
              Open the link to set a new password.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/login"
                className="inline-flex min-h-10 items-center justify-center rounded-full bg-[#121010] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#2a2727]"
              >
                Back to log in
              </Link>
              <button
                type="button"
                onClick={() => setSent(false)}
                className="inline-flex min-h-10 cursor-pointer items-center justify-center rounded-full border border-black/10 px-5 py-2.5 text-xs font-semibold text-[#121010] hover:bg-[#f7f7f7]"
              >
                Use another email
              </button>
            </div>
          </div>
        ) : (
          <>
            <h1 className="mt-6 text-2xl font-bold tracking-[-0.03em] sm:text-3xl">
              Forgot password?
            </h1>
            <p className="mt-1.5 text-xs text-[#6b6b6b] sm:text-sm">
              Enter your email address and we&apos;ll send you a link to reset your password.
            </p>

            {error && (
              <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <label className="grid gap-1.5 text-xs font-medium text-[#4a4a4a]">
                Email address
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8a8686]" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="min-h-11 w-full rounded-xl border border-black/10 bg-[#f8faf9] pl-10 pr-3.5 text-sm text-[#121010] outline-none transition-colors focus:border-[#196d5b] focus:bg-white"
                  />
                </div>
              </label>

              <button
                type="submit"
                disabled={loading}
                className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#121010] px-6 py-3 text-xs font-semibold text-white transition-colors hover:bg-[#2a2727] disabled:opacity-60"
              >
                <span>{loading ? 'Sending link...' : 'Send reset link'}</span>
                {!loading && <ArrowRight className="h-3.5 w-3.5" />}
              </button>
            </form>

            <p className="mt-6 text-center text-xs text-[#6b6b6b]">
              <Link
                href="/login"
                className="inline-flex items-center gap-1 font-semibold text-[#121010] hover:underline"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to log in
              </Link>
            </p>
          </>
        )}
      </motion.div>
    </div>
  );
}
