'use client';

import { useMemo, useState } from 'react';
import { useCrmStore } from '@/hooks/useCrmStore';
import { SOURCES } from '@/lib/constants';
import { initials } from '@/lib/format';
import { StatusPill } from '@/components/ui/StatusPill';
import { ConsentState, Contact, Priority } from '@/lib/types';

function csvCell(v: unknown) {
  let s = String(v ?? '');
  if (/^[\s]*[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replaceAll('"', '""')}"`;
}

export default function ContactsPage() {
  const {
    activeBrand,
    bag,
    searchQuery,
    setSearchQuery,
    createContact,
    updateContact,
    deleteContact,
    bulkTagContacts,
    showToast,
  } = useCrmStore();

  const [source, setSource] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [bulkTag, setBulkTag] = useState('');
  const [addOpen, setAddOpen] = useState(false);
  const [activeContact, setActiveContact] = useState<Contact | null>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [company, setCompany] = useState('');
  const [priority, setPriority] = useState<Priority>('Normal');
  const [consent, setConsent] = useState<ConsentState>('Not recorded');
  const [notes, setNotes] = useState('');
  const [err, setErr] = useState('');

  const rows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return bag.contacts.filter((c) => {
      if (source && c.source !== source && c.last_source !== source) return false;
      if (!q) return true;
      return [c.name, c.email, c.phone, c.company, c.tags].join(' ').toLowerCase().includes(q);
    });
  }, [bag.contacts, searchQuery, source]);

  function exportCsv() {
    const cols = ['id', 'name', 'email', 'phone', 'company', 'source', 'priority', 'tags', 'consent'];
    const lines = [
      cols.join(','),
      ...rows.map((r) => cols.map((k) => csvCell(r[k as keyof Contact])).join(',')),
    ];
    const blob = new Blob([lines.join('\r\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeBrand.slug}-contacts.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast('Contacts CSV exported.');
  }

  function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setErr('');
    try {
      createContact({ name, email, phone, company, source: source || 'Manual', priority, consent, notes });
      setName('');
      setEmail('');
      setPhone('');
      setCompany('');
      setNotes('');
      setAddOpen(false);
    } catch (ex) {
      setErr(ex instanceof Error ? ex.message : 'Unable to save contact.');
    }
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[10px] font-bold tracking-[1.7px] text-[#196d5b]">{activeBrand.name.toUpperCase()}</div>
          <h1 className="text-2xl font-semibold tracking-[-0.03em] sm:text-[27px]">Contacts</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={exportCsv} className="min-h-10 rounded-[8px] border border-[#e4e9ea] bg-white px-3.5 text-xs font-semibold">
            Export CSV
          </button>
          <button type="button" onClick={() => setAddOpen(true)} className="min-h-10 rounded-[8px] bg-[#196d5b] px-4 text-xs font-semibold text-white">
            + Add contact
          </button>
        </div>
      </div>

      <div className="mb-4 flex flex-wrap gap-2.5">
        <input
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search name, email, phone, company"
          className="min-h-10 min-w-0 flex-1 rounded-[7px] border border-[#dce3e4] bg-white px-3 text-xs sm:max-w-xs"
        />
        <select
          value={source}
          onChange={(e) => setSource(e.target.value)}
          aria-label="Filter source"
          className="min-h-10 rounded-[7px] border border-[#dce3e4] bg-white px-3 text-xs"
        >
          <option value="">All sources</option>
          {SOURCES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      {selectedIds.length > 0 && (
        <div className="mb-4 flex flex-wrap items-center gap-2 rounded-[8px] border border-[#dfebdf] bg-[#f2f7f2] px-4 py-2.5 text-xs">
          <span className="font-semibold">{selectedIds.length} selected</span>
          <input
            value={bulkTag}
            onChange={(e) => setBulkTag(e.target.value)}
            placeholder="Tag name"
            className="min-h-9 rounded border border-[#dce3e4] bg-white px-2.5"
          />
          <button
            type="button"
            onClick={() => {
              bulkTagContacts(selectedIds, bulkTag);
              setBulkTag('');
              setSelectedIds([]);
            }}
            className="min-h-9 rounded bg-[#196d5b] px-3 font-semibold text-white"
          >
            Apply tag
          </button>
        </div>
      )}

      <section className="overflow-x-auto rounded-[10px] border border-[#e4e9ea] bg-white">
        {rows.length ? (
          <table className="w-full min-w-[680px] text-left text-xs">
            <thead>
              <tr className="bg-[#fbfcfd] text-[10px] uppercase text-[#8a989d]">
                <th className="px-4 py-3">Pick</th>
                <th className="px-4 py-3">Contact</th>
                <th className="px-4 py-3">Source</th>
                <th className="px-4 py-3">Priority</th>
                <th className="px-4 py-3">Tags</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody>
              {rows.map((c) => (
                <tr key={c.id} className="border-t border-[#edf1f2]">
                  <td className="px-4 py-3.5">
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(c.id)}
                      onChange={(e) =>
                        setSelectedIds((prev) =>
                          e.target.checked ? [...prev, c.id] : prev.filter((id) => id !== c.id),
                        )
                      }
                      className="h-4 w-4 accent-[#196d5b]"
                    />
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-2.5">
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#eaf0f5] text-[10px] font-semibold text-[#607884]">
                        {initials(c.name)}
                      </span>
                      <div>
                        <div className="font-medium text-[#172c32]">{c.name}</div>
                        <div className="text-[11px] text-[#72838a]">{c.email || c.phone || c.company || '—'}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-[#72838a]">{c.source || 'Manual'}</td>
                  <td className="px-4 py-3.5">
                    <StatusPill label={c.priority || 'Normal'} tone={c.priority === 'High' ? 'amber' : 'gray'} />
                  </td>
                  <td className="px-4 py-3.5 text-[#72838a]">{c.tags || '—'}</td>
                  <td className="px-4 py-3.5">
                    <button
                      type="button"
                      onClick={() => setActiveContact(c)}
                      className="rounded border border-[#e4e9ea] px-2.5 py-1 text-[11px] font-semibold"
                    >
                      Open
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="px-6 py-12 text-center text-xs text-[#72838a]">No contacts in this brand yet.</p>
        )}
      </section>

      {addOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0e292b]/40 p-4">
          <form onSubmit={handleAdd} className="w-full max-w-lg rounded-[13px] border bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b px-6 py-4">
              <h2 className="text-base font-semibold">Add contact</h2>
              <button type="button" onClick={() => setAddOpen(false)} className="rounded border px-2 py-1 text-xs">✕</button>
            </div>
            <div className="grid gap-3 p-6 text-xs">
              <label className="grid gap-1">Name<input value={name} onChange={(e) => setName(e.target.value)} className="rounded border px-3 py-2" /></label>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="grid gap-1">Email<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="rounded border px-3 py-2" /></label>
                <label className="grid gap-1">Phone<input value={phone} onChange={(e) => setPhone(e.target.value)} className="rounded border px-3 py-2" /></label>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <label className="grid gap-1">Company<input value={company} onChange={(e) => setCompany(e.target.value)} className="rounded border px-3 py-2" /></label>
                <label className="grid gap-1">Priority<select value={priority} onChange={(e) => setPriority(e.target.value as Priority)} className="rounded border px-3 py-2"><option>Normal</option><option>High</option><option>Low</option></select></label>
                <label className="grid gap-1">Consent<select value={consent} onChange={(e) => setConsent(e.target.value as ConsentState)} className="rounded border px-3 py-2"><option>Not recorded</option><option>Opted in</option><option>Opted out</option></select></label>
              </div>
              <label className="grid gap-1">Notes<textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} className="rounded border px-3 py-2" /></label>
              {err && <p className="text-[#b94343]">{err}</p>}
            </div>
            <div className="flex justify-end gap-2 border-t px-6 py-4">
              <button type="button" onClick={() => setAddOpen(false)} className="rounded border px-4 py-2 text-xs font-semibold">Cancel</button>
              <button type="submit" className="rounded bg-[#196d5b] px-4 py-2 text-xs font-semibold text-white">Save</button>
            </div>
          </form>
        </div>
      )}

      {activeContact && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0e292b]/40 p-4">
          <div className="w-full max-w-lg rounded-[13px] border bg-white p-6 text-xs shadow-2xl">
            <div className="flex items-center justify-between border-b pb-3">
              <h2 className="text-base font-semibold">{activeContact.name}</h2>
              <button type="button" onClick={() => setActiveContact(null)} className="rounded border px-2 py-1">✕</button>
            </div>
            <div className="mt-4 space-y-2 text-[#72838a]">
              <p>Email: <strong className="text-[#172c32]">{activeContact.email || '—'}</strong></p>
              <p>Phone: <strong className="text-[#172c32]">{activeContact.phone || '—'}</strong></p>
              <p>Consent: <strong className="text-[#172c32]">{activeContact.consent || 'Not recorded'}</strong></p>
              <p className="whitespace-pre-wrap text-[#172c32]">{activeContact.notes || 'No notes.'}</p>
            </div>
            <div className="mt-5 flex flex-wrap justify-between gap-2 border-t pt-4">
              <button
                type="button"
                onClick={() => {
                  deleteContact(activeContact.id);
                  setActiveContact(null);
                }}
                className="rounded border border-[#e4e9ea] px-3 py-2 font-semibold text-[#b94343]"
              >
                Delete
              </button>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    updateContact(activeContact.id, { priority: 'High' });
                    setActiveContact(null);
                  }}
                  className="rounded border px-3 py-2 font-semibold"
                >
                  Mark High priority
                </button>
                <button type="button" onClick={() => setActiveContact(null)} className="rounded bg-[#196d5b] px-4 py-2 font-semibold text-white">
                  Done
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
