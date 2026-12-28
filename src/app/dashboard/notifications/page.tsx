'use client';

import { useCrmStore } from '@/hooks/useCrmStore';
import { formatDate } from '@/lib/format';
import { StatusPill } from '@/components/ui/StatusPill';

export default function NotificationsPage() {
  const { activeBrand, bag, markAllNotificationsRead, markNotificationRead } = useCrmStore();

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[10px] font-bold tracking-[1.7px] text-[#196d5b]">{activeBrand.name.toUpperCase()}</div>
          <h1 className="text-2xl font-semibold tracking-[-0.03em] sm:text-[27px]">Notifications</h1>
        </div>
        <button type="button" onClick={markAllNotificationsRead} className="min-h-10 rounded-[8px] border border-[#e4e9ea] bg-white px-4 text-xs font-semibold">
          Mark all read
        </button>
      </div>

      <section className="rounded-[10px] border border-[#e4e9ea] bg-white p-5 text-xs">
        {bag.notifications.length ? (
          bag.notifications.map((n) => (
            <div key={n.id} className="flex flex-wrap items-center justify-between gap-2 border-b border-[#f0f3f4] py-3 last:border-b-0">
              <div>
                <p className="font-medium text-[#172c32]">
                  {n.name} {!n.read && <StatusPill label="New" tone="blue" />}
                </p>
                <span className="text-[10px] text-[#96a2a4]">{formatDate(n.created, activeBrand.timezone)}</span>
              </div>
              {!n.read && (
                <button type="button" onClick={() => markNotificationRead(n.id)} className="rounded border px-2.5 py-1 text-[11px] font-semibold">
                  Mark read
                </button>
              )}
            </div>
          ))
        ) : (
          <p className="py-10 text-center text-[#72838a]">No notifications yet.</p>
        )}
      </section>
    </div>
  );
}
