'use client';

import Link from 'next/link';
import { Deal } from '@/lib/types';
import { isTerminalStage } from '@/lib/format';

const BAR_COLORS = [
  'bg-[#acd0c0]',
  'bg-[#77ad96]',
  'bg-[#568c79]',
  'bg-[#2b6c59]',
  'bg-[#d0e99e]',
  'bg-[#196d5b]',
  'bg-[#b94343]/70',
];

export function PipelineChart({ stages, deals }: { stages: string[]; deals: Deal[] }) {
  const maxCount = Math.max(1, ...stages.map((s) => deals.filter((d) => d.stage === s).length));
  const wonCount = deals.filter((d) => d.stage === 'Won').length;
  const lostCount = deals.filter((d) => d.stage === 'Lost').length;
  const closedCount = wonCount + lostCount;
  const winRate = closedCount ? `${Math.round((wonCount / closedCount) * 100)}%` : '—';
  const openCount = deals.filter((d) => !isTerminalStage(d.stage)).length;

  return (
    <section className="min-w-0 rounded-[10px] border border-[#e4e9ea] bg-white">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#eff2f3] px-4 py-4 sm:px-6 sm:py-5">
        <div>
          <h2 className="text-[15px] font-semibold text-[#172c32]">Pipeline overview</h2>
          <p className="mt-1 text-[11px] text-[#72838a]">{openCount} active opportunities</p>
        </div>
        <Link
          href="/dashboard/pipeline"
          className="rounded-[8px] border border-[#e4e9ea] bg-white px-3 py-1.5 text-xs font-semibold text-[#172c32] hover:bg-[#f5faf8]"
        >
          View pipeline
        </Link>
      </div>
      <div className="p-4 sm:p-6">
        <div className="overflow-x-auto pb-1">
          <div className="flex h-[196px] min-w-[420px] items-end gap-3 px-1 pt-3">
            {stages.map((stage, index) => {
              const count = deals.filter((d) => d.stage === stage).length;
              const heightPx = Math.max(4, Math.round((count / maxCount) * 140));
              return (
                <div key={stage} className="flex h-full flex-1 flex-col items-center justify-end gap-2.5">
                  <b className="text-[11px] font-medium text-[#536b63]">{count}</b>
                  <div
                    className={`w-[70%] max-w-[54px] rounded-t-[5px] ${BAR_COLORS[index % BAR_COLORS.length]}`}
                    style={{ height: `${heightPx}px` }}
                  />
                  <span className="line-clamp-2 text-center text-[10px] text-[#859196]">{stage}</span>
                </div>
              );
            })}
          </div>
        </div>
        <div className="mt-5 grid grid-cols-3 gap-2 sm:gap-3">
          <div className="rounded-[8px] bg-[#f5f8f7] p-3">
            <span className="text-xs text-[#72838a]">Won</span>
            <b className="mt-1 block text-lg text-[#172c32]">{wonCount}</b>
          </div>
          <div className="rounded-[8px] bg-[#f5f8f7] p-3">
            <span className="text-xs text-[#72838a]">Lost</span>
            <b className="mt-1 block text-lg text-[#172c32]">{lostCount}</b>
          </div>
          <div className="rounded-[8px] bg-[#f5f8f7] p-3">
            <span className="text-xs text-[#72838a]">Win rate</span>
            <b className="mt-1 block text-lg text-[#172c32]">{winRate}</b>
            <small className="text-[10px] text-[#72838a]">{wonCount}/{closedCount} closed</small>
          </div>
        </div>
      </div>
    </section>
  );
}
