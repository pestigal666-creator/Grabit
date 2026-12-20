import type { Metadata } from "next";
import Link from "next/link";
import { GrabitLogo } from "../../logo";

const SITE_URL = "https://bitgub-for-you-downloader-5a6s.vercel.app";

export const metadata: Metadata = {
  title: "How to Download Videos from YouTube, TikTok, Instagram & More (Free, 2026 Guide)",
  description:
    "A simple, free way to save videos from YouTube, TikTok, Instagram, Facebook and Pinterest in a few clicks — no software install, no sign-up, no watermark.",
  alternates: {
    canonical: `${SITE_URL}/blog/how-to-download-videos`,
  },
  openGraph: {
    title: "How to Download Videos from YouTube, TikTok, Instagram & More",
    description:
      "A simple, free way to save videos from YouTube, TikTok, Instagram, Facebook and Pinterest in a few clicks.",
    url: `${SITE_URL}/blog/how-to-download-videos`,
    type: "article",
  },
};

const faqs = [
  {
    q: "Is it free to download videos with Grabit?",
    a: "Yes. Grabit is completely free to use — paste a link, pick a quality, and save the video. There's no sign-up and no limit on how many videos you can download.",
  },
  {
    q: "Do I need to install an app or browser extension?",
    a: "No. Grabit runs entirely in your browser. You don't need to install anything on your phone or computer, and it works on both.",
  },
  {
    q: "Will the downloaded video have a watermark?",
    a: "Grabit downloads the original video file from the source, so there's no extra watermark added by Grabit itself. Some platforms (like TikTok) embed their own watermark in certain videos — that's part of the original file, not something we add.",
  },
  {
    q: "Can I download just the audio, as an MP3?",
    a: "Yes. After pasting a link, you'll see an \"Audio only (MP3)\" option alongside the video quality options.",
  },
  {
    q: "Can I download private videos?",
    a: "No. Grabit can only read videos that are publicly accessible, the same way any visitor to that link could watch them. Private, friends-only, or age-restricted content isn't supported.",
  },
  {
    q: "Is it legal to download videos?",
    a: "Downloading a video for personal, offline viewing is generally fine, but republishing, reselling, or otherwise reusing someone else's video without permission usually isn't. Always respect the platform's terms of service and the original creator's rights.",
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

export default function HowToDownloadVideosArticle() {
  return (
    <div className="flex flex-1 flex-col bg-bg">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <main className="mx-auto w-full max-w-[720px] px-6 py-16 sm:py-20">
        <Link
          href="/"
          className="mb-6 flex w-fit items-center gap-2"
        >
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
          How to Download Videos from YouTube, TikTok, Instagram, Facebook
          and Pinterest
        </h1>
        <p className="mt-4 text-[1.0625rem] leading-7 text-text-muted">
          A short, practical guide to saving videos from the web to your
          phone or computer — free, in your browser, with no app to install.
        </p>

        <article className="mt-10 space-y-8 text-[0.975rem] leading-7 text-text">
          <section>
            <h2 className="font-display text-[1.25rem] font-semibold text-text">
              Why download a video instead of just watching it?
            </h2>
            <p className="mt-3 text-text-muted">
              Streaming apps are great until you lose signal, run out of
              data, or the video gets taken down. Saving a copy locally
              means you can watch it offline on a flight, re-use a clip for
              a school or work project, keep a recipe video for later, or
              archive something before it disappears. The tricky part is
              that YouTube, TikTok, Instagram, Facebook and Pinterest
              don&apos;t give you a built-in &quot;Save video&quot; button for most
              content — that&apos;s the gap a tool like Grabit fills.
            </p>
          </section>

          <section>
            <h2 className="font-display text-[1.25rem] font-semibold text-text">
              Downloading a video with Grabit, step by step
            </h2>
            <ol className="mt-3 list-decimal space-y-2 pl-5 text-text-muted">
              <li>
                Open the video you want on YouTube, TikTok, Instagram,
                Facebook or Pinterest and copy its link (the share button is
                usually the fastest way to do this).
              </li>
              <li>
                Go to{" "}
                <Link href="/" className="text-accent hover:underline">
                  Grabit
                </Link>{" "}
                and paste the link into the box on the homepage.
              </li>
              <li>
                Press <strong>Get video</strong>. Grabit reads the link and
                shows you the video&apos;s title, thumbnail and the
                qualities available to download.
              </li>
              <li>
                Pick a resolution (for example 1080p or 720p) for a video
                file, or choose <strong>Audio only (MP3)</strong> if you
                just want the sound.
              </li>
              <li>
                Your browser downloads the file straight to your device —
                no extra steps, no account required.
              </li>
            </ol>
          </section>

          <section>
            <h2 className="font-display text-[1.25rem] font-semibold text-text">
              Tips for a smoother download
            </h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-text-muted">
              <li>
                Use the original share link from the app (the one with a
                short domain, like youtu.be or vt.tiktok.com) rather than a
                link copied out of a browser&apos;s address bar — it&apos;s
                less likely to include extra tracking parameters that can
                confuse the lookup.
              </li>
              <li>
                If a video fails to load, double check that it&apos;s
                public. Private accounts, friends-only posts, and some
                age-restricted videos can&apos;t be read by any
                downloader, Grabit included.
              </li>
              <li>
                For long videos, picking a lower resolution (like 480p or
                720p) gives you a smaller file and a faster download if
                you&apos;re on mobile data.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="font-display text-[1.25rem] font-semibold text-text">
              Which sites does Grabit support?
            </h2>
            <p className="mt-3 text-text-muted">
              Grabit currently works with public video links from{" "}
              <strong>YouTube</strong>, <strong>TikTok</strong>,{" "}
              <strong>Instagram</strong>, <strong>Facebook</strong> and{" "}
              <strong>Pinterest</strong>. For each one, you get the same
              simple flow: paste the link, pick a quality, download.
            </p>
          </section>

          <section>
            <h2 className="font-display text-[1.25rem] font-semibold text-text">
              A quick note on using downloaded videos responsibly
            </h2>
            <p className="mt-3 text-text-muted">
              Saving a video for your own, personal offline viewing is
              usually fine. Re-uploading someone else&apos;s video,
              monetizing it, or passing it off as your own is a different
              matter — that can violate the platform&apos;s terms and the
              original creator&apos;s rights. When in doubt, ask the
              creator, credit them clearly, or simply keep the download for
              yourself.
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
            Ready to save a video?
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
