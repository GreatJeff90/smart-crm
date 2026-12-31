'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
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
  Settings,
  Zap,
} from 'lucide-react';
import { NAV_ITEMS } from '@/lib/constants';
import { useCrmStore } from '@/hooks/useCrmStore';
import { initials } from '@/lib/format';

const ICON_MAP = {
  dashboard: LayoutGrid,
  intakes: Inbox,
  contacts: Contact,
  pipeline: Filter,
  tasks: CheckSquare,
  channels: Link2,
  forms: FileText,
  automations: Zap,
  reports: BarChart3,
  settings: Settings,
} as const;

export function Sidebar() {
  const pathname = usePathname();
  const { db } = useCrmStore();

  const groups = ['WORKSPACE', 'CAPTURE & GROWTH', 'MANAGEMENT'] as const;

  return (
    <aside className="fixed inset-y-0 left-0 z-10 hidden w-[236px] flex-col overflow-hidden bg-[#112f32] px-[16px] py-4 text-[#c3d3d3] md:flex">
      <div className="flex items-center gap-2.5 px-1.5">
        <svg
          width={34}
          height={34}
          viewBox="0 0 64 64"
          fill="none"
          aria-hidden="true"
          className="shrink-0 rounded-[10px] ring-1 ring-white/15"
        >
          <rect x="4" y="4" width="56" height="56" rx="14" fill="#196d5b" />
          <path
            d="M22 14h16l8 8v28a4 4 0 0 1-4 4H22a4 4 0 0 1-4-4V18a4 4 0 0 1 4-4Z"
            fill="#d6f19b"
          />
          <path d="M38 14v8h8" stroke="#196d5b" strokeWidth="2.5" strokeLinejoin="round" />
          <path
            d="M24 30c2.2-2 4.4 2 6.6 0s4.4 2 6.6 0 2.8-1 4 0"
            stroke="#112f32"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <path
            d="M24 38c2.2-2 4.4 2 6.6 0s4.4 2 6.6 0 2.8-1 4 0"
            stroke="#112f32"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <path
            d="M24 46c2.2-1.8 4.4 1.8 6.6 0s4.4 1.8 6.6 0"
            stroke="#112f32"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
        </svg>
        <div className="min-w-0 leading-tight">
          <div className="truncate text-[17px] font-bold tracking-[-0.03em] text-white">
            Smart CRM
          </div>
          <div className="mt-0.5 text-[8.5px] tracking-[1.8px] text-[#88a5a8]">
            MULTI-BRAND CRM
          </div>
        </div>
      </div>

      <nav aria-label="Sidebar" className="mt-3 flex-1 space-y-2.5">
        {groups.map((group) => (
          <div key={group}>
            <small className="mb-1 block px-3 text-[9.5px] tracking-[1.5px] text-[#6e999c]">
              {group}
            </small>
            {NAV_ITEMS.filter((item) => item.group === group).map((item) => {
              const Icon = ICON_MAP[item.key];
              const active =
                item.href === '/dashboard'
                  ? pathname === '/dashboard'
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.key}
                  href={item.href}
                  className={`my-0.5 flex items-center gap-2.5 rounded-[7px] px-3 py-1.5 text-[12.5px] font-medium transition-colors ${
                    active
                      ? 'bg-[#24504f] text-[#e9f6db] shadow-[inset_3px_0_#cce99c]'
                      : 'text-[#a9c1c2] hover:bg-[#214646] hover:text-white'
                  }`}
                >
                  <Icon className="h-[16px] w-[16px] shrink-0" strokeWidth={1.6} />
                  <span className="truncate">{item.label}</span>
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      <div className="border-t border-[#345155] pt-3">
        <div className="flex items-center gap-2">
          <Link
            href="/dashboard/profile"
            className="flex min-w-0 flex-1 items-center gap-2 rounded-[7px] p-1 transition-colors hover:bg-[#214646]"
          >
            <div className="grid h-[30px] w-[30px] shrink-0 place-items-center rounded-full bg-[#e5efdf] text-[11px] font-semibold text-[#42604a]">
              {initials(db.profile.name)}
            </div>
            <div className="min-w-0">
              <p className="truncate text-[11.5px] font-medium text-white">{db.profile.name}</p>
              <span className="block text-[9.5px] text-[#8ba5a8]">Workspace owner</span>
            </div>
          </Link>
          <Link
            href="/dashboard/notifications"
            aria-label="Notifications"
            className="rounded-[7px] p-1.5 text-[#a9c1c2] hover:bg-[#214646] hover:text-white"
          >
            <Bell className="h-4 w-4" strokeWidth={1.6} />
          </Link>
        </div>
      </div>
    </aside>
  );
}