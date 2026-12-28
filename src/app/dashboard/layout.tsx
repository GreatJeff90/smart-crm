'use client';

import { CrmProvider, useCrmStore } from '@/hooks/useCrmStore';
import { Sidebar } from '@/components/shell/Sidebar';
import { Topbar } from '@/components/shell/Topbar';
import { MobileNav } from '@/components/shell/MobileNav';

function DashboardShell({ children }: { children: React.ReactNode }) {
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

        <main className="mx-auto max-w-[1600px] px-3.5 pb-28 pt-5 sm:px-6 md:px-9 md:py-7">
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

      <MobileNav />

      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-24 left-1/2 z-50 w-max max-w-[90vw] -translate-x-1/2 rounded-[9px] bg-[#173f35] px-4 py-3 text-center text-xs text-white shadow-lg sm:px-5 sm:text-[13px] md:bottom-5"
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
