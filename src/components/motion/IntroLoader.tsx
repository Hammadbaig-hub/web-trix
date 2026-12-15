"use client";

import { usePathname } from "next/navigation";
import { LogoMark } from "../Logo";

// Branded loading screen for a full page load. The animation is pure CSS: it plays and
// lifts away by itself in about 1.4 seconds and never blocks clicks. Moving between pages
// inside the site does not show it again. Hidden on the private admin pages.
export function IntroLoader() {
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) return null; // not on the private dashboard
  return (
    <div className="intro-loader" aria-hidden="true">
      <div className="flex flex-col items-center gap-5">
        <div className="intro-logo"><LogoMark className="h-16 w-16" /></div>
        <div className="font-display text-2xl font-extrabold tracking-tight text-ink">
          webtrix<span className="text-coral">.pk</span>
        </div>
        <div className="h-[3px] w-40 overflow-hidden rounded-full bg-line">
          <div className="intro-bar h-full rounded-full bg-gradient-to-r from-indigo via-violet to-coral" />
        </div>
      </div>
    </div>
  );
}
