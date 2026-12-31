import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export async function POST(req: NextRequest) {
  const secret = process.env.WEBHOOK_SECRET;
  const authHeader = req.headers.get('x-webhook-secret');

  if (secret && authHeader !== secret) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceKey) {
    return NextResponse.json({ error: 'Missing Supabase server env vars' }, { status: 500 });
  }

  const body = await req.json().catch(() => null);
  if (!body) {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const {
    user_id,
    business_id = 'default',
    source = 'webhook',
    full_name = '',
    email = null,
    phone = null,
    campaign = null,
    notes = null,
    external_lead_id = null,
  } = body;

  if (!user_id) {
    return NextResponse.json({ error: 'Missing user_id' }, { status: 400 });
  }

  const supabase = createClient(supabaseUrl, serviceKey);

  // Dedupe by external_lead_id if provided
  if (external_lead_id) {
    const { data: existing } = await supabase
      .from('leads')
      .select('id')
      .eq('external_lead_id', external_lead_id)
      .maybeSingle();

    if (existing) {
      return NextResponse.json({ ok: true, deduped: true, id: existing.id });
    }
  }

  const { data, error } = await supabase
    .from('leads')
    .insert({
      user_id,
      business_id,
      source,
      full_name,
      email,
      phone,
      campaign,
      notes,
      external_lead_id,
      status: 'new',
      created_at: new Date().toISOString(),
    })
    .select('id')
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true, id: data.id });
}
