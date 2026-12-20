import { NextRequest } from "next/server";
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import sanitize from "sanitize-filename";
import {
  isSupportedUrl,
  getYtDlpBinaryPath,
  getFfmpegBinaryPath,
  getCommonArgs,
  ensureYtDlpExecutable,
} from "@/lib/ytdlp";

export const runtime = "nodejs";
export const maxDuration = 300;

// HTTP header values must be Latin-1/ASCII — a title with emoji or other
// non-Latin1 characters (common on TikTok/Instagram/etc.) throws when it
// lands in a raw Content-Disposition header and kills the whole response.
// Keep a safe ASCII fallback for "filename=" and carry the real title via
// the RFC 5987 "filename*=" extension, which every modern browser reads.
function asciiSafe(name: string) {
  return name.replace(/[^\x20-\x7e]/g, "").trim();
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const url = searchParams.get("url");
  const selector = searchParams.get("selector") || "best";
  const kind = searchParams.get("kind") === "audio" ? "audio" : "video";
  const titleParam = searchParams.get("title") || "download";

  if (!url || !isSupportedUrl(url)) {
    return new Response("Invalid or unsupported URL.", { status: 400 });
  }

  const rawFilename = sanitize(titleParam).slice(0, 80) || "download";
  const asciiFilename = asciiSafe(rawFilename) || "download";
  const ext = kind === "audio" ? "mp3" : "mp4";
  const ytdlpPath = getYtDlpBinaryPath();
  const ffmpegPath = getFfmpegBinaryPath();

  ensureYtDlpExecutable();

  const args: string[] = [];
  if (ffmpegPath) args.push("--ffmpeg-location", ffmpegPath);
  args.push(
    "--no-warnings",
    "--no-playlist",
    "--no-check-certificates",
    "--geo-bypass",
    "--no-part",
    ...getCommonArgs(),
    "-o",
    "-"
  );

  if (kind === "audio") {
    args.push("-x", "--audio-format", "mp3", "-f", "bestaudio/best");
  } else {
    // Instagram (and other) sources often come as separate video+audio
    // streams that ffmpeg has to merge/remux into mp4. Normally ffmpeg
    // writes a single "moov" atom with the final duration up front, which
    // works for seekable output files but not for a live, non-seekable
    // stdout pipe — it can only guess the duration before the merge is
    // done, so players end up showing a wildly wrong (often huge) length.
    // Forcing fragmented MP4 (empty_moov + per-fragment timing) fixes this
    // for a streamed pipe: the player gets correct, incremental timing
    // instead of one bogus upfront duration value.
    args.push(
      "-f",
      selector,
      "--merge-output-format",
      "mp4",
      "--postprocessor-args",
      "Merger+ffmpeg_o:-movflags frag_keyframe+empty_moov",
      "--postprocessor-args",
      "VideoRemuxer+ffmpeg_o:-movflags frag_keyframe+empty_moov",
      "--postprocessor-args",
      "VideoConvertor+ffmpeg_o:-movflags frag_keyframe+empty_moov"
    );
  }

  args.push(url);

  // The bundled yt-dlp binary is a PyInstaller "onefile" build: every launch
  // unpacks itself into a temp directory. On Vercel, concurrent requests can
  // land on the same warm instance and race over that shared extraction
  // directory, corrupting it ("Could not create temporary directory" /
  // "decompression resulted in return code -1"). Giving each run its own
  // private TMPDIR avoids the collision.
  const runTmpDir = fs.mkdtempSync(
    path.join(os.tmpdir(), `ytdlp-${crypto.randomUUID()}-`)
  );

  const child = spawn(ytdlpPath, args, {
    windowsHide: true,
    // HLS/m3u8 sources (common on Pinterest and some Instagram/Facebook
    // videos) can't be piped straight to stdout: yt-dlp writes each
    // fragment to a temp file ("--Frag1", "--Frag2", ...) in its current
    // working directory before merging them. Vercel's deployment bundle is
    // read-only, so those writes failed with "Read-only file system" and
    // the download silently produced an empty file. Running yt-dlp with
    // our writable per-request temp dir as its cwd fixes that.
    cwd: runTmpDir,
    env: { ...process.env, TMPDIR: runTmpDir },
  });

  const cleanupTmp = () => {
    fs.rm(runTmpDir, { recursive: true, force: true }, () => {});
  };
  child.on("close", cleanupTmp);
  child.on("error", cleanupTmp);

  const stream = new ReadableStream({
    start(controller) {
      child.stdout.on("data", (chunk) => {
        try {
          controller.enqueue(new Uint8Array(chunk));
        } catch {
          // controller may already be closed if client disconnected
        }
      });
      child.stdout.on("end", () => {
        try {
          controller.close();
        } catch {
          /* already closed */
        }
      });
      child.on("error", (err) => {
        try {
          controller.error(err);
        } catch {
          /* ignore */
        }
      });
      let stderr = "";
      child.stderr.on("data", (d) => {
        stderr += d.toString();
      });
      child.on("close", (code) => {
        if (code !== 0) {
          console.error("yt-dlp download failed for", url, "\n", stderr.slice(-2000));
          try {
            controller.error(new Error(stderr.slice(-800) || `yt-dlp exited with ${code}`));
          } catch {
            /* stream likely already closed */
          }
        }
      });
    },
    cancel() {
      child.kill("SIGKILL");
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": kind === "audio" ? "audio/mpeg" : "video/mp4",
      "Content-Disposition": `attachment; filename="${asciiFilename}.${ext}"; filename*=UTF-8''${encodeURIComponent(
        rawFilename
      )}.${ext}`,
      "Cache-Control": "no-store",
    },
  });
}
