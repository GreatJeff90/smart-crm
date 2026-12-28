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
    <aside className="fixed inset-y-0 left-0 z-10 hidden w-[236px] flex-col overflow-y-auto bg-[#112f32] px-[18px] py-6 text-[#c3d3d3] md:flex">
      <div className="flex items-center gap-2.5 px-2 text-[19px] font-bold tracking-[-0.03em] text-white">
        <div
          className="grid h-9 w-[34px] place-items-center bg-[#d6f19b] text-xl font-bold text-[#163f37]"
          style={{ clipPath: 'polygon(0 0,100% 0,100% 75%,75% 100%,0 100%)' }}
        >
          S
        </div>
        <span>Smart CRM</span>
      </div>
      <div className="mb-4 ml-[52px] mt-1.5 text-[9px] tracking-[2px] text-[#88a5a8]">
        MULTI-BRAND CRM
      </div>

      {groups.map((group) => (
        <div key={group}>
          <small className="mb-2 mt-4 block px-3.5 text-[10px] tracking-[1.6px] text-[#6e999c]">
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
                className={`my-0.5 flex items-center gap-3 rounded-[7px] px-3.5 py-2.5 text-[13px] font-medium transition-colors ${
                  active
                    ? 'bg-[#24504f] text-[#e9f6db] shadow-[inset_3px_0_#cce99c]'
                    : 'text-[#a9c1c2] hover:bg-[#214646] hover:text-white'
                }`}
              >
                <Icon className="h-[18px] w-[18px] shrink-0" strokeWidth={1.6} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      ))}

      <div className="mt-auto border-t border-[#345155] pt-4">
        <div className="flex items-center gap-2.5">
          <Link
            href="/dashboard/profile"
            className="flex min-w-0 flex-1 items-center gap-2.5 rounded-[7px] p-1 transition-colors hover:bg-[#214646]"
          >
            <div className="grid h-[33px] w-[33px] shrink-0 place-items-center rounded-full bg-[#e5efdf] text-[11px] font-semibold text-[#42604a]">
              {initials(db.profile.name)}
            </div>
            <div className="min-w-0">
              <p className="truncate text-xs font-medium text-white">{db.profile.name}</p>
              <span className="block text-[10px] text-[#8ba5a8]">Workspace owner</span>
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
