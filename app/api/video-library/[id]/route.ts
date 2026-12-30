import { NextRequest, NextResponse } from 'next/server';
import { isAppAuthed, unauthorizedAppResponse } from '@/app/lib/app-auth';
import { deleteVideoLibraryItem, getVideoLibraryDoc } from '@/app/lib/video-library/store';
import { readLibraryVideoBytes, videoResponseHeaders } from '@/app/lib/video-library/serve';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(request: NextRequest, context: RouteContext) {
  if (!isAppAuthed(request)) return unauthorizedAppResponse();
  const { id } = await context.params;
  try {
    const doc = await getVideoLibraryDoc(id);
    if (!doc) {
      return NextResponse.json({ error: 'Video not found' }, { status: 404 });
    }

    const download = request.nextUrl.searchParams.get('download') === '1';
    const source = await readLibraryVideoBytes(doc, request.headers.get('range'), download);
    if ('error' in source) {
      return NextResponse.json(
        {
          error: source.error,
          ...(source.upstreamStatus ? { upstreamStatus: source.upstreamStatus } : {}),
        },
        { status: source.status }
      );
    }

    const headers = videoResponseHeaders(doc.filename, download, source);
    if (source.status === 416) {
      return new NextResponse(null, { status: 416, headers });
    }
    return new NextResponse(source.stream, { status: source.status, headers });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to load video';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  if (!isAppAuthed(request)) return unauthorizedAppResponse();
  const { id } = await context.params;
  try {
    const removed = await deleteVideoLibraryItem(id);
    if (!removed) return NextResponse.json({ error: 'Video not found' }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to delete video';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
