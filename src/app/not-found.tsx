import Link from "next/link";

export default function NotFound() {
  return (
    <section className="grid-bg">
      <div className="container-x flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
        <span className="font-mono text-sm text-coral">404</span>
        <h1 className="title-display mt-4 text-5xl sm:text-6xl">This page isn’t built yet.</h1>
        <p className="lead mt-5 max-w-md">The link may be old, or the page moved. Let’s get you somewhere useful.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/" className="btn-primary">Go home</Link>
          <Link href="/services" className="btn-ghost">See services</Link>
        </div>
      </div>
    </section>
  );
}
