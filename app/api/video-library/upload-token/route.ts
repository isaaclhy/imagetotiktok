import { generateClientTokenFromReadWriteToken } from '@vercel/blob/client';
import { NextRequest, NextResponse } from 'next/server';
import { normalizePhoneSlug } from '@/app/lib/video-library/phone';
import { isUploadAuthorized } from '@/app/lib/video-library/upload-auth';
import type { VideoVariant } from '@/app/lib/video-library/store';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const MAX_BYTES = 20 * 1024 * 1024;

function cleanFilename(value: string): string | null {
  const base = value.trim().split(/[/\\]/).pop() ?? '';
  if (!/^[A-Za-z0-9._-]+\.mp4$/i.test(base)) return null;
  return base;
}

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
    const filename = typeof body?.filename === 'string' ? cleanFilename(body.filename) : null;
    const series = typeof body?.series === 'string' ? body.series.trim() : '';
    const title = typeof body?.title === 'string' ? body.title.trim() : '';
    const variant = body?.variant === 'no-music' ? 'no-music' : body?.variant === 'music' ? 'music' : null;
    if (!filename || !series || !title || !variant) {
      return NextResponse.json(
        { error: 'filename, series, title, and variant (music or no-music) are required' },
        { status: 400 }
      );
    }
    const assignedPhone =
      typeof body?.assignedPhone === 'string' && body.assignedPhone.trim()
        ? normalizePhoneSlug(body.assignedPhone)
        : null;
    if (typeof body?.assignedPhone === 'string' && body.assignedPhone.trim() && !assignedPhone) {
      return NextResponse.json({ error: 'assignedPhone slug is invalid' }, { status: 400 });
    }

    const pathname = `library/${series}/${filename}`;
    const clientToken = await generateClientTokenFromReadWriteToken({
      token,
      pathname,
      allowedContentTypes: ['video/mp4'],
      maximumSizeInBytes: MAX_BYTES,
      addRandomSuffix: true,
    });

    return NextResponse.json({
      clientToken,
      pathname,
      metadata: {
        series,
        title,
        filename,
        caption: typeof body?.caption === 'string' ? body.caption : '',
        hashtags: typeof body?.hashtags === 'string' ? body.hashtags : '',
        variant: variant as VideoVariant,
        assignedPhone,
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Could not create an upload token';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
