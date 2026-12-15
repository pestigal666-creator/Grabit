import { NextRequest, NextResponse } from "next/server";
import { getVideoInfo, curateFormats, isSupportedUrl } from "@/lib/ytdlp";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  let url: string | undefined;
  try {
    const body = await req.json();
    url = body?.url;
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  if (!url || typeof url !== "string") {
    return NextResponse.json({ error: "Please provide a video link." }, { status: 400 });
  }

  if (!isSupportedUrl(url)) {
    return NextResponse.json(
      {
        error:
          "This link isn't from a supported site. Supported: YouTube, TikTok, Instagram, Facebook, Pinterest.",
      },
      { status: 400 }
    );
  }

  try {
    const info = await getVideoInfo(url);
    const options = curateFormats(info);

    return NextResponse.json({
      title: info.title,
      thumbnail: info.thumbnail,
      duration: info.duration,
      uploader: info.uploader,
      site: info.extractor,
      video: options.video,
      audio: options.audio,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    // Logged server-side only (visible in Vercel's function logs) so the
    // real yt-dlp error can be diagnosed without exposing it to visitors.
    console.error("yt-dlp info failed for", url, "\n", message);
    return NextResponse.json(
      {
        error:
          "Couldn't read this video. It may be private, age-restricted, or the link is wrong.",
        detail: message.slice(0, 500),
      },
      { status: 422 }
    );
  }
}
