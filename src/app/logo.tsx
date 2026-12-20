export function GrabitLogo({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      className={className}
      role="img"
      aria-label="Grabit logo"
    >
      <defs>
        <linearGradient
          id="grabit-logo-g"
          x1="2"
          y1="2"
          x2="30"
          y2="30"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor="#34d1bf" />
          <stop offset="1" stopColor="#6b7cf0" />
        </linearGradient>
      </defs>
      <rect width="32" height="32" rx="9" fill="url(#grabit-logo-g)" />
      <path
        d="M16 8.3v10.4m0 0 4.1-4.1m-4.1 4.1-4.1-4.1M9.3 23h13.4"
        stroke="#ffffff"
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
