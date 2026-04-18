import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';

export const runtime = 'nodejs';

const DUEL_DURATION_SECONDS = 120; // 2-minute rounds

/**
 * POST /api/duel/start
 * Body: { duelId: string }
 * Starts the duel: sets status=active and ends_at = now + 2min.
 */
export async function POST(req: NextRequest) {
  try {
    const { duelId } = await req.json();
    if (!duelId) return NextResponse.json({ error: 'duelId required' }, { status: 400 });

    const db = supabaseAdmin();
    const endsAt = new Date(Date.now() + DUEL_DURATION_SECONDS * 1000).toISOString();
    const { error } = await db
      .from('duels')
      .update({ status: 'active', ends_at: endsAt })
      .eq('id', duelId)
      .eq('status', 'waiting'); // only start if currently waiting
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    return NextResponse.json({ ok: true, endsAt });
  } catch (err: any) {
    console.error('[duel/start]', err);
    return NextResponse.json({ error: err?.message ?? 'internal error' }, { status: 500 });
  }
}
