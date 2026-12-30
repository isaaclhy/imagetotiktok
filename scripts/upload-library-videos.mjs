#!/usr/bin/env node
/**
 * Bulk-upload pre-rendered MP4s into the video library.
 *
 *   VIDEO_LIBRARY_UPLOAD_SECRET=... node scripts/upload-library-videos.mjs \
 *     --base https://imagetotiktok.vercel.app \
 *     --dir ./out \
 *     --manifest ./out/manifest.json
 *
 * manifest.json:
 * [
 *   {
 *     "file": "blob-couple-01-music.mp4",
 *     "series": "blob-couple",
 *     "title": "Blob couple 01",
 *     "caption": "optional caption",
 *     "hashtags": "#couple #quiz",
 *     "variant": "music",
 *     "assignedPhone": "phone-1"
 *   }
 * ]
 */
import { put } from '@vercel/blob/client';
import fs from 'fs/promises';
import path from 'path';

function arg(name, fallback = '') {
  const index = process.argv.indexOf(name);
  if (index === -1) return fallback;
  return process.argv[index + 1] ?? fallback;
}

const base = (arg('--base') || process.env.VIDEO_LIBRARY_BASE_URL || 'https://imagetotiktok.vercel.app').replace(
  /\/$/,
  ''
);
const dir = arg('--dir');
const manifestPath = arg('--manifest');
const secret = process.env.VIDEO_LIBRARY_UPLOAD_SECRET?.trim();

if (!dir || !manifestPath) {
  console.error('Usage: node scripts/upload-library-videos.mjs --dir <folder> --manifest <file> [--base <url>]');
  process.exit(1);
}
if (!secret) {
  console.error('Set VIDEO_LIBRARY_UPLOAD_SECRET');
  process.exit(1);
}

const manifest = JSON.parse(await fs.readFile(manifestPath, 'utf8'));
if (!Array.isArray(manifest)) {
  console.error('Manifest must be a JSON array');
  process.exit(1);
}

for (const item of manifest) {
  const filename = item.file || item.filename;
  if (!filename || !item.series || !item.title || (item.variant !== 'music' && item.variant !== 'no-music')) {
    throw new Error(`Invalid manifest row: ${JSON.stringify(item)}`);
  }
  const filePath = path.join(dir, filename);
  const bytes = await fs.readFile(filePath);
  const tokenRes = await fetch(`${base}/api/video-library/upload-token`, {
    method: 'POST',
    headers: {
      authorization: `Bearer ${secret}`,
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      filename,
      series: item.series,
      title: item.title,
      caption: item.caption ?? '',
      hashtags: item.hashtags ?? '',
      variant: item.variant,
      assignedPhone: item.assignedPhone ?? '',
    }),
  });
  const tokenBody = await tokenRes.json();
  if (!tokenRes.ok) {
    throw new Error(tokenBody.error || `Could not create upload token for ${filename}`);
  }

  const blob = await put(tokenBody.pathname, bytes, {
    access: 'public',
    token: tokenBody.clientToken,
    contentType: 'video/mp4',
    addRandomSuffix: true,
  });

  const completeRes = await fetch(`${base}/api/video-library/complete`, {
    method: 'POST',
    headers: {
      authorization: `Bearer ${secret}`,
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      ...tokenBody.metadata,
      blobUrl: blob.url,
      blobPathname: blob.pathname,
    }),
  });
  const completeBody = await completeRes.json();
  if (!completeRes.ok) {
    throw new Error(completeBody.error || `Could not save ${filename}`);
  }
  console.log('uploaded', filename, completeBody.video?.id);
}
