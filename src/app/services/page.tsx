import type { Metadata } from "next";
import Link from "next/link";
import { services } from "@/data/services";
import { PageHero } from "@/components/PageHero";
import { ServiceIcon } from "@/components/ServiceIcon";
import { ServiceFinder } from "@/components/ServiceFinder";
import { CtaBand } from "@/components/CtaBand";

export const metadata: Metadata = {
  title: "Services",
  description: "Websites & web apps, custom software, Shopify stores, WordPress & WooCommerce, AI integration, automation, and SEO & speed optimization. Clear scope, fixed quotes, 100% ownership.",
  alternates: { canonical: "/services" },
};

export default function ServicesPage() {
  return (
    <>
      <PageHero eyebrow="07 core disciplines" title="Seven things we build ridiculously well." text="Pick one track or bolt several together. Every build ships fast, clean, and 100% yours. Each service lists exactly what’s included and what isn’t, so there are no surprises." />
      <section className="section">
        <div className="container-x space-y-5">
          {services.map((s, i) => (
            <Link key={s.id} href={`/services/${s.id}`} className="card-hover spotlight reveal group grid gap-6 p-7 sm:p-9 md:grid-cols-[auto_1fr_auto] md:items-center" data-delay={(i % 2) * 60}>
              <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-soft text-indigo transition group-hover:bg-indigo group-hover:text-white"><ServiceIcon id={s.id} className="h-9 w-9" /></span>
              <div>
                <div className="flex flex-wrap items-center gap-3">
                  <span className="font-mono text-xs text-muted">{s.num}</span>
                  <h2 className="font-display text-2xl font-bold">{s.name}</h2>
                </div>
                <p className="mt-2 text-muted">{s.promise}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {s.tech.map((t) => <span key={t} className="chip">{t}</span>)}
                </div>
              </div>
              <div className="md:text-right">
                <div className="text-xs uppercase tracking-wider text-muted">Typical timeline</div>
                <div className="mt-1 max-w-[220px] text-sm font-medium text-ink-2 md:ml-auto">{s.timeline.split(" · ")[0]}</div>
                <span className="mt-4 inline-block text-sm font-semibold text-indigo transition group-hover:translate-x-1">Full scope →</span>
              </div>
            </Link>
          ))}
        </div>
      </section>
      <section className="section border-y border-line bg-white">
        <div className="container-x grid gap-10 lg:grid-cols-[1fr_1.3fr] lg:items-center">
          <div className="reveal">
            <p className="eyebrow">3-tap finder</p>
            <h2 className="title-section mt-5">Which service do I need?</h2>
            <p className="lead mt-5">Three questions, ten seconds, one clear recommendation.</p>
          </div>
          <div className="reveal"><ServiceFinder /></div>
        </div>
      </section>
      <div className="h-24" />
      <CtaBand />
    </>
  );
}
