import type { Metadata } from "next";
import Link from "next/link";
import { GrabitLogo } from "../../logo";

const SITE_URL = "https://bitgub-for-you-downloader-5a6s.vercel.app";
const PAGE_URL = `${SITE_URL}/blog/pinterest-video-downloader`;

export const metadata: Metadata = {
  title: "Pinterest Video Downloader: Save Pins & Videos Free (2026 Guide)",
  description:
    "The complete guide to downloading Pinterest videos and Pins in HD — free, with no app install, no Pinterest account required, and no watermark added.",
  alternates: {
    canonical: PAGE_URL,
  },
  openGraph: {
    title: "Pinterest Video Downloader: Save Pins & Videos Free",
    description:
      "Download Pinterest videos and Pins in HD — free, no app install, no account required.",
    url: PAGE_URL,
    type: "article",
  },
};

const faqs = [
  {
    q: "Do I need a Pinterest account to download a video?",
    a: "No. As long as the Pin is public — which almost all Pins are, since Pinterest is built around open discovery — you don't need to log in or have an account to download it with Grabit. You only need the Pin's link.",
  },
  {
    q: "Can I download someone's private board videos?",
    a: "No. A Pin saved to a private or secret board isn't visible to anyone without access to that board, the same way a private Instagram post isn't visible publicly. If you can't open the Pin's link in a normal browser without logging in, no downloader can read it either.",
  },
  {
    q: "Why does my Pinterest link download the wrong video, or fail?",
    a: "The most common cause is copying the board or profile link instead of the individual Pin's link, or copying a shortened share link that redirects before loading. Open the specific Pin first (tap it so it's full-screen), then copy that exact URL, and double-check it starts with pinterest.com/pin/ or pin.it before pasting it into Grabit.",
  },
  {
    q: "Is the original Pinterest video quality kept?",
    a: "Yes. Grabit downloads the same video file Pinterest streams to your browser or app — it doesn't recompress, resize, or alter it. If more than one quality is available, Grabit lists each option so you can choose.",
  },
  {
    q: "Can I download a Pinterest video as just audio (MP3)?",
    a: "Yes. If a Pin's video has a soundtrack or voiceover you want on its own, pick the Audio only (MP3) option instead of the video download, and Grabit extracts just the sound.",
  },
  {
    q: "Is it free, and is there a limit on how many Pins I can download?",
    a: "Yes, Grabit is completely free to use for Pinterest videos, with no daily or monthly download limit.",
  },
];

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((item) => ({
    "@type": "Question",
    name: item.q,
    acceptedAnswer: {
      "@type": "Answer",
      text: item.a,
    },
  })),
};

export default function PinterestDownloaderArticle() {
  return (
    <div className="flex flex-1 flex-col bg-bg">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <main className="mx-auto w-full max-w-[720px] px-6 py-16 sm:py-20">
        <Link href="/" className="mb-6 flex w-fit items-center gap-2">
          <GrabitLogo className="h-7 w-7 shrink-0" />
          <span className="font-display text-[0.95rem] font-semibold tracking-tight text-text">
            Grabit
          </span>
        </Link>
        <Link
          href="/"
          className="text-[0.875rem] text-text-muted transition-colors hover:text-accent"
        >
          ← Back to Grabit
        </Link>

        <h1 className="font-display mt-6 text-[2rem] font-semibold leading-tight tracking-tight text-text sm:text-[2.4rem]">
          Pinterest Video Downloader: How to Save Pins and Videos (Free, No
          App Needed)
        </h1>
        <p className="mt-4 text-[1.0625rem] leading-7 text-text-muted">
          Everything you need to know about saving Pinterest videos to your
          phone or computer in HD — how Pin links work, why some downloads
          fail, and the exact steps to do it with Grabit.
        </p>

        <article className="mt-10 space-y-8 text-[0.975rem] leading-7 text-text">
          <section>
            <h2 className="font-display text-[1.25rem] font-semibold text-text">
              Why Pinterest doesn&apos;t have a built-in download button
            </h2>
            <p className="mt-3 text-text-muted">
              Pinterest is built for saving ideas to boards inside Pinterest
              itself, not for exporting files to your device — so while every
              Pin has a &quot;Save&quot; button, that only bookmarks the Pin
              on your own Pinterest account. It doesn&apos;t give you a video
              file you can keep, share outside the app, or use offline.
              That&apos;s the gap a Pinterest video downloader like Grabit
              fills: it reads the public Pin link you give it, finds the
              actual video file Pinterest streams when you play the Pin, and
              lets your browser save a real copy of it.
            </p>
          </section>

          <section>
            <h2 className="font-display text-[1.25rem] font-semibold text-text">
              Finding the right link: Pin links vs. board and profile links
            </h2>
            <p className="mt-3 text-text-muted">
              Pinterest URLs can point to a few different things, and only
              one kind works for downloading a video:
            </p>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-text-muted">
              <li>
                <strong>A Pin link</strong> (looks like{" "}
                <code className="rounded bg-surface px-1 py-0.5 text-[0.85em]">
                  pinterest.com/pin/123456789
                </code>{" "}
                or a shortened{" "}
                <code className="rounded bg-surface px-1 py-0.5 text-[0.85em]">
                  pin.it/...
                </code>{" "}
                link) — this points to one specific Pin, which is what
                Grabit needs.
              </li>
              <li>
                <strong>A board link</strong> — points to a whole collection
                of Pins, not any single video. Open the video Pin you want
                from inside the board first.
              </li>
              <li>
                <strong>A profile link</strong> — points to a person&apos;s
                whole account. Same idea: open the specific Pin, then copy
                that link.
              </li>
            </ul>
            <p className="mt-3 text-text-muted">
              Tapping the share icon on an open Pin and choosing{" "}
              <strong>Copy link</strong> always gives you the right kind of
              link, whether you&apos;re on the Pinterest app or the website.
            </p>
          </section>

          <section>
            <h2 className="font-display text-[1.25rem] font-semibold text-text">
              How to download a Pinterest video with Grabit, step by step
            </h2>
            <ol className="mt-3 list-decimal space-y-2 pl-5 text-text-muted">
              <li>
                Open the video Pin in the Pinterest app or on
                pinterest.com, tap the share icon, and choose{" "}
                <strong>Copy link</strong>.
              </li>
              <li>
                Go to{" "}
                <Link href="/" className="text-accent hover:underline">
                  Grabit
                </Link>{" "}
                and paste the link into the box on the homepage.
              </li>
              <li>
                Tap <strong>Get video</strong>. Grabit reads the Pin and
                shows you its thumbnail, title, and the qualities you can
                download it in.
              </li>
              <li>
                Choose a resolution — the highest available option matches
                the quality the video was originally uploaded in. For just
                the sound, pick <strong>Audio only (MP3)</strong> instead.
              </li>
              <li>
                Your browser saves the file straight to your device&apos;s
                normal downloads folder or Photos/Gallery app — no extra
                app, account, or payment needed.
              </li>
            </ol>
          </section>

          <section>
            <h2 className="font-display text-[1.25rem] font-semibold text-text">
              Common reasons a Pinterest download fails
            </h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-text-muted">
              <li>
                <strong>It&apos;s a board or profile link, not a Pin link.</strong>{" "}
                Open the specific video Pin and copy its own link instead.
              </li>
              <li>
                <strong>The Pin is on a private or secret board.</strong>{" "}
                If you&apos;d need to log in or be invited to see it, no
                downloader can reach it either.
              </li>
              <li>
                <strong>The Pin has been removed or the original source video is gone.</strong>{" "}
                Many Pins link out to a video hosted elsewhere (a blog, a
                TikTok or Instagram re-pin); if that original video was
                deleted, Pinterest&apos;s copy can stop working too.
              </li>
              <li>
                <strong>The link got cut off or mangled when it was shared.</strong>{" "}
                This happens most often with links pasted from chat apps.
                Re-open the Pin and copy the link again if something looks
                off.
              </li>
            </ul>
            <p className="mt-3 text-text-muted">
              A quick way to check: open the link in a private/incognito
              browser tab. If the video plays there without logging in,
              Grabit should be able to read it too.
            </p>
          </section>

          <section>
            <h2 className="font-display text-[1.25rem] font-semibold text-text">
              HD quality and audio-only downloads
            </h2>
            <p className="mt-3 text-text-muted">
              Grabit lists whichever qualities it finds for a given Pin, so
              you can pick the highest one for a permanent copy, or a lower
              one to save storage and bandwidth. If you only want the audio
              from a Pin&apos;s video — a song, a voiceover, a recipe
              narration — the <strong>Audio only (MP3)</strong> option pulls
              out just the sound without downloading the full video file.
            </p>
          </section>

          <section>
            <h2 className="font-display text-[1.25rem] font-semibold text-text">
              Using downloaded Pinterest videos responsibly
            </h2>
            <p className="mt-3 text-text-muted">
              Saving a video for your own offline viewing — a recipe, a DIY
              tutorial, inspiration for a project — is generally fine.
              Re-uploading it as your own, using it commercially, or
              removing the original creator&apos;s credit is different: a
              lot of what&apos;s pinned on Pinterest is itself a repost from
              another creator&apos;s blog, YouTube channel, or social
              account, so the real copyright usually belongs to someone
              other than whoever pinned it. If you want to share or reuse a
              video publicly, track down the original creator through the
              Pin&apos;s source link and ask permission or credit them
              directly.
            </p>
          </section>

          <section>
            <h2 className="font-display text-[1.25rem] font-semibold text-text">
              Frequently asked questions
            </h2>
            <div className="mt-4 space-y-5">
              {faqs.map((item) => (
                <div key={item.q}>
                  <h3 className="font-medium text-text">{item.q}</h3>
                  <p className="mt-1.5 text-text-muted">{item.a}</p>
                </div>
              ))}
            </div>
          </section>
        </article>

        <div className="mt-14 rounded-2xl border border-line bg-surface p-6 text-center">
          <p className="text-[0.975rem] text-text">
            Ready to save a Pinterest video?
          </p>
          <Link
            href="/"
            className="mt-3 inline-block rounded-xl bg-accent px-6 py-3 text-[0.95rem] font-medium text-[#06201c] transition-colors hover:bg-accent-strong"
          >
            Open Grabit
          </Link>
        </div>
      </main>
    </div>
  );
}
