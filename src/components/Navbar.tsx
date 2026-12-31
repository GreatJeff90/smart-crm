'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Menu, X } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { Logo } from '@/components/ui/Logo';

const NAV_LINKS = [
  { label: 'Features', href: '#features' },
  { label: 'How it works', href: '#steps' },
  { label: 'Reviews', href: '#testimonials' },
  { label: 'FAQ', href: '#faq' },
  { label: 'Contact', href: '/contact' },
];

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);

  useEffect(() => {
    let active = true;

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!active) return;
      setIsAuthenticated(Boolean(session?.user));
      setAuthChecked(true);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;
      setIsAuthenticated(Boolean(session?.user));
      setAuthChecked(true);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const ctaHref = isAuthenticated ? '/dashboard' : '/login';
  const ctaLabel = isAuthenticated ? 'Dashboard' : 'Log in';

  return (
    <header className="sticky top-0 z-40 px-4 pt-4 sm:px-6">
      <div className="mx-auto flex h-[60px] max-w-4xl items-center justify-between gap-4 rounded-full bg-[#121010] px-4 text-white shadow-lg sm:px-6">
        <Link href="/" className="shrink-0">
          <Logo size={26} inverted />
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-6 md:flex">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className="text-xs font-medium text-[#d4d1d1] transition-colors hover:text-white"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <Link
          href={ctaHref}
          className={`hidden rounded-full px-4 py-2 text-xs font-semibold transition-colors md:inline-flex ${
            isAuthenticated
              ? 'bg-[#d6f19b] text-[#121010] hover:bg-[#c8e882]'
              : 'bg-white text-[#121010] hover:bg-[#f5d351]'
          } ${!authChecked ? 'opacity-80' : ''}`}
        >
          {ctaLabel}
        </Link>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-label="Toggle navigation menu"
          className="grid h-9 w-9 place-items-center rounded-full bg-white/10 text-white md:hidden"
        >
          {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {open && (
        <div className="mx-auto mt-2 max-w-4xl rounded-3xl border border-black/10 bg-white p-4 text-[#121010] shadow-xl md:hidden">
          <div className="flex flex-col gap-3">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                onClick={() => setOpen(false)}
                className="text-sm font-medium text-[#333333]"
              >
                {link.label}
              </Link>
            ))}
            <Link
              href={ctaHref}
              onClick={() => setOpen(false)}
              className={`mt-1 rounded-full px-4 py-2.5 text-center text-sm font-semibold ${
                isAuthenticated
                  ? 'bg-[#d6f19b] text-[#121010]'
                  : 'bg-[#121010] text-white'
              }`}
            >
              {ctaLabel}
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}