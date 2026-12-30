'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { ArrowRight, Eye, EyeOff, Lock, Mail, User } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { Logo } from '@/components/ui/Logo';

export default function SignupPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setNotice(null);

    const { data, error: signUpError } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: { full_name: fullName.trim() },
      },
    });

    if (signUpError) {
      setError(signUpError.message);
      setLoading(false);
      return;
    }

    if (data.session) {
      router.push('/dashboard');
      router.refresh();
      return;
    }

    setNotice('Account created. Check your email to confirm your address, then log in.');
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

        <h1 className="mt-6 text-2xl font-bold tracking-[-0.03em] sm:text-3xl">
          Create your account
        </h1>
        <p className="mt-1.5 text-xs text-[#6b6b6b] sm:text-sm">
          Start managing your brands, leads, and follow-ups in one place.
        </p>

        {error && (
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
            {error}
          </div>
        )}

        {notice && (
          <div className="mt-4 rounded-xl border border-[#cde8d9] bg-[#eef8f2] px-3.5 py-2.5 text-xs text-[#196d5b]">
            {notice}
          </div>
        )}

        <form onSubmit={handleSignup} className="mt-6 space-y-4">
          <label className="grid gap-1.5 text-xs font-medium text-[#4a4a4a]">
            Full name
            <div className="relative">
              <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8a8686]" />
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Your full name"
                className="min-h-11 w-full rounded-xl border border-black/10 bg-[#f8faf9] pl-10 pr-3.5 text-sm text-[#121010] outline-none transition-colors focus:border-[#196d5b] focus:bg-white"
              />
            </div>
          </label>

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

          <label className="grid gap-1.5 text-xs font-medium text-[#4a4a4a]">
            Password
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8a8686]" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="min-h-11 w-full rounded-xl border border-black/10 bg-[#f8faf9] pl-10 pr-10 text-sm text-[#121010] outline-none transition-colors focus:border-[#196d5b] focus:bg-white"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                aria-pressed={showPassword}
                className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-[#8a8686] transition-colors hover:text-[#121010]"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </label>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#f5d351] px-6 py-3 text-xs font-semibold text-[#121010] transition-colors hover:bg-[#ebca43] disabled:opacity-60"
          >
            <span>{loading ? 'Creating account...' : 'Sign up'}</span>
            {!loading && <ArrowRight className="h-3.5 w-3.5" />}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-[#6b6b6b]">
          Already have an account?{' '}
          <Link href="/login" className="font-semibold text-[#121010] underline">
            Log in
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
