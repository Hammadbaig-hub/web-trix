"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { site } from "@/data/site";

export function MobileCta() {
  const pathname = usePathname();
  if (pathname.startsWith("/admin") || pathname.startsWith("/contact")) return null;
  return (
    <div className="no-print fixed inset-x-0 bottom-0 z-50 flex gap-2 border-t border-line bg-white/95 p-3 backdrop-blur sm:hidden">
      {site.whatsapp ? (
        <a href={`https://wa.me/${site.whatsapp}?text=${encodeURIComponent("Hi Webtrix, I'd like to discuss a project.")}`} target="_blank" rel="noopener noreferrer" className="btn-ghost flex-1 py-3">WhatsApp</a>
      ) : (
        <Link href="/free-audit" className="btn-ghost flex-1 py-3">Free check</Link>
      )}
      <Link href="/contact" className="btn-accent flex-[1.4] py-3">Get a quote →</Link>
    </div>
  );
}
