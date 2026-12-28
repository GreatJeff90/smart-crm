'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { CrmProvider, useCrmStore } from '@/hooks/useCrmStore';
import { Sidebar } from '@/components/shell/Sidebar';
import { Topbar } from '@/components/shell/Topbar';
import { MobileNav } from '@/components/shell/MobileNav';
import { supabase } from '@/lib/supabase';

function DashboardShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { activeBrand, db, ready, error, toastMessage, updateProfile } = useCrmStore();
  const [authChecked, setAuthChecked] = useState(false);
  const activeCount = db.businesses.filter((b) => !b.archived).length;

  useEffect(() => {
    let active = true;

    async function syncAuth() {
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();

        if (!active) return;

        if (!session) {
          router.replace('/login');
          return;
        }

        const user = session.user;
        const { data: profileRow } = await supabase
          .from('profiles')
          .select('full_name, email, mfa_preference')
          .eq('id', user.id)
          .maybeSingle();

        if (!active) return;

        const resolvedName =
          profileRow?.full_name ||
          (user.user_metadata?.full_name as string | undefined) ||
          user.email?.split('@')[0] ||
          'Workspace Owner';
        const resolvedEmail = profileRow?.email || user.email || '';
        const resolvedMfa = Boolean(profileRow?.mfa_preference);

        if (
          db.profile.name !== resolvedName ||
          db.profile.email !== resolvedEmail ||
          db.profile.mfaPreference !== resolvedMfa
        ) {
          updateProfile(resolvedName, resolvedEmail, resolvedMfa);
        }

        // Rename default brand once without triggering a reload loop
        try {
          const storageKey = Object.keys(localStorage).find(
            (k) => k.toLowerCase().includes('smart') || k.toLowerCase().includes('crm'),
          );
          if (storageKey && resolvedName) {
            const parsed = JSON.parse(localStorage.getItem(storageKey) || '{}');
            if (Array.isArray(parsed.businesses)) {
              let changed = false;
              parsed.businesses = parsed.businesses.map(
                (b: { name?: string; [key: string]: unknown }) => {
                  if (b.name === 'Godfred Godwin Consults') {
                    changed = true;
                    return { ...b, name: resolvedName };
                  }
                  return b;
                },
              );
              if (changed) {
                localStorage.setItem(storageKey, JSON.stringify(parsed));
              }
            }
          }
        } catch {
          // ignore storage errors
        }
      } catch (err) {
        console.error('Auth sync error:', err);
      } finally {
        if (active) setAuthChecked(true);
      }
    }

    syncAuth();

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) router.replace('/login');
    });

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, [router]);

  if (error) {
    return (
      <main className="mx-auto my-20 max-w-md rounded-2xl border border-[#e4e9ea] bg-white p-8">
        <h1 className="text-xl font-semibold text-[#172c32]">Unable to open Smart CRM</h1>
        <p className="mt-2 text-sm text-[#72838a]">{error}</p>
      </main>
    );
  }

  if (!authChecked) {
    return (
      <div className="grid min-h-screen place-items-center bg-[#f6f8fa] text-sm text-[#72838a]">
        Checking session...
      </div>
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
              {activeCount} active brand{activeCount === 1 ? '' : 's'} · {activeBrand.timezone}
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