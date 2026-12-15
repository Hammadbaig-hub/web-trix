"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const KEY = "wtx_offer_seen";
const SKIP = ["/contact", "/free-audit", "/admin", "/privacy", "/terms"];

// A single, polite offer shown at most once a week: after real engagement
// (deep scroll or time on site) or when a desktop visitor is about to leave.
export function LeadPopup() {
  const pathname = usePathname();
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (SKIP.some((p) => pathname.startsWith(p))) return;
    try {
      const seen = Number(localStorage.getItem(KEY) || 0);
      if (Date.now() - seen < 7 * 864e5) return;
    } catch {}
    let fired = false;
    const fire = () => {
      if (fired) return;
      fired = true;
      setShow(true);
      try { localStorage.setItem(KEY, String(Date.now())); } catch {}
      cleanup();
    };
    const onScroll = () => {
      const h = document.documentElement;
      if ((h.scrollTop + h.clientHeight) / h.scrollHeight > 0.7) fire();
    };
    const onLeave = (e: MouseEvent) => { if (e.clientY <= 0) fire(); };
    const timer = setTimeout(fire, 75_000);
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    function cleanup() {
      clearTimeout(timer);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("mouseleave", onLeave);
    }
    return cleanup;
  }, [pathname]);

  useEffect(() => {
    if (!show) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setShow(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [show]);

  if (!show) return null;
  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center bg-ink/40 p-4 backdrop-blur-sm sm:items-center" onClick={() => setShow(false)}>
      <div role="dialog" aria-modal="true" aria-labelledby="offer-title" className="relative w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-lift" onClick={(e) => e.stopPropagation()}>
        <div className="grid-bg relative bg-soft px-7 pb-6 pt-8">
          <button type="button" onClick={() => setShow(false)} aria-label="Close" className="absolute right-3 top-3 rounded-full p-2 text-muted hover:bg-white">✕</button>
          <span className="badge">Free · takes 10 seconds</span>
          <h2 id="offer-title" className="mt-4 font-display text-3xl font-extrabold leading-tight">Is your website losing you customers?</h2>
        </div>
        <div className="px-7 pb-7 pt-5">
          <p className="text-muted">Run our free instant check for speed, SEO, security and AI-search readiness: see your site the way ChatGPT sees it. Then, if you want, a human sends you a prioritised fix plan. No sign-up, no spam.</p>
          <div className="mt-6 flex flex-col gap-2.5">
            <Link href="/free-audit" onClick={() => setShow(false)} className="btn-accent py-3.5">Check my website free →</Link>
            <Link href="/contact" onClick={() => setShow(false)} className="btn-ghost py-3">No site yet? Plan a new build</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
