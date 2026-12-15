import { Suspense } from "react";
import { PageSkeleton } from "@/components/PageSkeleton";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPost, posts } from "@/data/posts";
import { getService } from "@/data/services";
import { site } from "@/data/site";
import { JsonLd } from "@/components/JsonLd";
import { CtaBand } from "@/components/CtaBand";

export function generateStaticParams() {
  return posts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const p = getPost((await params).slug);
  if (!p) return {};
  return { title: p.title, description: p.excerpt, alternates: { canonical: `/blog/${p.slug}` }, openGraph: { type: "article", title: p.title, description: p.excerpt, publishedTime: p.date } };
}

export default function PostPage({ params }: PageProps<"/blog/[slug]">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Content params={params} />
    </Suspense>
  );
}

async function Content({ params }: { params: PageProps<"/blog/[slug]">["params"] }) {
  const p = getPost((await params).slug);
  if (!p) notFound();
  const svc = getService(p.service)!;
  const more = posts.filter((x) => x.slug !== p.slug).slice(0, 2);
  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "BlogPosting", headline: p.title, description: p.excerpt, datePublished: p.date, author: { "@type": "Organization", name: "Webtrix" }, publisher: { "@type": "Organization", name: "Webtrix", url: site.url }, mainEntityOfPage: `${site.url}/blog/${p.slug}` }} />
      <article>
        <header className="grid-bg border-b border-line">
          <div className="container-x max-w-3xl py-16 sm:py-20">
            <Link href="/blog" className="text-sm font-medium text-muted hover:text-indigo">← All insights</Link>
            <p className="mt-6 font-mono text-xs font-semibold uppercase tracking-widest text-coral">{p.category} · {p.readMins} min read</p>
            <h1 className="mt-4 font-display text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl">{p.title}</h1>
            <p className="lead mt-5">{p.excerpt}</p>
            <p className="mt-6 text-sm text-muted">By the Webtrix team · {new Date(p.date).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}</p>
          </div>
        </header>
        <div className="container-x max-w-3xl py-14">
          <div className="prose-post">
            {p.body.map((b, i) => {
              if (b.type === "p") return <p key={i}>{b.text}</p>;
              if (b.type === "h2") return <h2 key={i}>{b.text}</h2>;
              if (b.type === "ul") return <ul key={i}>{b.items.map((it) => <li key={it}>{it}</li>)}</ul>;
              return <div key={i} className="my-8 rounded-xl2 border-l-4 border-coral bg-coral-soft px-6 py-5 text-[1.05rem] font-medium leading-relaxed text-ink">{b.text}</div>;
            })}
          </div>
          <div className="card mt-14 flex flex-col gap-5 p-8 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-mono text-xs uppercase tracking-widest text-indigo">Related service</p>
              <p className="mt-2 font-display text-xl font-bold">{svc.name}</p>
              <p className="mt-1 text-sm text-muted">{svc.promise}</p>
            </div>
            <Link href={`/contact?service=${svc.id}`} className="btn-accent shrink-0">Get a fixed quote →</Link>
          </div>
          <div className="mt-14">
            <h2 className="font-display text-2xl font-bold">Keep reading</h2>
            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              {more.map((m) => (
                <Link key={m.slug} href={`/blog/${m.slug}`} className="card-hover p-6">
                  <span className="font-mono text-xs uppercase tracking-widest text-coral">{m.category}</span>
                  <p className="mt-2 font-display text-lg font-bold leading-snug">{m.title}</p>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </article>
      <CtaBand />
    </>
  );
}
