'use client';

import { useState } from 'react';
import { useCrmStore } from '@/hooks/useCrmStore';
import { formatMoney, isTerminalStage } from '@/lib/format';
import { StatusPill } from '@/components/ui/StatusPill';

export default function PipelinePage() {
  const { activeBrand, bag, createDeal, moveDealStage, updateStages } = useCrmStore();
  const [view, setView] = useState<'Kanban' | 'List'>('Kanban');
  const [newOpen, setNewOpen] = useState(false);
  const [stageOpen, setStageOpen] = useState(false);
  const [lostDealId, setLostDealId] = useState<string | null>(null);
  const [lostReason, setLostReason] = useState('');
  const [title, setTitle] = useState('');
  const [value, setValue] = useState('');
  const [contactId, setContactId] = useState('');
  const [stageDraft, setStageDraft] = useState(activeBrand.stages.filter((s) => s !== 'Won' && s !== 'Lost').join(', '));
  const [err, setErr] = useState('');

  const openDeals = bag.deals.filter((d) => !isTerminalStage(d.stage));

  function handleStageSelect(dealId: string, nextStage: string) {
    if (nextStage === 'Lost') {
      setLostDealId(dealId);
      setLostReason('');
      return;
    }
    try {
      moveDealStage(dealId, nextStage);
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Unable to move stage.');
    }
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[10px] font-bold tracking-[1.7px] text-[#196d5b]">{activeBrand.name.toUpperCase()}</div>
          <h1 className="text-2xl font-semibold tracking-[-0.03em] sm:text-[27px]">Sales pipeline</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setStageDraft(activeBrand.stages.filter((s) => s !== 'Won' && s !== 'Lost').join(', '));
              setStageOpen(true);
            }}
            className="min-h-10 rounded-[8px] border border-[#e4e9ea] bg-white px-3.5 text-xs font-semibold"
          >
            Edit stages
          </button>
          <button
            type="button"
            onClick={() => setNewOpen(true)}
            className="min-h-10 rounded-[8px] bg-[#196d5b] px-4 text-xs font-semibold text-white"
          >
            + Opportunity
          </button>
        </div>
      </div>

      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex rounded-[8px] border border-[#e4e9ea] bg-white p-1">
          {(['Kanban', 'List'] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setView(mode)}
              className={`rounded-[6px] px-3.5 py-1.5 text-xs font-semibold ${
                view === mode ? 'bg-[#dcece3] text-[#185b48]' : 'text-[#72838a]'
              }`}
            >
              {mode}
            </button>
          ))}
        </div>
        <span className="text-xs text-[#72838a]">{openDeals.length} open opportunities</span>
      </div>

      {err && <p className="mb-3 text-xs text-[#b94343]">{err}</p>}

      {view === 'Kanban' ? (
        <div className="flex gap-4 overflow-x-auto pb-4">
          {activeBrand.stages.map((stage) => {
            const deals = bag.deals.filter((d) => d.stage === stage);
            return (
              <section key={stage} className="w-[260px] shrink-0 rounded-[9px] bg-[#eef2f3] p-3.5">
                <div className="mb-3 flex items-center justify-between text-xs font-semibold">
                  <span>{stage}</span>
                  <StatusPill label={String(deals.length)} tone="gray" />
                </div>
                <div className="space-y-2.5">
                  {deals.map((d) => {
                    const c = bag.contacts.find((x) => x.id === d.contact_id);
                    return (
                      <article key={d.id} className="rounded-[8px] border border-[#e4e9ea] bg-white p-3.5 text-xs">
                        <h3 className="font-semibold text-[#172c32]">{d.name}</h3>
                        <p className="mt-1.5 text-sm font-semibold text-[#196d5b]">{formatMoney(d.value, d.currency)}</p>
                        <p className="mt-1 text-[11px] text-[#72838a]">{c?.name || 'No linked contact'}</p>
                        <select
                          aria-label={`Stage for ${d.name}`}
                          value={d.stage}
                          onChange={(e) => handleStageSelect(d.id, e.target.value)}
                          className="mt-3 min-h-9 w-full rounded border border-[#dce3e4] px-2 text-[11px]"
                        >
                          {activeBrand.stages.map((s) => <option key={s} value={s}>{s}</option>)}
                        </select>
                      </article>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      ) : (
        <section className="overflow-x-auto rounded-[10px] border border-[#e4e9ea] bg-white">
          <table className="w-full min-w-[600px] text-left text-xs">
            <thead>
              <tr className="bg-[#fbfcfd] text-[10px] uppercase text-[#8a989d]">
                <th className="px-5 py-3">Opportunity</th>
                <th className="px-5 py-3">Amount</th>
                <th className="px-5 py-3">Stage</th>
              </tr>
            </thead>
            <tbody>
              {bag.deals.map((d) => (
                <tr key={d.id} className="border-t border-[#edf1f2]">
                  <td className="px-5 py-3.5 font-medium">{d.name}</td>
                  <td className="px-5 py-3.5">{formatMoney(d.value, d.currency)}</td>
                  <td className="px-5 py-3.5">
                    <select
                      value={d.stage}
                      onChange={(e) => handleStageSelect(d.id, e.target.value)}
                      className="rounded border border-[#dce3e4] px-2.5 py-1.5 text-xs"
                    >
                      {activeBrand.stages.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      {newOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0e292b]/40 p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setErr('');
              try {
                createDeal({ name: title, value, contact_id: contactId });
                setTitle('');
                setValue('');
                setNewOpen(false);
              } catch (ex) {
                setErr(ex instanceof Error ? ex.message : 'Error creating opportunity.');
              }
            }}
            className="w-full max-w-md rounded-[13px] border bg-white p-6 text-xs shadow-2xl"
          >
            <h2 className="mb-4 text-base font-semibold">New opportunity</h2>
            <div className="space-y-3">
              <label className="grid gap-1">Title<input value={title} onChange={(e) => setTitle(e.target.value)} required className="rounded border px-3 py-2" /></label>
              <label className="grid gap-1">Amount ({activeBrand.currency})<input type="number" min="0" step="0.01" value={value} onChange={(e) => setValue(e.target.value)} className="rounded border px-3 py-2" /></label>
              <label className="grid gap-1">Contact
                <select value={contactId} onChange={(e) => setContactId(e.target.value)} className="rounded border px-3 py-2">
                  <option value="">No contact linked</option>
                  {bag.contacts.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </label>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" onClick={() => setNewOpen(false)} className="rounded border px-4 py-2 font-semibold">Cancel</button>
              <button type="submit" className="rounded bg-[#196d5b] px-4 py-2 font-semibold text-white">Create</button>
            </div>
          </form>
        </div>
      )}

      {lostDealId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0e292b]/40 p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              try {
                moveDealStage(lostDealId, 'Lost', lostReason);
                setLostDealId(null);
              } catch (ex) {
                setErr(ex instanceof Error ? ex.message : 'Lost reason required.');
              }
            }}
            className="w-full max-w-md rounded-[13px] border bg-white p-6 text-xs shadow-2xl"
          >
            <h2 className="mb-2 text-base font-semibold">Close as Lost</h2>
            <p className="mb-3 text-[#72838a]">A lost reason is required before closing.</p>
            <input value={lostReason} onChange={(e) => setLostReason(e.target.value)} required placeholder="e.g. Budget / timing" className="w-full rounded border px-3 py-2" />
            <div className="mt-4 flex justify-end gap-2">
              <button type="button" onClick={() => setLostDealId(null)} className="rounded border px-4 py-2 font-semibold">Cancel</button>
              <button type="submit" className="rounded bg-[#196d5b] px-4 py-2 font-semibold text-white">Confirm Lost</button>
            </div>
          </form>
        </div>
      )}

      {stageOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0e292b]/40 p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setErr('');
              try {
                updateStages(stageDraft.split(','));
                setStageOpen(false);
              } catch (ex) {
                setErr(ex instanceof Error ? ex.message : 'Invalid stages.');
              }
            }}
            className="w-full max-w-md rounded-[13px] border bg-white p-6 text-xs shadow-2xl"
          >
            <h2 className="mb-2 text-base font-semibold">Edit pipeline stages</h2>
            <p className="mb-3 text-[#72838a]">Comma-separated stages before Won and Lost.</p>
            <input value={stageDraft} onChange={(e) => setStageDraft(e.target.value)} className="w-full rounded border px-3 py-2" />
            <div className="mt-4 flex justify-end gap-2">
              <button type="button" onClick={() => setStageOpen(false)} className="rounded border px-4 py-2 font-semibold">Cancel</button>
              <button type="submit" className="rounded bg-[#196d5b] px-4 py-2 font-semibold text-white">Save stages</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
