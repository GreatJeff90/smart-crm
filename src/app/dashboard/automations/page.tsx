'use client';

import { useState } from 'react';
import { useCrmStore } from '@/hooks/useCrmStore';
import { StatusPill } from '@/components/ui/StatusPill';

export default function AutomationsPage() {
  const { activeBrand, bag, createAutomation, toggleAutomation } = useCrmStore();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [trigger, setTrigger] = useState<'intake.created' | 'stage.changed'>('intake.created');
  const [action, setAction] = useState<'create_task' | 'add_tag'>('create_task');
  const [value, setValue] = useState('');

  const rules = bag.automations.filter((r) => r.action !== 'draft_email');

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[10px] font-bold tracking-[1.7px] text-[#196d5b]">{activeBrand.name.toUpperCase()}</div>
          <h1 className="text-2xl font-semibold tracking-[-0.03em] sm:text-[27px]">Automations</h1>
        </div>
        <button type="button" onClick={() => setOpen(true)} className="min-h-10 rounded-[8px] bg-[#196d5b] px-4 text-xs font-semibold text-white">
          + Add rule
        </button>
      </div>

      <div className="mb-6 rounded-[10px] border border-[#e4e9ea] bg-white p-5 text-xs">
        <div className="flex items-center justify-between">
          <strong>Default follow-up task</strong>
          <StatusPill label={activeBrand.autoTask ? 'Enabled' : 'Off'} tone={activeBrand.autoTask ? 'green' : 'gray'} />
        </div>
        <p className="mt-2 text-[#72838a]">
          Working hours: {activeBrand.workingStart}–{activeBrand.workingEnd} ({activeBrand.timezone}). Outbound marketing sequences and automatic social replies are outside MVP.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {rules.map((r) => (
          <article key={r.id} className="rounded-[10px] border border-[#e4e9ea] bg-white p-5 text-xs">
            <StatusPill label={r.enabled ? 'Enabled' : 'Paused'} tone={r.enabled ? 'green' : 'gray'} />
            <h2 className="mt-3 text-sm font-semibold">{r.name}</h2>
            <p className="mt-1 text-[#72838a]">{r.trigger} → {r.action} {r.value ? `(${r.value})` : ''}</p>
            <button
              type="button"
              onClick={() => toggleAutomation(r.id)}
              className="mt-4 rounded border border-[#e4e9ea] px-3 py-1.5 font-semibold"
            >
              {r.enabled ? 'Pause' : 'Enable'}
            </button>
          </article>
        ))}
      </div>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0e292b]/40 p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              createAutomation({ name, trigger, action, value, enabled: true });
              setName('');
              setValue('');
              setOpen(false);
            }}
            className="w-full max-w-md rounded-[13px] border bg-white p-6 text-xs shadow-2xl"
          >
            <h2 className="mb-4 text-base font-semibold">New rule</h2>
            <div className="space-y-3">
              <label className="grid gap-1">Rule name<input value={name} onChange={(e) => setName(e.target.value)} required className="rounded border px-3 py-2" /></label>
              <label className="grid gap-1">Trigger
                <select value={trigger} onChange={(e) => setTrigger(e.target.value as 'intake.created' | 'stage.changed')} className="rounded border px-3 py-2">
                  <option value="intake.created">New lead intake</option>
                  <option value="stage.changed">Stage changed</option>
                </select>
              </label>
              <label className="grid gap-1">Action
                <select value={action} onChange={(e) => setAction(e.target.value as 'create_task' | 'add_tag')} className="rounded border px-3 py-2">
                  <option value="create_task">Create follow-up task</option>
                  <option value="add_tag">Add contact tag</option>
                </select>
              </label>
              <label className="grid gap-1">Task title or tag<input value={value} onChange={(e) => setValue(e.target.value)} className="rounded border px-3 py-2" /></label>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" onClick={() => setOpen(false)} className="rounded border px-4 py-2 font-semibold">Cancel</button>
              <button type="submit" className="rounded bg-[#196d5b] px-4 py-2 font-semibold text-white">Save</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
