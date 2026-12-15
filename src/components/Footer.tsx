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
          <ul className="mt-4 space-y-3 text-sm">
            {site.phones.map((p) => (
              <li key={p.tel}>
                <a href={`tel:${p.tel}`} className="group inline-flex items-center gap-2.5 font-medium text-ink-2 hover:text-indigo">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-soft text-indigo transition-colors group-hover:bg-indigo group-hover:text-white" aria-hidden="true">
                    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z" /></svg>
                  </span>
                  <span className="tabular-nums">{p.label}</span>
                </a>
              </li>
            ))}
            <li>
              <a href={`mailto:${site.email}`} className="group inline-flex items-center gap-2.5 text-ink-2 hover:text-indigo">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-soft text-indigo transition-colors group-hover:bg-indigo group-hover:text-white" aria-hidden="true">
                  <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="4" width="20" height="16" rx="2" /><path d="m22 7-10 6L2 7" /></svg>
                </span>
                <span className="break-all">{site.email}</span>
              </a>
            </li>
            <li className="flex gap-2 pt-1">
              <a href={site.instagram} target="_blank" rel="noopener noreferrer" className="chip hover:border-indigo hover:text-indigo">Instagram</a>
              <a href={site.linkedin} target="_blank" rel="noopener noreferrer" className="chip hover:border-indigo hover:text-indigo">LinkedIn</a>
            </li>
          </ul>
          <p className="mt-3 text-xs text-muted">{site.replyPromise}.</p>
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
