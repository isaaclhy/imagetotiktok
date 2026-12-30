import { NextRequest, NextResponse } from 'next/server';
import { isAppAuthed, unauthorizedAppResponse } from '@/app/lib/app-auth';
import { normalizePhoneSlug } from '@/app/lib/video-library/phone';
import {
  claimPhoneQueue,
  ensureBinaryBatch,
  ensureCartoonOriginals,
  ensurePhotoRevision,
  ensureQuizOrientationBatch,
  ensureTemplate9YesStake,
  listPostedVideos,
  listVideoLibrary,
} from '@/app/lib/video-library/store';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
export const maxDuration = 60;

/** Saved library videos. Requires the same site password cookie as the rest of the app. */
export async function GET(request: NextRequest) {
  if (!isAppAuthed(request)) return unauthorizedAppResponse();
  try {
    await ensureCartoonOriginals();
    await ensureBinaryBatch();
    await ensurePhotoRevision();
    await ensureQuizOrientationBatch();
    await ensureTemplate9YesStake();

    const phoneRaw = request.nextUrl.searchParams.get('phone');
    if (phoneRaw) {
      const phone = normalizePhoneSlug(phoneRaw);
      if (!phone) return NextResponse.json({ error: 'Phone slug is invalid' }, { status: 400 });
      const videos = await claimPhoneQueue(phone);
      return NextResponse.json({ phone, videos });
    }

    const videos = await listVideoLibrary();
    const posted = await listPostedVideos();
    return NextResponse.json({ videos, posted });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to load the video library';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
