import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';
import { generateImage } from '@/lib/replicate';

export const runtime = 'nodejs';
export const maxDuration = 60;

/**
 * POST /api/daily/reveal
 * Body: { submissionId: string, pro: boolean }
 * Returns: { originalPrompt, targetImageUrl, yourImageUrl? }
 *
 * Pro users get their prompt re-generated into an image (~$0.003 per reveal).
 * Free users get the original prompt + target image only.
 */
export async function POST(req: NextRequest) {
  try {
    const { submissionId, pro } = await req.json();
    if (!submissionId) return NextResponse.json({ error: 'submissionId required' }, { status: 400 });

    const db = supabaseAdmin();
    const { data: sub } = await db
      .from('submissions')
      .select('id, prompt, generated_image_url, puzzles(original_prompt, image_url)')
      .eq('id', submissionId)
      .single();
    if (!sub) return NextResponse.json({ error: 'submission not found' }, { status: 404 });

    const puzzle = Array.isArray(sub.puzzles) ? sub.puzzles[0] : sub.puzzles;

    let yourImageUrl: string | undefined = sub.generated_image_url ?? undefined;
    if (pro && !yourImageUrl) {
      yourImageUrl = await generateImage(sub.prompt);
      await db.from('submissions').update({ generated_image_url: yourImageUrl }).eq('id', submissionId);
    }

    return NextResponse.json({
      originalPrompt: puzzle?.original_prompt,
      targetImageUrl: puzzle?.image_url,
      yourImageUrl,
    });
  } catch (err: any) {
    console.error('[daily/reveal]', err);
    return NextResponse.json({ error: err?.message ?? 'internal error' }, { status: 500 });
  }
}
