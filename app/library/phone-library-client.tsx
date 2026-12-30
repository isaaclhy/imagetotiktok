'use client';

import { useCallback, useEffect, useState } from 'react';

type LibraryVideo = {
  id: string;
  title: string;
  filename: string;
  series: string;
  caption: string;
  hashtags: string;
  variant: 'music' | 'no-music' | null;
};

export function PhoneLibraryClient({ phone }: { phone: string }) {
  const [videos, setVideos] = useState<LibraryVideo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [copied, setCopied] = useState(false);

  const current = videos[0] ?? null;
  const captionText = current
    ? [current.caption, current.hashtags].filter(Boolean).join('\n\n')
    : '';

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/video-library?phone=${encodeURIComponent(phone)}`, {
        cache: 'no-store',
      });
      const data = (await res.json()) as { videos?: LibraryVideo[]; error?: string };
      if (res.status === 401) {
        window.location.href = `/password?redirect=/library/${phone}`;
        return;
      }
      if (!res.ok) throw new Error(data.error || 'Could not load videos');
      setVideos(data.videos ?? []);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Could not load videos');
    } finally {
      setLoading(false);
    }
  }, [phone]);

  useEffect(() => {
    void load();
  }, [load]);

  async function downloadVideo(video: LibraryVideo) {
    setPending(true);
    setError(null);
    try {
      const res = await fetch(`/api/video-library/${video.id}?download=1`);
      if (res.status === 401) {
        window.location.href = `/password?redirect=/library/${phone}`;
        return;
      }
      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as { error?: string } | null;
        throw new Error(data?.error || 'Download failed');
      }
      const blob = await res.blob();
      const file = new File([blob], video.filename, { type: 'video/mp4' });
      const nav = navigator as Navigator & { canShare?: (data: ShareData) => boolean };
      try {
        if (nav.canShare?.({ files: [file] }) && nav.share) {
          await nav.share({ files: [file], title: video.title });
          return;
        }
      } catch (shareError) {
        if (shareError instanceof Error && shareError.name === 'AbortError') return;
      }
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = video.filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 2500);
    } catch (downloadError) {
      if (downloadError instanceof Error && downloadError.name === 'AbortError') return;
      setError(downloadError instanceof Error ? downloadError.message : 'Download failed');
    } finally {
      setPending(false);
    }
  }

  async function markPosted(video: LibraryVideo) {
    setPending(true);
    setError(null);
    try {
      const res = await fetch(`/api/video-library/${video.id}/posted`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ phone }),
      });
      const data = (await res.json().catch(() => null)) as { error?: string } | null;
      if (res.status === 401) {
        window.location.href = `/password?redirect=/library/${phone}`;
        return;
      }
      if (!res.ok) throw new Error(data?.error || 'Could not mark posted');
      await load();
    } catch (postedError) {
      setError(postedError instanceof Error ? postedError.message : 'Could not mark posted');
    } finally {
      setPending(false);
    }
  }

  async function copyCaption() {
    if (!captionText) return;
    try {
      await navigator.clipboard.writeText(captionText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      setError('Could not copy the caption');
    }
  }

  return (
    <main className="min-h-dvh bg-zinc-50 text-zinc-900 dark:bg-black dark:text-zinc-50">
      <div className="mx-auto flex w-full max-w-lg flex-col gap-4 px-4 py-4 pb-16">
        <header>
          <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">Spill It</p>
          <h1 className="text-2xl font-semibold">{phone}</h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-300">
            Save the video, post it, then tap Posted.
          </p>
        </header>
        {error ? (
          <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-300">
            {error}
          </p>
        ) : null}
        {loading ? <p className="text-sm text-zinc-500">Loading videos…</p> : null}
        {!loading && !current ? (
          <p className="rounded-xl border border-dashed border-zinc-300 px-4 py-8 text-center text-sm text-zinc-600 dark:border-zinc-700 dark:text-zinc-300">
            No videos waiting for this phone.
          </p>
        ) : null}
        {current ? (
          <section className="overflow-hidden rounded-2xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
            <div className="space-y-1 px-4 pt-4">
              <p className="text-xs text-zinc-500">
                {current.series}
                {current.variant ? ` · ${current.variant}` : ''}
                {videos.length > 1 ? ` · ${videos.length} waiting` : ''}
              </p>
              <h2 className="text-lg font-semibold leading-snug">{current.title}</h2>
            </div>
            <video
              key={current.id}
              src={`/api/video-library/${current.id}`}
              controls
              playsInline
              preload="metadata"
              className="mt-3 max-h-[70dvh] w-full bg-black object-contain"
            />
            {captionText ? (
              <div className="space-y-2 px-4 py-3">
                <p className="whitespace-pre-wrap text-sm text-zinc-700 dark:text-zinc-300">{captionText}</p>
                <button
                  type="button"
                  onClick={() => void copyCaption()}
                  className="min-h-11 rounded-xl border border-zinc-300 px-3 text-sm font-medium dark:border-zinc-700"
                >
                  {copied ? 'Copied' : 'Copy caption'}
                </button>
              </div>
            ) : null}
            <div className="grid grid-cols-1 gap-2 px-4 pb-4">
              <button
                type="button"
                onClick={() => void downloadVideo(current)}
                disabled={pending}
                className="min-h-12 rounded-xl bg-zinc-900 text-base font-medium text-white disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900"
              >
                {pending ? 'Working…' : 'Download'}
              </button>
              <button
                type="button"
                onClick={() => void markPosted(current)}
                disabled={pending}
                className="min-h-12 rounded-xl border border-zinc-300 text-base font-medium disabled:opacity-50 dark:border-zinc-700"
              >
                Posted
              </button>
            </div>
          </section>
        ) : null}
      </div>
    </main>
  );
}
