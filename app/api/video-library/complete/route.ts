import { head } from '@vercel/blob';
import { NextRequest, NextResponse } from 'next/server';
import { normalizePhoneSlug } from '@/app/lib/video-library/phone';
import { isUploadAuthorized } from '@/app/lib/video-library/upload-auth';
import { saveUploadedVideo, type VideoVariant } from '@/app/lib/video-library/store';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
  if (!isUploadAuthorized(request)) {
    return NextResponse.json({ error: 'Upload authorization required' }, { status: 401 });
  }
  const token = process.env.BLOB_READ_WRITE_TOKEN?.trim();
  if (!token) {
    return NextResponse.json({ error: 'Missing BLOB_READ_WRITE_TOKEN' }, { status: 500 });
  }

  try {
    const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
    const blobUrl = typeof body?.blobUrl === 'string' ? body.blobUrl.trim() : '';
    const blobPathname = typeof body?.blobPathname === 'string' ? body.blobPathname.trim() : '';
    const series = typeof body?.series === 'string' ? body.series.trim() : '';
    const title = typeof body?.title === 'string' ? body.title.trim() : '';
    const filename = typeof body?.filename === 'string' ? body.filename.trim() : '';
    const variant: VideoVariant | null =
      body?.variant === 'no-music' ? 'no-music' : body?.variant === 'music' ? 'music' : null;
    if (!blobUrl || !blobPathname || !series || !title || !filename || !variant) {
      return NextResponse.json({ error: 'Upload metadata is incomplete' }, { status: 400 });
    }
    if (!blobPathname.startsWith('library/')) {
      return NextResponse.json({ error: 'Unexpected blob pathname' }, { status: 400 });
    }

    const assignedPhone =
      typeof body?.assignedPhone === 'string' && body.assignedPhone.trim()
        ? normalizePhoneSlug(body.assignedPhone)
        : null;
    if (typeof body?.assignedPhone === 'string' && body.assignedPhone.trim() && !assignedPhone) {
      return NextResponse.json({ error: 'assignedPhone slug is invalid' }, { status: 400 });
    }

    const meta = await head(blobUrl, { token });
    const video = await saveUploadedVideo({
      series,
      title,
      filename,
      caption: typeof body?.caption === 'string' ? body.caption : '',
      hashtags: typeof body?.hashtags === 'string' ? body.hashtags : '',
      variant,
      assignedPhone,
      blobUrl: meta.url,
      blobPathname: meta.pathname,
      sizeBytes: meta.size,
    });
    return NextResponse.json({ ok: true, video });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Could not save the uploaded video';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
