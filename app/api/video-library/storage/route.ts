import { NextRequest, NextResponse } from 'next/server';
import { isAppAuthed, unauthorizedAppResponse } from '@/app/lib/app-auth';
import { blobStorageUsage } from '@/app/lib/video-library/store';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function GET(request: NextRequest) {
  if (!isAppAuthed(request)) return unauthorizedAppResponse();
  try {
    const usage = await blobStorageUsage();
    return NextResponse.json(usage);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Could not read Blob storage use';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
