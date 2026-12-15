import { spawn } from "node:child_process";
import path from "node:path";
import fs from "node:fs";

// Path to the bundled standalone yt-dlp binary.
const YTDLP_PATH = path.join(process.cwd(), "bin", "yt-dlp");

// ffmpeg-static exports the path to its bundled ffmpeg binary.
function getFfmpegPath(): string | null {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const ffmpegPath = require("ffmpeg-static") as string;
    return ffmpegPath && fs.existsSync(ffmpegPath) ? ffmpegPath : null;
  } catch {
    return null;
  }
}

export const SUPPORTED_HOSTS = [
  "youtube.com",
  "youtu.be",
  "tiktok.com",
  "instagram.com",
  "facebook.com",
  "fb.watch",
  "pinterest.com",
  "pin.it",
];

export function isSupportedUrl(url: string): boolean {
  try {
    const { hostname } = new URL(url);
    const host = hostname.replace(/^www\./, "").toLowerCase();
    return SUPPORTED_HOSTS.some((h) => host === h || host.endsWith("." + h));
  } catch {
    return false;
  }
}

export interface VideoFormat {
  format_id: string;
  ext: string;
  vcodec?: string;
  acodec?: string;
  height?: number;
  filesize?: number | null;
  filesize_approx?: number | null;
  format_note?: string;
  tbr?: number;
}

export interface VideoInfo {
  id: string;
  title: string;
  thumbnail?: string;
  duration?: number;
  uploader?: string;
  extractor: string;
  formats: VideoFormat[];
}

function runYtDlp(args: string[]): Promise<{ stdout: string; stderr: string }> {
  return new Promise((resolve, reject) => {
    const ffmpegPath = getFfmpegPath();
    const fullArgs = ffmpegPath
      ? ["--ffmpeg-location", ffmpegPath, ...args]
      : args;

    const child = spawn(YTDLP_PATH, fullArgs, {
      windowsHide: true,
    });

    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (d) => (stdout += d.toString()));
    child.stderr.on("data", (d) => (stderr += d.toString()));

    child.on("error", reject);
    child.on("close", (code) => {
      if (code === 0) resolve({ stdout, stderr });
      else reject(new Error(stderr || `yt-dlp exited with code ${code}`));
    });
  });
}

/** Fetch metadata + available formats for a URL without downloading it. */
export async function getVideoInfo(url: string): Promise<VideoInfo> {
  const { stdout } = await runYtDlp([
    "-J",
    "--no-warnings",
    "--no-playlist",
    "--no-check-certificates",
    url,
  ]);

  const data = JSON.parse(stdout);

  return {
    id: data.id,
    title: data.title ?? "video",
    thumbnail: data.thumbnail,
    duration: data.duration,
    uploader: data.uploader,
    extractor: data.extractor_key ?? data.extractor,
    formats: Array.isArray(data.formats) ? data.formats : [],
  };
}

/** Pick a small curated list of download options from the raw format list. */
export function curateFormats(info: VideoInfo) {
  const { formats } = info;

  // Progressive (video+audio together) formats sorted by height, mp4 preferred.
  const progressive = formats.filter(
    (f) => f.vcodec && f.vcodec !== "none" && f.acodec && f.acodec !== "none"
  );

  const videoOnlyHeights = Array.from(
    new Set(
      formats
        .filter((f) => f.vcodec && f.vcodec !== "none")
        .map((f) => f.height)
        .filter((h): h is number => !!h)
    )
  ).sort((a, b) => b - a);

  const bestAudio = formats
    .filter((f) => f.acodec && f.acodec !== "none" && (!f.vcodec || f.vcodec === "none"))
    .sort((a, b) => (b.tbr ?? 0) - (a.tbr ?? 0))[0];

  const qualityOptions = videoOnlyHeights.slice(0, 5).map((h) => ({
    label: `${h}p`,
    // yt-dlp format selector: best video at this height, merged with best audio
    selector: `bestvideo[height<=${h}]+bestaudio/best[height<=${h}]`,
    height: h,
  }));

  if (qualityOptions.length === 0 && progressive.length > 0) {
    qualityOptions.push({
      label: "Best available",
      selector: "best",
      height: 0,
    });
  }

  return {
    video: qualityOptions,
    audio: bestAudio
      ? { label: "Audio only (MP3)", selector: "bestaudio/best" }
      : { label: "Audio only (MP3)", selector: "bestaudio/best" },
  };
}

export function getYtDlpBinaryPath() {
  return YTDLP_PATH;
}

export function getFfmpegBinaryPath() {
  return getFfmpegPath();
}
