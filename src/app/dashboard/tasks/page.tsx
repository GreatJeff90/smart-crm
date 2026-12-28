'use client';

import { useState } from 'react';
import { useCrmStore } from '@/hooks/useCrmStore';
import { brandDay, isTaskOverdue } from '@/lib/format';
import { TaskType } from '@/lib/types';

const FILTERS = ['Open', 'Overdue', 'Today', 'Upcoming', 'Completed', 'All'] as const;

export default function TasksPage() {
  const { activeBrand, bag, createTask, toggleTaskDone, snoozeTask } = useCrmStore();
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('Open');
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [type, setType] = useState<TaskType>('Follow-up');
  const [due, setDue] = useState('');

  const today = brandDay(activeBrand.timezone);
  const tasks = bag.tasks
    .filter((t) => {
      if (filter === 'All') return true;
      if (filter === 'Completed') return t.done;
      if (t.done) return false;
      if (filter === 'Overdue') return isTaskOverdue(t, activeBrand.timezone);
      if (filter === 'Today') return t.due?.slice(0, 10) === today;
      if (filter === 'Upcoming') return (t.due?.slice(0, 10) || '') > today;
      return true;
    })
    .sort((a, b) => (a.due || '9999').localeCompare(b.due || '9999'));

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[10px] font-bold tracking-[1.7px] text-[#196d5b]">{activeBrand.name.toUpperCase()}</div>
          <h1 className="text-2xl font-semibold tracking-[-0.03em] sm:text-[27px]">Tasks & follow-ups</h1>
        </div>
        <button type="button" onClick={() => setOpen(true)} className="min-h-10 rounded-[8px] bg-[#196d5b] px-4 text-xs font-semibold text-white">
          + Add task
        </button>
      </div>

      <div className="mb-4 flex gap-1 overflow-x-auto rounded-[8px] border border-[#e4e9ea] bg-white p-1">
        {FILTERS.map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            className={`shrink-0 rounded-[6px] px-3 py-1.5 text-xs font-semibold ${
              filter === f ? 'bg-[#dcece3] text-[#185b48]' : 'text-[#72838a]'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      <section className="rounded-[10px] border border-[#e4e9ea] bg-white p-4 sm:p-6">
        {tasks.length ? (
          tasks.map((t) => {
            const overdue = isTaskOverdue(t, activeBrand.timezone);
            return (
              <div key={t.id} className="flex flex-wrap items-center gap-3 border-b border-[#f0f3f4] py-3.5 last:border-b-0">
                <input type="checkbox" checked={t.done} onChange={() => toggleTaskDone(t.id)} className="h-4 w-4 accent-[#196d5b]" />
                <div className="min-w-0 flex-1">
                  <p className={`text-xs font-medium ${t.done ? 'line-through text-[#72838a]' : 'text-[#172c32]'}`}>{t.name}</p>
                  <small className="text-[10px] text-[#8c999c]">{t.type}</small>
                </div>
                <span className={`text-[11px] ${overdue ? 'text-[#b94343]' : 'text-[#72838a]'}`}>
                  {t.due?.replace('T', ' ') || 'No due date'}
                </span>
                {!t.done && (
                  <button
                    type="button"
                    onClick={() => snoozeTask(t.id, `${today}T${activeBrand.workingEnd || '17:00'}`)}
                    className="rounded border border-[#e4e9ea] px-2.5 py-1 text-[11px] font-semibold"
                  >
                    Snooze
                  </button>
                )}
              </div>
            );
          })
        ) : (
          <p className="py-10 text-center text-xs text-[#72838a]">No tasks in this view.</p>
        )}
      </section>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0e292b]/40 p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              createTask({ name, type, due });
              setName('');
              setDue('');
              setOpen(false);
            }}
            className="w-full max-w-md rounded-[13px] border bg-white p-6 text-xs shadow-2xl"
          >
            <h2 className="mb-4 text-base font-semibold">New task</h2>
            <div className="space-y-3">
              <label className="grid gap-1">Title<input value={name} onChange={(e) => setName(e.target.value)} required className="rounded border px-3 py-2" /></label>
              <label className="grid gap-1">Type
                <select value={type} onChange={(e) => setType(e.target.value as TaskType)} className="rounded border px-3 py-2">
                  <option>Follow-up</option><option>Call</option><option>Email</option><option>Social reply</option><option>Meeting</option>
                </select>
              </label>
              <label className="grid gap-1">Due date/time<input type="datetime-local" value={due} onChange={(e) => setDue(e.target.value)} className="rounded border px-3 py-2" /></label>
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
