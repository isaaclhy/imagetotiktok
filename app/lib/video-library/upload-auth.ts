import { timingSafeEqual } from 'crypto';
import { NextRequest } from 'next/server';
import { isAppAuthed } from '@/app/lib/app-auth';

export const VIDEO_LIBRARY_UPLOAD_SECRET_ENV = 'VIDEO_LIBRARY_UPLOAD_SECRET';

function secretsEqual(left: string, right: string): boolean {
  const a = Buffer.from(left);
  const b = Buffer.from(right);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export function readUploadSecret(): string | null {
  const secret = process.env.VIDEO_LIBRARY_UPLOAD_SECRET?.trim();
  return secret || null;
}

export function isUploadAuthorized(request: NextRequest): boolean {
  if (isAppAuthed(request)) return true;
  const secret = readUploadSecret();
  if (!secret) return false;
  const header = request.headers.get('authorization') ?? '';
  const token = header.toLowerCase().startsWith('bearer ') ? header.slice(7).trim() : '';
  return Boolean(token) && secretsEqual(token, secret);
}
