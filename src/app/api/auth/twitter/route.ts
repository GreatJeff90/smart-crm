import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';

function base64Url(buffer: Buffer) {
  return buffer
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

export async function GET(req: NextRequest) {
  const clientId = process.env.X_CLIENT_ID;
  const appUrl =
    process.env.NEXT_PUBLIC_APP_URL || 'https://smartcrm.godfredgodwinconsults.com';

  if (!clientId) {
    return NextResponse.json({ error: 'Missing X_CLIENT_ID' }, { status: 500 });
  }

  const userId = req.nextUrl.searchParams.get('userId') || '';
  const businessId = req.nextUrl.searchParams.get('businessId') || 'default';
  const redirectUri = `${appUrl}/api/auth/twitter/callback`;

  const codeVerifier = base64Url(crypto.randomBytes(32));
  const codeChallenge = base64Url(
    crypto.createHash('sha256').update(codeVerifier).digest(),
  );
  const state = base64Url(
    Buffer.from(JSON.stringify({ userId, businessId, n: crypto.randomBytes(8).toString('hex') })),
  );

  const authUrl = new URL('https://x.com/i/oauth2/authorize');
  authUrl.searchParams.set('response_type', 'code');
  authUrl.searchParams.set('client_id', clientId);
  authUrl.searchParams.set('redirect_uri', redirectUri);
  authUrl.searchParams.set('scope', 'tweet.read users.read offline.access');
  authUrl.searchParams.set('state', state);
  authUrl.searchParams.set('code_challenge', codeChallenge);
  authUrl.searchParams.set('code_challenge_method', 'S256');

  const res = NextResponse.redirect(authUrl.toString());
  res.cookies.set('x_code_verifier', codeVerifier, {
    httpOnly: true,
    secure: appUrl.startsWith('https://'),
    sameSite: 'lax',
    path: '/',
    maxAge: 600,
  });
  res.cookies.set('x_oauth_state', state, {
    httpOnly: true,
    secure: appUrl.startsWith('https://'),
    sameSite: 'lax',
    path: '/',
    maxAge: 600,
  });

  return res;
}
