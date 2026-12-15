import { NextRequest } from "next/server";
import { spawn } from "node:child_process";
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

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const url = searchParams.get("url");
  const selector = searchParams.get("selector") || "best";
  const kind = searchParams.get("kind") === "audio" ? "audio" : "video";
  const titleParam = searchParams.get("title") || "download";

  if (!url || !isSupportedUrl(url)) {
    return new Response("Invalid or unsupported URL.", { status: 400 });
  }

  const filename = sanitize(titleParam).slice(0, 80) || "download";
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
    args.push("-f", selector, "--merge-output-format", "mp4");
  }

  args.push(url);

  const child = spawn(ytdlpPath, args, { windowsHide: true });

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
      "Content-Disposition": `attachment; filename="${filename}.${ext}"`,
      "Cache-Control": "no-store",
    },
  });
}
