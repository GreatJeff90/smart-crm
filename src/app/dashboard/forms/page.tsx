'use client';

import { useState } from 'react';
import { useCrmStore } from '@/hooks/useCrmStore';
import { SOCIAL_SOURCES } from '@/lib/constants';
import { StatusPill } from '@/components/ui/StatusPill';

export default function FormsPage() {
  const { activeBrand, bag, createForm, captureLead, showToast } = useCrmStore();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [interests, setInterests] = useState('');

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[10px] font-bold tracking-[1.7px] text-[#196d5b]">{activeBrand.name.toUpperCase()}</div>
          <h1 className="text-2xl font-semibold tracking-[-0.03em] sm:text-[27px]">Lead forms</h1>
        </div>
        <button type="button" onClick={() => setOpen(true)} className="min-h-10 rounded-[8px] bg-[#196d5b] px-4 text-xs font-semibold text-white">
          + New form
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {bag.forms.map((f) => (
          <article key={f.id} className="rounded-[10px] border border-[#e4e9ea] bg-white p-5">
            <div className="flex items-center justify-between">
              <StatusPill label="Draft" tone="amber" />
              <span className="text-xs text-[#72838a]">{bag.intakes.filter((i) => i.form_id === f.id).length} submissions</span>
            </div>
            <h2 className="mt-3 text-sm font-semibold">{f.name}</h2>
            <p className="mt-1 text-xs text-[#72838a]">{f.description || 'No description'}</p>
            <div className="mt-4 space-y-1.5 text-[11px] text-[#72838a]">
              {SOCIAL_SOURCES.map((p) => (
                <div key={p} className="truncate rounded bg-[#f6f8f9] px-2.5 py-1.5 font-mono">
                  /lead/{f.id}?utm_source={p.toLowerCase()}&amp;utm_medium=social
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={() => {
                captureLead({ name: `Test lead (${f.name})`, source: 'Website', interest: f.interests || f.name });
                showToast('Test enquiry captured.');
              }}
              className="mt-4 min-h-9 rounded-[8px] bg-[#196d5b] px-3.5 text-xs font-semibold text-white"
            >
              Submit test lead
            </button>
          </article>
        ))}
      </div>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0e292b]/40 p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              createForm({ name, description, interests });
              setName('');
              setDescription('');
              setInterests('');
              setOpen(false);
            }}
            className="w-full max-w-md rounded-[13px] border bg-white p-6 text-xs shadow-2xl"
          >
            <h2 className="mb-4 text-base font-semibold">New lead form</h2>
            <div className="space-y-3">
              <label className="grid gap-1">Title<input value={name} onChange={(e) => setName(e.target.value)} required className="rounded border px-3 py-2" /></label>
              <label className="grid gap-1">Description<textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={2} className="rounded border px-3 py-2" /></label>
              <label className="grid gap-1">Interests (comma-separated)<input value={interests} onChange={(e) => setInterests(e.target.value)} className="rounded border px-3 py-2" /></label>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" onClick={() => setOpen(false)} className="rounded border px-4 py-2 font-semibold">Cancel</button>
              <button type="submit" className="rounded bg-[#196d5b] px-4 py-2 font-semibold text-white">Save form</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
