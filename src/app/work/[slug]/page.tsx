import { Suspense } from "react";
import { PageSkeleton } from "@/components/PageSkeleton";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProject, projects } from "@/data/projects";
import { getService } from "@/data/services";
import { ScreenMock } from "@/components/ScreenMock";
import { CtaBand } from "@/components/CtaBand";

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/work/[slug]">): Promise<Metadata> {
  const p = getProject((await params).slug);
  if (!p) return {};
  return { title: `${p.title} case study`, description: p.summary, alternates: { canonical: `/work/${p.slug}` } };
}

export default function CasePage({ params }: PageProps<"/work/[slug]">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Content params={params} />
    </Suspense>
  );
}

async function Content({ params }: { params: PageProps<"/work/[slug]">["params"] }) {
  const p = getProject((await params).slug);
  if (!p) notFound();
  const next = projects.find((x) => x.slug !== p.slug) ?? projects[0];

  return (
    <>
      <section className="grid-bg border-b border-line">
        <div className="container-x py-16 sm:py-24">
          <Link href="/work" className="text-sm font-medium text-muted hover:text-indigo">← Back to work</Link>
          <div className="mt-6 flex flex-wrap items-center gap-2">
            <span className="badge">{p.label}</span>
            <span className="chip">{p.industry}</span>
          </div>
          <h1 className="title-display mt-5 text-[clamp(2.75rem,7vw,5rem)]">{p.title}</h1>
          <p className="lead mt-6 max-w-3xl">{p.summary}</p>
          <div className="mt-6 flex flex-wrap gap-2">
            {p.services.map((id) => { const s = getService(id)!; return <Link key={id} href={`/services/${id}`} className="chip hover:border-indigo hover:text-indigo">{s.name}</Link>; })}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container-x">
          <div className="grid gap-6 md:grid-cols-2">
            <div className="card reveal p-8">
              <span className="badge">The challenge</span>
              <p className="mt-5 text-lg leading-relaxed text-ink-2">{p.challenge}</p>
            </div>
            <div className="card reveal p-8" data-delay="80">
              <span className="badge">What we built</span>
              <p className="mt-5 text-[15px] leading-relaxed text-ink-2">{p.built}</p>
            </div>
          </div>

          <h2 className="reveal mt-20 font-display text-3xl font-bold">All {p.screens.length} project screens</h2>
          <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {p.screens.map((sc, i) => (
              <figure key={sc.tag} className="card reveal overflow-hidden p-3" data-delay={(i % 3) * 60}>
                <ScreenMock theme={p.theme} screen={sc} />
                <figcaption className="px-2 pb-2 pt-4">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-coral">{sc.tag}</span>
                  <div className="mt-1 font-display font-bold">{sc.title}</div>
                  <p className="mt-1 text-sm text-muted">{sc.note}</p>
                </figcaption>
              </figure>
            ))}
          </div>

          <div className="card reveal mt-16 p-8 sm:p-10">
            <span className="badge">What we delivered</span>
            <ul className="mt-6 grid gap-4 md:grid-cols-2">
              {p.delivered.map((d) => <li key={d} className="flex gap-3 text-ink-2"><span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-mint text-xs text-success">✓</span>{d}</li>)}
            </ul>
            <div className="mt-8 flex flex-wrap gap-2 border-t border-line pt-6">{p.tech.map((t) => <span key={t} className="chip">{t}</span>)}</div>
          </div>

          <Link href={`/work/${next.slug}`} className="card-hover reveal mt-10 flex flex-wrap items-center justify-between gap-4 p-8">
            <div>
              <span className="font-mono text-xs uppercase tracking-widest text-muted">Next build</span>
              <div className="mt-2 font-display text-3xl font-bold">{next.title}</div>
            </div>
            <span className="btn-primary">Open case study →</span>
          </Link>
        </div>
      </section>
      <CtaBand title="Want results like this?" text="Tell us the bottleneck. We’ll map the fastest route to working software, with a fixed quote." />
    </>
  );
}
