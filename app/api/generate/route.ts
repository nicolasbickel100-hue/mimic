import { NextRequest, NextResponse } from 'next/server';
import { generateImage } from '@/lib/replicate';

export const runtime = 'nodejs';
export const maxDuration = 60;

/**
 * POST /api/generate
 * Body: { prompt: string }
 * Returns: { imageUrl }
 *
 * Thin wrapper around Replicate for ad-hoc image generation. Costs ~$0.003 per call.
 * Currently ungated — in production you'd gate this behind Pro or rate-limit by user.
 */
export async function POST(req: NextRequest) {
  try {
    const { prompt } = await req.json();
    if (typeof prompt !== 'string' || !prompt.trim()) {
      return NextResponse.json({ error: 'prompt required' }, { status: 400 });
    }
    const url = await generateImage(prompt);
    return NextResponse.json({ imageUrl: url });
  } catch (err: any) {
    console.error('[generate]', err);
    return NextResponse.json({ error: err?.message ?? 'internal error' }, { status: 500 });
  }
}
