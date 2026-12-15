"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { nav, site } from "@/data/site";
import { Logo } from "./Logo";

export function Header() {
  const pathname = usePathname();
  // The menu belongs to the page it was opened on, so it closes itself on navigation.
  const [openAt, setOpenAt] = useState<string | null>(null);
  const open = openAt === pathname;
  const setOpen = (fn: (v: boolean) => boolean) => setOpenAt(fn(open) ? pathname : null);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (pathname.startsWith("/admin")) return null;

  return (
    <>
      {site.availability.open && (
        <div className="bg-ink text-white">
          <div className="container-x flex items-center justify-center gap-2 py-2 text-center text-xs sm:text-[13px]">
            <span className="h-2 w-2 shrink-0 animate-pulse-dot rounded-full bg-emerald-400" />
            <span className="opacity-90">{site.availability.message}</span>
            <Link href="/free-audit" className="ml-1 hidden font-semibold text-[#ffb491] underline-offset-4 hover:underline sm:inline">
              Get a free website check →
            </Link>
          </div>
        </div>
      )}
      <header
        className={`sticky top-0 z-50 transition-all duration-300 ${
          scrolled ? "border-b border-line bg-white/85 shadow-[0_4px_24px_-16px_rgba(20,18,43,0.25)] backdrop-blur-xl" : "bg-paper/60 backdrop-blur"
        }`}
      >
        <div className="container-x flex h-16 items-center justify-between gap-6 sm:h-[72px]">
          <Logo />
          <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
            {nav.map((item) => {
              const active = pathname === item.href || pathname.startsWith(item.href + "/");
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                    active ? "bg-soft text-indigo" : "text-ink-2 hover:bg-soft hover:text-ink"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
          <div className="hidden items-center gap-2 lg:flex">
            <Link href="/free-audit" className="btn-ghost btn-sm">Free website check</Link>
            <Link href="/contact" className="btn-primary btn-sm">Start a project →</Link>
          </div>
          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line bg-white lg:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h10" />}
            </svg>
          </button>
        </div>
        {open && (
          <div className="border-t border-line bg-white lg:hidden">
            <nav className="container-x flex flex-col py-4" aria-label="Mobile">
              {[{ href: "/", label: "Home" }, ...nav, { href: "/free-audit", label: "Free website check" }, { href: "/contact", label: "Contact" }].map((item) => (
                <Link key={item.href} href={item.href} className="border-b border-line/70 py-3.5 font-display text-lg font-semibold text-ink">
                  {item.label}
                </Link>
              ))}
              <Link href="/contact" className="btn-accent mt-5">Start a project →</Link>
            </nav>
          </div>
        )}
      </header>
    </>
  );
}
