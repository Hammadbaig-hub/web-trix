import Link from "next/link";

export function LogoMark({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="wtx-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#534AB7" />
          <stop offset="1" stopColor="#6A5AE0" />
        </linearGradient>
      </defs>
      <rect width="40" height="40" rx="11" fill="url(#wtx-g)" />
      <path d="M9 13l4.6 14L20 15.5 26.4 27 31 13" fill="none" stroke="#fff" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="31" cy="13" r="2.6" fill="#E0602F" />
    </svg>
  );
}

export function Logo() {
  return (
    <Link href="/" className="group inline-flex items-center gap-2.5" aria-label="Webtrix home">
      <LogoMark />
      <span className="font-display text-xl font-extrabold tracking-tight text-ink">
        webtrix<span className="text-coral">.pk</span>
      </span>
    </Link>
  );
}
