import { createReadStream, existsSync, statSync } from 'fs';
import path from 'path';
import { Readable } from 'stream';
import { bundledCartoonPath, type VideoLibraryDoc } from '@/app/lib/video-library/store';

const REPO_RAW_BASE = 'https://raw.githubusercontent.com/isaaclhy/imagetotiktok/main';

const BATCH_FILES = new Set([
  'how-well-tot-01-photos.mp4',
  'how-well-tot-02-photos.mp4',
  'how-well-tot-03-photos.mp4',
  'how-well-tot-04-photos.mp4',
  'how-well-tot-05-photos.mp4',
  'how-well-tot-06-photos.mp4',
  'how-well-tot-07-photos.mp4',
  'how-well-tot-08-photos.mp4',
  'how-well-tot-09-photos.mp4',
  'how-well-tot-10-photos.mp4',
  'quiz-bf-01-yes.mp4',
  'quiz-bf-02-yes.mp4',
  'quiz-bf-03-yes.mp4',
  'quiz-bf-04-yes.mp4',
  'quiz-bf-05-yes.mp4',
  'quiz-gf-01-yes.mp4',
  'quiz-gf-02-yes.mp4',
  'quiz-gf-03-yes.mp4',
  'quiz-gf-04-yes.mp4',
  'quiz-gf-05-yes.mp4',
  'quiz-girlfriend-v5b-yes.mp4',
]);

export type VideoByteSource = {
  stream: ReadableStream | null;
  status: number;
  contentType: string;
  contentLength: string | null;
  contentRange: string | null;
  acceptRanges: string;
};

function attachmentName(filename: string): string {
  const cleaned = filename.replace(/[^A-Za-z0-9._-]+/g, '') || 'video.mp4';
  return cleaned.toLowerCase().endsWith('.mp4') ? cleaned : `${cleaned}.mp4`;
}

export function videoResponseHeaders(
  filename: string,
  download: boolean,
  source: Pick<VideoByteSource, 'contentType' | 'contentLength' | 'contentRange' | 'acceptRanges'>
): Headers {
  const headers = new Headers();
  headers.set('Content-Type', source.contentType || 'video/mp4');
  headers.set('Accept-Ranges', source.acceptRanges || 'bytes');
  headers.set('Cache-Control', 'private, no-store');
  headers.set(
    'Content-Disposition',
    `${download ? 'attachment' : 'inline'}; filename="${attachmentName(filename)}"`
  );
  if (source.contentLength) headers.set('Content-Length', source.contentLength);
  if (source.contentRange) headers.set('Content-Range', source.contentRange);
  return headers;
}

function localBatchPath(filename: string): string | null {
  const base = path.basename(filename);
  if (base !== filename || !BATCH_FILES.has(base)) return null;
  const full = path.join(process.cwd(), 'data', 'cartoon-batch', base);
  return existsSync(full) ? full : null;
}

function githubFallbackUrl(doc: VideoLibraryDoc): string | null {
  const filename = path.basename(doc.filename || '');
  if (doc.bundledFile) {
    const bundled = path.basename(doc.bundledFile);
    if (bundled === 'how-well-girlfriend-v15.mp4' || bundled === 'quiz-girlfriend-v5b.mp4') {
      return `${REPO_RAW_BASE}/data/cartoon-originals/${bundled}`;
    }
  }
  if (filename === 'how-well-girlfriend-v15.mp4') {
    return `${REPO_RAW_BASE}/data/cartoon-originals/${filename}`;
  }
  if (BATCH_FILES.has(filename)) {
    return `${REPO_RAW_BASE}/data/cartoon-batch/${filename}`;
  }
  return null;
}

function streamLocalFile(filePath: string, rangeHeader: string | null, download: boolean): VideoByteSource {
  const size = statSync(filePath).size;
  const range = download ? null : rangeHeader;
  const match = range ? /bytes=(\d+)-(\d*)/.exec(range) : null;
  if (match) {
    const start = Number(match[1]);
    const end = match[2] ? Number(match[2]) : size - 1;
    if (start > end || start >= size) {
      return {
        stream: null,
        status: 416,
        contentType: 'video/mp4',
        contentLength: null,
        contentRange: `bytes */${size}`,
        acceptRanges: 'bytes',
      };
    }
    const nodeStream = createReadStream(filePath, { start, end });
    return {
      stream: Readable.toWeb(nodeStream) as ReadableStream,
      status: 206,
      contentType: 'video/mp4',
      contentLength: String(end - start + 1),
      contentRange: `bytes ${start}-${end}/${size}`,
      acceptRanges: 'bytes',
    };
  }
  return {
    stream: Readable.toWeb(createReadStream(filePath)) as ReadableStream,
    status: 200,
    contentType: 'video/mp4',
    contentLength: String(size),
    contentRange: null,
    acceptRanges: 'bytes',
  };
}

async function fetchVideo(
  url: string,
  rangeHeader: string | null,
  download: boolean,
  authorization?: string
): Promise<{ ok: boolean; status: number; source?: VideoByteSource }> {
  const headers = new Headers();
  if (rangeHeader && !download) headers.set('range', rangeHeader);
  if (authorization) headers.set('authorization', authorization);
  const upstream = await fetch(url, { headers });
  if (!upstream.ok && upstream.status !== 206) {
    return { ok: false, status: upstream.status };
  }
  return {
    ok: true,
    status: upstream.status,
    source: {
      stream: upstream.body,
      status: upstream.status,
      contentType: upstream.headers.get('content-type') || 'video/mp4',
      contentLength: upstream.headers.get('content-length'),
      contentRange: upstream.headers.get('content-range'),
      acceptRanges: upstream.headers.get('accept-ranges') || 'bytes',
    },
  };
}

export async function readLibraryVideoBytes(
  doc: VideoLibraryDoc,
  rangeHeader: string | null,
  download: boolean
): Promise<VideoByteSource | { error: string; status: number; upstreamStatus?: number }> {
  if (doc.postedAt) {
    return { error: 'Video already posted', status: 404 };
  }

  if (doc.bundledFile && !doc.blobUrl) {
    const filePath = bundledCartoonPath(doc.bundledFile);
    if (!filePath) return { error: 'Video not found', status: 404 };
    return streamLocalFile(filePath, rangeHeader, download);
  }

  const token = process.env.BLOB_READ_WRITE_TOKEN?.trim();
  let upstreamStatus: number | undefined;

  if (doc.blobUrl) {
    try {
      const first = await fetchVideo(doc.blobUrl, rangeHeader, download);
      if (first.ok && first.source) return first.source;
      upstreamStatus = first.status;
      if (token && (first.status === 401 || first.status === 403)) {
        const authed = await fetchVideo(doc.blobUrl, rangeHeader, download, `Bearer ${token}`);
        if (authed.ok && authed.source) return authed.source;
        upstreamStatus = authed.status;
      }
    } catch (error) {
      console.error('[video-library] blob fetch failed', error);
    }
  }

  const localPath =
    (doc.bundledFile ? bundledCartoonPath(doc.bundledFile) : null) || localBatchPath(doc.filename);
  if (localPath) {
    console.warn('[video-library] serving local fallback', doc.filename, upstreamStatus);
    return streamLocalFile(localPath, rangeHeader, download);
  }

  const githubUrl = githubFallbackUrl(doc);
  if (githubUrl) {
    try {
      const fallback = await fetchVideo(githubUrl, rangeHeader, download);
      if (fallback.ok && fallback.source) {
        console.warn('[video-library] serving GitHub fallback', doc.filename, upstreamStatus);
        return fallback.source;
      }
      upstreamStatus = fallback.status;
    } catch (error) {
      console.error('[video-library] GitHub fallback failed', error);
    }
  }

  if (!doc.blobUrl && !githubUrl) {
    return { error: 'Video not found', status: 404 };
  }

  return {
    error: 'Could not read the video file',
    status: 502,
    upstreamStatus,
  };
}
