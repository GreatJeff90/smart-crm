'use client';

import { useState } from 'react';
import { useCrmStore } from '@/hooks/useCrmStore';
import { SOCIAL_SOURCES } from '@/lib/constants';
import { StatusPill } from '@/components/ui/StatusPill';

const META: Record<string, { route: string; dep: string }> = {
  Facebook: { route: 'Meta lead ads', dep: 'Page/ad-account permissions & webhooks' },
  Instagram: { route: 'Meta lead ads', dep: 'Eligible ad account; messaging later' },
  TikTok: { route: 'Instant Forms', dep: 'Ads Manager assets & API approval' },
  LinkedIn: { route: 'Lead Sync', dep: 'Vetted access required; forms fallback' },
  X: { route: 'Tagged form links', dep: 'API enquiries separately assessed' },
};

export default function ConnectionsPage() {
  const { activeBrand, bag, saveChannelPlan } = useCrmStore();
  const [editing, setEditing] = useState<string | null>(null);
  const [asset, setAsset] = useState('');
  const [formId, setFormId] = useState('');
  const [status, setStatus] = useState('Not connected');
  const [err, setErr] = useState('');

  function openPlan(platform: string) {
    const existing = bag.channels.find((c) => c.name === platform);
    setEditing(platform);
    setAsset(existing?.asset || '');
    setFormId(existing?.form_id || '');
    setStatus(existing?.status || 'Not connected');
    setErr('');
  }

  return (
    <div>
      <div className="mb-6">
        <div className="text-[10px] font-bold tracking-[1.7px] text-[#196d5b]">{activeBrand.name.toUpperCase()}</div>
        <h1 className="text-2xl font-semibold tracking-[-0.03em] sm:text-[27px]">Social connections</h1>
      </div>

      <div className="mb-6 rounded-[8px] border border-[#f1e4c9] bg-[#fff9ed] px-4 py-3 text-xs text-[#8f651c]">
        Native OAuth and webhooks are backend deliverables. Save asset mappings here as planning references—never store passwords or tokens.
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {SOCIAL_SOURCES.map((platform) => {
          const existing = bag.channels.find((c) => c.name === platform);
          return (
            <article key={platform} className="rounded-[10px] border border-[#e4e9ea] bg-white p-5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-semibold">{platform}</h2>
                <StatusPill label={existing?.status || 'Not connected'} tone="gray" />
              </div>
              <p className="mt-2 text-xs font-medium text-[#172c32]">{META[platform].route}</p>
              <p className="mt-1 text-xs text-[#72838a]">{META[platform].dep}</p>
              <p className="mt-3 text-[11px] text-[#72838a]">Asset: {existing?.asset || 'Not configured'}</p>
              <button
                type="button"
                onClick={() => openPlan(platform)}
                className="mt-4 min-h-9 rounded-[8px] border border-[#e4e9ea] px-3.5 text-xs font-semibold hover:bg-[#f5faf8]"
              >
                Configure mapping
              </button>
            </article>
          );
        })}
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0e292b]/40 p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setErr('');
              try {
                saveChannelPlan({
                  name: editing,
                  asset: asset.trim(),
                  form_id: formId.trim(),
                  capability: META[editing].route,
                  status,
                });
                setEditing(null);
              } catch (ex) {
                setErr(ex instanceof Error ? ex.message : 'Unable to save plan.');
              }
            }}
            className="w-full max-w-md rounded-[13px] border bg-white p-6 text-xs shadow-2xl"
          >
            <h2 className="mb-4 text-base font-semibold">{editing} mapping plan</h2>
            <div className="space-y-3">
              <label className="grid gap-1">Asset ID<input value={asset} onChange={(e) => setAsset(e.target.value)} className="rounded border px-3 py-2" /></label>
              <label className="grid gap-1">Form ID<input value={formId} onChange={(e) => setFormId(e.target.value)} className="rounded border px-3 py-2" /></label>
              <label className="grid gap-1">Status
                <select value={status} onChange={(e) => setStatus(e.target.value)} className="rounded border px-3 py-2">
                  <option>Not connected</option>
                  <option>Awaiting approval</option>
                  <option>Unavailable</option>
                  <option>Disconnected</option>
                  <option>Expired</option>
                  <option>Degraded</option>
                </select>
              </label>
              {err && <p className="text-[#b94343]">{err}</p>}
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" onClick={() => setEditing(null)} className="rounded border px-4 py-2 font-semibold">Cancel</button>
              <button type="submit" className="rounded bg-[#196d5b] px-4 py-2 font-semibold text-white">Save</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
