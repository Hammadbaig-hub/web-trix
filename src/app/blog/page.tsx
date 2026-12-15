import type { Metadata } from "next";
import Link from "next/link";
import { posts } from "@/data/posts";
import { PageHero } from "@/components/PageHero";
import { CtaBand } from "@/components/CtaBand";

export const metadata: Metadata = {
  title: "Insights",
  description: "Plain-English guides on websites, custom software, e-commerce, automation, SEO and building in the AI era.",
  alternates: { canonical: "/blog" },
};

const fmt = (d: string) => new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

export default function BlogPage() {
  const [first, ...rest] = posts;
  return (
    <>
      <PageHero eyebrow="Insights" title="Straight talk about building online." text="Practical, jargon-free guides for founders and business owners. No fluff, no fake statistics." />
      <section className="section">
        <div className="container-x">
          <Link href={`/blog/${first.slug}`} className="card-hover reveal group grid overflow-hidden lg:grid-cols-2">
            <div className="grid-bg flex min-h-[260px] items-end bg-ink p-8 text-white">
              <div>
                <span className="rounded-full bg-coral px-3 py-1 text-xs font-semibold">{first.category}</span>
                <p className="mt-6 font-display text-3xl font-extrabold leading-tight sm:text-4xl">{first.title}</p>
              </div>
            </div>
            <div className="flex flex-col justify-center p-8 sm:p-10">
              <span className="badge self-start">Featured</span>
              <p className="mt-5 text-lg text-muted">{first.excerpt}</p>
              <p className="mt-6 text-sm text-muted">{fmt(first.date)} · {first.readMins} min read</p>
              <span className="mt-6 font-semibold text-indigo group-hover:underline">Read article →</span>
            </div>
          </Link>
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {rest.map((p, i) => (
              <Link key={p.slug} href={`/blog/${p.slug}`} className="card-hover reveal group flex flex-col p-8" data-delay={(i % 2) * 70}>
                <span className="font-mono text-xs font-semibold uppercase tracking-widest text-coral">{p.category}</span>
                <h2 className="mt-4 font-display text-2xl font-bold leading-snug group-hover:text-indigo">{p.title}</h2>
                <p className="mt-3 flex-1 text-muted">{p.excerpt}</p>
                <p className="mt-6 text-sm text-muted">{fmt(p.date)} · {p.readMins} min read</p>
              </Link>
            ))}
          </div>
        </div>
      </section>
      <CtaBand />
    </>
  );
}
