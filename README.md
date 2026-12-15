# Grabit — universal video downloader

Paste a public link from **YouTube, TikTok, Instagram, Facebook or Pinterest** and save the video (or just the audio as MP3) to your device.

Built with Next.js (App Router), and [yt-dlp](https://github.com/yt-dlp/yt-dlp) + ffmpeg running on the server to fetch and, where needed, merge the video.

## How it works

1. `src/app/page.tsx` — the UI. You paste a link, it calls `/api/info`.
2. `src/app/api/info/route.ts` — runs `yt-dlp -J <url>` to read the video's title, thumbnail and the available qualities, without downloading anything yet.
3. `src/app/api/download/route.ts` — when you click a quality, this streams the actual video/audio from yt-dlp straight through to your browser as a file download.
4. `bin/yt-dlp` — the yt-dlp program itself. It is **not** committed to the repo; `scripts/fetch-yt-dlp.js` downloads the latest version automatically every time you run `npm install` (including during a Vercel deploy), so it stays up to date on its own.
5. `ffmpeg-static` (an npm package) supplies ffmpeg, used to merge separate video+audio streams into one file for higher qualities.

## Running it locally

```bash
npm install     # also downloads bin/yt-dlp automatically
npm run dev
```

Open http://localhost:3000.

## Deploying (GitHub → Vercel, same as your other site)

1. Push this project to a GitHub repo (or upload the files through GitHub's web UI, like you do for AI ToolKit Hub).
2. On [vercel.com](https://vercel.com), import that repo as a new project. No environment variables are required.
3. Vercel runs `npm install` during the build, which runs `scripts/fetch-yt-dlp.js` and fetches the newest yt-dlp binary automatically — so every redeploy also refreshes yt-dlp, which matters because platforms change their sites often and yt-dlp needs updates to keep up.

## Things worth knowing

- **Personal use only.** This tool doesn't ask for login, so it only works on **public** posts/videos. It can't fetch private or login-only content. Make sure however you use it respects each platform's terms and the original creator's rights — the app shows this reminder to users too.
- **Vercel's free (Hobby) plan limits how long one request can run.** Short clips will be fine; very long videos at high quality may hit that time limit and fail to finish. If that becomes a problem, the usual fixes are: let people choose a lower quality, or move just the `/api/download` route to a small always-on server (e.g. Railway, Render, or a VPS) instead of serverless.
- **Platforms change their sites without notice.** If downloads for one platform suddenly stop working, it's almost always yt-dlp needing an update upstream — redeploying the project (which re-downloads the latest yt-dlp) often fixes it on its own; otherwise check https://github.com/yt-dlp/yt-dlp/issues for that site.
- I built and tested this in a sandboxed environment that couldn't reach YouTube/TikTok/etc. directly (its outbound network is restricted to package registries), so the build, lint, and the full UI flow (including triggering an actual file download) are verified working — but you should do one real end-to-end test with a real link right after deploying, for each platform you care about most.
