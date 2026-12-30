'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { CheckCircle2, ExternalLink, Link2, RefreshCw, Unplug, XCircle } from 'lucide-react';
import { useCrmStore } from '@/hooks/useCrmStore';
import { supabase } from '@/lib/supabase';

interface SocialConnection {
  id: string;
  platform: 'facebook' | 'instagram' | 'twitter';
  profile_url: string | null;
  external_account_id: string | null;
  external_account_name: string | null;
  status: 'pending' | 'connected' | 'error' | 'disconnected';
  updated_at: string;
}

export default function ConnectionsPage() {
  const searchParams = useSearchParams();
  const { activeBrand } = useCrmStore();

  const [userId, setUserId] = useState<string | null>(null);
  const [twitterConn, setTwitterConn] = useState<SocialConnection | null>(null);
  const [manualUrl, setManualUrl] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const twitterStatus = searchParams.get('twitter');

  useEffect(() => {
    if (twitterStatus === 'connected') {
      setNotice({ type: 'ok', text: 'X (Twitter) account connected successfully.' });
    } else if (twitterStatus === 'config_error') {
      setNotice({
        type: 'err',
        text: 'Missing X or Supabase server credentials in environment variables.',
      });
    } else if (twitterStatus === 'token_error') {
      setNotice({ type: 'err', text: 'Could not exchange X authorization code for a token.' });
    } else if (twitterStatus === 'error') {
      setNotice({ type: 'err', text: 'X connection was cancelled or failed verification.' });
    }
  }, [twitterStatus]);

  async function loadConnections() {
    setLoading(true);
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session?.user) {
        setLoading(false);
        return;
      }

      setUserId(session.user.id);

      const { data } = await supabase
        .from('social_connections')
        .select('id, platform, profile_url, external_account_id, external_account_name, status, updated_at')
        .eq('user_id', session.user.id)
        .eq('business_id', activeBrand.id || 'default')
        .eq('platform', 'twitter')
        .maybeSingle();

      if (data) {
        setTwitterConn(data as SocialConnection);
        setManualUrl(data.profile_url || '');
      } else {
        setTwitterConn(null);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadConnections();
  }, [activeBrand.id]);

  function handleConnectX() {
    if (!userId) return;
    const params = new URLSearchParams({
      userId,
      businessId: activeBrand.id || 'default',
    });
    window.location.href = `/api/auth/twitter?${params.toString()}`;
  }

  async function handleSaveUrl(e: React.FormEvent) {
    e.preventDefault();
    if (!userId) return;
    setSaving(true);
    setNotice(null);

    const { error } = await supabase.from('social_connections').upsert(
      {
        user_id: userId,
        business_id: activeBrand.id || 'default',
        platform: 'twitter',
        profile_url: manualUrl.trim() || null,
        status: twitterConn?.status === 'connected' ? 'connected' : 'pending',
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'user_id,business_id,platform' },
    );

    if (error) {
      setNotice({ type: 'err', text: error.message });
    } else {
      setNotice({ type: 'ok', text: 'X profile URL saved.' });
      await loadConnections();
    }
    setSaving(false);
  }

  async function handleDisconnectX() {
    if (!userId || !twitterConn) return;
    setSaving(true);
    setNotice(null);

    const { error } = await supabase
      .from('social_connections')
      .update({
        access_token: null,
        refresh_token: null,
        token_expires_at: null,
        status: 'disconnected',
        updated_at: new Date().toISOString(),
      })
      .eq('id', twitterConn.id);

    if (error) {
      setNotice({ type: 'err', text: error.message });
    } else {
      setNotice({ type: 'ok', text: 'X account disconnected.' });
      await loadConnections();
    }
    setSaving(false);
  }

  const isConnected = twitterConn?.status === 'connected';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-[-0.03em] text-[#172c32]">Connections</h1>
          <p className="mt-1 text-xs text-[#72838a] sm:text-sm">
            Connect social accounts for <strong className="text-[#172c32]">{activeBrand.name}</strong>.
          </p>
        </div>

        <button
          type="button"
          onClick={loadConnections}
          disabled={loading}
          className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-[8px] border border-[#e4e9ea] bg-white px-3 text-xs font-medium text-[#172c32] hover:bg-[#f6f8fa] disabled:opacity-60"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {notice && (
        <div
          className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-xs ${
            notice.type === 'ok'
              ? 'border-[#cde8d9] bg-[#eef8f2] text-[#196d5b]'
              : 'border-red-200 bg-red-50 text-red-700'
          }`}
        >
          {notice.type === 'ok' ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          ) : (
            <XCircle className="h-4 w-4 shrink-0" />
          )}
          <span>{notice.text}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* X (Twitter) live card */}
        <section className="rounded-2xl border border-[#e4e9ea] bg-white p-6 shadow-xs">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="grid h-10 w-10 place-items-center rounded-xl bg-[#121010] text-sm font-bold text-white">
                𝕏
              </div>
              <div>
                <h2 className="text-base font-semibold text-[#172c32]">X (Twitter)</h2>
                <p className="text-xs text-[#72838a]">OAuth 2.0 PKCE · User read access</p>
              </div>
            </div>

            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                isConnected
                  ? 'bg-[#eef8f2] text-[#196d5b]'
                  : twitterConn?.status === 'error'
                  ? 'bg-red-50 text-red-700'
                  : 'bg-[#f1f4f5] text-[#5c6f75]'
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  isConnected ? 'bg-[#196d5b]' : twitterConn?.status === 'error' ? 'bg-red-600' : 'bg-[#8a9ba1]'
                }`}
              />
              {loading ? 'Checking...' : isConnected ? 'Connected' : twitterConn?.status === 'pending' ? 'Pending OAuth' : 'Not connected'}
            </span>
          </div>

          {isConnected && twitterConn && (
            <div className="mt-5 rounded-xl border border-[#e4e9ea] bg-[#f8faf9] p-4 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="font-semibold text-[#172c32]">
                    {twitterConn.external_account_name || 'Connected X account'}
                  </div>
                  {twitterConn.external_account_id && (
                    <div className="mt-0.5 text-[11px] text-[#72838a]">
                      ID: {twitterConn.external_account_id}
                    </div>
                  )}
                </div>
                {twitterConn.profile_url && (
                  <a
                    href={twitterConn.profile_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-[#196d5b] hover:underline"
                  >
                    Open profile
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            </div>
          )}

          <form onSubmit={handleSaveUrl} className="mt-5 space-y-2">
            <label className="block text-xs font-medium text-[#4a5c62]">
              X profile URL
            </label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <div className="relative flex-1">
                <Link2 className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#8a9ba1]" />
                <input
                  type="url"
                  value={manualUrl}
                  onChange={(e) => setManualUrl(e.target.value)}
                  placeholder="https://x.com/yourhandle"
                  className="min-h-10 w-full rounded-[8px] border border-[#e4e9ea] bg-[#f8faf9] pl-9 pr-3 text-xs text-[#172c32] outline-none focus:border-[#196d5b] focus:bg-white"
                />
              </div>
              <button
                type="submit"
                disabled={saving || !userId}
                className="min-h-10 cursor-pointer rounded-[8px] border border-[#e4e9ea] bg-white px-4 text-xs font-semibold text-[#172c32] hover:bg-[#f6f8fa] disabled:opacity-60"
              >
                Save link
              </button>
            </div>
          </form>

          <div className="mt-5 flex flex-wrap items-center gap-2.5 border-t border-[#e4e9ea] pt-4">
            <button
              type="button"
              onClick={handleConnectX}
              disabled={!userId || saving}
              className="inline-flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-full bg-[#121010] px-5 text-xs font-semibold text-white transition-colors hover:bg-[#2a2727] disabled:opacity-60"
            >
              {isConnected ? 'Reconnect X' : 'Connect X'}
            </button>

            {isConnected && (
              <button
                type="button"
                onClick={handleDisconnectX}
                disabled={saving}
                className="inline-flex min-h-10 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-[#e4e9ea] px-4 text-xs font-semibold text-[#b42318] hover:bg-red-50 disabled:opacity-60"
              >
                <Unplug className="h-3.5 w-3.5" />
                Disconnect
              </button>
            )}
          </div>
        </section>

        {/* Placeholder card for Meta (Facebook & Instagram) */}
        <section className="rounded-2xl border border-dashed border-[#d6dfe1] bg-[#fafbfb] p-6">
          <h2 className="text-base font-semibold text-[#172c32]">Facebook &amp; Instagram</h2>
          <p className="mt-1.5 text-xs leading-relaxed text-[#72838a]">
            Meta OAuth and webhook sync are paused until your Meta Developer App credentials are configured.
          </p>
        </section>
      </div>
    </div>
  );
}
