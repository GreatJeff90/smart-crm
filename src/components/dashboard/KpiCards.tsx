'use client';

import { CheckSquare, Contact, Filter, Inbox } from 'lucide-react';
import { formatMoney } from '@/lib/format';

interface KpiCardsProps {
  brandName: string;
  currency: string;
  intakesCount: number;
  contactsCount: number;
  openDealsCount: number;
  openDealsTotals: Record<string, number>;
  overdueTasksCount: number;
  pendingTasksCount: number;
}

export function KpiCards({
  brandName,
  currency,
  intakesCount,
  contactsCount,
  openDealsCount,
  openDealsTotals,
  overdueTasksCount,
  pendingTasksCount,
}: KpiCardsProps) {
  const openSummary = Object.keys(openDealsTotals).length
    ? Object.entries(openDealsTotals)
        .map(([c, v]) => formatMoney(v, c))
        .join(' · ')
    : formatMoney(0, currency);

  const items = [
    { label: 'New enquiries', value: String(intakesCount), caption: 'All captured intake records', Icon: Inbox },
    { label: 'Unique contacts', value: String(contactsCount), caption: `In ${brandName}`, Icon: Contact },
    { label: 'Open opportunities', value: String(openDealsCount), caption: openSummary, Icon: Filter },
    { label: 'Overdue tasks', value: String(overdueTasksCount), caption: `${pendingTasksCount} pending`, Icon: CheckSquare },
  ];

  return (
    <div className="mb-6 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
      {items.map(({ label, value, caption, Icon }) => (
        <div key={label} className="min-w-0 rounded-[10px] border border-[#e4e9ea] bg-white px-4 py-4 sm:px-5 sm:py-5">
          <div className="flex items-center justify-between gap-2 text-[11px] text-[#74868a]">
            <span className="truncate">{label}</span>
            <Icon className="h-4 w-4 shrink-0" strokeWidth={1.6} />
          </div>
          <div className="my-2.5 break-words text-2xl font-semibold tracking-[-0.03em] text-[#172c32] sm:my-3.5 sm:text-[29px]">
            {value}
          </div>
          <div className="truncate text-[11px] text-[#819095]">
            <span className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full bg-[#39987a]" />
            {caption}
          </div>
        </div>
      ))}
    </div>
  );
}
