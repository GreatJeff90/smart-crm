'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useCrmStore } from '@/hooks/useCrmStore';
import { SOURCES } from '@/lib/constants';
import { formatDate, isTaskOverdue, isTerminalStage } from '@/lib/format';
import { KpiCards } from '@/components/dashboard/KpiCards';
import { PipelineChart } from '@/components/dashboard/PipelineChart';
import { ConnectionHealthPanel } from '@/components/dashboard/ConnectionHealthPanel';
import { StatusPill } from '@/components/ui/StatusPill';
import { PanelMotion } from '@/components/ui/MotionPrimitives';

export default function DashboardOverviewPage() {
  const { db, activeBrand, bag, captureLead, toggleTaskDone } = useCrmStore();
  const [sourceFilter, setSourceFilter] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [leadName, setLeadName] = useState('');
  const [leadEmail, setLeadEmail] = useState('');
  const [leadPhone, setLeadPhone] = useState('');
  const [leadSource, setLeadSource] = useState('Manual');
  const [leadInterest, setLeadInterest] = useState('');
  const [leadMessage, setLeadMessage] = useState('');
  const [formError, setFormError] = useState('');

  const filtered = useMemo(() => {
    if (!sourceFilter) return bag;
    return {
      ...bag,
      intakes: bag.intakes.filter((i) => i.source === sourceFilter),
      contacts: bag.contacts.filter((c) => c.source === sourceFilter || c.last_source === sourceFilter),
      deals: bag.deals.filter((d) => d.source === sourceFilter),
    };
  }, [bag, sourceFilter]);

  const openDeals = filtered.deals.filter((d) => !isTerminalStage(d.stage));
  const openDealsTotals = openDeals.reduce<Record<string, number>>((acc, deal) => {
    if (deal.value !== '' && deal.value !== undefined) {
      const curr = deal.currency || activeBrand.currency;
      acc[curr] = (acc[curr] || 0) + Number(deal.value);
    }
    return acc;
  }, {});

  const overdueTasks = bag.tasks.filter((t) => isTaskOverdue(t, activeBrand.timezone));
  const pendingTasks = bag.tasks
    .filter((t) => !t.done)
    .sort((a, b) => (a.due || '9999').localeCompare(b.due || '9999'));
  const brandEvents = db.activity.filter((a) => a.business_id === activeBrand.id).slice(0, 5);

  const sourceCounts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const i of filtered.intakes) {
      const key = i.source || 'Unknown';
      map[key] = (map[key] || 0) + 1;
    }
    return Object.entries(map).sort((a, b) => b[1] - a[1]);
  }, [filtered.intakes]);

  function handleCaptureSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError('');
    try {
      captureLead({
        name: leadName,
        email: leadEmail,
        phone: leadPhone,
        source: leadSource,
        interest: leadInterest,
        message: leadMessage,
      });
      setLeadName('');
      setLeadEmail('');
      setLeadPhone('');
      setLeadInterest('');
      setLeadMessage('');
      setModalOpen(false);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to capture lead.');
    }
  }

  return (
    <div>
      <PanelMotion>
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="mb-2 text-[10px] font-bold tracking-[1.7px] text-[#196d5b]">
              {activeBrand.name.toUpperCase()}
            </div>
            <h1 className="text-[27px] font-semibold tracking-[-0.03em] text-[#172c32]">Overview</h1>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/dashboard/settings"
              className="rounded-[8px] border border-[#e4e9ea] bg-white px-4 py-2.5 text-xs font-semibold text-[#172c32]"
            >
              Manage brands
            </Link>
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="cursor-pointer rounded-[8px] border border-[#196d5b] bg-[#196d5b] px-4 py-2.5 text-xs font-semibold text-white"
            >
              + Capture lead
            </button>
          </div>
        </div>

        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <select
            aria-label="Filter lead sources"
            value={sourceFilter}
            onChange={(e) => setSourceFilter(e.target.value)}
            className="rounded-[7px] border border-[#dce3e4] bg-white px-3 py-2 text-xs text-[#172c32]"
          >
            <option value="">All lead sources</option>
            {SOURCES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
          <span className="text-xs text-[#72838a]">
            {sourceFilter ? `Filtered to ${sourceFilter}` : 'All active brand records'}
          </span>
        </div>
      </PanelMotion>

      <KpiCards
        brandName={activeBrand.name}
        currency={activeBrand.currency}
        intakesCount={filtered.intakes.length}
        contactsCount={filtered.contacts.length}
        openDealsCount={openDeals.length}
        openDealsTotals={openDealsTotals}
        overdueTasksCount={overdueTasks.length}
        pendingTasksCount={pendingTasks.length}
      />

      <div className="mb-6 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.7fr)_minmax(280px,1fr)]">
        <PipelineChart stages={activeBrand.stages} deals={filtered.deals} />

        <section className="rounded-[10px] border border-[#e4e9ea] bg-white">
          <div className="flex items-center justify-between border-b border-[#eff2f3] px-6 py-5">
            <h2 className="text-[15px] font-semibold text-[#172c32]">Follow-ups</h2>
            <Link href="/dashboard/tasks" className="rounded-[8px] border border-[#e4e9ea] px-3 py-1.5 text-xs font-semibold">
              View all
            </Link>
          </div>
          <div className="p-6">
            {pendingTasks.length ? (
              pendingTasks.slice(0, 5).map((task) => (
                <div key={task.id} className="flex items-center gap-3 border-b border-[#f0f3f4] py-3 last:border-b-0">
                  <input
                    type="checkbox"
                    checked={task.done}
                    onChange={() => toggleTaskDone(task.id)}
                    className="h-4 w-4 accent-[#196d5b]"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-medium text-[#172c32]">{task.name}</p>
                    <small className="text-[10px] text-[#8c999c]">{task.type}</small>
                  </div>
                  <span className="text-[10px] text-[#a17846]">{task.due?.replace('T', ' ') || 'No due date'}</span>
                </div>
              ))
            ) : (
              <p className="py-8 text-center text-xs text-[#72838a]">No pending tasks.</p>
            )}
          </div>
        </section>
      </div>

      <div className="mb-6 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.7fr)_minmax(280px,1fr)]">
        <section className="rounded-[10px] border border-[#e4e9ea] bg-white">
          <div className="flex items-center justify-between border-b border-[#eff2f3] px-6 py-5">
            <h2 className="text-[15px] font-semibold text-[#172c32]">Recent enquiries</h2>
            <Link href="/dashboard/leads" className="rounded-[8px] border border-[#e4e9ea] px-3 py-1.5 text-xs font-semibold">
              View leads
            </Link>
          </div>
          <div className="overflow-x-auto">
            {filtered.intakes.length ? (
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-[#fbfcfd] text-[10px] uppercase text-[#8a989d]">
                    <th className="px-6 py-3">Contact</th>
                    <th className="px-6 py-3">Source</th>
                    <th className="px-6 py-3">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.intakes.slice(0, 5).map((intake) => (
                    <tr key={intake.id} className="border-t border-[#edf1f2]">
                      <td className="px-6 py-4 font-medium">{intake.name}</td>
                      <td className="px-6 py-4 text-[#72838a]">{intake.source}</td>
                      <td className="px-6 py-4">
                        <StatusPill label={intake.status} tone={intake.status === 'Captured' ? 'green' : 'amber'} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p className="px-6 py-10 text-center text-xs text-[#72838a]">Ready for your first enquiry.</p>
            )}
          </div>
        </section>

        <section className="rounded-[10px] border border-[#e4e9ea] bg-white">
          <div className="flex items-center justify-between border-b border-[#eff2f3] px-6 py-5">
            <h2 className="text-[15px] font-semibold text-[#172c32]">Lead sources</h2>
            <Link href="/dashboard/reports" className="rounded-[8px] border border-[#e4e9ea] px-3 py-1.5 text-xs font-semibold">
              Reports
            </Link>
          </div>
          <div className="p-6">
            {sourceCounts.length ? (
              sourceCounts.map(([src, count]) => (
                <div key={src} className="mb-3 last:mb-0">
                  <div className="flex justify-between text-xs">
                    <span>{src}</span>
                    <b>{count}</b>
                  </div>
                  <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-[#edf2ef]">
                    <div className="h-full rounded-full bg-[#418f75]" style={{ width: `${(count / filtered.intakes.length) * 100}%` }} />
                  </div>
                </div>
              ))
            ) : (
              <p className="py-8 text-center text-xs text-[#72838a]">No intake yet.</p>
            )}
          </div>
        </section>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.7fr)_minmax(280px,1fr)]">
        <section className="rounded-[10px] border border-[#e4e9ea] bg-white">
          <div className="border-b border-[#eff2f3] px-6 py-5">
            <h2 className="text-[15px] font-semibold text-[#172c32]">Recent activity</h2>
          </div>
          <div className="p-6">
            {brandEvents.length ? (
              brandEvents.map((ev) => (
                <div key={ev.id} className="mb-4 flex items-start gap-3 last:mb-0">
                  <span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-[#a6c8b2]" />
                  <div>
                    <p className="text-xs text-[#172c32]">{ev.description}</p>
                    <span className="text-[10px] text-[#96a2a4]">{formatDate(ev.created, activeBrand.timezone)}</span>
                  </div>
                </div>
              ))
            ) : (
              <p className="py-6 text-center text-xs text-[#72838a]">No activity yet.</p>
            )}
          </div>
        </section>

        <ConnectionHealthPanel channels={bag.channels} />
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0e292b]/40 p-4">
          <form onSubmit={handleCaptureSubmit} className="w-full max-w-lg rounded-[13px] border border-[#dfe7e2] bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#e4e9ea] px-6 py-5">
              <h2 className="text-base font-semibold">Capture lead · {activeBrand.name}</h2>
              <button type="button" onClick={() => setModalOpen(false)} className="rounded-[6px] border px-2.5 py-1 text-xs">✕</button>
            </div>
            <div className="grid gap-4 p-6 text-xs">
              <label className="grid gap-1.5">
                Name
                <input value={leadName} onChange={(e) => setLeadName(e.target.value)} className="rounded-[7px] border border-[#dce3e4] px-3 py-2" />
              </label>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="grid gap-1.5">
                  Email
                  <input type="email" value={leadEmail} onChange={(e) => setLeadEmail(e.target.value)} className="rounded-[7px] border border-[#dce3e4] px-3 py-2" />
                </label>
                <label className="grid gap-1.5">
                  Phone
                  <input value={leadPhone} onChange={(e) => setLeadPhone(e.target.value)} className="rounded-[7px] border border-[#dce3e4] px-3 py-2" />
                </label>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="grid gap-1.5">
                  Source
                  <select value={leadSource} onChange={(e) => setLeadSource(e.target.value)} className="rounded-[7px] border border-[#dce3e4] px-3 py-2">
                    {SOURCES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </label>
                <label className="grid gap-1.5">
                  Interest
                  <input value={leadInterest} onChange={(e) => setLeadInterest(e.target.value)} className="rounded-[7px] border border-[#dce3e4] px-3 py-2" />
                </label>
              </div>
              <label className="grid gap-1.5">
                Enquiry
                <textarea value={leadMessage} onChange={(e) => setLeadMessage(e.target.value)} rows={3} className="rounded-[7px] border border-[#dce3e4] px-3 py-2" />
              </label>
              {formError && <p className="text-[#b84141]">{formError}</p>}
            </div>
            <div className="flex justify-end gap-2.5 border-t border-[#e4e9ea] px-6 py-4">
              <button type="button" onClick={() => setModalOpen(false)} className="rounded-[8px] border px-4 py-2 text-xs font-semibold">Cancel</button>
              <button type="submit" className="rounded-[8px] bg-[#196d5b] px-4 py-2 text-xs font-semibold text-white">Save lead</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
