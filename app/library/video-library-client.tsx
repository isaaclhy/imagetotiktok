'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';

type LibraryVideo = {
  id: string;
  templateId: number;
  templateKey: string;
  title: string;
  filename: string;
  day: string;
  lines: string[];
  createdAt: string;
  series: string;
  caption: string;
  hashtags: string;
  variant: 'music' | 'no-music' | null;
  assignedPhone: string | null;
  claimedBy: string | null;
  postedAt: string | null;
  postedBy: string | null;
};

type StorageUsage = {
  bytes: number;
  blobCount: number;
  limitBytes: number;
};

function templateLabel(templateKey: string): string {
  if (templateKey === 'know-girlfriend') return 'How well do you know your girlfriend';
  if (templateKey === 'quiz-girlfriend') return 'Quiz your girlfriend';
  if (templateKey === 'quiz-boyfriend') return 'Quiz your boyfriend';
  if (templateKey === 'test-artifact') return 'Test artifact';
  return templateKey || 'Library video';
}

function formatBytes(bytes: number): string {
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function VideoLibraryClient() {
  const [videos, setVideos] = useState<LibraryVideo[]>([]);
  const [posted, setPosted] = useState<LibraryVideo[]>([]);
  const [storage, setStorage] = useState<StorageUsage | null>(null);
  const [storageError, setStorageError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [phoneDrafts, setPhoneDrafts] = useState<Record<string, string>>({});

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/video-library', { cache: 'no-store' });
      const data = (await res.json()) as {
        videos?: LibraryVideo[];
        posted?: LibraryVideo[];
        error?: string;
      };
      if (res.status === 401) {
        window.location.href = '/password?redirect=/library';
        return;
      }
      if (!res.ok) throw new Error(data.error || 'Could not load videos');
      setVideos(data.videos ?? []);
      setPosted(data.posted ?? []);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Could not load videos');
    } finally {
      setLoading(false);
    }

    try {
      const storageRes = await fetch('/api/video-library/storage', { cache: 'no-store' });
      const storageData = (await storageRes.json()) as StorageUsage & { error?: string };
      if (!storageRes.ok) throw new Error(storageData.error || 'Could not read Blob storage');
      setStorage(storageData);
      setStorageError(null);
    } catch (storageLoadError) {
      setStorage(null);
      setStorageError(
        storageLoadError instanceof Error ? storageLoadError.message : 'Could not read Blob storage'
      );
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const counts = useMemo(() => {
    const bySeries = new Map<string, number>();
    const byPhone = new Map<string, number>();
    for (const video of videos) {
      bySeries.set(video.series, (bySeries.get(video.series) ?? 0) + 1);
      const phone = video.assignedPhone || video.claimedBy || 'shared pool';
      byPhone.set(phone, (byPhone.get(phone) ?? 0) + 1);
    }
    return { bySeries, byPhone };
  }, [videos]);

  async function downloadVideo(video: LibraryVideo) {
    setPendingId(video.id);
    setError(null);
    try {
      const res = await fetch(`/api/video-library/${video.id}?download=1`);
      if (res.status === 401) {
        window.location.href = '/password?redirect=/library';
        return;
      }
      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as { error?: string } | null;
        throw new Error(data?.error || 'Download failed');
      }
      const blob = await res.blob();
      const file = new File([blob], video.filename, { type: 'video/mp4' });
      const nav = navigator as Navigator & {
        canShare?: (data: ShareData) => boolean;
      };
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
      setPendingId(null);
    }
  }

  async function deleteVideo(id: string) {
    setPendingId(id);
    setError(null);
    try {
      const res = await fetch(`/api/video-library/${id}`, { method: 'DELETE' });
      const data = (await res.json().catch(() => null)) as { error?: string } | null;
      if (res.status === 401) {
        window.location.href = '/password?redirect=/library';
        return;
      }
      if (!res.ok) throw new Error(data?.error || 'Delete failed');
      setVideos((current) => current.filter((video) => video.id !== id));
      setConfirmId(null);
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : 'Delete failed');
    } finally {
      setPendingId(null);
    }
  }

  async function markPosted(id: string) {
    setPendingId(id);
    setError(null);
    try {
      const res = await fetch(`/api/video-library/${id}/posted`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ phone: 'admin' }),
      });
      const data = (await res.json().catch(() => null)) as { error?: string } | null;
      if (!res.ok) throw new Error(data?.error || 'Could not mark posted');
      await load();
    } catch (postedError) {
      setError(postedError instanceof Error ? postedError.message : 'Could not mark posted');
    } finally {
      setPendingId(null);
    }
  }

  async function reassign(id: string) {
    setPendingId(id);
    setError(null);
    try {
      const res = await fetch(`/api/video-library/${id}/reassign`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ phone: phoneDrafts[id] ?? '' }),
      });
      const data = (await res.json().catch(() => null)) as { error?: string } | null;
      if (!res.ok) throw new Error(data?.error || 'Could not reassign');
      await load();
    } catch (reassignError) {
      setError(reassignError instanceof Error ? reassignError.message : 'Could not reassign');
    } finally {
      setPendingId(null);
    }
  }

  const usedRatio = storage ? Math.min(1, storage.bytes / storage.limitBytes) : 0;

  return (
    <main className="min-h-dvh bg-zinc-50 text-zinc-900 dark:bg-black dark:text-zinc-50">
      <div className="mx-auto flex w-full max-w-lg flex-col gap-4 px-4 py-4 pb-16">
        <header className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">Spill It</p>
            <h1 className="text-2xl font-semibold">Video library</h1>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-300">
              Unused videos stay here. Phones use a link such as /library/phone-1.
            </p>
          </div>
          <Link
            href="/?tab=video"
            className="shrink-0 rounded-lg border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700"
          >
            Studio
          </Link>
        </header>
        <button
          type="button"
          onClick={() => void load()}
          className="min-h-11 self-start rounded-lg border border-zinc-300 px-3 text-sm dark:border-zinc-700"
        >
          Refresh
        </button>
        <section className="rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
          <h2 className="text-sm font-semibold">Blob storage</h2>
          {storage ? (
            <>
              <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-300">
                {formatBytes(storage.bytes)} of 1 GB used · {storage.blobCount} files
              </p>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
                <div
                  className="h-full bg-zinc-900 dark:bg-zinc-100"
                  style={{ width: `${Math.max(2, usedRatio * 100)}%` }}
                />
              </div>
            </>
          ) : (
            <p className="mt-1 text-sm text-zinc-500">{storageError || 'Checking storage…'}</p>
          )}
          <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
            <div>
              <p className="font-medium">Series</p>
              {[...counts.bySeries.entries()].map(([series, count]) => (
                <p key={series} className="text-zinc-600 dark:text-zinc-300">
                  {series}: {count}
                </p>
              ))}
            </div>
            <div>
              <p className="font-medium">Phones</p>
              {[...counts.byPhone.entries()].map(([phone, count]) => (
                <p key={phone} className="text-zinc-600 dark:text-zinc-300">
                  {phone}: {count}
                </p>
              ))}
            </div>
          </div>
        </section>
        {error ? (
          <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-300">
            {error}
          </p>
        ) : null}
        {loading ? <p className="text-sm text-zinc-500">Loading videos…</p> : null}
        {!loading && !error && videos.length === 0 ? (
          <p className="rounded-xl border border-dashed border-zinc-300 px-4 py-8 text-center text-sm text-zinc-600 dark:border-zinc-700 dark:text-zinc-300">
            No saved videos yet.
          </p>
        ) : null}
        <ul className="flex flex-col gap-6">
          {videos.map((video) => {
            const when = new Date(video.createdAt).toLocaleString(undefined, {
              month: 'short',
              day: 'numeric',
              hour: 'numeric',
              minute: '2-digit',
            });
            const busy = pendingId === video.id;
            const captionText = [video.caption, video.hashtags].filter(Boolean).join('\n\n');
            return (
              <li
                key={video.id}
                className="overflow-hidden rounded-2xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950"
              >
                <div className="space-y-1 px-4 pt-4">
                  <p className="text-xs text-zinc-500">
                    {templateLabel(video.series || video.templateKey)} · {when}
                    {video.variant ? ` · ${video.variant}` : ''}
                  </p>
                  <h2 className="text-lg font-semibold leading-snug">{video.title}</h2>
                  <p className="text-xs text-zinc-500">
                    {video.assignedPhone || video.claimedBy
                      ? `Assigned to ${video.assignedPhone || video.claimedBy}`
                      : 'Shared pool'}
                  </p>
                </div>
                <video
                  src={`/api/video-library/${video.id}`}
                  controls
                  playsInline
                  preload="metadata"
                  className="mt-3 max-h-[70dvh] w-full bg-black object-contain"
                />
                {captionText ? (
                  <p className="whitespace-pre-wrap px-4 py-3 text-sm text-zinc-700 dark:text-zinc-300">
                    {captionText}
                  </p>
                ) : video.lines.length > 0 ? (
                  <details className="px-4 py-3 text-sm text-zinc-700 dark:text-zinc-300">
                    <summary className="cursor-pointer">Script</summary>
                    <ol className="mt-2 list-decimal space-y-1 pl-5">
                      {video.lines.map((line) => (
                        <li key={line}>{line}</li>
                      ))}
                    </ol>
                  </details>
                ) : null}
                <div className="grid grid-cols-1 gap-2 px-4 pb-4">
                  <button
                    type="button"
                    onClick={() => void downloadVideo(video)}
                    disabled={busy}
                    className="min-h-12 rounded-xl bg-zinc-900 text-base font-medium text-white disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900"
                  >
                    {busy && confirmId !== video.id ? 'Working…' : 'Download'}
                  </button>
                  <button
                    type="button"
                    onClick={() => void markPosted(video.id)}
                    disabled={busy}
                    className="min-h-12 rounded-xl border border-zinc-300 text-base font-medium disabled:opacity-50 dark:border-zinc-700"
                  >
                    Posted
                  </button>
                  <div className="flex gap-2">
                    <input
                      value={phoneDrafts[video.id] ?? video.assignedPhone ?? video.claimedBy ?? ''}
                      onChange={(event) =>
                        setPhoneDrafts((current) => ({ ...current, [video.id]: event.target.value }))
                      }
                      placeholder="phone-1"
                      className="min-h-11 flex-1 rounded-xl border border-zinc-300 px-3 text-sm dark:border-zinc-700 dark:bg-zinc-900"
                    />
                    <button
                      type="button"
                      onClick={() => void reassign(video.id)}
                      disabled={busy}
                      className="min-h-11 rounded-xl border border-zinc-300 px-3 text-sm font-medium dark:border-zinc-700"
                    >
                      Reassign
                    </button>
                  </div>
                  {confirmId === video.id ? (
                    <button
                      type="button"
                      onClick={() => void deleteVideo(video.id)}
                      disabled={busy}
                      className="min-h-12 rounded-xl bg-red-600 text-base font-medium text-white disabled:opacity-50"
                    >
                      Delete this video
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmId(video.id)}
                      disabled={busy}
                      className="min-h-12 rounded-xl border border-zinc-300 text-base font-medium disabled:opacity-50 dark:border-zinc-700"
                    >
                      Delete
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
        {posted.length > 0 ? (
          <section className="rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
            <h2 className="text-sm font-semibold">Posted</h2>
            <ul className="mt-2 space-y-2 text-sm text-zinc-600 dark:text-zinc-300">
              {posted.map((video) => (
                <li key={video.id}>
                  {video.title} · {video.postedBy} ·{' '}
                  {video.postedAt ? new Date(video.postedAt).toLocaleString() : ''}
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>
    </main>
  );
}
