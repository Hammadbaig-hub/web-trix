import { Suspense } from "react";
import { PageSkeleton } from "@/components/PageSkeleton";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getService, services } from "@/data/services";
import { projects } from "@/data/projects";
import { posts } from "@/data/posts";
import { site, universalTerms } from "@/data/site";
import { ServiceIcon } from "@/components/ServiceIcon";
import { CtaBand } from "@/components/CtaBand";
import { JsonLd } from "@/components/JsonLd";

export function generateStaticParams() {
  return services.map((s) => ({ id: s.id }));
}

export async function generateMetadata({ params }: PageProps<"/services/[id]">): Promise<Metadata> {
  const s = getService((await params).id);
  if (!s) return {};
  return { title: s.name, description: `${s.promise} ${s.glance}. Timeline: ${s.timeline}`, alternates: { canonical: `/services/${s.id}` } };
}

export default function ServicePage({ params }: PageProps<"/services/[id]">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Content params={params} />
    </Suspense>
  );
}

async function Content({ params }: { params: PageProps<"/services/[id]">["params"] }) {
  const s = getService((await params).id);
  if (!s) notFound();
  const related = projects.filter((p) => p.services.includes(s.id));
  const relatedPosts = posts.filter((p) => p.service === s.id).slice(0, 2);
  const others = services.filter((x) => x.id !== s.id).slice(0, 3);

  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "Service", name: s.name, description: s.promise, provider: { "@type": "Organization", name: "Webtrix", url: site.url }, areaServed: "Worldwide", serviceType: s.name }} />
      <section className="grid-bg relative overflow-hidden border-b border-line">
        <div className="pointer-events-none absolute -right-32 -top-20 h-96 w-96 rounded-full bg-lavender/50 blur-3xl" />
        <div className="container-x relative grid gap-12 py-16 sm:py-24 lg:grid-cols-[1.4fr_1fr] lg:items-end">
          <div>
            <Link href="/services" className="text-sm font-medium text-muted hover:text-indigo">← All services</Link>
            <div className="mt-6 flex items-center gap-4">
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-indigo shadow-card"><ServiceIcon id={s.id} className="h-8 w-8" /></span>
              <span className="font-mono text-sm text-muted">Service {s.num}</span>
            </div>
            <h1 className="title-display mt-6 text-[clamp(2.5rem,6vw,4.5rem)]">{s.name}</h1>
            <p className="lead mt-5 max-w-2xl">{s.promise} {s.outcome}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href={`/contact?service=${s.id}`} className="btn-accent px-7 py-4 text-base">Get a fixed quote →</Link>
              <Link href="/pricing#planner" className="btn-ghost px-7 py-4 text-base">Plan my timeline</Link>
            </div>
          </div>
          <div className="card p-6">
            <dl className="space-y-4 text-sm">
              <div><dt className="text-muted">At a glance</dt><dd className="mt-1 font-medium text-ink">{s.glance}</dd></div>
              <div><dt className="text-muted">Timeline</dt><dd className="mt-1 font-medium text-ink">{s.timeline}</dd></div>
              <div><dt className="text-muted">Revisions</dt><dd className="mt-1 font-medium text-ink">{s.revisions}</dd></div>
              <div><dt className="text-muted">Stack</dt><dd className="mt-2 flex flex-wrap gap-1.5">{s.tech.map((t) => <span key={t} className="chip">{t}</span>)}</dd></div>
            </dl>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container-x grid gap-10 lg:grid-cols-[1.5fr_1fr]">
          <div className="space-y-6">
            <div className="card reveal p-7 sm:p-9">
              <h2 className="font-display text-2xl font-bold">What’s included</h2>
              <ul className="mt-6 space-y-4">
                {s.included.map((x) => (
                  <li key={x} className="flex gap-3 text-ink-2"><span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-mint text-xs text-success">✓</span>{x}</li>
                ))}
              </ul>
            </div>
            <div className="grid gap-6 md:grid-cols-2">
              <div className="card reveal p-7">
                <h2 className="font-display text-lg font-bold">What we need from you</h2>
                <p className="mt-3 text-[15px] leading-relaxed text-muted">Your {s.need}</p>
              </div>
              <div className="card reveal p-7" data-delay="60">
                <h2 className="font-display text-lg font-bold">Not included</h2>
                <p className="mt-3 text-[15px] leading-relaxed text-muted">{s.notIncluded.charAt(0).toUpperCase() + s.notIncluded.slice(1)}</p>
              </div>
            </div>
            <div className="card reveal p-7 sm:p-9">
              <h2 className="font-display text-lg font-bold">Service-specific terms</h2>
              <ul className="mt-4 space-y-3">
                {s.specific.map((x) => <li key={x} className="flex gap-3 text-[15px] text-muted"><span className="text-coral">•</span>{x}</li>)}
              </ul>
              <details className="group mt-6 rounded-xl border border-line bg-paper px-5 py-4">
                <summary className="cursor-pointer list-none font-semibold text-ink [&::-webkit-details-marker]:hidden">
                  Terms that apply to every project (13 clauses) <span className="float-right text-indigo transition group-open:rotate-45">+</span>
                </summary>
                <ol className="mt-4 list-decimal space-y-2.5 pl-5 text-sm text-muted">
                  {universalTerms.map((t) => <li key={t}>{t}</li>)}
                </ol>
              </details>
            </div>
          </div>

          <aside className="space-y-6 lg:sticky lg:top-28 lg:self-start">
            <div className="card reveal p-7">
              <h2 className="font-display text-lg font-bold">Perfect for</h2>
              <ul className="mt-4 space-y-2.5">
                {s.forWho.map((x) => <li key={x} className="flex gap-2 text-[15px] text-ink-2"><span className="text-indigo">→</span>{x}</li>)}
              </ul>
            </div>
            <div className="reveal rounded-xl2 bg-ink p-7 text-white">
              <h2 className="font-display text-xl font-bold">Get your fixed quote</h2>
              <p className="mt-2 text-sm text-white/70">Tell us what you need. A human replies within one business day with a written scope and price.</p>
              <Link href={`/contact?service=${s.id}`} className="btn-accent mt-6 w-full">Start my brief →</Link>
            </div>
            {related.length > 0 && (
              <div className="card reveal p-7">
                <h2 className="font-display text-lg font-bold">See it in action</h2>
                <ul className="mt-4 space-y-3">
                  {related.map((p) => (
                    <li key={p.slug}><Link href={`/work/${p.slug}`} className="group flex items-center justify-between gap-2 text-[15px] font-medium text-ink-2 hover:text-indigo">{p.title} <span className="text-xs text-muted">{p.label}</span></Link></li>
                  ))}
                </ul>
              </div>
            )}
            {relatedPosts.length > 0 && (
              <div className="card reveal p-7">
                <h2 className="font-display text-lg font-bold">Read first</h2>
                <ul className="mt-4 space-y-3">
                  {relatedPosts.map((p) => <li key={p.slug}><Link href={`/blog/${p.slug}`} className="text-[15px] font-medium text-ink-2 hover:text-indigo">{p.title}</Link></li>)}
                </ul>
              </div>
            )}
          </aside>
        </div>
      </section>

      <section className="section border-t border-line bg-white">
        <div className="container-x">
          <h2 className="reveal font-display text-3xl font-bold">Often combined with</h2>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {others.map((o) => (
              <Link key={o.id} href={`/services/${o.id}`} className="card-hover reveal p-6">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-soft text-indigo"><ServiceIcon id={o.id} /></span>
                <h3 className="mt-4 font-display text-lg font-bold">{o.name}</h3>
                <p className="mt-1 text-sm text-muted">{o.promise}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>
      <div className="h-24" />
      <CtaBand />
    </>
  );
}
