import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export async function GET(req: NextRequest) {
  const appUrl =
    process.env.NEXT_PUBLIC_APP_URL || 'https://smartcrm.godfredgodwinconsults.com';
  const clientId = process.env.X_CLIENT_ID;
  const clientSecret = process.env.X_CLIENT_SECRET;
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  const code = req.nextUrl.searchParams.get('code');
  const state = req.nextUrl.searchParams.get('state');
  const error = req.nextUrl.searchParams.get('error');

  const storedVerifier = req.cookies.get('x_code_verifier')?.value;
  const storedState = req.cookies.get('x_oauth_state')?.value;

  if (error || !code || !state || !storedVerifier || state !== storedState) {
    return NextResponse.redirect(`${appUrl}/dashboard/connections?twitter=error`);
  }

  let userId = '';
  let businessId = 'default';
  try {
    const decoded = JSON.parse(Buffer.from(state, 'base64url').toString('utf8'));
    userId = decoded.userId || '';
    businessId = decoded.businessId || 'default';
  } catch {
    return NextResponse.redirect(`${appUrl}/dashboard/connections?twitter=error`);
  }

  if (!clientId || !clientSecret || !supabaseUrl || !serviceKey || !userId) {
    return NextResponse.redirect(`${appUrl}/dashboard/connections?twitter=config_error`);
  }

  const redirectUri = `${appUrl}/api/auth/twitter/callback`;
  const basicAuth = Buffer.from(`${clientId}:${clientSecret}`).toString('base64');

  const tokenRes = await fetch('https://api.x.com/2/oauth2/token', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      Authorization: `Basic ${basicAuth}`,
    },
    body: new URLSearchParams({
      code,
      grant_type: 'authorization_code',
      redirect_uri: redirectUri,
      code_verifier: storedVerifier,
    }),
  });

  if (!tokenRes.ok) {
    return NextResponse.redirect(`${appUrl}/dashboard/connections?twitter=token_error`);
  }

  const tokenData = await tokenRes.json();
  const accessToken: string = tokenData.access_token;
  const refreshToken: string | null = tokenData.refresh_token || null;
  const expiresIn: number | null = tokenData.expires_in || null;

  const meRes = await fetch('https://api.x.com/2/users/me', {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  let accountId: string | null = null;
  let accountName: string | null = null;
  let profileUrl: string | null = null;

  if (meRes.ok) {
    const meJson = await meRes.json();
    const u = meJson?.data;
    if (u) {
      accountId = u.id || null;
      accountName = u.username ? `@${u.username}` : u.name || null;
      profileUrl = u.username ? `https://x.com/${u.username}` : null;
    }
  }

  const supabase = createClient(supabaseUrl, serviceKey);
  await supabase.from('social_connections').upsert(
    {
      user_id: userId,
      business_id: businessId,
      platform: 'twitter',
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

  const res = NextResponse.redirect(`${appUrl}/dashboard/connections?twitter=connected`);
  res.cookies.delete('x_code_verifier');
  res.cookies.delete('x_oauth_state');
  return res;
}
