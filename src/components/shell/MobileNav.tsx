'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BarChart3,
  Bell,
  CheckSquare,
  Contact,
  FileText,
  Filter,
  Inbox,
  LayoutGrid,
  Link2,
  MoreHorizontal,
  Settings,
  User,
  X,
  Zap,
} from 'lucide-react';
import { useCrmStore } from '@/hooks/useCrmStore';
import { initials } from '@/lib/format';

const PRIMARY_ITEMS = [
  { key: 'dashboard', label: 'Overview', href: '/dashboard', Icon: LayoutGrid },
  { key: 'leads', label: 'Leads', href: '/dashboard/leads', Icon: Inbox },
  { key: 'contacts', label: 'Contacts', href: '/dashboard/contacts', Icon: Contact },
  { key: 'pipeline', label: 'Pipeline', href: '/dashboard/pipeline', Icon: Filter },
] as const;

const MORE_ITEMS = [
  { key: 'tasks', label: 'Tasks', href: '/dashboard/tasks', Icon: CheckSquare },
  { key: 'connections', label: 'Connections', href: '/dashboard/connections', Icon: Link2 },
  { key: 'forms', label: 'Lead forms', href: '/dashboard/forms', Icon: FileText },
  { key: 'automations', label: 'Automations', href: '/dashboard/automations', Icon: Zap },
  { key: 'reports', label: 'Reports', href: '/dashboard/reports', Icon: BarChart3 },
  { key: 'notifications', label: 'Alerts', href: '/dashboard/notifications', Icon: Bell },
  { key: 'settings', label: 'Settings', href: '/dashboard/settings', Icon: Settings },
  { key: 'profile', label: 'Profile', href: '/dashboard/profile', Icon: User },
] as const;

export function MobileNav() {
  const pathname = usePathname();
  const { db, bag } = useCrmStore();
  const [moreOpen, setMoreOpen] = useState(false);

  const unreadCount = bag.notifications.filter((n) => !n.read).length;

  const isActive = (href: string) =>
    href === '/dashboard' ? pathname === '/dashboard' : pathname.startsWith(href);

  const isMoreRouteActive = MORE_ITEMS.some((item) => isActive(item.href));

  return (
    <>
      <AnimatePresence>
        {moreOpen && (
          <div className="fixed inset-0 z-40 md:hidden">
            <motion.button
              type="button"
              aria-label="Close navigation menu"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMoreOpen(false)}
              className="absolute inset-0 bg-[#0e292b]/45 backdrop-blur-[2px]"
            />

            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.98 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="fixed inset-x-3 bottom-[84px] z-50 rounded-2xl border border-[#24504f] bg-[#112f32] p-4 text-[#c3d3d3] shadow-2xl"
            >
              <div className="mb-3 flex items-center justify-between border-b border-[#24504f] pb-3">
                <Link
                  href="/dashboard/profile"
                  onClick={() => setMoreOpen(false)}
                  className="flex min-w-0 items-center gap-2.5"
                >
                  <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#e5efdf] text-xs font-semibold text-[#42604a]">
                    {initials(db.profile.name)}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-white">{db.profile.name}</p>
                    <span className="block text-[10px] text-[#8ba5a8]">View owner profile</span>
                  </div>
                </Link>
                <button
                  type="button"
                  onClick={() => setMoreOpen(false)}
                  aria-label="Close menu"
                  className="grid h-8 w-8 place-items-center rounded-full bg-[#214646] text-[#c3d3d3]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="grid grid-cols-4 gap-2">
                {MORE_ITEMS.map(({ key, label, href, Icon }) => {
                  const active = isActive(href);
                  return (
                    <Link
                      key={key}
                      href={href}
                      onClick={() => setMoreOpen(false)}
                      className={`relative flex flex-col items-center justify-center gap-1.5 rounded-xl px-1 py-3 text-center text-[10px] font-medium transition-colors ${
                        active
                          ? 'bg-[#24504f] text-[#e9f6db]'
                          : 'text-[#a9c1c2] hover:bg-[#214646] hover:text-white'
                      }`}
                    >
                      <Icon className="h-[18px] w-[18px]" strokeWidth={1.7} />
                      <span className="leading-tight">{label}</span>
                      {key === 'notifications' && unreadCount > 0 && (
                        <span className="absolute right-2 top-2 grid h-4 min-w-4 place-items-center rounded-full bg-[#d6f19b] px-1 text-[9px] font-bold text-[#163f37]">
                          {unreadCount}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-3 bottom-3 z-30 mx-auto max-w-md rounded-2xl border border-[#24504f] bg-[#112f32]/95 px-2 py-1.5 shadow-xl backdrop-blur-md md:hidden"
        style={{ paddingBottom: 'max(0.375rem, env(safe-area-inset-bottom))' }}
      >
        <div className="grid grid-cols-5 items-center gap-1">
          {PRIMARY_ITEMS.map(({ key, label, href, Icon }) => {
            const active = isActive(href);
            return (
              <Link
                key={key}
                href={href}
                onClick={() => setMoreOpen(false)}
                className={`flex flex-col items-center justify-center gap-1 rounded-xl py-2 text-[10px] font-medium transition-colors ${
                  active
                    ? 'bg-[#24504f] text-[#d6f19b]'
                    : 'text-[#a9c1c2] hover:text-white'
                }`}
              >
                <Icon className="h-[18px] w-[18px]" strokeWidth={active ? 2 : 1.6} />
                <span className="truncate">{label}</span>
              </Link>
            );
          })}

          <button
            type="button"
            onClick={() => setMoreOpen((prev) => !prev)}
            aria-expanded={moreOpen}
            className={`relative flex flex-col items-center justify-center gap-1 rounded-xl py-2 text-[10px] font-medium transition-colors ${
              moreOpen || isMoreRouteActive
                ? 'bg-[#24504f] text-[#d6f19b]'
                : 'text-[#a9c1c2] hover:text-white'
            }`}
          >
            {moreOpen ? (
              <X className="h-[18px] w-[18px]" strokeWidth={2} />
            ) : (
              <MoreHorizontal className="h-[18px] w-[18px]" strokeWidth={1.7} />
            )}
            <span>More</span>
            {!moreOpen && unreadCount > 0 && (
              <span className="absolute right-3 top-1.5 h-2 w-2 rounded-full bg-[#d6f19b]" />
            )}
          </button>
        </div>
      </nav>
    </>
  );
}
