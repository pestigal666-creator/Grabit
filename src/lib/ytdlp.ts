import { spawn } from "node:child_process";
import path from "node:path";
import fs from "node:fs";
import os from "node:os";
import crypto from "node:crypto";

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

// YouTube now requires a "PO token" for its default web clients when the
// request comes from a server/cloud IP (which is what blocked every lookup
// here: it got back empty/partial data and we reported that as "couldn't
// read this video"). These client types don't require that token, so we ask
// yt-dlp to try them in order and keep formats it would otherwise hide for
// missing a token — trading a little playback certainty for success.
const YOUTUBE_EXTRACTOR_ARGS =
  "youtube:player_client=default,android_vr,tv,web_embedded;formats=missing_pot";

// YouTube has started outright demanding a signed-in session ("Sign in to
// confirm you're not a bot") for requests coming from cloud/datacenter IPs
// like Vercel's — no combination of player clients gets around that by
// itself anymore. The real fix is to give yt-dlp cookies from a logged-in
// YouTube account. We accept those as a base64-encoded Netscape cookies.txt
// in the YTDLP_COOKIES_B64 env var (set it in the Vercel project's
// Environment Variables) and write it to a temp file for yt-dlp to use.
let cachedCookiesPath: string | null | undefined;

function getCookiesFilePath(): string | null {
  if (cachedCookiesPath !== undefined) return cachedCookiesPath;

  const b64 = process.env.YTDLP_COOKIES_B64;
  if (!b64) {
    cachedCookiesPath = null;
    return cachedCookiesPath;
  }

  try {
    const dest = path.join("/tmp", "yt-dlp-cookies.txt");
    fs.writeFileSync(dest, Buffer.from(b64, "base64"));
    cachedCookiesPath = dest;
  } catch {
    cachedCookiesPath = null;
  }
  return cachedCookiesPath;
}

function buildCommonArgs(): string[] {
  const args = ["--extractor-args", YOUTUBE_EXTRACTOR_ARGS];
  const cookiesPath = getCookiesFilePath();
  if (cookiesPath) args.push("--cookies", cookiesPath);
  return args;
}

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

// Vercel's build step sometimes repackages the function bundle in a way
// that drops the executable bit from the fetched binary, which makes every
// spawn fail with EACCES. Re-apply it defensively right before each run.
function ensureExecutable() {
  try {
    fs.chmodSync(YTDLP_PATH, 0o755);
  } catch {
    // ignore — if the file is missing, the spawn below will surface that
  }
}

function runYtDlp(args: string[]): Promise<{ stdout: string; stderr: string }> {
  return new Promise((resolve, reject) => {
    ensureExecutable();
    const ffmpegPath = getFfmpegPath();
    const fullArgs = ffmpegPath
      ? ["--ffmpeg-location", ffmpegPath, ...args]
      : args;

    // The bundled yt-dlp binary is a PyInstaller "onefile" build that
    // unpacks itself into a temp dir on every launch. Concurrent requests
    // on the same warm Vercel instance can race over a shared extraction
    // dir and corrupt it, so give every run its own private TMPDIR.
    const runTmpDir = fs.mkdtempSync(
      path.join(os.tmpdir(), `ytdlp-${crypto.randomUUID()}-`)
    );
    const cleanupTmp = () => {
      fs.rm(runTmpDir, { recursive: true, force: true }, () => {});
    };

    const child = spawn(YTDLP_PATH, fullArgs, {
      windowsHide: true,
      env: { ...process.env, TMPDIR: runTmpDir },
    });

    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (d) => (stdout += d.toString()));
    child.stderr.on("data", (d) => (stderr += d.toString()));

    child.on("error", (err) => {
      cleanupTmp();
      reject(err);
    });
    child.on("close", (code) => {
      cleanupTmp();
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
    "--geo-bypass",
    ...buildCommonArgs(),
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

export function getCommonArgs(): string[] {
  return buildCommonArgs();
}

export function ensureYtDlpExecutable() {
  ensureExecutable();
}

export function getFfmpegBinaryPath() {
  return getFfmpegPath();
}
