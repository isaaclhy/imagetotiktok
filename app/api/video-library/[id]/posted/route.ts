import { NextRequest, NextResponse } from 'next/server';
import { isAppAuthed, unauthorizedAppResponse } from '@/app/lib/app-auth';
import { normalizePhoneSlug } from '@/app/lib/video-library/phone';
import { markVideoPosted } from '@/app/lib/video-library/store';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(request: NextRequest, context: RouteContext) {
  if (!isAppAuthed(request)) return unauthorizedAppResponse();
  const { id } = await context.params;
  try {
    const body = (await request.json().catch(() => null)) as { phone?: unknown } | null;
    const phone = normalizePhoneSlug(typeof body?.phone === 'string' ? body.phone : 'admin');
    if (!phone) {
      return NextResponse.json({ error: 'Phone slug is invalid' }, { status: 400 });
    }
    const video = await markVideoPosted(id, phone);
    if (!video) return NextResponse.json({ error: 'Video not found' }, { status: 404 });
    return NextResponse.json({ ok: true, video });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to mark video posted';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
