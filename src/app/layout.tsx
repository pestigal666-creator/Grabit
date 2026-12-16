import type { Metadata } from "next";
import Script from "next/script";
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
      <body className="min-h-full flex flex-col">
        {children}
        {/* Adsterra ad unit */}
        <div id="container-e3b7e370612ed852b652b40f5b8f9fa1" />
        <Script
          src="https://bellnewyork.org/21/e3b7e370612ed852b652b40f5b8f9fa1"
          strategy="afterInteractive"
          data-cfasync="false"
        />
      </body>
    </html>
  );
}
