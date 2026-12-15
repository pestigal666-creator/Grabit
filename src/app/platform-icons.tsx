// Minimal monochrome marks, drawn for this app (not the platforms' official
// logos) so the row reads as a calm, consistent set rather than a strip of
// brand badges.
export function YouTubeMark(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" {...props}>
      <rect x="2" y="5" width="20" height="14" rx="4" stroke="currentColor" strokeWidth="1.6" />
      <path d="M10 9.2v5.6l5-2.8-5-2.8Z" fill="currentColor" />
    </svg>
  );
}

export function TikTokMark(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" {...props}>
      <path
        d="M13.5 3h2.3c.3 1.9 1.6 3.4 3.7 3.7v2.3c-1.4 0-2.7-.4-3.7-1.2v6.6a5 5 0 1 1-4.3-4.95v2.4a2.6 2.6 0 1 0 2 2.53V3Z"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function InstagramMark(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" {...props}>
      <rect x="3" y="3" width="18" height="18" rx="5" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="17" cy="7" r="1" fill="currentColor" />
    </svg>
  );
}

export function FacebookMark(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" {...props}>
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.6" />
      <path
        d="M13.8 21v-6.6h2.1l.3-2.5h-2.4V10.3c0-.7.2-1.2 1.3-1.2h1.3V6.9c-.2 0-1-.1-1.9-.1-1.9 0-3.2 1.1-3.2 3.3v1.8H9.9v2.5h2v6.6"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function PinterestMark(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" {...props}>
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.6" />
      <path
        d="M9.5 18c.6-1.6 1.4-4.3 1.4-4.3m0 0c-.3-.6-.4-1.9.2-3 .8-1.5 2.9-1.3 3.2.4.2 1.1-.6 2.9-.9 3.9-.3 1 .4 1.9 1.4 1.9 1.7 0 3-1.9 3-4.5 0-2.4-1.8-4.3-4.6-4.3-3.2 0-5 2.3-5 4.7 0 .9.3 1.6.7 2.1M10.9 13.7l.3-1.3"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
