'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Bell, Search } from 'lucide-react';
import { NAV_ITEMS } from '@/lib/constants';
import { useCrmStore } from '@/hooks/useCrmStore';
import { BrandSwitcher } from './BrandSwitcher';
import { StatusPill } from '../ui/StatusPill';
import { initials } from '@/lib/format';

export function Topbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { db, bag, searchQuery, setSearchQuery } = useCrmStore();

  const currentNav =
    pathname.startsWith('/dashboard/profile')
      ? 'Owner profile'
      : pathname.startsWith('/dashboard/notifications')
        ? 'Notifications'
        : NAV_ITEMS.find((item) =>
            item.href === '/dashboard' ? pathname === '/dashboard' : pathname.startsWith(item.href),
          )?.label || 'Overview';

  const unreadCount = bag.notifications.filter((n) => !n.read).length;

  return (
    <header className="sticky top-0 z-20 flex min-h-[64px] items-center justify-between gap-2.5 border-b border-[#e4e9ea] bg-white px-3.5 py-2 sm:px-6 md:h-[72px] md:px-9">
      <div className="flex min-w-0 items-center gap-2 text-xs text-[#72838a]">
        <span className="hidden sm:inline">Workspace</span>
        <span className="hidden text-[#b8c3c6] sm:inline">/</span>
        <strong className="truncate font-semibold text-[#41595f]">{currentNav}</strong>
        <span className="hidden sm:inline-flex">
          <StatusPill label="Local preview" tone="amber" />
        </span>
      </div>

      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        <div className="relative hidden lg:block">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#72838a]" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') router.push('/dashboard/contacts');
            }}
            placeholder="Search contacts…"
            aria-label="Search contacts"
            className="w-[220px] rounded-[7px] border border-[#e4e9ea] bg-[#f6f8f9] py-2 pl-8 pr-3 text-xs text-[#172c32] focus:outline-2 focus:outline-[#85b3a3]"
          />
        </div>

        <BrandSwitcher />

        <Link
          href="/dashboard/notifications"
          aria-label="Notifications"
          className="flex min-h-9 items-center gap-1.5 rounded-[8px] border border-[#e4e9ea] bg-white px-2.5 py-2 text-xs font-semibold text-[#172c32] hover:border-[#8ba99e] hover:bg-[#f5faf8]"
        >
          <Bell className="h-4 w-4" strokeWidth={1.6} />
          {unreadCount > 0 && <span>{unreadCount}</span>}
        </Link>

        <Link
          href="/dashboard/profile"
          aria-label="Owner profile"
          className="hidden h-[33px] w-[33px] place-items-center rounded-full bg-[#e5efdf] text-[11px] font-semibold text-[#42604a] sm:grid"
        >
          {initials(db.profile.name)}
        </Link>
      </div>
    </header>
  );
}
