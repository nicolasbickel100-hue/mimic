import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';
import { generateImages } from '@/lib/replicate';

export const runtime = 'nodejs';
export const maxDuration = 60;

/**
 * POST /api/duel/finish
 * Body: { duelId }
 * Closes the duel and generates images for the top 2 prompts.
 * Idempotent — calling twice won't re-generate.
 */
export async function POST(req: NextRequest) {
  try {
    const { duelId } = await req.json();
    if (!duelId) return NextResponse.json({ error: 'duelId required' }, { status: 400 });

    const db = supabaseAdmin();

    const { data: duel } = await db
      .from('duels')
      .select('id, status, puzzle_id')
      .eq('id', duelId)
      .single();
    if (!duel) return NextResponse.json({ error: 'duel not found' }, { status: 404 });

    if (duel.status !== 'complete') {
      await db.from('duels').update({ status: 'complete' }).eq('id', duelId);
    }

    // Fetch all submissions in this duel
    const { data: subs } = await db
      .from('submissions')
      .select('id, user_id, prompt, score, generated_image_url')
      .eq('duel_id', duelId)
      .order('score', { ascending: false });

    const needGen = (subs ?? []).slice(0, 2).filter((s) => !s.generated_image_url);
    if (needGen.length > 0) {
      const images = await generateImages(needGen.map((s) => s.prompt));
      await Promise.all(
        needGen.map((s, i) =>
          db.from('submissions').update({ generated_image_url: images[i] }).eq('id', s.id)
        )
      );
      needGen.forEach((s, i) => ((s as any).generated_image_url = images[i]));
    }

    // Refetch with final URLs + handles
    const { data: finalSubs } = await db
      .from('submissions')
      .select('id, prompt, score, generated_image_url, users(handle)')
      .eq('duel_id', duelId)
      .order('score', { ascending: false });

    const { data: puzzle } = await db
      .from('puzzles')
      .select('image_url, original_prompt')
      .eq('id', duel.puzzle_id)
      .single();

    return NextResponse.json({
      targetImageUrl: puzzle?.image_url,
      originalPrompt: puzzle?.original_prompt,
      submissions: (finalSubs ?? []).map((s) => {
        const u = Array.isArray(s.users) ? s.users[0] : s.users;
        return {
          id: s.id,
          prompt: s.prompt,
          score: s.score,
          imageUrl: s.generated_image_url,
          handle: u?.handle ?? 'anon',
        };
      }),
    });
  } catch (err: any) {
    console.error('[duel/finish]', err);
    return NextResponse.json({ error: err?.message ?? 'internal error' }, { status: 500 });
  }
}
