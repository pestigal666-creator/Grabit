import { NextRequest } from "next/server";
import { spawn } from "node:child_process";
import { Readable } from "node:stream";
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

  // yt-dlp merges/remuxes/transcodes with ffmpeg for most multi-stream
  // sources (Instagram, etc.). When the output goes straight to a pipe
  // ("-o -"), ffmpeg can't seek back to finalize the mp4 header once it
  // knows the real length, and the OS/HTTP layer never learns a final byte
  // count either — so the browser shows no file size, and the finished
  // video's duration/length metadata comes out wrong. Downloading to a real
  // file on disk first (then streaming that finished file, with a correct
  // Content-Length) fixes both: ffmpeg writes a proper, correctly-timed
  // container, and we know the exact size before responding.
  const runTmpDir = fs.mkdtempSync(
    path.join(os.tmpdir(), `ytdlp-${crypto.randomUUID()}-`)
  );
  // Let yt-dlp pick the real final extension itself (via %(ext)s) rather
  // than forcing a literal "output.mp4"/"output.mp3": yt-dlp can rename the
  // finished file to whatever extension actually matches its container
  // (e.g. a merge/remux that can't land in the requested container), and a
  // mismatched literal name then leaves nothing at the path we expected —
  // the download silently "succeeds" (exit code 0) with an ENOENT when we
  // go to read it back. We find the actual file afterward instead.
  const outputTemplate = path.join(runTmpDir, "output.%(ext)s");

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
    outputTemplate
  );

  if (kind === "audio") {
    args.push("-x", "--audio-format", "mp3", "-f", "bestaudio/best");
  } else {
    args.push("-f", selector, "--merge-output-format", "mp4");
  }

  args.push(url);

  const cleanupTmp = () => {
    fs.rm(runTmpDir, { recursive: true, force: true }, () => {});
  };

  try {
    const stderr = await new Promise<string>((resolve, reject) => {
      // The bundled yt-dlp binary is a PyInstaller "onefile" build: every
      // launch unpacks itself into a temp directory. On Vercel, concurrent
      // requests can land on the same warm instance and race over that
      // shared extraction directory, corrupting it ("Could not create
      // temporary directory" / "decompression resulted in return code
      // -1"). Giving each run its own private TMPDIR avoids the collision.
      // Running with our writable per-request dir as cwd also fixes HLS/
      // m3u8 sources (Pinterest, some Instagram/Facebook videos), which
      // write fragment temp files ("--Frag1", ...) to the current working
      // directory — the read-only Vercel bundle dir otherwise.
      const child = spawn(ytdlpPath, args, {
        windowsHide: true,
        cwd: runTmpDir,
        env: { ...process.env, TMPDIR: runTmpDir },
      });

      let stderrBuf = "";
      child.stderr.on("data", (d) => {
        stderrBuf += d.toString();
      });
      child.on("error", reject);
      child.on("close", (code) => {
        if (code === 0) resolve(stderrBuf);
        else reject(new Error(stderrBuf.slice(-1500) || `yt-dlp exited with ${code}`));
      });
    });

    if (stderr) {
      // Non-fatal warnings (yt-dlp exits 0 but still logs them) are useful
      // for diagnosing platform-specific quirks from Vercel's logs.
      console.log("yt-dlp download warnings for", url, "\n", stderr.slice(-1000));
    }

    const dirEntries = await fs.promises.readdir(runTmpDir);
    const producedName = dirEntries.find((name) => name.startsWith("output."));
    if (!producedName) {
      throw new Error(
        `yt-dlp exited successfully but produced no output file (found: ${dirEntries.join(", ") || "<empty dir>"})`
      );
    }
    const outputPath = path.join(runTmpDir, producedName);
    const actualExt = producedName.slice("output.".length) || ext;

    const stat = await fs.promises.stat(outputPath);
    const nodeStream = fs.createReadStream(outputPath);
    nodeStream.on("close", cleanupTmp);
    nodeStream.on("error", cleanupTmp);

    const webStream = Readable.toWeb(
      nodeStream
    ) as unknown as ReadableStream<Uint8Array>;

    return new Response(webStream, {
      headers: {
        "Content-Type": kind === "audio" ? "audio/mpeg" : "video/mp4",
        "Content-Length": String(stat.size),
        "Content-Disposition": `attachment; filename="${asciiFilename}.${actualExt}"; filename*=UTF-8''${encodeURIComponent(
          rawFilename
        )}.${actualExt}`,
        "Cache-Control": "no-store",
        "Accept-Ranges": "none",
      },
    });
  } catch (err) {
    cleanupTmp();
    const message = err instanceof Error ? err.message : String(err);
    console.error("yt-dlp download failed for", url, "\n", message.slice(-2000));
    return new Response(
      "Couldn't download this video. It may be private, age-restricted, or no longer available.",
      { status: 502 }
    );
  }
}
