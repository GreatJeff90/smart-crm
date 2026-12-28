'use client';

import Link from 'next/link';
import { SOCIAL_SOURCES } from '@/lib/constants';
import { Channel } from '@/lib/types';
import { StatusPill } from '../ui/StatusPill';

export function ConnectionHealthPanel({ channels }: { channels: Channel[] }) {
  const attentionCount = channels.filter((c) =>
    ['Awaiting approval', 'Unavailable', 'Expired', 'Degraded'].includes(c.status),
  ).length;

  return (
    <section className="rounded-[10px] border border-[#e4e9ea] bg-white">
      <div className="flex items-center justify-between border-b border-[#eff2f3] px-6 py-5">
        <h2 className="text-[15px] font-semibold text-[#172c32]">Connection health</h2>
      </div>
      <div className="p-6">
        <p className="mb-4 text-xs text-[#72838a]">
          0 live native connectors · {attentionCount} attention needed
        </p>
        <div className="grid gap-3">
          {SOCIAL_SOURCES.map((platform) => {
            const status = channels.find((c) => c.name === platform)?.status || 'Not connected';
            return (
              <div key={platform} className="flex items-center justify-between gap-2 text-xs">
                <span className="font-medium text-[#172c32]">{platform}</span>
                <StatusPill label={status} tone="gray" />
              </div>
            );
          })}
        </div>
        <div className="mt-5">
          <Link
            href="/dashboard/connections"
            className="inline-block rounded-[8px] border border-[#e4e9ea] bg-white px-4 py-2 text-xs font-semibold text-[#172c32] hover:bg-[#f5faf8]"
          >
            Review connections
          </Link>
        </div>
      </div>
    </section>
  );
}
