import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export async function GET(req: NextRequest) {
  const appUrl =
    process.env.NEXT_PUBLIC_APP_URL || 'https://smartcrm.godfredgodwinconsults.com';
  const clientKey = process.env.TIKTOK_CLIENT_KEY;
  const clientSecret = process.env.TIKTOK_CLIENT_SECRET;
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  const code = req.nextUrl.searchParams.get('code');
  const state = req.nextUrl.searchParams.get('state');
  const error = req.nextUrl.searchParams.get('error');

  const storedState = req.cookies.get('tiktok_oauth_state')?.value;

  if (error || !code || !state || !storedState || state !== storedState) {
    return NextResponse.redirect(`${appUrl}/dashboard/connections?tiktok=error`);
  }

  let userId = '';
  let businessId = 'default';
  try {
    const decoded = JSON.parse(Buffer.from(state, 'base64url').toString('utf8'));
    userId = decoded.userId || '';
    businessId = decoded.businessId || 'default';
  } catch {
    return NextResponse.redirect(`${appUrl}/dashboard/connections?tiktok=error`);
  }

  if (!clientKey || !clientSecret || !supabaseUrl || !serviceKey || !userId) {
    return NextResponse.redirect(`${appUrl}/dashboard/connections?tiktok=config_error`);
  }

  const redirectUri = `${appUrl}/api/auth/tiktok/callback`;

  const tokenRes = await fetch('https://open.tiktokapis.com/v2/oauth/token/', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({
      client_key: clientKey,
      client_secret: clientSecret,
      code,
      grant_type: 'authorization_code',
      redirect_uri: redirectUri,
    }),
  });

  if (!tokenRes.ok) {
    return NextResponse.redirect(`${appUrl}/dashboard/connections?tiktok=token_error`);
  }

  const tokenData = await tokenRes.json();
  const accessToken: string | undefined = tokenData.access_token;
  const refreshToken: string | null = tokenData.refresh_token || null;
  const expiresIn: number | null = tokenData.expires_in || null;
  const openId: string | null = tokenData.open_id || null;

  if (!accessToken) {
    return NextResponse.redirect(`${appUrl}/dashboard/connections?tiktok=token_error`);
  }

  let accountId: string | null = openId;
  let accountName: string | null = null;
  let profileUrl: string | null = null;

  try {
    const meRes = await fetch(
      'https://open.tiktokapis.com/v2/user/info/?fields=open_id,display_name,username',
      {
        headers: { Authorization: `Bearer ${accessToken}` },
      },
    );

    if (meRes.ok) {
      const meJson = await meRes.json();
      const u = meJson?.data?.user;
      if (u) {
        accountId = u.open_id || openId;
        accountName = u.username ? `@${u.username}` : u.display_name || null;
        profileUrl = u.username ? `https://www.tiktok.com/@${u.username}` : null;
      }
    }
  } catch {
    // Keep token upsert working even if optional user info lookup fails
  }

  const supabase = createClient(supabaseUrl, serviceKey);
  await supabase.from('social_connections').upsert(
    {
      user_id: userId,
      business_id: businessId,
      platform: 'tiktok',
      profile_url: profileUrl,
      external_account_id: accountId,
      external_account_name: accountName,
      access_token: accessToken,
      refresh_token: refreshToken,
      token_expires_at: expiresIn
        ? new Date(Date.now() + expiresIn * 1000).toISOString()
        : null,
      status: 'connected',
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'user_id,business_id,platform' },
  );

  const res = NextResponse.redirect(`${appUrl}/dashboard/connections?tiktok=connected`);
  res.cookies.delete('tiktok_oauth_state');
  return res;
}
