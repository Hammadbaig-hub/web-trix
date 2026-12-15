"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { services } from "@/data/services";
import { site } from "@/data/site";
import { Logo } from "./Logo";

const year = new Date().getFullYear();

export function Footer() {
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) return null;
  return (
    <footer className="border-t border-line bg-white">
      <div className="container-x grid gap-12 py-16 md:grid-cols-12">
        <div className="md:col-span-4">
          <Logo />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted">
            Websites, custom software, Shopify & WordPress stores, AI integration, automation, and speed optimization built for businesses worldwide.
          </p>
          <p className="mt-4 text-sm font-medium text-ink-2">{site.location}</p>
        </div>
        <div className="md:col-span-3">
          <h3 className="font-mono text-xs font-semibold uppercase tracking-widest text-muted">Services</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            {services.map((s) => (
              <li key={s.id}>
                <Link href={`/services/${s.id}`} className="text-ink-2 hover:text-indigo">{s.name}</Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="md:col-span-2">
          <h3 className="font-mono text-xs font-semibold uppercase tracking-widest text-muted">Company</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            {[["/work", "Work"], ["/about", "About"], ["/pricing", "Pricing"], ["/blog", "Insights"], ["/free-audit", "Free website check"], ["/contact", "Contact"]].map(([href, label]) => (
              <li key={href}><Link href={href} className="text-ink-2 hover:text-indigo">{label}</Link></li>
            ))}
          </ul>
        </div>
        <div className="md:col-span-3">
          <h3 className="font-mono text-xs font-semibold uppercase tracking-widest text-muted">Reach us</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li><a href={`mailto:${site.email}`} className="break-all text-ink-2 hover:text-indigo">{site.email}</a></li>
            <li><a href={site.instagram} target="_blank" rel="noopener noreferrer" className="text-ink-2 hover:text-indigo">Instagram ({site.instagramHandle})</a></li>
            <li><a href={site.linkedin} target="_blank" rel="noopener noreferrer" className="text-ink-2 hover:text-indigo">LinkedIn</a></li>
          </ul>
          <Link href="/contact" className="btn-primary btn-sm mt-6">Start a project →</Link>
        </div>
      </div>
      <div className="border-t border-line">
        <div className="container-x flex flex-col items-start justify-between gap-3 py-6 text-xs text-muted sm:flex-row sm:items-center">
          <p>© {year} Webtrix. All rights reserved. Assembled in Pakistan, running businesses everywhere.</p>
          <div className="flex gap-5">
            <Link href="/terms" className="hover:text-ink">Terms</Link>
            <Link href="/privacy" className="hover:text-ink">Privacy</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
