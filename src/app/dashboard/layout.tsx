'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { CrmProvider, useCrmStore } from '@/hooks/useCrmStore';
import { Sidebar } from '@/components/shell/Sidebar';
import { Topbar } from '@/components/shell/Topbar';
import { NAV_ITEMS } from '@/lib/constants';

function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { activeBrand, db, ready, error, toastMessage } = useCrmStore();
  const activeCount = db.businesses.filter((b) => !b.archived).length;

  if (error) {
    return (
      <main className="mx-auto my-20 max-w-md rounded-2xl border border-[#e4e9ea] bg-white p-8">
        <h1 className="text-xl font-semibold text-[#172c32]">Unable to open Smart CRM</h1>
        <p className="mt-2 text-sm text-[#72838a]">{error}</p>
      </main>
    );
  }

  return (
    <div className="min-h-screen overflow-x-clip bg-[#f6f8fa] text-[#172c32]">
      <Sidebar />
      <div className="min-w-0 md:ml-[236px]">
        <Topbar />

        <nav
          aria-label="Mobile sections"
          className="flex gap-1.5 overflow-x-auto border-b border-[#e4e9ea] bg-[#112f32] px-3 py-2 md:hidden"
        >
          {NAV_ITEMS.map((item) => {
            const active =
              item.href === '/dashboard'
                ? pathname === '/dashboard'
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.key}
                href={item.href}
                className={`shrink-0 whitespace-nowrap rounded-[6px] px-3 py-2 text-xs font-medium ${
                  active ? 'bg-[#24504f] text-[#e9f6db]' : 'text-[#a9c1c2]'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <main className="mx-auto max-w-[1600px] px-3.5 py-5 sm:px-6 md:px-9 md:py-7">
          {!ready ? (
            <div className="rounded-[10px] border border-[#e4e9ea] bg-white p-8 text-sm text-[#72838a]">
              Loading workspace…
            </div>
          ) : (
            children
          )}

          <footer className="mt-8 flex flex-wrap justify-between gap-2 text-[10px] text-[#9ba7ab]">
            <span>Smart CRM · Product scope v1.0</span>
            <span>
              Browser storage · {activeCount} active brand{activeCount === 1 ? '' : 's'} ·{' '}
              {activeBrand.timezone}
            </span>
          </footer>
        </main>
      </div>

      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-5 left-1/2 z-50 w-max max-w-[90vw] -translate-x-1/2 rounded-[9px] bg-[#173f35] px-4 py-3 text-center text-xs text-white shadow-lg sm:px-5 sm:text-[13px]"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <CrmProvider>
      <DashboardShell>{children}</DashboardShell>
    </CrmProvider>
  );
}
