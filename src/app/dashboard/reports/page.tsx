'use client';

import { useMemo } from 'react';
import { useCrmStore } from '@/hooks/useCrmStore';
import { formatMoney } from '@/lib/format';

export default function ReportsPage() {
  const { activeBrand, bag } = useCrmStore();

  const wonDeals = bag.deals.filter((d) => d.stage === 'Won');
  const lostDeals = bag.deals.filter((d) => d.stage === 'Lost');
  const closedCount = wonDeals.length + lostDeals.length;
  const winRate = closedCount ? `${Math.round((wonDeals.length / closedCount) * 100)}%` : '—';

  const wonByCurrency = useMemo(() => {
    const map: Record<string, number> = {};
    for (const d of wonDeals) {
      if (d.value !== '' && d.value !== undefined) {
        const curr = d.currency || activeBrand.currency;
        map[curr] = (map[curr] || 0) + Number(d.value);
      }
    }
    return Object.entries(map);
  }, [wonDeals, activeBrand.currency]);

  const responses = bag.intakes
    .map((i) => (i.human_response && i.submitted ? (new Date(i.human_response).getTime() - new Date(i.submitted).getTime()) / 60000 : null))
    .filter((n): n is number => n !== null && Number.isFinite(n) && n >= 0);

  const avgResponse = responses.length ? `${Math.round(responses.reduce((a, b) => a + b, 0) / responses.length)} min` : 'Unknown';

  return (
    <div>
      <div className="mb-6">
        <div className="text-[10px] font-bold tracking-[1.7px] text-[#196d5b]">{activeBrand.name.toUpperCase()}</div>
        <h1 className="text-2xl font-semibold tracking-[-0.03em] sm:text-[27px]">Reports</h1>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <section className="rounded-[10px] border border-[#e4e9ea] bg-white p-6 text-xs">
          <h2 className="text-sm font-semibold">Conversion</h2>
          <div className="mt-4 grid grid-cols-3 gap-3">
            <div className="rounded bg-[#f5f8f7] p-3">Won<b className="mt-1 block text-lg">{wonDeals.length}</b></div>
            <div className="rounded bg-[#f5f8f7] p-3">Lost<b className="mt-1 block text-lg">{lostDeals.length}</b></div>
            <div className="rounded bg-[#f5f8f7] p-3">Win rate<b className="mt-1 block text-lg">{winRate}</b></div>
          </div>
          <p className="mt-4 text-[#72838a]">Average first human response: <strong className="text-[#172c32]">{avgResponse}</strong></p>
          <div className="mt-2 text-[#72838a]">
            Won value by currency:{' '}
            {wonByCurrency.length
              ? wonByCurrency.map(([c, v]) => formatMoney(v, c)).join(' · ')
              : '—'}
          </div>
        </section>

        <section className="rounded-[10px] border border-[#e4e9ea] bg-white p-6 text-xs">
          <h2 className="text-sm font-semibold">Intake totals</h2>
          <p className="mt-3 text-[#72838a]">Total captured enquiries: <strong className="text-[#172c32]">{bag.intakes.length}</strong></p>
          <p className="mt-1 text-[#72838a]">Unique contacts: <strong className="text-[#172c32]">{bag.contacts.length}</strong></p>
        </section>
      </div>
    </div>
  );
}
