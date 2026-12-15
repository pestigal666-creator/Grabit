import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Grabit — Save any video, from any link",
  description:
    "Paste a YouTube, TikTok, Instagram, Facebook or Pinterest link and save the video to your device.",
  verification: {
    google: "9iNs-VNr-hz4JVhilPK7P6ULKP5JDUi1p2TKCyc-CaI",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
