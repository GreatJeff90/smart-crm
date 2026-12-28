'use client';

import { useEffect, useState } from 'react';
import { useCrmStore } from '@/hooks/useCrmStore';
import { formatDate, toSlug } from '@/lib/format';
import { StatusPill } from '@/components/ui/StatusPill';
import { Brand } from '@/lib/types';

const CURRENCIES = ['NGN', 'USD', 'GBP', 'EUR', 'CAD', 'GHS', 'ZAR', 'KES', 'XOF', 'AUD'];
const AUTH_STATES = ['Login', 'Verify email', 'Reset password', 'MFA', 'Session expired'] as const;

export default function SettingsPage() {
  const {
    db,
    activeBrand,
    switchBrand,
    createBrand,
    updateBrand,
    archiveBrand,
    updateProfile,
    restoreBackupJson,
    showToast,
  } = useCrmStore();

  const [newName, setNewName] = useState('');
  const [newCurrency, setNewCurrency] = useState('NGN');
  const [newTimezone, setNewTimezone] = useState('Africa/Lagos');
  const [brandError, setBrandError] = useState('');

  const [editingBrand, setEditingBrand] = useState<Brand | null>(null);
  const [editError, setEditError] = useState('');

  const [profileName, setProfileName] = useState(db.profile.name);
  const [profileEmail, setProfileEmail] = useState(db.profile.email);
  const [mfaPref, setMfaPref] = useState(db.profile.mfaPreference);
  const [authPreview, setAuthPreview] = useState<(typeof AUTH_STATES)[number] | null>(null);

  const [restoreError, setRestoreError] = useState('');
  const [confirmRestore, setConfirmRestore] = useState(false);

  useEffect(() => {
    setProfileName(db.profile.name);
    setProfileEmail(db.profile.email);
    setMfaPref(db.profile.mfaPreference);
  }, [db.profile.name, db.profile.email, db.profile.mfaPreference]);

  const events = db.activity.filter((a) => a.business_id === activeBrand.id).slice(0, 20);

  function exportBackup() {
    const blob = new Blob([JSON.stringify(db, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `smart-crm-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast('Backup JSON exported.');
  }

  function handleSaveBrandEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editingBrand) return;
    setEditError('');
    const name = editingBrand.name.trim();
    if (!name) {
      setEditError('Brand name is required.');
      return;
    }
    const slug = toSlug(editingBrand.slug || name);
    if (db.businesses.some((b) => b.id !== editingBrand.id && b.slug === slug)) {
      setEditError('Another brand already uses that slug.');
      return;
    }
    try {
      new Intl.DateTimeFormat('en', { timeZone: editingBrand.timezone });
      new Intl.NumberFormat('en', { style: 'currency', currency: editingBrand.currency });
    } catch {
      setEditError('Enter a valid IANA timezone (e.g. Africa/Lagos) and currency.');
      return;
    }

    updateBrand(editingBrand.id, {
      name,
      slug,
      website: editingBrand.website.trim(),
      email: editingBrand.email.trim(),
      description: editingBrand.description.trim(),
      currency: editingBrand.currency,
      timezone: editingBrand.timezone.trim(),
      workingStart: editingBrand.workingStart,
      workingEnd: editingBrand.workingEnd,
      retention: String(editingBrand.retention || '365'),
      autoTask: editingBrand.autoTask,
    });
    setEditingBrand(null);
  }

  return (
    <div className="min-w-0">
      <div className="mb-6">
        <div className="text-[10px] font-bold tracking-[1.7px] text-[#196d5b]">
          {activeBrand.name.toUpperCase()}
        </div>
        <h1 className="text-2xl font-semibold tracking-[-0.03em] sm:text-[27px]">
          Settings & profile
        </h1>
        <p className="mt-1 text-xs text-[#72838a]">
          Manage owner profile preferences, brand workspaces, retention defaults, and backups.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <section className="min-w-0 rounded-[10px] border border-[#e4e9ea] bg-white p-4 text-xs sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-[#172c32]">Brand workspaces</h2>
            <StatusPill label={`${db.businesses.filter((b) => !b.archived).length}/10 active`} tone="green" />
          </div>

          <div className="mt-3 divide-y divide-[#edf1f2]">
            {db.businesses.map((b) => (
              <div
                key={b.id}
                className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <strong className="truncate text-[#172c32]">{b.name}</strong>
                    {b.id === activeBrand.id && <StatusPill label="Active" tone="green" />}
                    {b.archived && <StatusPill label="Archived" tone="gray" />}
                  </div>
                  <div className="mt-0.5 text-[11px] text-[#72838a]">
                    {b.currency} · {b.timezone} · {b.workingStart}–{b.workingEnd}
                  </div>
                </div>
                <div className="flex shrink-0 flex-wrap gap-1.5">
                  {!b.archived && b.id !== activeBrand.id && (
                    <button
                      type="button"
                      onClick={() => switchBrand(b.id)}
                      className="min-h-8 rounded-[6px] border border-[#e4e9ea] px-2.5 py-1 font-semibold hover:bg-[#f5faf8]"
                    >
                      Open
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setEditError('');
                      setEditingBrand({ ...b });
                    }}
                    className="min-h-8 rounded-[6px] border border-[#e4e9ea] px-2.5 py-1 font-semibold hover:bg-[#f5faf8]"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setBrandError('');
                      try {
                        archiveBrand(b.id, !b.archived);
                      } catch (ex) {
                        setBrandError(ex instanceof Error ? ex.message : 'Unable to archive brand.');
                      }
                    }}
                    className="min-h-8 rounded-[6px] border border-[#e4e9ea] px-2.5 py-1 font-semibold hover:bg-[#f5faf8]"
                  >
                    {b.archived ? 'Restore' : 'Archive'}
                  </button>
                </div>
              </div>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              setBrandError('');
              try {
                createBrand(newName, newCurrency, newTimezone.trim() || 'Africa/Lagos');
                setNewName('');
              } catch (ex) {
                setBrandError(ex instanceof Error ? ex.message : 'Unable to create brand.');
              }
            }}
            className="mt-4 grid grid-cols-1 gap-2 border-t border-[#edf1f2] pt-4 sm:grid-cols-[minmax(0,1fr)_88px_auto]"
          >
            <input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="New brand name"
              className="min-h-10 min-w-0 rounded-[7px] border border-[#dce3e4] px-3"
            />
            <select
              value={newCurrency}
              onChange={(e) => setNewCurrency(e.target.value)}
              aria-label="New brand currency"
              className="min-h-10 rounded-[7px] border border-[#dce3e4] px-2"
            >
              {CURRENCIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <button
              type="submit"
              className="min-h-10 rounded-[8px] bg-[#196d5b] px-4 font-semibold text-white hover:bg-[#115343]"
            >
              Create brand
            </button>
            <input
              value={newTimezone}
              onChange={(e) => setNewTimezone(e.target.value)}
              placeholder="Timezone (e.g. Africa/Lagos)"
              className="min-h-9 rounded-[7px] border border-[#dce3e4] px-3 text-[11px] sm:col-span-3"
            />
          </form>
          {brandError && <p className="mt-2 text-[#b94343]">{brandError}</p>}
        </section>

        <div className="min-w-0 space-y-5">
          <section className="rounded-[10px] border border-[#e4e9ea] bg-white p-4 text-xs sm:p-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-[#172c32]">Owner profile & auth</h2>
              <StatusPill label="Single owner MVP" tone="amber" />
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                updateProfile(profileName, profileEmail, mfaPref);
              }}
              className="mt-3 space-y-3"
            >
              <label className="grid gap-1 text-[#597078]">
                Full name
                <input
                  value={profileName}
                  onChange={(e) => setProfileName(e.target.value)}
                  required
                  className="min-h-10 rounded-[7px] border border-[#dce3e4] px-3 text-[#172c32]"
                />
              </label>
              <label className="grid gap-1 text-[#597078]">
                Email address
                <input
                  type="email"
                  value={profileEmail}
                  onChange={(e) => setProfileEmail(e.target.value)}
                  placeholder="owner@example.com"
                  className="min-h-10 rounded-[7px] border border-[#dce3e4] px-3 text-[#172c32]"
                />
              </label>
              <label className="flex items-center gap-2 text-[#172c32]">
                <input
                  type="checkbox"
                  checked={mfaPref}
                  onChange={(e) => setMfaPref(e.target.checked)}
                  className="h-4 w-4 accent-[#196d5b]"
                />
                Require MFA before production launch
              </label>

              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="submit"
                  className="min-h-10 rounded-[8px] bg-[#196d5b] px-4 font-semibold text-white hover:bg-[#115343]"
                >
                  Save profile
                </button>
                <button
                  type="button"
                  onClick={() => setAuthPreview('Login')}
                  className="min-h-10 rounded-[8px] border border-[#e4e9ea] px-3.5 font-semibold hover:bg-[#f5faf8]"
                >
                  Auth state previews
                </button>
              </div>
            </form>
          </section>

          <section className="rounded-[10px] border border-[#e4e9ea] bg-white p-4 text-xs sm:p-5">
            <h2 className="text-sm font-semibold text-[#172c32]">Data, retention & backup</h2>
            <p className="mt-1.5 text-[#72838a]">
              Local browser storage is unencrypted. Active brand retention: <strong>{activeBrand.retention} days</strong>.
            </p>

            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={exportBackup}
                className="min-h-10 rounded-[8px] bg-[#196d5b] px-4 font-semibold text-white hover:bg-[#115343]"
              >
                Export full backup
              </button>
              <label className="flex min-h-10 cursor-pointer items-center rounded-[8px] border border-[#e4e9ea] px-4 font-semibold hover:bg-[#f5faf8]">
                Restore JSON backup
                <input
                  type="file"
                  accept=".json,application/json"
                  className="hidden"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    e.target.value = '';
                    if (!file) return;
                    setRestoreError('');
                    if (!confirmRestore) {
                      setRestoreError('Tick the confirmation box below before restoring a backup.');
                      return;
                    }
                    try {
                      restoreBackupJson(await file.text());
                      setConfirmRestore(false);
                    } catch (ex) {
                      setRestoreError(ex instanceof Error ? ex.message : 'Invalid backup file.');
                    }
                  }}
                />
              </label>
            </div>

            <label className="mt-3 flex items-center gap-2 text-[#72838a]">
              <input
                type="checkbox"
                checked={confirmRestore}
                onChange={(e) => setConfirmRestore(e.target.checked)}
                className="h-4 w-4 accent-[#196d5b]"
              />
              I understand restoring replaces all local brand data
            </label>
            {restoreError && <p className="mt-2 text-[#b94343]">{restoreError}</p>}

            <div className="mt-4 flex items-center justify-between border-t border-[#edf1f2] pt-4">
              <span>Auto follow-up task on new lead</span>
              <button
                type="button"
                onClick={() => updateBrand(activeBrand.id, { autoTask: !activeBrand.autoTask })}
                className="rounded-[6px] border border-[#e4e9ea] px-2 py-1"
              >
                <StatusPill
                  label={activeBrand.autoTask ? 'Enabled' : 'Off'}
                  tone={activeBrand.autoTask ? 'green' : 'gray'}
                />
              </button>
            </div>
          </section>
        </div>
      </div>

      <section className="mt-5 rounded-[10px] border border-[#e4e9ea] bg-white p-4 text-xs sm:p-5">
        <h2 className="text-sm font-semibold text-[#172c32]">Brand audit log</h2>
        <div className="mt-3 divide-y divide-[#f0f3f4]">
          {events.length ? (
            events.map((ev) => (
              <div key={ev.id} className="flex flex-col gap-1 py-2.5 sm:flex-row sm:items-center sm:justify-between">
                <span className="text-[#172c32]">{ev.description}</span>
                <span className="text-[10px] text-[#96a2a4]">
                  {formatDate(ev.created, activeBrand.timezone)}
                </span>
              </div>
            ))
          ) : (
            <p className="py-4 text-[#72838a]">No audit events recorded for this brand yet.</p>
          )}
        </div>
      </section>

      {editingBrand && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0e292b]/45 p-4"
        >
          <form
            onSubmit={handleSaveBrandEdit}
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-[13px] border border-[#dfe7e2] bg-white p-5 text-xs shadow-2xl sm:p-6"
          >
            <div className="flex items-center justify-between border-b border-[#e4e9ea] pb-3">
              <h2 className="text-base font-semibold text-[#172c32]">Edit brand workspace</h2>
              <button
                type="button"
                onClick={() => setEditingBrand(null)}
                className="rounded border border-[#e4e9ea] px-2.5 py-1 font-semibold"
              >
                ✕
              </button>
            </div>
            <div className="mt-4 space-y-3">
              <label className="grid gap-1 text-[#597078]">
                Brand name
                <input
                  value={editingBrand.name}
                  onChange={(e) => setEditingBrand({ ...editingBrand, name: e.target.value })}
                  required
                  className="min-h-10 rounded border border-[#dce3e4] px-3 text-[#172c32]"
                />
              </label>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="grid gap-1 text-[#597078]">
                  Slug
                  <input
                    value={editingBrand.slug}
                    onChange={(e) => setEditingBrand({ ...editingBrand, slug: e.target.value })}
                    className="min-h-10 rounded border border-[#dce3e4] px-3 text-[#172c32]"
                  />
                </label>
                <label className="grid gap-1 text-[#597078]">
                  Currency
                  <select
                    value={editingBrand.currency}
                    onChange={(e) => setEditingBrand({ ...editingBrand, currency: e.target.value })}
                    className="min-h-10 rounded border border-[#dce3e4] px-3 text-[#172c32]"
                  >
                    {CURRENCIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </label>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="grid gap-1 text-[#597078]">
                  IANA Timezone
                  <input
                    value={editingBrand.timezone}
                    onChange={(e) => setEditingBrand({ ...editingBrand, timezone: e.target.value })}
                    className="min-h-10 rounded border border-[#dce3e4] px-3 text-[#172c32]"
                  />
                </label>
                <label className="grid gap-1 text-[#597078]">
                  Retention (days)
                  <input
                    type="number"
                    min="1"
                    max="36500"
                    value={editingBrand.retention}
                    onChange={(e) => setEditingBrand({ ...editingBrand, retention: e.target.value })}
                    className="min-h-10 rounded border border-[#dce3e4] px-3 text-[#172c32]"
                  />
                </label>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <label className="grid gap-1 text-[#597078]">
                  Work start
                  <input
                    type="time"
                    value={editingBrand.workingStart}
                    onChange={(e) => setEditingBrand({ ...editingBrand, workingStart: e.target.value })}
                    className="min-h-10 rounded border border-[#dce3e4] px-3 text-[#172c32]"
                  />
                </label>
                <label className="grid gap-1 text-[#597078]">
                  Work end
                  <input
                    type="time"
                    value={editingBrand.workingEnd}
                    onChange={(e) => setEditingBrand({ ...editingBrand, workingEnd: e.target.value })}
                    className="min-h-10 rounded border border-[#dce3e4] px-3 text-[#172c32]"
                  />
                </label>
              </div>
              <label className="grid gap-1 text-[#597078]">
                Contact email
                <input
                  type="email"
                  value={editingBrand.email}
                  onChange={(e) => setEditingBrand({ ...editingBrand, email: e.target.value })}
                  className="min-h-10 rounded border border-[#dce3e4] px-3 text-[#172c32]"
                />
              </label>
              <label className="grid gap-1 text-[#597078]">
                Website
                <input
                  type="url"
                  value={editingBrand.website}
                  onChange={(e) => setEditingBrand({ ...editingBrand, website: e.target.value })}
                  placeholder="https://..."
                  className="min-h-10 rounded border border-[#dce3e4] px-3 text-[#172c32]"
                />
              </label>
              <label className="grid gap-1 text-[#597078]">
                Description
                <textarea
                  rows={2}
                  value={editingBrand.description}
                  onChange={(e) => setEditingBrand({ ...editingBrand, description: e.target.value })}
                  className="rounded border border-[#dce3e4] px-3 py-2 text-[#172c32]"
                />
              </label>
              {editError && <p className="text-[#b94343]">{editError}</p>}
            </div>
            <div className="mt-5 flex justify-end gap-2 border-t border-[#e4e9ea] pt-4">
              <button
                type="button"
                onClick={() => setEditingBrand(null)}
                className="min-h-10 rounded-[8px] border border-[#e4e9ea] px-4 font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="min-h-10 rounded-[8px] bg-[#196d5b] px-4 font-semibold text-white hover:bg-[#115343]"
              >
                Save brand
              </button>
            </div>
          </form>
        </div>
      )}

      {authPreview && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0e292b]/45 p-4"
        >
          <div className="w-full max-w-md rounded-[13px] border border-[#dfe7e2] bg-white p-5 text-xs shadow-2xl sm:p-6">
            <div className="flex items-center justify-between border-b border-[#e4e9ea] pb-3">
              <h2 className="text-base font-semibold text-[#172c32]">Authentication states preview</h2>
              <button
                type="button"
                onClick={() => setAuthPreview(null)}
                className="rounded border border-[#e4e9ea] px-2.5 py-1 font-semibold"
              >
                ✕
              </button>
            </div>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {AUTH_STATES.map((state) => (
                <button
                  key={state}
                  type="button"
                  onClick={() => setAuthPreview(state)}
                  className={`rounded-[6px] px-2.5 py-1.5 text-[11px] font-semibold ${
                    authPreview === state ? 'bg-[#dcece3] text-[#185b48]' : 'border border-[#e4e9ea]'
                  }`}
                >
                  {state}
                </button>
              ))}
            </div>
            <div className="mt-4 rounded-[8px] border border-[#e4e9ea] bg-[#f6f9f7] p-4">
              <div className="font-semibold text-[#172c32]">{authPreview}</div>
              <p className="mt-1.5 text-[#72838a]">
                {authPreview === 'Login' && 'Private single-owner login; public sign-up is disabled.'}
                {authPreview === 'Verify email' && 'Server sends a one-time verification link before activation.'}
                {authPreview === 'Reset password' && 'Password reset requests are rate-limited on the backend.'}
                {authPreview === 'MFA' && 'TOTP/authenticator verification is required before production.'}
                {authPreview === 'Session expired' && 'Browser session ended; server-held social capture continues.'}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
