"use client";

import { useState } from "react";
import Link from "next/link";
import {
  YouTubeMark,
  TikTokMark,
  InstagramMark,
  FacebookMark,
  PinterestMark,
} from "./platform-icons";

type QualityOption = { label: string; selector: string; height: number };
type AudioOption = { label: string; selector: string };

type VideoResult = {
  title: string;
  thumbnail?: string;
  duration?: number;
  uploader?: string;
  site?: string;
  video: QualityOption[];
  audio: AudioOption;
};

function formatDuration(seconds?: number) {
  if (!seconds) return null;
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

const PLATFORMS = [
  { name: "YouTube", Mark: YouTubeMark },
  { name: "TikTok", Mark: TikTokMark },
  { name: "Instagram", Mark: InstagramMark },
  { name: "Facebook", Mark: FacebookMark },
  { name: "Pinterest", Mark: PinterestMark },
];

export default function Home() {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<VideoResult | null>(null);
  const [preparing, setPreparing] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!url.trim()) return;
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch("/api/info", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: url.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Something went wrong.");
      } else {
        setResult(data);
      }
    } catch {
      setError("Couldn't reach the server. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  function startDownload(kind: "video" | "audio", selector: string, label: string) {
    setPreparing(label);
    const params = new URLSearchParams({
      url: url.trim(),
      selector,
      kind,
      title: result?.title || "download",
    });
    // A transient anchor lets the browser handle the streamed attachment
    // response (progress, Save As, download manager) the normal way.
    const link = document.createElement("a");
    link.href = `/api/download?${params.toString()}`;
    link.rel = "noopener";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(() => setPreparing(null), 4000);
  }

  return (
    <div className="flex flex-1 flex-col bg-bg">
      <main className="mx-auto flex w-full max-w-[640px] flex-1 flex-col items-center px-6 py-20 sm:py-28">
        <div className="mb-10 flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent-soft">
            <svg viewBox="0 0 24 24" fill="none" className="h-[18px] w-[18px] text-accent">
              <path
                d="M12 4v11m0 0 4-4m-4 4-4-4M5 18.5h14"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <span className="font-display text-[1.05rem] font-semibold tracking-tight text-text">
            Grabit
          </span>
        </div>

        <h1 className="font-display text-center text-[2.15rem] font-semibold leading-[1.15] tracking-tight text-text sm:text-[2.5rem]">
          Save any video,
          <br />
          from a link.
        </h1>
        <p className="mt-4 max-w-[30ch] text-center text-[1.0625rem] leading-7 text-text-muted">
          Paste a link from YouTube, TikTok, Instagram, Facebook or Pinterest
          and pick a quality to save.
        </p>

        <form onSubmit={handleSubmit} className="mt-10 w-full">
          <div className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-2 sm:flex-row">
            <input
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              type="url"
              inputMode="url"
              required
              placeholder="Paste a video link here"
              className="min-w-0 flex-1 rounded-xl bg-transparent px-4 py-3.5 text-[0.975rem] text-text placeholder:text-text-muted/70 outline-none"
            />
            <button
              type="submit"
              disabled={loading}
              className="shrink-0 rounded-xl bg-accent px-6 py-3.5 text-[0.95rem] font-medium text-[#06201c] transition-colors hover:bg-accent-strong disabled:opacity-60"
            >
              {loading ? "Looking it up…" : "Get video"}
            </button>
          </div>
        </form>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-3">
          {PLATFORMS.map(({ name, Mark }) => (
            <div key={name} className="flex items-center gap-1.5 text-text-muted">
              <Mark className="h-4 w-4" />
              <span className="text-[0.8125rem]">{name}</span>
            </div>
          ))}
        </div>

        {error && (
          <div className="mt-8 w-full rounded-xl border border-[#4a2a2a] bg-[#2a1616] px-4 py-3.5 text-[0.9rem] text-[#ffb4b4]">
            {error}
          </div>
        )}

        {result && (
          <div className="mt-10 w-full overflow-hidden rounded-2xl border border-line bg-surface">
            <div className="flex gap-4 p-4">
              {result.thumbnail ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={result.thumbnail}
                  alt=""
                  className="h-20 w-32 shrink-0 rounded-lg object-cover"
                />
              ) : (
                <div className="h-20 w-32 shrink-0 rounded-lg bg-surface-raised" />
              )}
              <div className="min-w-0">
                <p className="line-clamp-2 text-[0.95rem] font-medium leading-snug text-text">
                  {result.title}
                </p>
                <p className="mt-1.5 text-[0.8125rem] text-text-muted">
                  {[result.uploader, formatDuration(result.duration)]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              </div>
            </div>

            <div className="border-t border-line p-4">
              <p className="mb-3 text-[0.8125rem] text-text-muted">Video</p>
              <div className="flex flex-wrap gap-2">
                {result.video.length > 0 ? (
                  result.video.map((v) => (
                    <button
                      key={v.label}
                      onClick={() => startDownload("video", v.selector, result.title)}
                      disabled={preparing !== null}
                      className="rounded-full border border-line bg-surface-raised px-4 py-2 text-[0.875rem] text-text transition-colors hover:border-accent hover:text-accent disabled:opacity-60"
                    >
                      {preparing === result.title ? "Preparing…" : v.label}
                    </button>
                  ))
                ) : (
                  <span className="text-[0.875rem] text-text-muted">
                    No direct video formats found for this link.
                  </span>
                )}
              </div>

              <p className="mb-3 mt-5 text-[0.8125rem] text-text-muted">Audio</p>
              <button
                onClick={() => startDownload("audio", result.audio.selector, result.title)}
                disabled={preparing !== null}
                className="rounded-full border border-line bg-surface-raised px-4 py-2 text-[0.875rem] text-text transition-colors hover:border-indigo hover:text-indigo disabled:opacity-60"
              >
                {result.audio.label}
              </button>
            </div>
          </div>
        )}

        <p className="mt-12 max-w-[42ch] text-center text-[0.8125rem] leading-6 text-text-muted/80">
          For personal use only. Only download videos you have the right to
          save, and respect each platform&apos;s terms and the creator&apos;s
          rights.
        </p>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
          <Link
            href="/blog/how-to-download-videos"
            className="text-[0.8125rem] text-text-muted underline-offset-2 transition-colors hover:text-accent hover:underline"
          >
            How to download videos — full guide
          </Link>
          <Link
            href="/blog/instagram-video-downloader"
            className="text-[0.8125rem] text-text-muted underline-offset-2 transition-colors hover:text-accent hover:underline"
          >
            Instagram video downloader guide
          </Link>
        </div>
      </main>
    </div>
  );
}
