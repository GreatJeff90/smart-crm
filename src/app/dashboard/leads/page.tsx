'use client';

import { useMemo, useState } from 'react';
import { useCrmStore } from '@/hooks/useCrmStore';
import { SOURCES } from '@/lib/constants';
import { formatDate } from '@/lib/format';
import { StatusPill } from '@/components/ui/StatusPill';

const STATUS_TABS = ['All', 'Captured', 'Review repeat', 'Duplicate review', 'Dismissed'] as const;

export default function LeadsPage() {
  const {
    activeBrand,
    bag,
    setIntakeStatus,
    recordIntakeResponse,
    resolveDuplicateLink,
    dismissDuplicate,
    showToast,
  } = useCrmStore();
  const [tab, setTab] = useState<(typeof STATUS_TABS)[number]>('All');
  const [source, setSource] = useState('');
  const [q, setQ] = useState('');
  const [dupOpen, setDupOpen] = useState(false);

  const items = useMemo(() => {
    const term = q.trim().toLowerCase();
    return bag.intakes.filter((i) => {
      if (tab !== 'All' && i.status !== tab) return false;
      if (source && i.source !== source) return false;
      if (!term) return true;
      return [i.name, i.email, i.phone, i.interest, i.message].join(' ').toLowerCase().includes(term);
    });
  }, [bag.intakes, tab, source, q]);

  const pendingDups = bag.duplicates.filter((d) => d.status === 'Pending');

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[10px] font-bold tracking-[1.7px] text-[#196d5b]">{activeBrand.name.toUpperCase()}</div>
          <h1 className="text-2xl font-semibold tracking-[-0.03em] sm:text-[27px]">Leads & enquiries</h1>
        </div>
        <button
          type="button"
          onClick={() => setDupOpen(true)}
          className="min-h-10 rounded-[8px] border border-[#e4e9ea] bg-white px-4 py-2 text-xs font-semibold hover:bg-[#f5faf8]"
        >
          Duplicate review ({pendingDups.length})
        </button>
      </div>

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex max-w-full gap-1 overflow-x-auto rounded-[8px] border border-[#e4e9ea] bg-white p-1">
          {STATUS_TABS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setTab(s)}
              className={`shrink-0 rounded-[6px] px-3 py-1.5 text-xs font-semibold ${
                tab === s ? 'bg-[#dcece3] text-[#185b48]' : 'text-[#72838a]'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
        <div className="flex w-full flex-wrap gap-2 sm:w-auto">
          <select
            value={source}
            onChange={(e) => setSource(e.target.value)}
            aria-label="Filter source"
            className="min-h-10 flex-1 rounded-[7px] border border-[#dce3e4] bg-white px-3 text-xs sm:flex-initial"
          >
            <option value="">All sources</option>
            {SOURCES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search enquiries"
            className="min-h-10 flex-1 rounded-[7px] border border-[#dce3e4] bg-white px-3 text-xs sm:w-56 sm:flex-initial"
          />
        </div>
      </div>

      <section className="overflow-x-auto rounded-[10px] border border-[#e4e9ea] bg-white">
        {items.length ? (
          <table className="w-full min-w-[680px] text-left text-xs">
            <thead>
              <tr className="bg-[#fbfcfd] text-[10px] uppercase text-[#8a989d]">
                <th className="px-5 py-3">Enquiry</th>
                <th className="px-5 py-3">Source</th>
                <th className="px-5 py-3">Submitted</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((i) => (
                <tr key={i.id} className="border-t border-[#edf1f2]">
                  <td className="px-5 py-4">
                    <div className="font-medium text-[#172c32]">{i.name}</div>
                    <div className="text-[11px] text-[#72838a]">{i.interest || i.message || i.email || '—'}</div>
                  </td>
                  <td className="px-5 py-4 text-[#72838a]">{i.source}</td>
                  <td className="px-5 py-4 text-[#72838a]">{formatDate(i.submitted, activeBrand.timezone)}</td>
                  <td className="px-5 py-4">
                    <StatusPill label={i.status} tone={i.status === 'Captured' ? 'green' : 'amber'} />
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex flex-wrap gap-1.5">
                      {!i.human_response && i.contact_id && (
                        <button
                          type="button"
                          onClick={() => recordIntakeResponse(i.id)}
                          className="rounded-[6px] border border-[#e4e9ea] px-2.5 py-1 text-[11px] font-semibold"
                        >
                          Log reply
                        </button>
                      )}
                      {i.status === 'Review repeat' && (
                        <button
                          type="button"
                          onClick={() => setIntakeStatus(i.id, 'Captured')}
                          className="rounded-[6px] border border-[#e4e9ea] px-2.5 py-1 text-[11px] font-semibold"
                        >
                          Reviewed
                        </button>
                      )}
                      {i.status !== 'Dismissed' && (
                        <button
                          type="button"
                          onClick={() => setIntakeStatus(i.id, 'Dismissed')}
                          className="rounded-[6px] border border-[#e4e9ea] px-2.5 py-1 text-[11px] font-semibold text-[#b94343]"
                        >
                          Dismiss
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="px-6 py-12 text-center text-xs text-[#72838a]">No enquiries match this filter.</p>
        )}
      </section>

      {dupOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0e292b]/40 p-4">
          <div className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-[13px] border border-[#dfe7e2] bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#e4e9ea] px-6 py-4">
              <h2 className="text-base font-semibold">Possible duplicates</h2>
              <button type="button" onClick={() => setDupOpen(false)} className="rounded border px-2.5 py-1 text-xs">✕</button>
            </div>
            <div className="space-y-3 p-6 text-xs">
              {pendingDups.length ? (
                pendingDups.map((d) => (
                  <div key={d.id} className="rounded-[8px] border border-[#e4e9ea] p-4">
                    <div className="font-semibold text-[#172c32]">{d.name}</div>
                    <div className="mt-2 space-y-2">
                      {d.candidates.map((cid) => {
                        const c = bag.contacts.find((x) => x.id === cid);
                        if (!c) return null;
                        return (
                          <div key={cid} className="flex items-center justify-between gap-2 rounded bg-[#f6f8f9] px-3 py-2">
                            <span>{c.name} · {c.email || c.phone || '—'}</span>
                            <button
                              type="button"
                              onClick={() => {
                                resolveDuplicateLink(d.id, c.id);
                                showToast('Linked to contact.');
                              }}
                              className="rounded border bg-white px-2.5 py-1 text-[11px] font-semibold"
                            >
                              Link
                            </button>
                          </div>
                        );
                      })}
                    </div>
                    <button
                      type="button"
                      onClick={() => dismissDuplicate(d.id)}
                      className="mt-3 text-[11px] font-semibold text-[#b94343]"
                    >
                      Dismiss duplicate
                    </button>
                  </div>
                ))
              ) : (
                <p className="py-6 text-center text-[#72838a]">No pending duplicates.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
